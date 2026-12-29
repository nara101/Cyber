export default {
  id: 'm07',
  title: 'Threat modelling',
  intro: 'Threat modelling is the one security activity that pays for itself before a single line of code is written, and the one most teams skip because it has no tool to install. It is four questions asked in order.',
  lessons: [
    {
      id: 'l1',
      title: 'The four questions, and drawing the system',
      html: `
<h2>The four questions, and drawing the system</h2>
<p>Strip away the frameworks and threat modelling is four questions, in this order:</p>
<ol>
<li><b>What are we building?</b></li>
<li><b>What can go wrong?</b></li>
<li><b>What are we going to do about it?</b></li>
<li><b>Did we do a good job?</b></li>
</ol>
<p>Teams fail at step one and then wonder why steps two and three produce nothing. You cannot enumerate threats against a system you cannot draw.</p>

<h3>The diagram that matters</h3>
<p>You need a <b>data flow diagram</b>, not an architecture diagram. The difference is that a DFD follows the data, and data is what attackers are after. Four element types, and that is deliberately all:</p>
<table>
<thead><tr><th>Element</th><th>Is</th><th>Example</th></tr></thead>
<tbody>
<tr><td><b>External entity</b></td><td>Something outside your control that interacts with the system</td><td>User, partner API, payment provider</td></tr>
<tr><td><b>Process</b></td><td>Something that transforms data</td><td>Web server, Lambda function, background worker</td></tr>
<tr><td><b>Data store</b></td><td>Something that holds data at rest</td><td>Database, S3 bucket, cache, log file</td></tr>
<tr><td><b>Data flow</b></td><td>Data moving between any of the above</td><td>HTTPS request, queue message, file write</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Trust boundaries are where the findings live</h4>
<p>Draw a dashed line wherever the level of trust changes: internet to your server, your application to the database, your code to a third-party API, one container to another, user space to kernel, tenant A to tenant B.</p>
<p>Then look only at the flows that cross a boundary. <b>That is where nearly every vulnerability is.</b> A flow entirely inside one trust zone is rarely interesting; a flow crossing a boundary is a place where someone must validate, authenticate, authorise or encrypt — and where someone will have forgotten to.</p>
<p>If your diagram has no trust boundaries on it, you have drawn an architecture diagram and the exercise will produce nothing.</p>
</div>

<h3>Keep it small enough to finish</h3>
<p>The classic failure is attempting to model an entire platform, producing a diagram nobody can read, and abandoning the exercise. Model <b>one feature</b> or <b>one flow</b>: the password reset, the file upload, the payment callback, the admin impersonation feature. An hour on the password reset flow will find more than a week on "the system".</p>
<p>A whiteboard photo is a perfectly good threat model. Tooling is optional and often counterproductive — a model in a specialist tool nobody opens is worth less than a diagram on the wall that gets argued over.</p>

<h3>When to do it</h3>
<p>At design time, which is when changing the answer is cheap. Then again whenever the <i>shape</i> changes: a new trust boundary, a new data store, a new third party, a new authentication path, or a change in who the users are. A refactor that moves no data across no new boundary does not need a new model.</p>
`
    },
    {
      id: 'l2',
      title: 'STRIDE, applied properly',
      html: `
<h2>STRIDE, applied properly</h2>
<p>STRIDE answers question two. It is a prompt list, and its value is that it is <i>exhaustive over a useful dimension</i>: each letter is the violation of one security property, so working through all six is a structured way of being less imaginative than an attacker but more systematic.</p>

<table>
<thead><tr><th>Letter</th><th>Threat</th><th>Property violated</th><th>Typical mitigation</th></tr></thead>
<tbody>
<tr><td><b>S</b></td><td>Spoofing</td><td>Authenticity</td><td>Authentication, MFA, mutual TLS, signatures</td></tr>
<tr><td><b>T</b></td><td>Tampering</td><td>Integrity</td><td>Input validation, AEAD, signatures, access control on stores</td></tr>
<tr><td><b>R</b></td><td>Repudiation</td><td>Non-repudiation</td><td>Audit logs tied to identity, signed records, timestamping</td></tr>
<tr><td><b>I</b></td><td>Information disclosure</td><td>Confidentiality</td><td>Encryption, authorisation, careful error handling</td></tr>
<tr><td><b>D</b></td><td>Denial of service</td><td>Availability</td><td>Rate limiting, quotas, timeouts, autoscaling, circuit breakers</td></tr>
<tr><td><b>E</b></td><td>Elevation of privilege</td><td>Authorisation</td><td>Least privilege, server-side authorisation checks, sandboxing</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Apply it per element, not per system</h4>
<p>"Does this system have spoofing threats?" produces a shrug. "Can an attacker spoof the identity of the worker process that reads this queue?" produces a finding.</p>
<p>Not every letter applies to every element type. External entities can be spoofed and can repudiate, but you cannot tamper with them. Data stores suffer tampering, information disclosure, denial of service and repudiation, but a store does not itself elevate privilege. Processes are the only elements subject to all six. Work element by element and the list shortens fast.</p>
</div>

<h3>A worked example: the password reset flow</h3>
<p>Elements: the user (external entity), the reset endpoint (process), the token store (data store), the email provider (external entity), and the flows between them. Trust boundaries: internet to endpoint, endpoint to store, endpoint to email provider.</p>
<table>
<thead><tr><th>STRIDE</th><th>Threat on this flow</th><th>Control</th></tr></thead>
<tbody>
<tr><td>S</td><td>Request a reset for someone else's account and intercept the link via a poisoned Host header</td><td>Allowlist hostnames; never build URLs from request headers</td></tr>
<tr><td>T</td><td>Modify the token in the link, or the account id alongside it, to reset a different account</td><td>Token is the sole authority and maps server-side to one account id</td></tr>
<tr><td>R</td><td>User denies initiating the reset; no record of which address requested it</td><td>Log request source, time and outcome against the account</td></tr>
<tr><td>I</td><td>The response differs for existing and non-existent accounts, enumerating users</td><td>Identical response and comparable timing in both cases</td></tr>
<tr><td>D</td><td>Flood the endpoint to exhaust the email quota or spam the victim into disabling alerts</td><td>Rate limit per account and per source; cap resets per hour</td></tr>
<tr><td>E</td><td>Reset an administrator's password and inherit their role</td><td>Step-up verification for privileged accounts; alert on privileged resets</td></tr>
</tbody>
</table>
<p>Six letters, one flow, forty minutes, and a list of concrete requirements. Note that two of them — the Host header and the enumeration — are things module 6 told you to expect, which is the point: STRIDE is the structure, your knowledge is the content.</p>

<h3>Other frameworks, and when they are worth it</h3>
<ul>
<li><b>PASTA</b> — seven stages, risk-centric, begins from business objectives. Heavy, and appropriate when you need to justify security spend to people who do not care about STRIDE.</li>
<li><b>LINDDUN</b> — the privacy counterpart: linkability, identifiability, non-repudiation, detectability, disclosure, unawareness, non-compliance. Note that here non-repudiation is a <i>threat</i>, not a goal, because being unable to deny an action is a privacy harm. Use it when the question is GDPR or Indonesia's PDP Law rather than intrusion.</li>
<li><b>Attack trees</b> — a goal at the root, decomposed into alternative paths. Excellent for a specific high-value target ("obtain the signing key") and for showing that the cheapest path is usually not the technical one.</li>
<li><b>Kill chain and ATT&CK</b> — adversary-behaviour models rather than design-analysis tools. They answer "what would an attacker do once inside", which is module 8 and module 32.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Ranking, and the DREAD problem',
      html: `
<h2>Ranking, and the DREAD problem</h2>
<p>A threat model that produces forty findings and no order is a document that will not be acted on. Question three — what are we going to do about it — requires ranking, and ranking is where honest people disagree productively.</p>

<h3>Why DREAD is taught and why it is distrusted</h3>
<p><b>DREAD</b> scores each threat on damage, reproducibility, exploitability, affected users and discoverability, one to ten each. It appears in older material and still appears in exams, so know it.</p>
<p>It also has a well-documented problem: the scores are subjective and the arithmetic hides that. Two experienced engineers routinely produce DREAD totals differing by 40% for the same threat, and averaging five made-up numbers produces a sixth made-up number carrying an unearned appearance of rigour. Microsoft, which popularised it, moved away from it. <b>Discoverability</b> is the worst offender, because scoring a threat as low risk on the grounds that it is hard to find is security through obscurity with a number attached.</p>

<div class="callout warn">
<h4>What to use instead</h4>
<p>A simple two-axis matrix — <b>likelihood</b> against <b>impact</b>, three or five levels each — is less precise-looking and more honest. It forces the real conversation, which is "how likely is this actually", rather than hiding it inside an average.</p>
<p>For vulnerabilities that already exist in deployed software, use CVSS for severity and EPSS for exploitation likelihood, which module 9 covers. For design-stage threats, where there is no CVE and no exploit data, a matrix plus a written rationale beats a score every time. The rationale is the part that survives review.</p>
</div>

<h3>The four responses, and the one that gets misused</h3>
<table>
<thead><tr><th>Response</th><th>Means</th><th>Example</th></tr></thead>
<tbody>
<tr><td><b>Mitigate</b></td><td>Reduce likelihood or impact</td><td>Add the authorisation check; add rate limiting</td></tr>
<tr><td><b>Transfer</b></td><td>Move the consequence to someone else</td><td>Cyber insurance; use a payment provider so you never hold card data</td></tr>
<tr><td><b>Avoid</b></td><td>Do not do the risky thing</td><td>Do not store the data at all; drop the feature</td></tr>
<tr><td><b>Accept</b></td><td>Acknowledge and proceed</td><td>Documented, time-boxed, owned by someone with authority to accept it</td></tr>
</tbody>
</table>
<p>Acceptance is legitimate and necessary — you cannot fix everything, and pretending otherwise produces a backlog instead of a decision. It is also the response most often abused, because "accepted" is frequently what "ignored" is called in writing.</p>
<p>A real acceptance has four parts: who accepted it, on what date, with what justification, and when it will be reviewed. A finding marked accepted with none of those is not accepted. It is unassigned.</p>

<div class="callout">
<h4>Avoidance is underrated</h4>
<p>The strongest control on a data store is not encrypting it. It is not having it. Data you do not collect cannot leak, does not appear in a breach notification, does not need a retention policy, and costs nothing to protect.</p>
<p>When you threat model a feature that stores personal data, ask whether the field is needed at all before designing controls around it. "Do we need the date of birth, or did someone add it to the form in 2019?" is a security question, and it is frequently the highest-impact one in the whole review.</p>
</div>

<h3>Question four: did we do a good job?</h3>
<p>The step everyone skips. Three checks:</p>
<ul>
<li><b>Did each mitigation get built?</b> A threat model whose mitigations never became tickets was a conversation, not a control. Link findings to issues.</li>
<li><b>Does each mitigation have a test?</b> The authorisation check that was added in March is removed in a June refactor unless a test fails when it goes. This is how a threat model becomes durable rather than a snapshot.</li>
<li><b>Did reality agree?</b> When a penetration test or a real incident finds something, go back to the model. Was the threat listed and mis-ranked, or was it not listed at all? The second case tells you something about your process; the first tells you something about your judgement. Both are worth knowing.</li>
</ul>
`
    },
    {
      id: 'l4',
      title: 'Threat modelling your own code',
      html: `
<h2>Threat modelling your own code</h2>
<p>This lesson is about doing it rather than reading about it, because threat modelling is a skill that does not transfer from description. What follows is the method, compressed to what you need at a whiteboard.</p>

<h3>The ninety-minute model</h3>
<p>Pick one feature. Set a timer. You are not producing a document; you are producing a ranked list of requirements.</p>
<ol>
<li><b>Ten minutes.</b> Draw the DFD. Elements, flows, and the dashed trust boundaries. If you argue about where a boundary goes, you have already found something worth knowing.</li>
<li><b>Five minutes.</b> List what an attacker would want from this feature. Money, data, access, disruption, reputation. This stops the exercise drifting into threats nobody has motive for.</li>
<li><b>Forty minutes.</b> Walk every flow that crosses a boundary and apply STRIDE to each end. Write every threat down without filtering; filtering during generation kills generation.</li>
<li><b>Twenty minutes.</b> Rank on likelihood and impact. Decide mitigate, transfer, avoid or accept for each.</li>
<li><b>Fifteen minutes.</b> Turn the mitigations into tickets with acceptance criteria, and note which ones need a test.</li>
</ol>

<div class="callout">
<h4>Assumptions are findings in disguise</h4>
<p>Write down every assumption as you go, in its own list. "We assume the internal network is trusted." "We assume the queue can only be written by our services." "We assume the client sends a valid tenant id."</p>
<p>That list is often more valuable than the threat list, because <b>an assumption is an unverified control</b>. Each one is either true and should be enforced explicitly, or false and is already a vulnerability. Go through them afterwards and mark which you have actually verified. The unverified ones are where your next incident comes from.</p>
</div>

<h3>Recognising the anti-patterns</h3>
<ul>
<li><b>Modelling the diagram instead of the system.</b> If the diagram omits the admin backdoor, the legacy sync job and the support team's direct database access, the model is of an imaginary system. Ask what is not on the diagram.</li>
<li><b>Threats with no attacker.</b> "A malicious insider with root could delete the logs" is true of every system ever built and leads nowhere. Tie threats to a plausible actor with a motive, which module 8 gives you.</li>
<li><b>Mitigation theatre.</b> "We will add monitoring" is not a mitigation for an authorisation flaw. It is a detection for one. Be clear which you are adding, because a detective control leaves the vulnerability in place by design.</li>
<li><b>Stopping at the first control.</b> "We validate input" closes injection and leaves authorisation untouched. Each STRIDE letter needs its own answer.</li>
<li><b>The model nobody revisits.</b> A threat model from eighteen months ago, three architecture changes and one cloud migration later, describes a system that no longer exists.</li>
</ul>

<h3>The three findings you should expect in your own code</h3>
<p>Said bluntly, because every developer has these and recognising them in your own work is the point of the exercise:</p>
<ol>
<li><b>An authorisation check that depends on the caller.</b> Somewhere, a function trusts an id passed to it. Trace who can call it and with what values. This is module 18.</li>
<li><b>A trust boundary you did not know you had.</b> Usually a queue, a webhook, an internal API with no authentication, or a cache reachable by more than you think. Anything that accepts input from "inside" is a boundary if "inside" is larger than one process.</li>
<li><b>A dependency you have never looked at.</b> Every package in your lockfile runs with your privileges. Count them. The number is larger than you expect, and module 23 is about what that means.</li>
</ol>

<div class="callout warn">
<h4>On being wrong</h4>
<p>You will rank something as low risk and be proved wrong. Everyone does. The useful discipline is to write the rationale down <i>at the time</i>, so that when the penetration test finds it you can see which specific assumption failed rather than simply feeling you should have known.</p>
<p>A threat model with rationales is a record of your reasoning that you can audit later. A threat model with scores is a record of numbers you can no longer reconstruct. That is the strongest practical argument for the matrix over DREAD, and it is worth more than any argument about precision.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm07q1', type: 'order',
        stem: 'Put the four threat modelling questions in order.',
        items: [
          'What are we building?',
          'What can go wrong?',
          'What are we going to do about it?',
          'Did we do a good job?'
        ],
        explain: 'Teams that fail at step one get nothing from steps two and three. You cannot enumerate threats against a system you cannot draw.'
      },
      {
        id: 'm07q2', type: 'mcq',
        stem: 'When analysing a data flow diagram, where should you concentrate your attention?',
        options: [
          { t: 'On the flows that cross a trust boundary', correct: true, why: 'A boundary crossing is where someone must validate, authenticate, authorise or encrypt — and where someone forgot to.' },
          { t: 'On the data stores, because that is where the data lives', why: 'Stores matter, but reaching them means crossing a boundary, which is where the control either exists or does not.' },
          { t: 'On the external entities, because they are outside your control', why: 'External entities are context. The flows from them into your system are the analysis.' },
          { t: 'On every element equally, to avoid bias', why: 'Equal attention to unequal risk produces an unreadable model nobody finishes.' }
        ],
        explain: 'A diagram with no trust boundaries drawn on it is an architecture diagram, and the exercise will produce nothing.'
      },
      {
        id: 'm07q3', type: 'mcq',
        stem: 'An application writes audit records to a log file that the application service account can modify. Which STRIDE category does this primarily raise?',
        options: [
          { t: 'Repudiation', correct: true, why: 'If the actor can alter the record of their own actions, the audit trail cannot establish what happened and the action can be denied.' },
          { t: 'Information disclosure', why: 'That would concern who can read the logs, not who can rewrite them.' },
          { t: 'Elevation of privilege', why: 'No privilege boundary is crossed by writing to a file the account already owns.' },
          { t: 'Spoofing', why: 'Spoofing is claiming another identity, which is not what modifying your own audit record does.' }
        ],
        explain: 'Append-only or off-host logging exists precisely so that the subject of a log cannot edit it.'
      },
      {
        id: 'm07q4', type: 'multi',
        stem: 'Which STRIDE categories apply to a data store element? Select all that apply.',
        options: [
          { t: 'Tampering — the stored data is modified without authorisation', correct: true, why: 'Direct modification of data at rest is the classic store threat.' },
          { t: 'Information disclosure — the stored data is read without authorisation', correct: true, why: 'Unauthorised read access to a store is the archetypal confidentiality threat.' },
          { t: 'Denial of service — the store is filled, locked or made unreachable', correct: true, why: 'Exhausting or locking a store denies the processes that depend on it.' },
          { t: 'Elevation of privilege — the store gains rights it should not have', why: 'A store does not act, so it cannot elevate. Elevation applies to processes. Note that repudiation does apply to stores, through log tampering.' }
        ],
        explain: 'Processes are the only element type subject to all six. Working element by element shortens the list quickly.'
      },
      {
        id: 'm07q5', type: 'mcq',
        stem: 'What is the main criticism of DREAD as a ranking method?',
        options: [
          { t: 'The scores are subjective and averaging them produces a number that looks rigorous but is not reproducible between assessors', correct: true, why: 'Two experienced engineers routinely differ by a wide margin on the same threat, and the arithmetic conceals that disagreement rather than surfacing it.' },
          { t: 'It omits impact, considering only likelihood', why: 'Damage and affected users are both impact measures. The problem is subjectivity, not coverage.' },
          { t: 'It cannot be applied at design time', why: 'It can be applied at design time. So can a likelihood and impact matrix, which is simply more honest about its precision.' },
          { t: 'It has been formally withdrawn and may not be referenced', why: 'It is deprecated in practice rather than withdrawn, and still appears in exam material.' }
        ],
        explain: 'Discoverability is the worst component: scoring a threat down because it is hard to find is obscurity with a number attached.'
      },
      {
        id: 'm07q6', type: 'mcq',
        stem: 'A team records a finding as "risk accepted" with no further detail. What is missing?',
        options: [
          { t: 'Who accepted it, on what date, with what justification, and when it will be reviewed', correct: true, why: 'Without those four, there is no accountable decision — the finding is unassigned rather than accepted.' },
          { t: 'A CVSS score for the finding', why: 'Useful context, but CVSS does not make an acceptance accountable.' },
          { t: 'A compensating control, which acceptance always requires', why: 'Acceptance means proceeding without further control. A compensating control would make it mitigation.' },
          { t: 'Nothing — acceptance is a complete response on its own', why: 'As a decision it is legitimate. As a record with no owner, date or review it is indistinguishable from being ignored.' }
        ],
        explain: 'Acceptance is the response most often abused, because it is what "ignored" is called in writing.'
      },
      {
        id: 'm07q7', type: 'mcq',
        stem: 'In LINDDUN, non-repudiation is treated as a threat rather than a goal. Why?',
        options: [
          { t: 'Because being unable to deny an action is a privacy harm when the subject is a person rather than a party to a transaction', correct: true, why: 'LINDDUN models privacy. Undeniable records of an individual\'s behaviour can expose them, for example whistleblowers or users of sensitive services.' },
          { t: 'Because non-repudiation requires cryptography that LINDDUN considers unreliable', why: 'The framework makes no such claim about the mechanism.' },
          { t: 'Because LINDDUN applies only to systems with no authentication', why: 'It applies to any system processing personal data.' },
          { t: 'Because GDPR prohibits non-repudiation controls', why: 'No such prohibition exists. The framework reframes the property, not the law.' }
        ],
        explain: 'Security and privacy goals genuinely conflict here. Knowing where they conflict is more useful than assuming they align.'
      },
      {
        id: 'm07q8', type: 'fill',
        stem: 'What should you draw on a data flow diagram wherever the level of trust changes?',
        accept: ['trust\\s*bound', 'bound'],
        answerShown: 'A trust boundary',
        placeholder: 'two words',
        explain: 'Internet to server, application to database, your code to a third party, tenant to tenant.'
      },
      {
        id: 'm07q9', type: 'mcq',
        stem: 'A threat model lists "we will add monitoring" as the mitigation for a missing authorisation check. What is wrong with this?',
        options: [
          { t: 'Monitoring is a detective control, so the vulnerability remains fully exploitable by design', correct: true, why: 'Detection tells you it happened. The authorisation flaw is unaddressed and the attack still succeeds.' },
          { t: 'Monitoring is too expensive to be a proportionate response', why: 'Cost is not the issue. Category is.' },
          { t: 'Nothing — monitoring is an accepted mitigation for authorisation flaws', why: 'It is a useful addition and never a substitute for the check itself.' },
          { t: 'Monitoring would generate too many false positives to be useful', why: 'Possibly, but the defect is confusing detection with prevention.' }
        ],
        explain: 'Be explicit about whether you are adding prevention or detection. Calling detection a fix is mitigation theatre.'
      },
      {
        id: 'm07q10', type: 'mcq',
        stem: 'Which response to a threat is both the strongest available and the most frequently overlooked?',
        options: [
          { t: 'Avoidance — not collecting or not storing the data at all', correct: true, why: 'Data you do not hold cannot leak, needs no retention policy, appears in no breach notification and costs nothing to protect.' },
          { t: 'Transfer — buying cyber insurance for the exposure', why: 'Transfer moves financial consequence. The breach still happens and the data is still lost.' },
          { t: 'Mitigation — encrypting the data at rest', why: 'Useful and the usual answer, but weaker than not holding the data.' },
          { t: 'Acceptance — documenting and proceeding', why: 'Sometimes correct, never the strongest.' }
        ],
        explain: '"Do we need this field at all?" is a security question, and often the highest-impact one in a review.'
      },
      {
        id: 'm07q11', type: 'multi',
        stem: 'Which are genuine threat modelling anti-patterns? Select all that apply.',
        options: [
          { t: 'Listing threats with no plausible actor or motive behind them', correct: true, why: '"A malicious root user could delete everything" is true of every system and leads nowhere actionable.' },
          { t: 'Modelling the diagram rather than the system, omitting the legacy sync job and support access', correct: true, why: 'A model of an imaginary system produces imaginary assurance. Always ask what is missing from the diagram.' },
          { t: 'Stopping once one control has been identified for a flow', correct: true, why: 'Input validation closes injection and leaves authorisation untouched. Each STRIDE letter needs its own answer.' },
          { t: 'Modelling a single feature rather than the whole platform', why: 'That is the recommended practice. One flow modelled well beats a platform diagram nobody finishes.' }
        ],
        explain: 'Scope small, finish, and repeat when the shape of the system changes.'
      },
      {
        id: 'm07q12', type: 'mcq',
        stem: 'Why should assumptions be recorded in their own list during a threat model?',
        options: [
          { t: 'Because an assumption is an unverified control — each is either true and should be enforced explicitly, or false and already a vulnerability', correct: true, why: 'The assumption list frequently has more value than the threat list, because it names the things nobody checked.' },
          { t: 'Because auditors require an assumptions register for compliance', why: 'Some frameworks ask for documentation, but that is not why the practice is valuable.' },
          { t: 'Because assumptions cannot be converted into threats', why: 'They convert very readily. "We assume the internal network is trusted" becomes a spoofing and tampering threat immediately.' },
          { t: 'Because they let you exclude elements from the diagram and keep it small', why: 'Using assumptions to shrink the diagram is how you end up modelling an imaginary system.' }
        ],
        explain: 'Go back through the list afterwards and mark which assumptions you have actually verified. The rest is your next incident.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: the ninety-minute threat model',
    html: `
<p>This is the module where reading stops working. Pick one feature of something you have built or have access to — your own project, an open-source application, or a feature of a service you use and can reason about from the outside. Set a timer and produce output.</p>

<h3>The clock</h3>
<ol>
<li><b>0–10 min — draw it.</b> Data flow diagram on paper or a whiteboard. External entities, processes, data stores, flows. Then dashed lines wherever trust changes. Take a photo; that is your artefact.</li>
<li><b>10–15 min — motive.</b> Write down what an attacker gains from this specific feature. Be concrete: "a valid session as any user", "the customer email list", "free goods".</li>
<li><b>15–55 min — STRIDE every boundary crossing.</b> For each flow that crosses a dashed line, work the six letters at both ends. Write everything down, filter nothing. Expect 15 to 30 threats from one feature.</li>
<li><b>55–75 min — rank and decide.</b> Likelihood against impact, three levels each. Then mitigate, transfer, avoid or accept, with a one-line rationale for every single item. The rationale is mandatory; it is what you will audit later.</li>
<li><b>75–90 min — convert.</b> Turn each mitigation into a ticket-shaped statement with acceptance criteria. Mark which ones need a regression test so the control survives the next refactor.</li>
</ol>

<h3>The second artefact</h3>
<p>Keep a separate assumptions list the whole way through. Every time you catch yourself thinking "well, that can only be called by our own service" or "the network there is internal", write it down verbatim.</p>
<p>At the end, go through that list and mark each one <b>verified</b> or <b>unverified</b>. Verifying means you went and looked — read the configuration, checked the security group, read the code that calls it. Not that it seemed reasonable.</p>
<p>Count the unverified ones. That number is a fair estimate of how much of your security posture is currently belief rather than fact.</p>

<h3>Combine with module 1</h3>
<p>Take the control classification grid you built in module 1 and map this feature's mitigations onto it. Count the types. If everything you proposed is technical and preventive, you have designed a system that will not tell you when a control fails — which is the exact shape of the blind spot you identified then, now reproduced by your own hand.</p>
<p>Add at least one detective control and be honest in labelling it as detection rather than prevention.</p>

<div class="callout">
<h4>Do it on something real</h4>
<p>The temptation is to model a toy system because it is tidy. Resist it. The value of this exercise comes from the moment you find a trust boundary in your own code that you did not know was there, and toy systems do not have those.</p>
<p>If you have no code of your own, model the authentication flow of a service you use daily, from the outside, using only what you can observe with the method from module 6. You will be wrong about internals, and the exercise still works — you are practising the structure, and the wrongness itself is informative.</p>
</div>
`
  }
};
