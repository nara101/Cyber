export default {
  id: 'm37',
  title: 'Malware analysis basics',
  intro: 'You do not need to be a reverse engineer. You need to triage a sample safely, answer the questions an incident actually asks, and know when to hand it to someone else.',
  lessons: [
    {
      id: 'l1',
      title: 'The questions an incident asks, and safe handling',
      html: `
<h2>The questions an incident asks, and safe handling</h2>
<p>During an incident, nobody needs a complete reverse engineering report. They need five answers, quickly:</p>
<ol>
<li><b>Is it malicious?</b> Sometimes the answer is no, and establishing that quickly saves everyone a great deal of effort.</li>
<li><b>What does it do?</b> At the level of: steals credentials, encrypts files, provides remote access, downloads something else.</li>
<li><b>Where does it talk to?</b> So you can search for other hosts doing the same and block it.</li>
<li><b>How does it persist?</b> So remediation is complete rather than temporary.</li>
<li><b>Is this host the only one?</b> Which requires indicators you can search for across the estate.</li>
</ol>
<p>Triage answers all five in under an hour. Full reverse engineering answers questions nobody asked during the incident, and belongs afterwards or with a specialist.</p>

<div class="callout bad">
<h4>Handling a sample without creating an incident</h4>
<p>A malware sample is live code. Treat it with the same care as a loaded tool.</p>
<ul>
<li><b>Never execute on a machine you care about,</b> and never on a machine connected to anything you care about. Module 13's isolated lab is the minimum.</li>
<li><b>Use a virtual machine with no network, or a deliberately isolated one,</b> with a snapshot taken before execution and reverted after. Note that virtual machine escape is not hypothetical, so the host should not be your working laptop for anything beyond trivial triage.</li>
<li><b>Disable shared folders, clipboard sharing and drag-and-drop.</b> These are the routes by which a sample reaches the host, and they are enabled by default.</li>
<li><b>Store samples encrypted, in a password-protected archive,</b> so that a colleague's scanner does not quarantine your evidence and so it cannot execute accidentally.</li>
<li><b>Rename the file so it cannot run</b> by double-click, which prevents the most common accident.</li>
<li><b>Be careful about uploading to public analysis services.</b> A sample uploaded publicly becomes visible to the adversary, who learns their tooling was found — and a sample containing client data becomes a disclosure. Use private submission where the service offers it, and check with the client first.</li>
</ul>
<p>That last point is a real operational error with consequences: uploading a targeted sample to a public service has, on multiple occasions, told an adversary they were discovered and caused them to accelerate.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Static and dynamic triage',
      html: `
<h2>Static and dynamic triage</h2>

<h3>Static: what can be learned without running it</h3>
<p>Fast, safe, and sufficient to answer the first question most of the time.</p>
<ul>
<li><b>File type and structure.</b> What it actually is, as opposed to what its extension claims.</li>
<li><b>Hashes,</b> for searching your own history and for checking whether it is already known.</li>
<li><b>Strings.</b> Readable text in the binary: URLs, file paths, registry keys, command fragments, error messages, sometimes the author's build path. Crude and frequently the fastest route to understanding.</li>
<li><b>Imports and referenced functions.</b> What capabilities the binary asked the operating system for — network, cryptography, process manipulation, keyboard input — which indicates what it can do even before you know how.</li>
<li><b>Signature and metadata.</b> Who signed it, when it was compiled, what resources it contains.</li>
<li><b>Embedded content.</b> Other executables, scripts or configuration inside it.</li>
</ul>

<div class="callout warn">
<h4>Packing, and what it tells you</h4>
<p>Packed or obfuscated code is compressed or encrypted and unpacks itself at runtime. The indicators are high entropy in the code section, very few readable strings, a tiny import list, and an unusual section structure.</p>
<p>Packing defeats static analysis, and its presence is itself informative: legitimate software is occasionally packed for size or licensing, and a packed binary with no publisher, no signature and a recent compile date is a strong signal on its own. Note what you learn from the <i>absence</i> of findings — a binary with four strings and two imports is telling you something, and the answer to "static analysis found nothing" is usually "because it is packed".</p>
</div>

<h3>Dynamic: what it does when it runs</h3>
<p>Run it in an isolated instrumented environment and record behaviour:</p>
<ul>
<li><b>Processes created,</b> with command lines — module 33's tree, which answers "what does it do" better than anything else.</li>
<li><b>Files written, read and deleted,</b> including to temporary and staging locations.</li>
<li><b>Registry or configuration changes,</b> which is usually where persistence appears.</li>
<li><b>Network connections attempted,</b> including DNS queries — which may be the only network artefact if the destination is unreachable from your sandbox.</li>
<li><b>Injection into other processes,</b> which is a strong malicious indicator in itself.</li>
</ul>

<div class="callout">
<h4>Why a sample may do nothing in a sandbox</h4>
<p>If dynamic analysis produces nothing, the likeliest explanation is not that the sample is benign:</p>
<ul>
<li><b>Sandbox detection.</b> It checks for virtualisation artefacts, analysis tooling, small disk sizes, few recent documents, or absence of user activity, and exits.</li>
<li><b>It needs its command and control server,</b> which is offline or unreachable, so it does nothing without instructions.</li>
<li><b>It requires a specific trigger</b> — a date, a domain membership, a language setting, a particular file present. Targeted samples frequently check they are on the intended victim before acting.</li>
<li><b>It needs arguments or a parent process</b> that your execution did not supply.</li>
</ul>
<p>So "it did nothing" is a result requiring interpretation, not a verdict. Record the conditions, and where it matters, try again with the conditions changed.</p>
</div>

<h3>YARA, for the output</h3>
<p>YARA rules describe patterns that match files — strings, byte sequences, structural conditions. They are the standard way to turn one sample into something searchable across an estate and shareable with others.</p>
<p>A good rule matches the family rather than the sample: distinctive strings or code patterns that a recompile would not change, rather than the hash or a build path. This is the Pyramid of Pain again, at the file level — a rule anchored on a build artefact dies with the next build, and one anchored on a distinctive routine survives.</p>
`
    },
    {
      id: 'l3',
      title: 'Turning triage into response',
      html: `
<h2>Turning triage into response</h2>

<h3>What the incident needs from you</h3>
<p>Triage output is not a report about the malware. It is a set of things the response can act on:</p>
<ul>
<li><b>Indicators to search for</b> — file hashes, paths, names, registry keys, mutex names, network destinations, and a YARA rule for the family.</li>
<li><b>Persistence mechanisms to remove,</b> each specifically, so remediation is complete.</li>
<li><b>Capabilities,</b> which determine what else must be assumed compromised. A sample with credential theft capability means every credential on that host is compromised; a sample with remote access capability means anything reachable from that host must be examined.</li>
<li><b>Scope queries,</b> which is the most important output: what to search for across the estate to find other affected hosts.</li>
</ul>

<div class="callout warn">
<h4>The capability-to-assumption mapping</h4>
<p>This is the part that actually drives decisions, and it is worth stating explicitly in triage output:</p>
<table>
<thead><tr><th>Capability observed</th><th>What must be assumed</th></tr></thead>
<tbody>
<tr><td>Credential access</td><td>Every credential used on or cached by that host is compromised and must be rotated</td></tr>
<tr><td>Remote access</td><td>Anything reachable from that host may have been accessed; the operator had hands-on-keyboard time</td></tr>
<tr><td>Downloader</td><td>Something else was almost certainly delivered, and you have not found it yet</td></tr>
<tr><td>Data collection or staging</td><td>Data was prepared for exfiltration; look for the egress, and check volume against module 34's flow records</td></tr>
<tr><td>Encryption capability</td><td>Backups and their reachability become the immediate priority — module 40</td></tr>
</tbody>
</table>
<p>Note that these are assumptions rather than conclusions. Scoping an incident means acting on what the capability permits, not only on what you can prove happened, because the alternative is to under-scope and remediate incompletely.</p>
</div>

<h3>Knowing when to stop</h3>
<p>Triage ends when the five questions are answered well enough to act. Escalate to a specialist when:</p>
<ul>
<li>The sample is packed in a way that resists straightforward unpacking and the answers matter.</li>
<li>You need to recover an encryption key or understand an algorithm, for example to assess whether decryption is possible.</li>
<li>The sample appears bespoke — targeted at this organisation — which is itself a significant finding and warrants deeper work.</li>
<li>The analysis will be used in legal proceedings, where methodology and chain of custody matter more than speed.</li>
</ul>
<p>Recognising the boundary is a skill in itself. An analyst who spends three days reverse engineering a commodity sample during an active incident has answered an interesting question and not the urgent one.</p>

<h3>The defensive loop</h3>
<p>Module 32's point, applied here: triage produces detections.</p>
<ul>
<li>A YARA rule for the family, deployed where files can be scanned.</li>
<li>Behavioural detections from the dynamic analysis — the persistence method, the process tree shape, the network pattern. These outlast the indicators by years, which is the whole argument.</li>
<li>A retrospective search across history, bounded by your retention from module 30.</li>
<li>A hunt hypothesis for module 36: if this family targets us, what else of its behaviour would be present?</li>
</ul>
<p>A sample analysed and filed defends against nothing. A sample converted into behavioural detections defends against the family and its successors.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm37q1', type: 'mcq',
        stem: 'What does an incident actually need from malware analysis?',
        options: [
          { t: 'Five answers quickly: is it malicious, what does it do, where does it talk to, how does it persist, and is this host the only one', correct: true, why: 'Triage answers all five within an hour. Full reverse engineering answers questions nobody asked during the incident.' },
          { t: 'A complete reverse engineering report of the sample', why: 'Belongs afterwards or with a specialist; it does not serve the response.' },
          { t: 'Attribution of the sample to a known threat group', why: 'Rarely changes the response and frequently cannot be established.' },
          { t: 'A CVSS score for the malware', why: 'CVSS describes vulnerabilities, not malware.' }
        ],
        explain: 'The most important of the five is the last, because it is what determines the incident\'s scope.'
      },
      {
        id: 'm37q2', type: 'multi',
        stem: 'What must be disabled or configured before executing a sample in a virtual machine? Select all that apply.',
        options: [
          { t: 'Shared folders, clipboard sharing and drag-and-drop', correct: true, why: 'These are the routes by which a sample reaches the host, and they are enabled by default.' },
          { t: 'Network access, or deliberate isolation of it', correct: true, why: 'Otherwise the sample reaches your network and possibly its operator.' },
          { t: 'A snapshot taken before execution so the state can be reverted', correct: true, why: 'Without it the analysis environment is contaminated after the first sample.' },
          { t: 'Hardware virtualisation extensions, to prevent escape', why: 'Disabling them degrades the VM without meaningfully addressing escape; the correct mitigation is not using a host you care about.' }
        ],
        explain: 'Store samples in encrypted archives and rename them so they cannot run by double-click.'
      },
      {
        id: 'm37q3', type: 'mcq',
        stem: 'Why is uploading a sample to a public analysis service an operational risk?',
        options: [
          { t: 'The adversary learns their tooling was found, and a sample containing client data becomes a disclosure', correct: true, why: 'This has repeatedly caused adversaries to accelerate. Use private submission and check with the client first.' },
          { t: 'Public services are less accurate than local analysis', why: 'They are frequently more capable; the risk is disclosure, not accuracy.' },
          { t: 'The service may execute the sample against your network', why: 'They execute in their own environment.' },
          { t: 'Hashes submitted publicly become invalid for detection', why: 'Submission does not change the hash.' }
        ],
        explain: 'A targeted sample is the clearest case: its uniqueness means the upload itself is a signal to the adversary.'
      },
      {
        id: 'm37q4', type: 'mcq',
        stem: 'Static analysis of a binary returns four readable strings and two imports. What does this most likely indicate?',
        options: [
          { t: 'The binary is packed or obfuscated, which is itself informative', correct: true, why: 'High entropy, few strings, a tiny import list and unusual sections are the indicators. The absence of findings is the finding.' },
          { t: 'The binary is benign, since malicious code contains many indicators', why: 'The opposite inference. Benign software typically has many imports and strings.' },
          { t: 'The file is corrupt and cannot be analysed', why: 'Possible and much less likely than packing.' },
          { t: 'The binary is a script rather than a compiled executable', why: 'Scripts are readable text and would produce many strings.' }
        ],
        explain: 'A packed binary with no publisher, no signature and a recent compile date is a strong signal on its own.'
      },
      {
        id: 'm37q5', type: 'multi',
        stem: 'A sample does nothing when executed in a sandbox. What are the likely explanations? Select all that apply.',
        options: [
          { t: 'It detects the analysis environment and exits', correct: true, why: 'Virtualisation artefacts, analysis tooling, small disks and absence of user activity are all checked.' },
          { t: 'Its command and control server is unreachable, so it has no instructions', correct: true, why: 'Many samples do nothing until told what to do.' },
          { t: 'It requires a specific trigger — a date, a domain, a language, a file', correct: true, why: 'Targeted samples frequently verify they are on the intended victim before acting.' },
          { t: 'It is benign and the alert was a false positive', why: 'Possible and the least likely of the four. "It did nothing" is a result requiring interpretation, not a verdict.' }
        ],
        explain: 'Record the conditions and, where it matters, retry with the conditions changed.'
      },
      {
        id: 'm37q6', type: 'mcq',
        stem: 'What makes a YARA rule durable rather than disposable?',
        options: [
          { t: 'Anchoring on distinctive strings or code patterns that survive a recompile, rather than on a hash or build path', correct: true, why: 'The Pyramid of Pain at the file level: a rule anchored on a build artefact dies with the next build.' },
          { t: 'Including as many conditions as possible to reduce false positives', why: 'Over-specification makes it brittle in exactly the way described.' },
          { t: 'Matching the file size and compile timestamp precisely', why: 'Both change trivially between builds.' },
          { t: 'Restricting it to a single file type', why: 'A reasonable scoping choice unrelated to durability.' }
        ],
        explain: 'A good rule matches the family, not the sample.'
      },
      {
        id: 'm37q7', type: 'mcq',
        stem: 'Triage establishes that a sample has credential access capability. What must be assumed?',
        options: [
          { t: 'Every credential used on or cached by that host is compromised and must be rotated', correct: true, why: 'Scoping means acting on what the capability permits, not only on what you can prove happened — the alternative is under-scoping and incomplete remediation.' },
          { t: 'Only credentials observed being accessed during dynamic analysis', why: 'Dynamic analysis in a sandbox with no real credentials present proves nothing about what it would take.' },
          { t: 'Nothing, until log evidence of credential access is found', why: 'Absence of evidence over partial telemetry is not evidence of absence, and waiting delays rotation.' },
          { t: 'That the domain is compromised and must be rebuilt', why: 'Over-scoping. It depends on which credentials were present on that host.' }
        ],
        explain: 'Each capability maps to an assumption, and stating the mapping explicitly in triage output is what makes it drive decisions.'
      },
      {
        id: 'm37q8', type: 'mcq',
        stem: 'When should malware analysis be escalated to a specialist rather than continued as triage?',
        options: [
          { t: 'When the sample appears bespoke, when a key or algorithm must be recovered, or when the analysis will be used in legal proceedings', correct: true, why: 'An analyst spending three days reverse engineering a commodity sample during an active incident has answered an interesting question and not the urgent one.' },
          { t: 'Whenever the sample is packed', why: 'Packing is common; escalate only when it resists straightforward unpacking and the answers matter.' },
          { t: 'Whenever dynamic analysis produces no behaviour', why: 'Usually resolved by changing the execution conditions.' },
          { t: 'Whenever the sample has network capability', why: 'Extremely common and well within triage.' }
        ],
        explain: 'Recognising the boundary is itself a skill, and the cost of not recognising it is paid during the incident.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: triage a sample you built yourself',
    html: `
<div class="callout bad">
<h4>Read this before anything else</h4>
<p>Do not download real malware for this exercise. Sourcing live samples carries legal risk in several jurisdictions, requires handling infrastructure you probably do not have, and is entirely unnecessary — everything in this module can be practised on a benign program you write yourself.</p>
<p>If you later work with real samples professionally, you will do so on your employer's infrastructure, under their handling procedures, with their legal position behind you. That is the correct context for it.</p>
</div>

<h3>Part 1 — Build a benign test subject</h3>
<p>Write a small program that does several of the things malware does, benignly and on your own machine: writes a file to a temporary location, creates a scheduled task or startup entry pointing at itself, resolves a domain you own, reads a file from your home directory, and writes something to a log.</p>
<p>This is your sample. It is entirely under your control, it is harmless, and it exhibits the behaviours triage looks for.</p>

<h3>Part 2 — Static triage, without running it</h3>
<p>Compute its hash. Extract its strings and see how much of its behaviour you can infer from them alone. List its imports or referenced functions and map each to a capability.</p>
<p>Write the answers to the five questions based on static analysis only. Note which you could answer and which you could not — and that proportion is what static triage buys you.</p>

<h3>Part 3 — Dynamic triage in the lab</h3>
<p>In an isolated VM with a snapshot, run it with process, file, registry and network monitoring active. Record every observable: process tree, files touched, persistence created, connections attempted.</p>
<p>Then answer the five questions again and compare against your static answers. Then revert the snapshot and confirm the persistence you created is gone.</p>

<h3>Part 4 — Write the triage output</h3>
<p>Produce the response-facing output from lesson three: indicators, persistence mechanisms to remove, capabilities with their mapped assumptions, and the scope queries you would run across an estate.</p>
<p>That last item is the test. If your output does not tell a responder what to search for on other hosts, it has not done its job.</p>

<h3>Part 5 — Write a YARA rule and a behavioural detection</h3>
<p>Write a YARA rule matching your program, anchored on something that would survive a recompile rather than on the hash. Then recompile it with a trivial change and confirm the rule still matches.</p>
<p>Then write the behavioural detection from the dynamic analysis — the persistence creation, the process tree, the DNS query — and take it through module 32's lifecycle. Compare which of the two would still work a year from now.</p>
`
  }
};
