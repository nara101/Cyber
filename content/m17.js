export default {
  id: 'm17',
  title: 'Injection in depth',
  intro: 'Every injection vulnerability is the same bug wearing different clothes: a downstream interpreter cannot tell your data from your instructions. Learn the mechanism once and the variants become predictable.',
  lessons: [
    {
      id: 'l1',
      title: 'The mechanism, and why string building is the root cause',
      html: `
<h2>The mechanism, and why string building is the root cause</h2>
<p>An application takes input, builds a string, and hands it to something that <i>interprets</i> strings — a database engine, a shell, a template renderer, a directory server, a browser. The interpreter has no way to know which parts of that string the developer wrote and which parts arrived from a user. If the user's portion contains syntax, the interpreter honours it.</p>

<div class="callout">
<h4>The sentence worth memorising</h4>
<p><b>Injection happens when data crosses into the instruction channel.</b></p>
<p>Every remediation follows from that. You do not make the data safe; you keep the channels separate so the question of safety never arises. Parameterised queries send the query structure and the values down different paths. Argument arrays bypass shell parsing. Context-aware output encoding ensures the browser treats a value as text. In each case the interpreter is told, structurally, which part is instruction.</p>
</div>

<h3>Where interpreters hide</h3>
<p>Developers recognise the database. They miss the others. Any of these, handed a built string, is an interpreter:</p>
<table>
<thead><tr><th>Interpreter</th><th>Reached through</th></tr></thead>
<tbody>
<tr><td>SQL engine</td><td>Query built by concatenation</td></tr>
<tr><td>Operating system shell</td><td>A command executed with a string argument, or any call that spawns a shell</td></tr>
<tr><td>Template engine</td><td>User input placed into a template rather than passed to it as data</td></tr>
<tr><td>Directory server</td><td>An LDAP filter assembled from input</td></tr>
<tr><td>Document query engine</td><td>XPath or similar built from input</td></tr>
<tr><td>Document database</td><td>A query object assembled from request data of uncontrolled type</td></tr>
<tr><td>The browser</td><td>Output rendered into HTML, attributes, JavaScript or URLs</td></tr>
<tr><td>Expression evaluators</td><td>Any feature that evaluates a user-supplied expression</td></tr>
</tbody>
</table>
<p>The last row deserves attention because it appears in unexpected places: search filters that accept expressions, report builders, rule engines, formula fields, low-code platforms. Anywhere a product advertises that users can write formulas, an evaluator is reachable.</p>

<h3>The three conditions for an injection to matter</h3>
<p>For a finding to be real, all three must hold, and checking them is what separates a finding from a theory:</p>
<ol>
<li><b>Attacker-controlled input</b> reaches the construction point. Trace it — the source may be a header, a cookie or a stored value rather than the obvious form field.</li>
<li><b>The construction places it in the instruction channel.</b> Concatenation into a query, interpolation into a template, inclusion in a command line.</li>
<li><b>The interpreter acts on it</b> with privileges that matter. An injection into a query run as an account with no rights to anything interesting is a defect with little impact — which is module 10's least-privilege layer doing its job.</li>
</ol>

<div class="callout warn">
<h4>Second-order injection</h4>
<p>The input is stored safely and injected later, when something else reads it back and builds a string with it. A username containing query syntax is stored correctly with a parameterised insert, and then an administrative report builds a query by concatenating that stored username.</p>
<p>This defeats input-time defences entirely, and it is why remediation belongs at every construction point rather than at the boundary. When reviewing code, the question is never "is this input validated" — it is "is this query parameterised", asked at each place a query is built.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'SQL injection: what to look for and how it is confirmed',
      html: `
<h2>SQL injection: what to look for and how it is confirmed</h2>
<p>SQL injection is the archetype, and understanding how it is <i>detected</i> matters more than memorising syntax — because detection is what you do in an assessment and what your monitoring must catch.</p>

<h3>The three families, by how information returns</h3>
<table>
<thead><tr><th>Family</th><th>How the attacker learns anything</th><th>Speed</th></tr></thead>
<tbody>
<tr><td><b>In-band</b></td><td>Results or database errors appear in the response</td><td>Fast</td></tr>
<tr><td><b>Blind — boolean</b></td><td>The page differs between a true and a false condition</td><td>Slow; roughly one bit per request</td></tr>
<tr><td><b>Blind — time-based</b></td><td>The response is delayed when a condition holds</td><td>Slowest, and works when nothing else does</td></tr>
<tr><td><b>Out-of-band</b></td><td>The database makes an outbound request the attacker observes</td><td>Fast, where egress permits it</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Why suppressing errors is not a fix</h4>
<p>A common remediation attempt is to hide database errors. It removes the in-band channel and leaves the vulnerability entirely intact: boolean and time-based techniques need no error message at all, only a difference in behaviour, and the time-based variant needs only that the database can be made to wait.</p>
<p>Suppressing errors in production is correct for other reasons — it is squarely within A10 — but presenting it as a fix for injection is wrong and a competent reviewer will say so.</p>
</div>

<h3>How a tester establishes it responsibly</h3>
<p>In an authorised assessment, the objective is to demonstrate the vulnerability with the least possible impact. The method is differential:</p>
<ol>
<li>Find an input that influences a query. A parameter whose value changes what is returned is a candidate.</li>
<li>Establish that the input is being <b>parsed as syntax rather than treated as a value</b> — by submitting something syntactically significant and observing a change in behaviour that a mere value could not cause.</li>
<li>Confirm with a logically equivalent pair: one condition that must be true and one that must be false, observing that the application distinguishes them. This is the step that makes the finding undeniable without extracting anything.</li>
<li>Establish impact minimally — the current database user, the database name, one row — and stop. Module 13's principle applies: prove and halt.</li>
</ol>
<p>Note what is absent from that list: dumping tables. The schema and one row establish impact. Extracting a customer database into your own notes creates a breach you are now responsible for.</p>

<h3>What actually fixes it</h3>
<ol>
<li><b>Parameterised queries or prepared statements</b>, everywhere, with no exceptions. The structure is sent separately from the values and the engine never reparses them.</li>
<li><b>An allowlist for structural elements</b>, because parameters cannot bind identifiers. A sort column or table name supplied by the user must be mapped against a fixed set of permitted values — not escaped, mapped.</li>
<li><b>Least privilege on the database account</b>, which is the layer from module 10 that decides blast radius. An account that cannot read the users table cannot be made to.</li>
<li><b>Stored procedures only if they do not themselves concatenate.</b> A procedure that builds dynamic SQL internally is exactly as vulnerable and harder to review.</li>
<li><b>A WAF as a detection layer, never as the fix.</b> Useful for buying time before a deployment; reporting it as remediation is misleading.</li>
</ol>

<div class="callout warn">
<h4>ORMs reduce the risk and do not remove it</h4>
<p>An ORM parameterises by default, which is why injection fell in the Top 10. It stops being safe the moment you use the escape hatch — raw query methods, raw fragments inside a query builder, dynamic ordering built from a request parameter.</p>
<p>When reviewing a codebase that uses an ORM, search for the raw-query functions by name. That short list of call sites is where the injection will be, and reviewing twenty call sites is tractable in a way that reviewing the whole application is not.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Command, template and the rest of the family',
      html: `
<h2>Command, template and the rest of the family</h2>

<h3>OS command injection</h3>
<p>The application invokes a system command and includes user input in it. The severity is immediate and maximal: the result is code execution as the application's user, with no further steps needed.</p>
<p>The root cause is almost always the use of an API that spawns a shell. When a shell is involved, the shell's metacharacters are in play, and there are many of them across different shells. The fix is to <b>not use a shell</b>: call the executable directly with an argument array, so the operating system passes arguments to the process without any intermediate parsing. Every mainstream language offers both forms, and the dangerous one is usually the more convenient.</p>
<p>Where a shell genuinely cannot be avoided, the input must be mapped against an allowlist of permitted values, not escaped. Escaping shell input correctly is difficult, differs between shells, and has a long history of bypasses.</p>

<div class="callout">
<h4>Where command injection hides</h4>
<p>Rarely in an obvious "run command" feature. Usually in a wrapper around a command-line utility: image conversion, PDF generation, archive extraction, video transcoding, DNS lookup tools, network diagnostics, document conversion, and anything invoking a format-conversion binary.</p>
<p>When assessing an application, the question is: <b>what does this feature shell out to?</b> A thumbnail generator and a PDF export are the two most reliable places to look, because both typically wrap an external tool and both accept user-supplied files or parameters.</p>
</div>

<h3>Server-side template injection</h3>
<p>Template engines are designed to evaluate expressions — that is their function. The vulnerability arises when user input is placed <i>into the template</i> rather than passed to it as a variable.</p>
<p>The distinction is subtle in code and total in consequence. Passing a value to a template is safe and is what templates are for. Building the template string itself from user input hands the user an expression evaluator, and because template engines generally expose object and class machinery, that usually escalates to code execution.</p>
<p>It appears most often in features that let users customise output: email templates, report headers, notification formats, document generation, and anywhere a product offers "custom templates" as a feature. In those cases the application is deliberately evaluating user-supplied templates, and the correct answer is a <b>sandboxed engine with a restricted expression set</b>, not filtering.</p>

<h3>NoSQL and type confusion</h3>
<p>Document databases accept query objects rather than strings, which removes classic string injection and introduces a different problem: if request data is used to build the query object, an attacker who controls the <i>type</i> of a value controls the query's semantics. A field that the developer expects to be a string arriving as a structured object can change a comparison into a different operator entirely.</p>
<p>The defence is schema validation that enforces types strictly before data reaches the query layer, and never spreading raw request bodies into query objects. This is a type-safety problem more than a string-escaping one, which is why it survives in codebases that have eliminated SQL injection.</p>

<h3>LDAP and XPath</h3>
<p>Both assemble filters from strings, and both have the same remedy: use a parameterised API where the platform offers one, and otherwise map input against an allowlist. LDAP injection is particularly worth attention because directory servers hold the organisational structure from module 15, and an injection into an authentication filter can sometimes alter the logic of the authentication decision itself.</p>

<div class="callout warn">
<h4>The review heuristic for all of them</h4>
<p>Search the codebase for string construction immediately adjacent to an interpreter call. Concatenation, interpolation, format strings and template assembly, in the same expression as a query, command, filter or render call.</p>
<p>That pattern is mechanical, greppable, and finds nearly every instance of this entire module's subject matter. It is also what static analysis tools look for, which is why SAST is genuinely effective against injection and poor against access control — the pattern is local and syntactic rather than semantic and distributed.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Detecting injection from the defender\'s side',
      html: `
<h2>Detecting injection from the defender's side</h2>
<p>You will spend phase 3 writing detections. Injection is a good case study because the naive approach fails in an instructive way.</p>

<h3>Why signature matching underperforms</h3>
<p>The obvious detection is to match known-hostile strings in request parameters. It catches automated scanners and the least skilled manual attempts, and it fails against anything else, for structural reasons:</p>
<ul>
<li><b>Encoding variety.</b> The same logical payload has many representations — URL encoding at several depths, character set differences, comment insertion, case variation, equivalent syntax. A signature matches a representation, not a meaning.</li>
<li><b>Legitimate traffic contains the same tokens.</b> A search box receives quotes, a forum receives SQL keywords, a developer tool receives script tags. Tight signatures produce constant false positives on exactly the fields most likely to be attacked.</li>
<li><b>Blind techniques do not need hostile-looking input.</b> A boolean test can consist of ordinary characters in an ordinary pattern.</li>
</ul>
<p>This is the Pyramid of Pain from module 8 applied to application security: a payload signature is an artefact near the bottom, cheap for the attacker to change.</p>

<div class="callout">
<h4>What actually detects it</h4>
<p><b>Database-side detection.</b> Query logs are far better ground than request logs, because the attack must eventually reach the database and the evidence there is semantic rather than syntactic. Alert on query <i>patterns</i> the application never generates: unexpected table references from a given application account, queries containing comparisons of constants, bulk reads at volumes outside the normal profile, and syntax errors — which the application should never produce, because its own queries are fixed and tested.</p>
<p><b>Database errors are the single highest-signal indicator.</b> A correctly functioning application produces zero SQL syntax errors. Any syntax error from an application database account is either a serious bug or an injection attempt, and in both cases someone should look.</p>
<p><b>Behavioural signals at the application.</b> A sharp rise in requests to one endpoint with one parameter varying, many requests whose responses differ only slightly, consistent response-time differences on one parameter, and error-rate increases confined to a single input.</p>
<p><b>Egress monitoring.</b> Out-of-band techniques require the database to make an outbound request. A database server initiating DNS lookups or HTTP requests to an external host is almost never legitimate, and it is a cheap, high-fidelity detection.</p>
</div>

<h3>Response, in order</h3>
<p>If injection against a production application is confirmed, the sequence matters:</p>
<ol>
<li><b>Determine what the database account could reach.</b> This bounds the incident, and it is why the least-privilege work from module 10 pays off at exactly this moment.</li>
<li><b>Review query logs for the period</b>, if they exist, to establish what was actually accessed. If they do not exist, you cannot scope it — which is A09 producing an unbounded incident, as module 1 predicted.</li>
<li><b>Block the specific path</b> at the edge as an immediate measure, while understanding this is containment rather than remediation.</li>
<li><b>Fix the construction point</b>, and then audit every other construction point in the codebase, because a developer who concatenated once concatenated elsewhere.</li>
<li><b>Rotate anything the database held</b> — credentials, tokens, keys, session material.</li>
<li><b>Assume data accessible to that account was accessed</b> unless logs establish otherwise. This is the notification-scoping decision, and it is made on evidence or on assumption.</li>
</ol>

<div class="callout warn">
<h4>The finding that bounds all of this</h4>
<p>Before any of the above, the single most useful preventative question is the one from module 10: what privileges does the application's database account actually hold?</p>
<p>An injection against an account restricted to reading three tables is a contained incident with a bounded notification. The same injection against an account with administrative rights is a full database compromise, possibly with filesystem access. The vulnerability is identical; the incident is not, and the difference was decided months earlier by someone writing a grant statement.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm17q1', type: 'mcq',
        stem: 'What single statement best describes the mechanism behind every injection vulnerability?',
        options: [
          { t: 'Data crosses into the instruction channel, so the interpreter cannot distinguish developer-written syntax from user-supplied content', correct: true, why: 'Every remediation follows from this: keep the channels separate so the question of whether the data is safe never arises.' },
          { t: 'User input is not sufficiently filtered before use', why: 'Filtering is a weak and context-dependent mitigation. The mechanism is channel confusion.' },
          { t: 'The application grants excessive privileges to the interpreter', why: 'Privilege determines impact, not whether the injection occurs.' },
          { t: 'Input validation occurs on the client rather than the server', why: 'A separate flaw. Injection occurs even with thorough server-side validation if construction is by concatenation.' }
        ],
        explain: 'Parameterised queries, argument arrays and context-aware output encoding all do the same thing: tell the interpreter structurally which part is instruction.'
      },
      {
        id: 'm17q2', type: 'mcq',
        stem: 'A username is stored with a parameterised insert and later used to build an administrative report query by concatenation. What is this called, and what does it defeat?',
        options: [
          { t: 'Second-order injection, which defeats input-time defences entirely', correct: true, why: 'The data was safely stored and injected later at a different construction point, which is why remediation belongs at every construction point rather than at the boundary.' },
          { t: 'Blind injection, because no error is returned', why: 'Blindness concerns how information returns, not when the injection occurs.' },
          { t: 'Out-of-band injection, because the payload travels through storage', why: 'Out-of-band refers to the database making an outbound network request.' },
          { t: 'Type confusion injection, because the stored value changes type', why: 'The type is unchanged; the construction method is the problem.' }
        ],
        explain: 'When reviewing code, the question is never "is this input validated" but "is this query parameterised", asked at each construction point.'
      },
      {
        id: 'm17q3', type: 'mcq',
        stem: 'A team removes database error messages from responses and reports the SQL injection as remediated. What is wrong?',
        options: [
          { t: 'Boolean and time-based techniques require no error message, only a behavioural difference, so the vulnerability is fully intact', correct: true, why: 'Suppressing errors removes one information channel. The time-based variant needs only that the database can be made to wait.' },
          { t: 'Nothing — removing error disclosure is a recognised remediation', why: 'It is correct practice for other reasons and is not a fix for injection.' },
          { t: 'Error suppression breaks the application\'s own error handling', why: 'It can be implemented without doing so.' },
          { t: 'It only works for in-band injection on MySQL', why: 'Error suppression is engine-independent; the issue is that it addresses only one channel.' }
        ],
        explain: 'Suppress errors because of A10, not as an injection fix. Presenting it as remediation is misleading and a reviewer will say so.'
      },
      {
        id: 'm17q4', type: 'multi',
        stem: 'Which measures genuinely remediate SQL injection? Select all that apply.',
        options: [
          { t: 'Parameterised queries or prepared statements at every construction point', correct: true, why: 'Structure and values travel separately and the engine never reparses the values.' },
          { t: 'Mapping user-supplied identifiers such as sort columns against a fixed allowlist', correct: true, why: 'Parameters cannot bind identifiers, so structural elements must be mapped — not escaped.' },
          { t: 'Restricting the database account to the minimum tables and operations required', correct: true, why: 'This bounds impact rather than preventing the injection, and it is what turns a full compromise into a contained one.' },
          { t: 'Deploying a web application firewall in front of the application', why: 'A detection and delay layer. Useful before a deployment lands, never the remediation.' }
        ],
        explain: 'Stored procedures count only if they do not themselves build dynamic SQL internally.'
      },
      {
        id: 'm17q5', type: 'mcq',
        stem: 'When reviewing an application that uses an ORM, where is injection most likely to be found?',
        options: [
          { t: 'At the ORM\'s raw-query escape hatches and dynamically built fragments such as ordering clauses', correct: true, why: 'The ORM parameterises by default. Searching for the raw-query functions by name reduces the review to a tractable list of call sites.' },
          { t: 'In the ORM\'s own generated queries, which are frequently unsafe', why: 'Generated queries are parameterised. That is why injection fell in the Top 10.' },
          { t: 'In the database migration scripts', why: 'Migrations generally take no user input.' },
          { t: 'Nowhere — an ORM eliminates injection entirely', why: 'It reduces it substantially and does not eliminate it.' }
        ],
        explain: 'Twenty call sites is reviewable. The whole application is not. Finding the escape hatches is the leverage.'
      },
      {
        id: 'm17q6', type: 'mcq',
        stem: 'What is the correct primary defence against OS command injection?',
        options: [
          { t: 'Do not invoke a shell — call the executable directly with an argument array so the OS passes arguments without parsing', correct: true, why: 'Without a shell, shell metacharacters have no meaning. Every mainstream language offers both forms, and the dangerous one is usually more convenient.' },
          { t: 'Escape shell metacharacters before including the input', why: 'Correct escaping is difficult, differs between shells, and has a long history of bypasses. It is the fallback, not the defence.' },
          { t: 'Run the command as an unprivileged user', why: 'Limits impact without preventing execution.' },
          { t: 'Validate that the input contains only alphanumeric characters', why: 'A useful allowlist where applicable, and it constrains functionality rather than fixing the construction.' }
        ],
        explain: 'Where a shell truly cannot be avoided, map input against an allowlist of permitted values rather than attempting to escape it.'
      },
      {
        id: 'm17q7', type: 'mcq',
        stem: 'What distinguishes safe from unsafe use of a template engine?',
        options: [
          { t: 'Passing user input to a template as a variable is safe; building the template string itself from user input hands the user an expression evaluator', correct: true, why: 'Evaluating expressions is the engine\'s purpose. The flaw is placing input into the template rather than into its data.' },
          { t: 'Templates are safe only when precompiled at build time', why: 'Runtime compilation of developer-written templates is fine. The source of the template text is what matters.' },
          { t: 'Templates are safe provided HTML output encoding is enabled', why: 'Output encoding addresses XSS in rendered output, not evaluation of the template source.' },
          { t: 'Templates are safe when the engine is configured for strict mode', why: 'Strictness settings do not prevent evaluation of attacker-supplied template text.' }
        ],
        explain: 'Where users genuinely must supply templates, the answer is a sandboxed engine with a restricted expression set, not filtering.'
      },
      {
        id: 'm17q8', type: 'fill',
        stem: 'Name the single highest-signal database-side indicator of injection attempts, which a correctly functioning application should never produce.',
        accept: ['s(ql)?\\s*(syntax\\s*)?error', 'syntax\\s*error', 'query\\s*error', 'database\\s*error'],
        answerShown: 'SQL syntax errors from the application account',
        placeholder: 'two words',
        explain: 'An application\'s own queries are fixed and tested, so any syntax error is a serious bug or an attack. Both warrant a look.'
      },
      {
        id: 'm17q9', type: 'mcq',
        stem: 'Why does signature-based detection of injection payloads underperform?',
        options: [
          { t: 'A signature matches a representation rather than a meaning, and the same logical payload has many encodings while legitimate traffic contains the same tokens', correct: true, why: 'This is the Pyramid of Pain applied to application security: a payload signature is a cheap artefact to change, and tight signatures produce false positives on exactly the fields most likely to be attacked.' },
          { t: 'Because web application firewalls cannot inspect encrypted traffic', why: 'A WAF terminates TLS and inspects plaintext.' },
          { t: 'Because signatures can only match GET parameters', why: 'They match request bodies and headers too.' },
          { t: 'Because attackers always use custom tooling with novel payloads', why: 'Many do not, which is why signatures catch scanners. The limitation is structural rather than about attacker skill.' }
        ],
        explain: 'Database-side query-pattern detection is far better ground, because the evidence there is semantic rather than syntactic.'
      },
      {
        id: 'm17q10', type: 'mcq',
        stem: 'Injection is confirmed in a production application. What determines whether this is a contained incident or a full database compromise?',
        options: [
          { t: 'The privileges held by the application\'s database account', correct: true, why: 'The vulnerability is identical in both cases. The difference in incident severity was decided months earlier by whoever wrote the grant statement.' },
          { t: 'Whether the injection was in-band or blind', why: 'That affects attacker speed, not the reachable scope.' },
          { t: 'Whether a web application firewall was deployed', why: 'It may have slowed discovery; it does not bound what the account can reach.' },
          { t: 'Whether the database was encrypted at rest', why: 'Encryption at rest protects against disk theft. A query from an authorised account returns plaintext.' }
        ],
        explain: 'Establish the account\'s reach first — it bounds the incident and therefore the notification decision.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: find it, fix it, then detect it',
    html: `
<p>Three parts, on applications you run yourself: a deliberately vulnerable target in your lab, and a small application you write. The third part is the one most people skip and the one that transfers to phase 3.</p>

<h3>Part 1 — Identify the construction points by reading code</h3>
<p>Take any open-source web application and grep for the pattern from lesson three: string construction adjacent to an interpreter call. Concatenation or interpolation in the same expression as a query, command, filter or render call.</p>
<p>Produce a list of every match and classify each: safe because the inputs are not user-controlled, safe because the value is mapped against an allowlist, or a candidate. Then trace one candidate backwards to establish whether user input genuinely reaches it.</p>
<p>That trace — from construction point back to request parameter — is the core skill of code review for injection, and doing it once properly is worth more than reading about it repeatedly.</p>

<h3>Part 2 — Write the vulnerability, then fix it</h3>
<p>Write a tiny application of your own — thirty lines, a local SQLite database, one search endpoint — that builds its query by concatenation. Confirm you can influence the query structure.</p>
<p>Then fix it three ways and observe what each changes:</p>
<ol>
<li>Parameterise the query. Confirm the same input is now treated as a literal value.</li>
<li>Add a user-supplied sort column, which parameters cannot bind. Implement it with an allowlist map and note why escaping would not have been sufficient.</li>
<li>Restrict the database account's privileges and retest. Observe that the injection, if you reintroduce it, now reaches far less.</li>
</ol>
<p>Writing the bug yourself is the fastest way to stop writing it accidentally, and doing the fix three ways shows which layer does what.</p>

<h3>Part 3 — Detect it</h3>
<p>Enable query logging on your database. Then, against your own vulnerable version, generate both normal traffic and injection attempts.</p>
<p>Now write the detection logic as though for a SIEM rule:</p>
<ul>
<li>What distinguishes the attack queries from the application's normal queries, at the database rather than in the request?</li>
<li>Does the application generate any syntax errors in normal operation? Establish the baseline.</li>
<li>What is the normal row-count profile for each query, and what would an exfiltration attempt look like against it?</li>
<li>Write the rule in plain language with its expected false positive sources named.</li>
</ul>
<p>Keep this. It becomes a Sigma rule in module 32, and having derived it from observed traffic rather than from a template is what makes it tuned rather than generic.</p>

<div class="callout bad">
<h4>Scope</h4>
<p>Everything here runs on your own machine against your own code and your own lab targets. Testing any of it against an application you do not own and have no written authorisation to test is unauthorised access, as module 13 set out — and a single probe is sufficient to constitute it.</p>
</div>
`
  }
};
