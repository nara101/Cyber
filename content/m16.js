export default {
  id: 'm16',
  title: 'OWASP Top 10:2025, end to end',
  intro: 'The Top 10 is an awareness document, not a checklist and not a standard. Read as a map of where application security actually fails, and of what changed since 2021, it is the most useful single page in the field.',
  lessons: [
    {
      id: 'l1',
      title: 'What the list is, and what it is not',
      html: `
<h2>What the list is, and what it is not</h2>
<p>The OWASP Top 10 ranks the most critical categories of web application security risk, drawn from data contributed across hundreds of organisations and hundreds of thousands of applications, plus a community survey for risks the data cannot yet see.</p>

<h3>The 2025 list</h3>
<table>
<thead><tr><th>Rank</th><th>Category</th><th>Change from 2021</th></tr></thead>
<tbody>
<tr><td><b>A01</b></td><td>Broken Access Control</td><td>Remains first; SSRF folded in</td></tr>
<tr><td><b>A02</b></td><td>Security Misconfiguration</td><td>Up from A05</td></tr>
<tr><td><b>A03</b></td><td>Software Supply Chain Failures</td><td>Broadened from "Vulnerable and Outdated Components"</td></tr>
<tr><td><b>A04</b></td><td>Cryptographic Failures</td><td>Down from A02</td></tr>
<tr><td><b>A05</b></td><td>Injection</td><td>Down from A03</td></tr>
<tr><td><b>A06</b></td><td>Insecure Design</td><td>Down from A04</td></tr>
<tr><td><b>A07</b></td><td>Authentication Failures</td><td>Approximately stable</td></tr>
<tr><td><b>A08</b></td><td>Software or Data Integrity Failures</td><td>Approximately stable</td></tr>
<tr><td><b>A09</b></td><td>Security Logging and Alerting Failures</td><td>Renamed from "Monitoring"</td></tr>
<tr><td><b>A10</b></td><td>Mishandling of Exceptional Conditions</td><td>New entry</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>Check the current published edition before you cite it</h4>
<p>The Top 10 is revised on a multi-year cycle and the 2025 edition went through a public release candidate period during which ordering and category names were still subject to change. Before quoting a rank or an exact title in a report, confirm it against <code>owasp.org</code> directly.</p>
<p>This is not pedantry. Citing A05 for Injection in a report when the published edition numbers it differently signals that you learned the list from a course rather than from the source, and a reviewer will notice.</p>
</div>

<h3>Reading the movements</h3>
<p>The ranking changes are more informative than the ranking itself, because they describe what the industry fixed and what it did not.</p>
<ul>
<li><b>Injection fell.</b> Not because injection stopped existing, but because frameworks made the safe path the default. An ORM that parameterises queries without the developer thinking about it removes the mistake structurally — which is exactly the secure-by-design argument from module 10, visible in the data.</li>
<li><b>Misconfiguration rose.</b> Infrastructure as code, container orchestration and dozens of SaaS consoles multiplied the number of settings that can be wrong, and the number of people able to change one.</li>
<li><b>Supply chain broadened.</b> The 2021 category was about running outdated components. The 2025 category covers the whole dependency pipeline — build systems, package registries, update channels, the integrity of what you ship.</li>
<li><b>Exceptional conditions entered.</b> Recognition that error handling is a security surface in its own right, covered in lesson four.</li>
<li><b>SSRF was absorbed into access control.</b> Analytically correct: a server-side request forgery is the server being persuaded to access a resource on an attacker's behalf, which is an authorisation failure.</li>
</ul>

<div class="callout">
<h4>Three things the Top 10 is not</h4>
<p><b>Not a checklist.</b> Covering all ten categories does not make an application secure, and the document says so itself.</p>
<p><b>Not a compliance standard.</b> For that, OWASP publishes the Application Security Verification Standard, which is testable, levelled and far more detailed. If someone asks for "OWASP compliance", what they want is ASVS.</p>
<p><b>Not a frequency ranking.</b> It is a risk ranking combining incidence, exploitability and impact. A category can rank highly on severity despite being less common.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Access control, misconfiguration and supply chain — the top three',
      html: `
<h2>Access control, misconfiguration and supply chain — the top three</h2>
<p>These three account for a disproportionate share of real incidents. Each gets a full module later; this lesson is the structural view.</p>

<h3>A01 — Broken Access Control</h3>
<p>The user is authenticated correctly and the application fails to check whether <i>this</i> user may act on <i>that</i> resource. Module 1 introduced it; module 18 covers it properly.</p>
<p>Its forms: object-level failures where an identifier can be changed to reference someone else's record; function-level failures where an administrative endpoint checks only that you are logged in; forced browsing to pages that are hidden rather than protected; and the newly folded-in server-side request forgery, where the application fetches a URL the attacker supplied.</p>
<p>Why it stays at the top: access control is <i>business logic</i>. No framework can know that invoice 4822 belongs to customer 391 — only your code knows that, so only your code can check it, and a scanner cannot tell a correct authorisation decision from a missing one. It is the category least amenable to tooling and most dependent on design.</p>

<div class="callout">
<h4>The structural fix</h4>
<p>Deny by default, and enforce at a single layer every request passes through — middleware, a policy engine, a query filter applied at the data layer. Per-controller checks are forgotten in the next feature.</p>
<p>The strongest pattern is to make the unsafe query impossible to write: a data access layer that requires a tenant or owner scope as a mandatory argument cannot be called without one. That is secure by design rather than secure by vigilance.</p>
</div>

<h3>A02 — Security Misconfiguration</h3>
<p>Default credentials, unnecessary features enabled, verbose errors reaching users, permissive cloud storage, missing hardening, administrative interfaces exposed. Module 12 covered hardening; the reason this category rose is scale.</p>
<p>A modern deployment has configuration in the application, the framework, the container, the orchestrator, the cloud provider, the CDN, the identity provider and a dozen SaaS consoles. Each has defaults, each can be changed by someone, and a single permissive value in any of them can expose everything. The number of ways to be wrong grew faster than the number of people checking.</p>

<h3>A03 — Software Supply Chain Failures</h3>
<p>Every dependency runs with your application's privileges, and your application has far more dependencies than its authors believe — a typical project's transitive tree is in the hundreds or thousands of packages.</p>
<p>The category now covers more than outdated versions: compromised maintainer accounts publishing malicious releases, typosquatted package names, dependency confusion where an internal package name is claimed on a public registry, compromised build systems, and malicious code injected into an update channel so that the signed artefact is itself malicious.</p>
<p>Module 23 covers it in depth. The short version of the defence: pin versions with a lockfile, verify integrity, generate and actually query an SBOM, minimise the dependency count, and verify provenance for anything you ship.</p>

<div class="callout warn">
<h4>The uncomfortable arithmetic</h4>
<p>A project with 1,200 transitive dependencies has 1,200 maintainer accounts whose compromise affects you, and the great majority are volunteers with no security obligation to you whatsoever.</p>
<p>This is not an argument for paranoia; it is an argument for knowing the number. Run the command that counts your dependency tree. Most developers have never looked, and the figure changes how you think about the category.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Cryptography, injection, design and authentication',
      html: `
<h2>Cryptography, injection, design and authentication</h2>

<h3>A04 — Cryptographic Failures</h3>
<p>Module 4 covered the mechanics. As a Top 10 category the failures cluster predictably: sensitive data transmitted or stored in clear, weak or obsolete algorithms, a general-purpose hash used for passwords, hardcoded or poorly managed keys, missing integrity so ciphertext can be tampered with, and randomness from a non-cryptographic source.</p>
<p>The question that frames it correctly is not "are we using encryption". It is <b>which data, in which state, protected against whom, with keys held by whom</b>. An encrypted database whose key sits in an environment variable readable by every process on the host is protected against disk theft and nothing else — which may be exactly the threat you meant to address, and should be stated that way rather than described as "the data is encrypted".</p>

<h3>A05 — Injection</h3>
<p>Untrusted input is interpreted as code or command by a downstream interpreter. SQL is the famous case; the category also covers OS command injection, LDAP, XPath, NoSQL query injection, server-side template injection, expression language injection, and cross-site scripting — which is injection into the browser's HTML and JavaScript interpreter.</p>
<p>The unifying mechanism is a <b>confusion between data and instruction</b>. The fix is therefore always structural rather than filtering: keep the data on a separate channel from the instruction so the interpreter can never reinterpret one as the other. Parameterised queries. Avoiding shell invocation. Context-correct output encoding. Templates that cannot evaluate user input as an expression.</p>

<div class="callout bad">
<h4>Why input sanitisation is the wrong primary answer</h4>
<p>Sanitisation means attempting to remove dangerous content from input. It fails for a structural reason: "dangerous" depends on where the data ends up, and the same string is harmless in a database field, hostile in HTML, differently hostile in a JavaScript context, and differently again in a shell command.</p>
<p>Sanitising at input means guessing every future destination. Encoding at output means knowing the one destination in front of you. Validation at input is still worthwhile — reject what cannot be legitimate — but as a correctness control, not as the defence against injection.</p>
<p>If a remediation recommendation says "sanitise user input" and nothing else, it is not a remediation recommendation.</p>
</div>

<h3>A06 — Insecure Design</h3>
<p>The category that is not about implementation. A password reset that verifies identity with a security question is correctly implemented and insecurely designed. An e-commerce flow that trusts a client-supplied price has no bug in its code. A feature that allows unlimited free-trial signups per email domain works as specified.</p>
<p>The remedy is the practice from module 7 — threat modelling at design time, abuse cases alongside use cases, and security requirements written into the specification. The reason it exists as a separate category is to make the point that <i>you cannot test your way out of a design flaw</i>. No amount of penetration testing fixes an architecture that trusts the client.</p>

<h3>A07 — Authentication Failures</h3>
<p>Credential stuffing permitted by the absence of rate limiting, weak or default passwords accepted, insecure recovery flows, session identifiers that do not rotate on login, tokens that do not expire, MFA that can be skipped.</p>
<p>Module 5 covered the protocols and module 19 covers the attacks. The two points worth repeating: the recovery path is usually the weakest authentication path and is almost never hardened; and the modern failure is less about defeating authentication than about stealing what authentication produces.</p>
`
    },
    {
      id: 'l4',
      title: 'Integrity, logging, exceptional conditions — and how to test the list',
      html: `
<h2>Integrity, logging, exceptional conditions — and how to test the list</h2>

<h3>A08 — Software or Data Integrity Failures</h3>
<p>Trusting data or code whose integrity was never verified. Unsigned updates. Deserialisation of untrusted objects, which hands an attacker control over object construction and frequently over execution — module 21. CI/CD pipelines that accept unverified input. Client-side assets loaded without subresource integrity, as in module 6.</p>
<p>The question to ask of any trusted input: <b>what, cryptographically, establishes that this is what we think it is?</b> For a great many pipelines the honest answer is "it came from the expected URL", which is a statement about routing, not about integrity.</p>

<h3>A09 — Security Logging and Alerting Failures</h3>
<p>The category that causes no breach and makes every breach unbounded. Module 1 established why: without reliable logs you cannot scope an incident, so disclosure must assume the worst case. Module 12 covered what to collect.</p>
<p>The rename from "Monitoring" to "Alerting" is deliberate and worth noting. Collecting logs nobody reads is not detection. The failure being described is the absence of something that interrupts a human when it matters, which is a different and harder problem than ingestion.</p>

<h3>A10 — Mishandling of Exceptional Conditions</h3>
<p>The new entry, and a good one. It covers what happens on the paths nobody designed:</p>
<ul>
<li><b>Fail-open behaviour.</b> The authorisation service times out and the request proceeds. Module 10 named this; it is now a Top 10 category in its own right.</li>
<li><b>Information disclosure through errors.</b> Stack traces revealing file paths, library versions, internal hostnames, query fragments and occasionally credentials.</li>
<li><b>Unhandled states leaving data inconsistent.</b> A payment that succeeded while the order record failed, and the reconciliation logic that an attacker can drive.</li>
<li><b>Differential error behaviour as an oracle.</b> The error itself is the information: different messages, lengths or timings for "no such user" and "wrong password", or the response difference that makes blind injection and padding oracle attacks possible at all.</li>
</ul>
<p>The design principle is the one from module 10: <b>decide what happens when each dependency fails, and make the failure deny rather than permit.</b> Then make the error message the user sees identical regardless of cause, with the diagnostic detail going to the log instead.</p>

<div class="callout">
<h4>Testing the list systematically</h4>
<p>Working through the Top 10 against an application you are authorised to test, the order that produces results fastest:</p>
<ol>
<li><b>Map the application first.</b> Every endpoint, every parameter, every role, every state transition. You cannot test access control without knowing what roles exist and what each should reach.</li>
<li><b>Access control (A01).</b> For every object reference and every privileged function, test it as a lower-privileged user and as no user. This is the highest-yield test in web assessment and it is almost entirely manual.</li>
<li><b>Authentication and session (A07).</b> Registration, login, logout, reset, MFA enrolment, and above all recovery.</li>
<li><b>Injection (A05).</b> Every input that reaches an interpreter, tested with the response-difference method rather than by throwing payloads blindly.</li>
<li><b>Configuration (A02).</b> Headers, error pages, exposed admin paths, default credentials, cloud storage permissions.</li>
<li><b>Integrity, crypto, supply chain, logging (A03, A04, A08, A09).</b> Largely assessed from architecture and configuration review rather than by probing.</li>
<li><b>Design and exceptional conditions (A06, A10).</b> Assessed by reasoning about the workflow and by driving the application into states nobody designed.</li>
</ol>
<p>Notice how much of this is reading and reasoning rather than payload delivery. That proportion is accurate to the real work.</p>
</div>

<div class="callout warn">
<h4>The honest limitation of the whole document</h4>
<p>The Top 10 is derived from data about vulnerabilities that were <i>found</i>, which means it inherits the biases of whatever finds them. Categories that scanners detect well are well represented; business logic flaws, which no scanner detects, are represented mainly through the community survey rather than the data.</p>
<p>So the list under-represents exactly the category it ranks sixth. Keep that in mind when a client asks for "a Top 10 assessment" — the most damaging flaw in their application may be in a category the list structurally cannot see.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm16q1', type: 'mcq',
        stem: 'Why has Broken Access Control remained the top-ranked category?',
        options: [
          { t: 'Access control is business logic that only the application knows, so no framework can supply it and no scanner can distinguish a correct decision from a missing one', correct: true, why: 'Nothing but your code knows that invoice 4822 belongs to customer 391. It is the category least amenable to tooling and most dependent on design.' },
          { t: 'Because most frameworks ship with access control disabled by default', why: 'Frameworks provide authentication and authorisation primitives. The gap is in applying them to the application\'s own objects.' },
          { t: 'Because access control bugs are the easiest to exploit remotely', why: 'Ease of exploitation contributes to ranking but is not why the category persists.' },
          { t: 'Because it absorbed several other categories in the 2025 revision', why: 'SSRF was folded in, which does not explain its position across multiple editions.' }
        ],
        explain: 'The structural fix is deny by default, enforced at a single layer every request passes through — not per-controller checks.'
      },
      {
        id: 'm16q2', type: 'mcq',
        stem: 'Injection fell in the ranking between 2021 and 2025. What does that movement most likely reflect?',
        options: [
          { t: 'Frameworks made the safe path the default, so the mistake is now structurally harder to make', correct: true, why: 'An ORM that parameterises without the developer thinking about it removes the error by design. This is secure-by-design visible in the data.' },
          { t: 'Injection vulnerabilities became harder to detect, so fewer were reported', why: 'Injection remains among the best-detected categories by tooling.' },
          { t: 'Attackers moved away from injection because other techniques pay better', why: 'The list ranks risk in applications, not attacker preference.' },
          { t: 'The category was narrowed by moving cross-site scripting out of it', why: 'XSS has been within the Injection category since 2021.' }
        ],
        explain: 'The movements are more informative than the ranking. They describe what the industry fixed structurally and what it did not.'
      },
      {
        id: 'm16q3', type: 'mcq',
        stem: 'A client asks for an assessment proving "OWASP compliance". What should you tell them?',
        options: [
          { t: 'The Top 10 is an awareness document, not a standard; the testable standard is the Application Security Verification Standard', correct: true, why: 'ASVS is levelled, detailed and verifiable. The Top 10 says of itself that it is not a checklist.' },
          { t: 'That the Top 10 can be assessed as a compliance checklist if each category is marked pass or fail', why: 'Treating it that way produces a document that looks like assurance and is not.' },
          { t: 'That OWASP certification must be obtained from an accredited body', why: 'No such certification scheme exists.' },
          { t: 'That compliance requires covering all ten categories with automated scanning', why: 'Several categories cannot be assessed by scanning at all.' }
        ],
        explain: 'When someone asks for OWASP compliance, what they want is ASVS, and offering it is more useful than accepting the brief as stated.'
      },
      {
        id: 'm16q4', type: 'mcq',
        stem: 'Why is "sanitise user input" an inadequate remediation for injection?',
        options: [
          { t: 'What counts as dangerous depends on the destination, so sanitising at input means guessing every future context the data will reach', correct: true, why: 'The same string is harmless in a database field, hostile in HTML, differently hostile in JavaScript, and differently again in a shell. Encode at output, where the context is known.' },
          { t: 'Because sanitisation libraries are generally unreliable', why: 'Good libraries exist. The problem is the architectural position, not the implementation quality.' },
          { t: 'Because input validation is prohibited by the Top 10', why: 'Input validation is valuable as a correctness control. It is simply not the defence against injection.' },
          { t: 'Because sanitisation degrades application performance', why: 'Performance is not the objection.' }
        ],
        explain: 'Keep data on a separate channel from instruction so the interpreter can never reinterpret one as the other.'
      },
      {
        id: 'm16q5', type: 'mcq',
        stem: 'An e-commerce checkout accepts the item price from the client and charges that amount. Which category does this belong to?',
        options: [
          { t: 'A06 Insecure Design — the code works as specified, and the specification is wrong', correct: true, why: 'There is no implementation bug. The flaw is in a design that treats client-supplied data as authoritative, and no amount of testing fixes it.' },
          { t: 'A05 Injection — untrusted input reaches a sensitive operation', why: 'Nothing is interpreted as code. The value is used exactly as intended, which is the problem.' },
          { t: 'A02 Security Misconfiguration — a setting permits client price control', why: 'No configuration is wrong; the design assigns the client this authority.' },
          { t: 'A04 Cryptographic Failures — the price is not integrity-protected', why: 'Signing a client-controlled price would authenticate a value the client should not be setting at all.' }
        ],
        explain: 'A06 exists to make the point that you cannot test your way out of a design flaw.'
      },
      {
        id: 'm16q6', type: 'multi',
        stem: 'What does A10 Mishandling of Exceptional Conditions cover? Select all that apply.',
        options: [
          { t: 'Fail-open behaviour when a dependency such as an authorisation service times out', correct: true, why: 'Treating no answer as no objection is among the most common access control failures.' },
          { t: 'Stack traces disclosing file paths, library versions and internal hostnames', correct: true, why: 'Diagnostic detail belongs in the log, not in the response.' },
          { t: 'Differential error responses that act as an oracle for an attacker', correct: true, why: 'Response differences in message, length or timing are what make blind injection and padding oracle attacks possible.' },
          { t: 'Exceptions thrown by third-party dependencies with known vulnerabilities', why: 'That is the supply chain category. A10 concerns how exceptional paths behave, not which component raised them.' }
        ],
        explain: 'Decide what happens when each dependency fails, make the failure deny, and make the user-visible error identical regardless of cause.'
      },
      {
        id: 'm16q7', type: 'mcq',
        stem: 'What does the 2025 category name "Software Supply Chain Failures" cover beyond the 2021 "Vulnerable and Outdated Components"?',
        options: [
          { t: 'The whole dependency pipeline — compromised maintainer accounts, typosquatting, dependency confusion, compromised build systems and update channels', correct: true, why: 'The earlier category was about running old versions. The broadened one covers integrity of what you consume and what you ship.' },
          { t: 'Only the addition of container base image scanning', why: 'Images are within scope and are not the extent of the broadening.' },
          { t: 'Hardware supply chain and counterfeit component risk', why: 'The category concerns software supply chain.' },
          { t: 'Nothing substantive — it is a rename of the same scope', why: 'The scope genuinely expanded from version currency to pipeline integrity.' }
        ],
        explain: 'A project with 1,200 transitive dependencies has 1,200 maintainer accounts whose compromise affects it.'
      },
      {
        id: 'm16q8', type: 'fill',
        stem: 'Which OWASP document is the testable, levelled standard that should be used when someone asks for a compliance assessment?',
        accept: ['asvs', 'application\\s*security\\s*verification\\s*standard'],
        answerShown: 'ASVS (Application Security Verification Standard)',
        placeholder: 'an acronym or four words',
        explain: 'The Top 10 raises awareness. ASVS is what you verify against.'
      },
      {
        id: 'm16q9', type: 'order',
        stem: 'Put these assessment steps in the order that produces results fastest against a web application you are authorised to test.',
        items: [
          'Map every endpoint, parameter, role and state transition',
          'Test access control as a lower-privileged user and as no user',
          'Test authentication, session handling and the recovery flow',
          'Test inputs reaching interpreters, using response differences',
          'Review configuration: headers, errors, admin paths, storage permissions',
          'Reason about design flaws and exceptional-condition behaviour'
        ],
        explain: 'You cannot test access control without first knowing what roles exist and what each should reach. Mapping comes first every time.'
      },
      {
        id: 'm16q10', type: 'mcq',
        stem: 'What is the structural limitation of the Top 10 as a data-derived document?',
        options: [
          { t: 'It is built from vulnerabilities that were found, so categories that tooling detects well are over-represented and business logic flaws are under-represented', correct: true, why: 'Insecure Design ranks sixth partly because the data cannot see it — it enters largely through the community survey rather than the contributed data.' },
          { t: 'It is based only on applications owned by OWASP member organisations', why: 'Contributions come from a wide range of organisations.' },
          { t: 'It excludes any vulnerability without an assigned CVE', why: 'The data concerns application weaknesses, most of which have no CVE.' },
          { t: 'It is updated annually, so it always lags by a year', why: 'It is revised on a multi-year cycle, and currency is not the structural limitation described here.' }
        ],
        explain: 'The most damaging flaw in a client application may be in a category the list cannot structurally see.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: map an application against all ten categories',
    html: `
<p>Use your Juice Shop container from module 13, or any deliberately vulnerable application you run yourself. The objective is not to solve challenges — it is to produce a structured assessment, which is a different and more transferable skill.</p>

<h3>Part 1 — Map before you test</h3>
<p>Spend the first hour building the map and nothing else. Produce:</p>
<ul>
<li>Every endpoint, with method and parameters.</li>
<li>Every role the application has, and what each should be able to reach.</li>
<li>Every object type with an identifier in a URL or body.</li>
<li>Every state transition — registration, login, checkout, password change.</li>
</ul>
<p>Read the JavaScript bundle for the API surface, as in module 15. Resist starting to test. The map is what makes the testing systematic, and skipping it is the difference between an assessment and a scavenger hunt.</p>

<h3>Part 2 — The access control matrix</h3>
<p>Build a grid: roles down the side, privileged functions and object references across the top. Fill in what <i>should</i> be permitted. Then test every cell as each role and as an unauthenticated user.</p>
<p>This is tedious, almost entirely manual, and it is the highest-yield activity in web application assessment. Record the result in every cell, including the ones that correctly denied you — those are your coverage statement.</p>

<h3>Part 3 — One category at a time</h3>
<p>Work through the remaining nine in the order from lesson four. For each, write down:</p>
<ul>
<li>What you tested, specifically.</li>
<li>What you found, with evidence.</li>
<li>What you could not test and why.</li>
</ul>
<p>That third line is the one that makes the output honest. Several categories — supply chain, logging, cryptographic key management — cannot be assessed from outside the application at all, and saying so is the correct result rather than a gap in your work.</p>

<h3>Part 4 — The design review</h3>
<p>Close the browser. Using only the map from part 1, reason about the workflows:</p>
<ul>
<li>Which steps trust a value the client supplies?</li>
<li>Which flows can be started, abandoned and resumed in a different order?</li>
<li>Which actions have no rate limit and a cost to the operator?</li>
<li>Which identity checks could be satisfied by someone who is not the account holder?</li>
</ul>
<p>Then compare: did your technical testing find any of these? Usually not, which demonstrates the limitation at the end of lesson four more convincingly than reading about it.</p>

<h3>Part 5 — The write-up</h3>
<p>Produce a two-page document: one paragraph on the most significant finding and what an attacker achieves with it, then findings ranked by impact, then an explicit coverage statement.</p>
<p>Do not organise the findings by Top 10 category. Organise them by impact. The category is metadata you attach to a finding, not a structure for a report — and a report structured by category forces the reader to work out for themselves which item matters most.</p>

<div class="callout bad">
<h4>Scope reminder</h4>
<p>Everything above is performed against an application running on your own machine. Applying any of it to an application you do not own and have no written authorisation to test is unauthorised access, as module 13 set out, regardless of the fact that you are following a curriculum.</p>
</div>
`
  }
};
