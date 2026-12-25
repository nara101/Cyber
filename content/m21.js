export default {
  id: 'm21',
  title: 'File upload, deserialisation and RCE',
  intro: 'Three routes to code execution that share a cause: the application accepts something it treats as more than data.',
  lessons: [
    {
      id: 'l1',
      title: 'File upload, and why extension checks fail',
      html: `
<h2>File upload, and why extension checks fail</h2>
<p>An upload feature accepts a file and stores it. The vulnerability arises when the stored file can be <i>interpreted</i> rather than merely served — when the web server will execute it, or a downstream processor will act on its contents.</p>

<h3>The checks that do not hold</h3>
<ul>
<li><b>Extension denylist.</b> Enumerating forbidden extensions fails because the list is never complete — alternative extensions for the same handler, case variations, and server-specific parsing quirks all survive it.</li>
<li><b>Content-Type header.</b> Supplied by the client. It is a hint, not a fact.</li>
<li><b>Magic bytes alone.</b> A file can begin with a valid image signature and continue with executable content. A <b>polyglot</b> is valid as two formats at once, which defeats signature checking and passes image validation.</li>
<li><b>Client-side validation.</b> Module 6's rule: the client is not a trust boundary.</li>
</ul>

<div class="callout">
<h4>What actually holds</h4>
<ol>
<li><b>Store uploads outside the web root</b>, and serve them through a handler that reads the file and streams it. Then nothing the server can execute is reachable by URL.</li>
<li><b>Rename on storage</b> to a generated identifier with an extension you chose from an allowlist. The original filename becomes metadata, never a path.</li>
<li><b>Serve from a separate origin</b> with no cookies and no session, so even stored HTML or script cannot act within your application's origin.</li>
<li><b>Set <code>Content-Type</code> explicitly and <code>X-Content-Type-Options: nosniff</code></b>, so the browser cannot be persuaded to reinterpret a text file as script.</li>
<li><b>Re-encode images</b> rather than validating them. Decoding and re-encoding destroys appended payloads and most polyglots in one step.</li>
<li><b>Never allow execution in the upload directory</b> at the web server configuration level, as a backstop.</li>
</ol>
</div>

<h3>Path traversal in filenames</h3>
<p>The filename is attacker-controlled input, and if it is used to build a storage path, directory traversal sequences can place the file outside the intended directory — overwriting configuration, a web page, or a startup script.</p>
<p>The fix is the same as above: never use the supplied name as part of a path. Generate the name yourself. Validation of traversal sequences is a fallback and has a long history of bypasses through encoding and normalisation differences.</p>

<h3>Downstream processors</h3>
<p>The more common severe case now is not the web server executing the file but a processing step that does something with its contents: image conversion, document conversion, archive extraction, PDF rendering, metadata parsing, thumbnail generation.</p>
<p>These wrap external tools, which module 17 identified as the usual home of command injection, and they parse complex formats, which is where memory-safety bugs live. The defences are to process uploads in an isolated, unprivileged sandbox with no network access and a timeout, and to treat the processing component as internet-facing even though it is not.</p>
<p><b>Archive extraction</b> deserves a specific mention: an archive can contain entries with traversal paths, entries that are symbolic links pointing outside the destination, or a small file that decompresses to an enormous one. Validate every entry path before writing, refuse links, and cap both the output size and the entry count.</p>
`
    },
    {
      id: 'l2',
      title: 'Deserialisation of untrusted data',
      html: `
<h2>Deserialisation of untrusted data</h2>
<p>Serialisation converts an object to bytes; deserialisation reconstructs it. The vulnerability is that reconstruction is not passive — in many languages it runs code as a side effect of rebuilding the object graph.</p>

<div class="callout bad">
<h4>The core problem</h4>
<p>A native serialisation format does not merely carry data; it carries <b>which classes to instantiate</b>. An attacker who controls the serialised bytes therefore controls object construction, and construction invokes constructors, initialisers, property setters and lifecycle hooks.</p>
<p>The attacker does not need to supply code. They assemble a chain from classes already present in the application and its dependencies, where each step's side effect leads to the next, ending in something that executes. This is a <b>gadget chain</b>, and it is why "we do not deserialise anything dangerous" is not a defence — the dangerous part is in your dependency tree, not in your input.</p>
</div>

<h3>Where it appears</h3>
<ul>
<li>Session state stored client-side in a native serialisation format.</li>
<li>Cached objects, message queue payloads and inter-service messages that cross a trust boundary.</li>
<li>Any API that accepts a serialised object as a parameter — including hidden form fields and cookies.</li>
<li>Configuration or data files loaded from a format whose parser can instantiate arbitrary types. This is why some YAML loaders are unsafe by default and others are not.</li>
</ul>

<h3>The remediation, in order</h3>
<ol>
<li><b>Do not deserialise untrusted input in a native format.</b> This is the real fix and it is usually achievable — most uses can be replaced with a plain data format.</li>
<li><b>Use a data-only format</b> — JSON or similar — parsed into a known structure with explicit field mapping. A format that cannot name a class cannot instantiate one.</li>
<li><b>Where native deserialisation is unavoidable</b>, authenticate the bytes with an HMAC before deserialising, so only data your application produced is ever reconstructed. Verify before parsing, not after.</li>
<li><b>Type allowlisting</b> where the platform supports it, restricting which classes may be instantiated. A fallback, and better than nothing.</li>
<li><b>Keep dependencies current and minimal</b>, because the available gadget chains are a property of your dependency tree.</li>
</ol>

<div class="callout warn">
<h4>The reviewer's question</h4>
<p>For any deserialisation call in a codebase, ask: <b>where did these bytes come from, and could a user have influenced them?</b> Trace it to the source. If the answer involves a cookie, a request body, a queue message from a service you do not control, or a file from a user, the finding is confirmed without any exploitation.</p>
<p>This is one of the few vulnerability classes where static review is more reliable than testing, because exploitation requires a working gadget chain for that specific dependency set — its absence proves nothing, while the untrusted input path proves everything.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Local and remote file inclusion, and defending the class',
      html: `
<h2>Local and remote file inclusion, and defending the class</h2>

<h3>File inclusion</h3>
<p>An application builds a filesystem path or a resource reference from user input and includes it — as a template, a module, a page fragment, or a configuration file.</p>
<ul>
<li><b>Local inclusion</b> reads a file already on the host. Impact ranges from disclosure of configuration and credentials to execution, where the included file is interpreted and the attacker can place content in it by some other route — a log file, an upload, or a session store.</li>
<li><b>Remote inclusion</b> fetches from a URL the attacker supplies, which is direct execution of attacker-controlled content. It is rare now because the enabling configuration is off by default in most platforms, and it remains worth checking because some deployments enable it.</li>
</ul>
<p>The defence is not traversal filtering. It is to <b>never build a path from input</b>: map a request parameter to a fixed set of permitted resources, and look the resource up rather than constructing it. A switch statement with ten cases is secure in a way that no amount of filtering is.</p>

<h3>Path traversal in download and export features</h3>
<p>The read-side equivalent, and more common than inclusion. A parameter names a file to return, and traversal sequences escape the intended directory. Encoding variants, double encoding, and normalisation differences between the application and the operating system all defeat naive filtering.</p>
<p>The reliable approach: resolve the requested path to an absolute canonical path, then verify that it is inside the permitted directory — and reject it if not. Resolve first, then compare; comparing before resolution is what the bypasses exploit. Better still, do not accept a path at all: accept an identifier and look up the file.</p>

<div class="callout">
<h4>The pattern across all three lessons</h4>
<p>Upload, deserialisation and inclusion are the same mistake in three costumes: <b>the application accepted something from a user and then treated it as more than data</b> — as a path, as a class name, as a resource reference, as executable content.</p>
<p>The fix is identical in every case and is worth stating as a principle: <b>accept an identifier, not a reference.</b> Let the user choose <i>which</i> of your things they want, never <i>where</i> your thing is or <i>what type</i> it is. An identifier mapped against a fixed set cannot escape the set.</p>
</div>

<h3>Detection</h3>
<ul>
<li><b>Uploads:</b> alert on any request for a file in an upload directory that has an executable extension, and on any upload whose stored type differs from its declared type. Both should be impossible if the controls in lesson one are in place, which makes them high-fidelity.</li>
<li><b>Deserialisation:</b> alert on deserialisation errors, which a correctly functioning application should not generate — the same logic as SQL syntax errors in module 17.</li>
<li><b>Traversal:</b> alert on traversal sequences in any parameter after decoding, and on application file-read errors referencing paths outside the expected tree.</li>
<li><b>Across all three:</b> a web or worker process spawning a child process, or making an outbound network connection, where its normal behaviour includes neither. This is the detection that catches successful execution regardless of the route, and it is the highest-value one here.</li>
</ul>
<p>That last signal is worth building deliberately. The routes into code execution are many and the behaviour afterwards is narrow, so detection placed at the behaviour rather than at the input covers all of them at once — the Pyramid of Pain argument from module 8, applied to application servers.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm21q1', type: 'multi',
        stem: 'Which upload controls genuinely hold? Select all that apply.',
        options: [
          { t: 'Storing uploads outside the web root and serving them through a handler', correct: true, why: 'Nothing the server can execute is then reachable by URL, which removes the primary path entirely.' },
          { t: 'Renaming on storage to a generated identifier with an allowlisted extension', correct: true, why: 'The original filename becomes metadata rather than part of a path, which also closes traversal.' },
          { t: 'Re-encoding images rather than validating them', correct: true, why: 'Decoding and re-encoding destroys appended payloads and most polyglots in one step.' },
          { t: 'Rejecting files whose Content-Type header is not an image type', why: 'The header is supplied by the client. It is a hint, not a fact.' }
        ],
        explain: 'Serving from a separate cookieless origin with nosniff completes the set.'
      },
      {
        id: 'm21q2', type: 'mcq',
        stem: 'What is a polyglot file in the context of upload validation?',
        options: [
          { t: 'A file that is simultaneously valid as two formats, so it passes signature checking while remaining interpretable as something else', correct: true, why: 'It defeats magic-byte checks and image validation at once, which is why re-encoding is preferable to validating.' },
          { t: 'A file containing text in multiple human languages', why: 'Not the security meaning.' },
          { t: 'An archive containing files of many different types', why: 'That is simply an archive.' },
          { t: 'A file whose extension does not match its content', why: 'That is an extension mismatch, which signature checking does catch.' }
        ],
        explain: 'Validation asks whether the file looks acceptable. Re-encoding makes it acceptable by construction.'
      },
      {
        id: 'm21q3', type: 'mcq',
        stem: 'Why is "we do not deserialise anything dangerous" not a defence?',
        options: [
          { t: 'The attacker assembles a gadget chain from classes already present in the application and its dependencies, so the dangerous part is in the dependency tree rather than in the input', correct: true, why: 'They supply no code. They control which classes are instantiated, and construction has side effects.' },
          { t: 'Because all serialisation formats are equally unsafe', why: 'Data-only formats that cannot name a class are materially safer.' },
          { t: 'Because deserialisation always executes the payload directly', why: 'It executes side effects of construction, which is why a chain is needed at all.' },
          { t: 'Because the check can be bypassed with encoding', why: 'Encoding is not the issue; class instantiation is.' }
        ],
        explain: 'The available gadget chains are a property of your dependency tree, which is why keeping it current and minimal matters here.'
      },
      {
        id: 'm21q4', type: 'mcq',
        stem: 'Where native deserialisation of client-supplied data cannot be avoided, what is the correct mitigation?',
        options: [
          { t: 'Authenticate the bytes with an HMAC and verify before deserialising', correct: true, why: 'Only data your application produced is ever reconstructed. Verification must precede parsing, not follow it.' },
          { t: 'Encrypt the serialised data before sending it to the client', why: 'Confidentiality without integrity still permits tampering, and the client may be able to obtain valid ciphertext.' },
          { t: 'Validate the deserialised object after reconstruction', why: 'Too late — the side effects occurred during reconstruction.' },
          { t: 'Compress the data so it cannot be modified meaningfully', why: 'Compression provides no integrity property.' }
        ],
        explain: 'Type allowlisting is a reasonable additional layer where the platform supports it.'
      },
      {
        id: 'm21q5', type: 'mcq',
        stem: 'What is the correct defence against file inclusion vulnerabilities?',
        options: [
          { t: 'Never build a path from input — map a parameter to a fixed set of permitted resources and look the resource up', correct: true, why: 'A switch statement with ten cases is secure in a way no filtering is, because the input cannot escape the set.' },
          { t: 'Filter traversal sequences from the parameter', why: 'Encoding variants and normalisation differences have defeated this repeatedly.' },
          { t: 'Restrict the application user\'s filesystem permissions', why: 'Bounds impact, does not prevent inclusion.' },
          { t: 'Disable remote inclusion in the platform configuration', why: 'Correct and insufficient — local inclusion remains, and is the more common case.' }
        ],
        explain: 'Accept an identifier, not a reference. This is the principle underlying all three lessons.'
      },
      {
        id: 'm21q6', type: 'mcq',
        stem: 'For a download endpoint that accepts a path, what is the reliable validation order?',
        options: [
          { t: 'Resolve to an absolute canonical path first, then verify it lies inside the permitted directory', correct: true, why: 'Comparing before resolution is exactly what the encoding and normalisation bypasses exploit.' },
          { t: 'Check for traversal sequences first, then resolve the path', why: 'The sequences may be encoded in a form the check misses but the filesystem resolves.' },
          { t: 'Verify the filename has an allowed extension, then read it', why: 'Extension says nothing about location.' },
          { t: 'Compare the supplied path string against a list of known filenames', why: 'Workable, and then you have an identifier lookup — so accept an identifier directly.' }
        ],
        explain: 'Resolve, then compare. Better still, do not accept a path at all.'
      },
      {
        id: 'm21q7', type: 'multi',
        stem: 'An archive extraction feature accepts user-uploaded archives. What must be validated? Select all that apply.',
        options: [
          { t: 'Every entry path, before writing, to prevent traversal outside the destination', correct: true, why: 'An archive entry name is attacker-controlled input used to build a path.' },
          { t: 'Whether entries are symbolic links pointing outside the destination', correct: true, why: 'A link written inside the destination can redirect a subsequent write anywhere.' },
          { t: 'Total decompressed size and entry count', correct: true, why: 'A small archive can decompress to an enormous one, exhausting disk or memory.' },
          { t: 'That the archive was produced by a trusted compression tool', why: 'Not determinable, and not a security property.' }
        ],
        explain: 'Process uploads in an isolated unprivileged sandbox with no network and a timeout, treating the processor as internet-facing.'
      },
      {
        id: 'm21q8', type: 'mcq',
        stem: 'Which single detection covers successful code execution regardless of whether the route was upload, deserialisation or inclusion?',
        options: [
          { t: 'A web or worker process spawning a child process or making an outbound connection where its normal behaviour includes neither', correct: true, why: 'The routes in are many and the behaviour afterwards is narrow, so detection at the behaviour covers all of them at once.' },
          { t: 'Requests containing traversal sequences in parameters', why: 'Covers one route and matches representations rather than outcomes.' },
          { t: 'Uploads whose declared type differs from their stored type', why: 'High fidelity and specific to the upload route.' },
          { t: 'Deserialisation errors in application logs', why: 'High value and specific to one route.' }
        ],
        explain: 'This is the Pyramid of Pain argument from module 8, applied to application servers: detect behaviour, not payloads.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: break an upload, then design it so you cannot',
    html: `
<p>On a deliberately vulnerable application in your own lab, and then on a small upload endpoint you write yourself.</p>

<h3>Part 1 — Find what the check actually checks</h3>
<p>Against your lab target's upload feature, establish exactly what is validated: extension, declared type, magic bytes, size, or something client-side only. Submit files that differ in one property at a time and record which are accepted.</p>
<p>The output is a short table of what the control inspects. Most upload validations inspect one or two properties, and knowing which turns guessing into reasoning.</p>

<h3>Part 2 — Write the secure version</h3>
<p>Write an upload endpoint of your own implementing all six controls from lesson one. Then try to defeat your own implementation and record which control stopped each attempt.</p>
<p>Pay particular attention to the re-encoding step: upload an image with content appended after the image data, confirm it is accepted, then confirm that the re-encoded stored copy no longer contains it.</p>

<h3>Part 3 — Trace a deserialisation call</h3>
<p>In any open-source application using a native serialisation format, find a deserialisation call and trace its input back to the source. Document the path: request field, cookie, queue message, file.</p>
<p>Then write the finding as you would in a report — the untrusted input path is the evidence, and no exploitation is required to establish it.</p>

<h3>Part 4 — The behavioural detection</h3>
<p>On a host you control, establish the baseline: does your web application process ever spawn a child process in normal operation? Does it make outbound connections, and to what?</p>
<p>Write the rule that would fire on a deviation, and name its expected false positive sources — scheduled jobs, deployment hooks, health checks. That rule is one of the highest-value detections in this entire phase, and it becomes a Sigma rule in module 32.</p>

<div class="callout bad">
<h4>Scope</h4>
<p>Upload and inclusion testing writes files to a filesystem and can achieve code execution. Both are performed only against systems you own. Even under authorisation, an upload proof places a file on a client's server that you must then be able to prove you removed — which is why module 13 requires listing every artefact you create.</p>
</div>
`
  }
};
