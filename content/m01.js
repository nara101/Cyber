export default {
  id: 'm01',
  title: 'Security first principles',
  intro: 'Everything later in this curriculum is a special case of what is in this module. Attack techniques age out; these do not.',
  lessons: [
    {
      id: 'l1',
      title: 'The CIA triad is a trade-off',
      html: `
<h2>The CIA triad is a trade-off</h2>
<p>Confidentiality, integrity and availability. Most courses present these as three boxes to tick. They are not. They pull against each other, and security work is mostly deciding which one loses.</p>

<p><b>Confidentiality</b> is keeping data from those who should not read it. <b>Integrity</b> is keeping data from being changed without authorisation, and being able to prove it. <b>Availability</b> is the system working when it is needed.</p>

<div class="callout">
<h4>The trade-off, concretely</h4>
<p>You encrypt a database with a key held in a hardware module. Confidentiality goes up. Availability goes down: if that module fails, the data is gone, and nobody can read it either. You add a key escrow so it can be recovered. Availability recovers. Confidentiality drops, because the escrow is now a second place the key can be stolen from.</p>
<p>There is no arrangement with no downside. There is only a choice about which failure you can live with.</p>
</div>

<p>This is why "is this secure?" is not a real question. The real question is: secure against whom, protecting which property, at what cost to the other two?</p>

<h3>Ransomware made availability the headline</h3>
<p>For years, breach meant leaked data, so confidentiality got the attention. Ransomware changed the economics. An attacker who encrypts your systems has attacked availability, and you feel it in hours rather than months. Double extortion then attacks confidentiality on top, by threatening to publish what they copied first.</p>
<p>The 2026 attack on the UK Department for Work and Pensions is a clean example of availability as the whole damage. Benefit and pension portals went offline. No published claim about stolen data was needed for it to be a serious incident. People could not reach services they depend on.</p>

<h3>Integrity is the quiet one</h3>
<p>Integrity gets the least attention and causes the worst incidents. If an attacker reads your database, that is bad. If an attacker silently changes 400 rows in your database over six months, you may never be able to establish what was true, and every backup contains the corruption.</p>
<p>As a developer you already use integrity controls without calling them that: checksums on a download, a signed package, a git commit hash, a database transaction. Integrity in security is the same idea applied to the question "can I prove this was not tampered with?"</p>

<h3>Two more properties worth knowing</h3>
<p><b>Authenticity</b>: the data is from who it claims to be from. <b>Non-repudiation</b>: the sender cannot later deny having sent it. These are often lumped into integrity, but they are separate, and exams test them separately. A hash gives you integrity. A digital signature gives you integrity plus authenticity plus non-repudiation, because only the holder of the private key could have produced it.</p>

<div class="callout warn">
<h4>Common exam trap</h4>
<p>"Which property does hashing provide?" The answer is integrity, not confidentiality. Hashing is not encryption. It is one-way and has no key. If a question describes hashing as protecting data from being read, the question is testing whether you will accept a wrong premise.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'AAA, and what identity actually means',
      html: `
<h2>AAA, and what identity actually means</h2>
<p>AAA is authentication, authorisation and accounting. These three get confused constantly, including in production code, and the confusion causes a large share of real breaches.</p>

<table>
<thead><tr><th>Step</th><th>Question it answers</th><th>Fails as</th></tr></thead>
<tbody>
<tr><td>Identification</td><td>Who do you claim to be?</td><td>Username enumeration</td></tr>
<tr><td>Authentication</td><td>Can you prove it?</td><td>Credential stuffing, stolen tokens</td></tr>
<tr><td>Authorisation</td><td>Are you allowed to do this specific thing?</td><td>IDOR, privilege escalation</td></tr>
<tr><td>Accounting</td><td>What did you do, and can we prove it later?</td><td>No logs, so no investigation</td></tr>
</tbody>
</table>

<p>The single most common application vulnerability in the world — broken access control, ranked A01 in the OWASP Top 10:2025 — is an authorisation failure, not an authentication failure. The user logged in correctly. They are exactly who they say they are. The application simply never checked whether <i>this</i> user was allowed to touch <i>that</i> record.</p>

<div class="callout">
<h4>You have written this bug</h4>
<p>Every developer has. A route like <code>GET /invoices/{id}</code> that checks the session is valid, loads the invoice by id, and returns it. Authenticated: yes. Authorised: never asked. Change the id in the URL and you read someone else's invoice.</p>
<p>The fix is not more authentication. It is a check that the invoice belongs to the caller, enforced somewhere that every path goes through, not in each controller where it will eventually be forgotten.</p>
</div>

<h3>Authentication factors</h3>
<p>Three classic factors: something you know (password, PIN), something you have (phone, hardware key, certificate), something you are (fingerprint, face). Two more are often listed: somewhere you are (location), something you do (behaviour, typing pattern).</p>
<p><b>Multi-factor means factors from different categories.</b> A password plus a security question is not multi-factor, because both are things you know. Exams test exactly this.</p>
<p>Not all second factors are equal. SMS codes are phishable and vulnerable to SIM swap. Push notifications are vulnerable to fatigue attacks, where the attacker sends requests until someone taps approve to make it stop. Hardware keys using FIDO2 resist phishing, because the key checks the site's origin and will not sign for a look-alike domain.</p>

<h3>Accounting is the one you only miss afterwards</h3>
<p>Accounting, also called auditing, is why logs exist. It is the difference between "we were breached" and "we were breached on 3 November at 02:14 through a dormant API credential, and here is exactly what was taken."</p>
<p>OWASP ranks logging and alerting failures at A09:2025. The reason it ranks at all is that the absence of logging does not cause the breach, it causes the breach to be unbounded. You cannot scope what you cannot see, and you cannot notify customers accurately about data you cannot prove was or was not accessed.</p>
`
    },
    {
      id: 'l3',
      title: 'Zero trust and least privilege',
      html: `
<h2>Zero trust and least privilege</h2>
<p><b>Least privilege</b>: every account, process and service gets the minimum access it needs to do its job, and no more. <b>Zero trust</b>: stop treating network location as evidence of trustworthiness.</p>

<h3>Why the perimeter model broke</h3>
<p>The old design was a hard shell: a firewall at the edge, and inside it, broad trust. It failed for three reasons. Attackers get inside routinely, through phishing or a vendor; once inside, the broad trust is theirs. Staff and systems stopped being inside — they are on laptops at home and workloads in three clouds. And the thing most often stolen is not a network position but a credential, which works from anywhere.</p>

<p>Zero trust replaces "where is this request coming from" with "who is making it, on what device, for what resource, right now". Its core principles:</p>
<ul>
<li><b>Verify explicitly.</b> Authenticate and authorise on every request, using identity, device posture and context.</li>
<li><b>Least privilege.</b> Just-enough access, just-in-time, with time-bound elevation rather than standing admin rights.</li>
<li><b>Assume breach.</b> Design as though the attacker is already inside: segment, encrypt internal traffic, and log everything.</li>
</ul>

<div class="callout warn">
<h4>Where zero trust is oversold</h4>
<p>Zero trust is an architectural goal, not a product, and no vendor can sell it to you in a box. It also does not help against the attack that uses a perfectly valid identity with perfectly valid permissions — which is what happened in several of 2026's largest breaches. A dormant integration credential that still has the access it was granted in 2022 passes every zero trust check, because nothing about the request is anomalous. The control that catches that one is credential lifecycle management, not continuous verification.</p>
<p>Be able to argue both sides of this. Exams want the principles; real work wants the limits.</p>
</div>

<h3>The supporting ideas</h3>
<p><b>Defence in depth</b>: layered controls so that one failure is not total failure. If the WAF misses the payload, input validation catches it; if that fails, the database account has no write permission on that table; if that fails, the alert fires.</p>
<p><b>Separation of duties</b>: no single person can complete a sensitive action alone. The person who requests a payment cannot also approve it. This is a control against both fraud and a single compromised account.</p>
<p><b>Fail secure vs fail open</b>: when a control breaks, does it deny or allow? A door lock that fails open is a security problem; one that fails secure is a fire safety problem. This is a genuine trade-off and the right answer depends on what is behind the door.</p>
<p><b>Implicit deny</b>: anything not explicitly permitted is denied. Compare writing a firewall rule set that ends in <code>deny all</code> against one that ends in <code>allow all</code>. The first is safe and annoying; the second is convenient and eventually catastrophic.</p>
`
    },
    {
      id: 'l4',
      title: 'Control categories and types',
      html: `
<h2>Control categories and types</h2>
<p>This is the taxonomy Security+ tests heavily, and almost everyone gets it wrong first time, because <i>category</i> and <i>type</i> are two separate dimensions applied to the same control.</p>

<h3>Categories: what kind of thing is it?</h3>
<table>
<thead><tr><th>Category</th><th>It is</th><th>Example</th></tr></thead>
<tbody>
<tr><td>Technical</td><td>Implemented by technology</td><td>Firewall rule, encryption, MFA</td></tr>
<tr><td>Managerial</td><td>A decision, plan or process about security</td><td>Risk assessment, security policy, vendor review</td></tr>
<tr><td>Operational</td><td>Carried out by people day to day</td><td>Awareness training, guard patrol, log review</td></tr>
<tr><td>Physical</td><td>Acts on the physical world</td><td>Fence, lock, bollard, mantrap</td></tr>
</tbody>
</table>

<h3>Types: what does it do about the event?</h3>
<table>
<thead><tr><th>Type</th><th>Relative to the event</th><th>Example</th></tr></thead>
<tbody>
<tr><td>Preventive</td><td>Stops it happening</td><td>Access control list, door lock</td></tr>
<tr><td>Deterrent</td><td>Discourages the attempt</td><td>Warning sign, visible camera, lighting</td></tr>
<tr><td>Detective</td><td>Notices it happened</td><td>IDS, log review, alarm</td></tr>
<tr><td>Corrective</td><td>Fixes it afterwards</td><td>Restore from backup, patch, incident response</td></tr>
<tr><td>Compensating</td><td>Substitutes when the proper control is not possible</td><td>Extra monitoring on a legacy system that cannot be patched</td></tr>
<tr><td>Directive</td><td>Tells people what to do</td><td>Acceptable use policy, procedure, signage instructing action</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Every control has one of each</h4>
<p>A locked server room door is <b>physical</b> (category) and <b>preventive</b> (type). A sign saying "authorised personnel only" is <b>physical</b> or <b>operational</b> depending on framing, and <b>deterrent</b> — or <b>directive</b> if it instructs rather than warns. A nightly backup is <b>technical</b> and <b>corrective</b>. Security awareness training is <b>operational</b> and usually <b>preventive</b>, sometimes graded as <b>directive</b>.</p>
</div>

<div class="callout warn">
<h4>The two that are actually hard</h4>
<p><b>Deterrent vs preventive.</b> A deterrent changes the attacker's mind; a preventive control stops them whether or not they changed their mind. A camera in plain view deters. A camera recording to disk detects. The same device can be both, and the question will tell you which role it is playing.</p>
<p><b>Compensating.</b> A compensating control is only compensating if it stands in for a control you cannot implement. Extra logging is detective in general. It becomes compensating specifically when you adopt it <i>because</i> the system cannot be patched. The exam signals this with phrases like "cannot be upgraded", "vendor no longer supports", or "until the fix is available".</p>
</div>

<h3>Why this taxonomy earns its place</h3>
<p>It is not just exam furniture. When you map your controls onto this grid you find the gaps fast. A set of controls that is entirely technical and preventive means you will not know when one fails. A set that is entirely detective means you will have excellent records of everything that went wrong.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm01q1', type: 'mcq',
        stem: 'An organisation encrypts its customer database and stores the only key in a hardware security module with no backup. Which property has been weakened?',
        options: [
          { t: 'Availability', correct: true, why: 'If the HSM fails, nobody can decrypt the data — including the owner. Confidentiality improved at availability\'s expense.' },
          { t: 'Confidentiality', why: 'Confidentiality improved here. Encryption with a tightly held key is exactly a confidentiality control.' },
          { t: 'Integrity', why: 'Nothing in the scenario affects the ability to detect unauthorised change.' },
          { t: 'Non-repudiation', why: 'Non-repudiation concerns proving who performed an action, which encryption alone does not address.' }
        ],
        explain: 'The triad trades off. Strengthening one property at the extreme usually costs you another.'
      },
      {
        id: 'm01q2', type: 'mcq',
        stem: 'A logged-in user changes the id in /invoices/4821 to /invoices/4822 and sees another customer\'s invoice. What failed?',
        options: [
          { t: 'Authorisation', correct: true, why: 'The user was correctly identified and authenticated. The application never checked whether this user may access that record.' },
          { t: 'Authentication', why: 'Authentication worked. The user is genuinely who they claim to be — that is the point of the scenario.' },
          { t: 'Accounting', why: 'Accounting concerns whether the action was recorded, not whether it was permitted.' },
          { t: 'Identification', why: 'Identification is the claim of identity, which was made and accepted correctly.' }
        ],
        explain: 'This is insecure direct object reference, part of A01:2025 Broken Access Control — the top category in the OWASP Top 10.'
      },
      {
        id: 'm01q3', type: 'mcq',
        stem: 'Which combination is genuinely multi-factor authentication?',
        options: [
          { t: 'A password and a hardware security key', correct: true, why: 'Something you know plus something you have — two different categories.' },
          { t: 'A password and a security question', why: 'Both are something you know. This is two single-factor checks, not multi-factor.' },
          { t: 'A PIN and a passphrase', why: 'Both are knowledge factors.' },
          { t: 'A fingerprint and a retina scan', why: 'Both are inherence factors. Stronger than one, but still a single category.' }
        ],
        explain: 'Multi-factor requires factors from different categories: know, have, are.'
      },
      {
        id: 'm01q4', type: 'mcq',
        stem: 'A legacy industrial controller cannot be patched because the vendor no longer exists. The team places it on an isolated VLAN with full traffic logging. In exam terms, the extra logging is which type of control?',
        options: [
          { t: 'Compensating', correct: true, why: 'It stands in for the patching control that cannot be applied. That substitution is what makes it compensating.' },
          { t: 'Detective', why: 'Logging is detective in general, but here the question signals substitution for an impossible control — the stronger answer is compensating.' },
          { t: 'Preventive', why: 'Logging does not stop the event, it records it.' },
          { t: 'Corrective', why: 'Corrective controls restore after an event. Logging does not restore anything.' }
        ],
        explain: 'Phrases like "cannot be patched" or "until a fix is available" are the exam\'s signal for compensating.'
      },
      {
        id: 'm01q5', type: 'multi',
        stem: 'Which of these provide non-repudiation? Select all that apply.',
        options: [
          { t: 'A digital signature using the sender\'s private key', correct: true, why: 'Only the private key holder could produce it, so the sender cannot credibly deny it.' },
          { t: 'A SHA-256 hash of the message', why: 'A hash gives integrity only. Anyone can compute it, so it proves nothing about who sent the message.' },
          { t: 'Audit logs tied to an individual authenticated account', correct: true, why: 'Accounting bound to a unique identity supports non-repudiation of the action.' },
          { t: 'AES encryption of the message with a shared key', why: 'With a shared key, either party could have produced the ciphertext, so neither can be held to it.' }
        ],
        explain: 'Non-repudiation needs something only one party could have produced.'
      },
      {
        id: 'm01q6', type: 'mcq',
        stem: 'A visible camera at the entrance that no one monitors in real time, with footage reviewed only after an incident, is best described as:',
        options: [
          { t: 'Physical, and both deterrent and detective', correct: true, why: 'Visible presence deters; recorded footage reviewed later detects. Category is physical.' },
          { t: 'Technical and preventive', why: 'The camera prevents nothing, and its category is physical rather than technical.' },
          { t: 'Operational and corrective', why: 'It corrects nothing. Corrective controls restore state after an event.' },
          { t: 'Managerial and directive', why: 'Managerial controls are decisions and processes, not devices.' }
        ],
        explain: 'The same control can hold more than one type. Read what role the scenario gives it.'
      },
      {
        id: 'm01q7', type: 'order',
        stem: 'Put the AAA sequence in the order a request passes through it.',
        items: ['Identification — the claim of who you are', 'Authentication — proof of that claim', 'Authorisation — permission for this specific action', 'Accounting — the record of what was done'],
        explain: 'Each step depends on the one before it. Authorisation without authentication is meaningless; accounting without identification cannot name anyone.'
      },
      {
        id: 'm01q8', type: 'mcq',
        stem: 'Which scenario best illustrates why "assume breach" is a useful design principle?',
        options: [
          { t: 'An attacker with a valid vendor credential moves through a flat internal network unchallenged', correct: true, why: 'The perimeter held in the sense that no exploit was used, yet internal trust gave the attacker everything. Assume breach means segmenting and verifying internally.' },
          { t: 'A firewall blocks an inbound port scan from the internet', why: 'That is the perimeter working as designed, not a case for assuming breach.' },
          { t: 'A phishing email is quarantined by the mail gateway', why: 'Again a successful preventive control, not a breach to design around.' },
          { t: 'A patch is applied within the maintenance window', why: 'Routine vulnerability management, not a trust architecture question.' }
        ],
        explain: 'Assume breach is about what happens after prevention fails, which it eventually does.'
      },
      {
        id: 'm01q9', type: 'fill',
        stem: 'Name the principle violated when a service account used by a nightly report job is granted full database administrator rights.',
        accept: ['least\\s*privilege', 'principle\\s*of\\s*least\\s*privilege', 'polp'],
        answerShown: 'Least privilege',
        placeholder: 'two words',
        explain: 'The job needs read access to specific tables. Everything beyond that is attack surface for no benefit.'
      },
      {
        id: 'm01q10', type: 'mcq',
        stem: 'Six months after an intrusion, an organisation cannot determine which records were accessed. Which control category failed, and what is the consequence?',
        options: [
          { t: 'Accounting failed, so the breach cannot be scoped and notification cannot be accurate', correct: true, why: 'Without reliable logs you cannot bound the incident, which forces worst-case assumptions in disclosure.' },
          { t: 'Authentication failed, so the attacker was never identified', why: 'The scenario is about not knowing what was accessed afterwards, which is a records problem.' },
          { t: 'Authorisation failed, so the attacker had too much access', why: 'That may also be true, but it is not what the inability to determine scope demonstrates.' },
          { t: 'Availability failed, so the data was unreachable', why: 'Nothing suggests the systems were unavailable.' }
        ],
        explain: 'A09:2025 Security Logging and Alerting Failures exists because this turns a contained problem into an unbounded one.'
      },
      {
        id: 'm01q11', type: 'multi',
        stem: 'Which of these are managerial controls? Select all that apply.',
        options: [
          { t: 'An annual third-party risk assessment of key vendors', correct: true, why: 'A process and decision about security — managerial.' },
          { t: 'A written information security policy approved by the board', correct: true, why: 'Policy is the archetypal managerial control.' },
          { t: 'Network segmentation between the corporate and production networks', why: 'Implemented by technology, so technical.' },
          { t: 'A security guard checking badges at reception', why: 'Carried out by a person as a daily duty, so operational.' }
        ],
        explain: 'Managerial means a decision, plan or governance process, not a device and not a daily human task.'
      },
      {
        id: 'm01q12', type: 'mcq',
        stem: 'A firewall rule set ends with an explicit "deny all" statement. This is an application of:',
        options: [
          { t: 'Implicit deny', correct: true, why: 'Anything not expressly permitted is denied. Making it explicit is the standard safe practice.' },
          { t: 'Fail open', why: 'Fail open allows traffic when the control fails, which is the opposite posture.' },
          { t: 'Separation of duties', why: 'That concerns splitting a sensitive action between people.' },
          { t: 'Non-repudiation', why: 'Unrelated to traffic filtering.' }
        ],
        explain: 'Compare a rule set ending in allow all, which is convenient right up to the moment it is not.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: classify twenty controls',
    html: `
<p>Open a blank document. List these twenty controls and, for each, write its <b>category</b> and its <b>type</b>, plus one sentence on which property of the CIA triad it mainly serves.</p>
<ol>
<li>Nightly encrypted off-site backup</li>
<li>Badge reader on the server room door</li>
<li>Quarterly phishing simulation for all staff</li>
<li>WAF blocking requests matching SQL injection patterns</li>
<li>Written policy requiring code review before merge</li>
<li>Bollards outside the building entrance</li>
<li>SIEM alert on impossible-travel sign-ins</li>
<li>Disabling USB mass storage via group policy</li>
<li>Signed commits enforced on the main branch</li>
<li>Annual penetration test commissioned by the board</li>
<li>Extra network monitoring on an unpatchable medical device</li>
<li>"Authorised personnel only" sign</li>
<li>Automatic account lockout after five failed attempts</li>
<li>Documented incident response runbook</li>
<li>Daily review of privileged account activity by an analyst</li>
<li>TLS on all internal service-to-service traffic</li>
<li>Separation of the person who requests a payment from the person who approves it</li>
<li>Restoring a server from a known-good image after compromise</li>
<li>Vendor security questionnaire before contract signature</li>
<li>Rate limiting on the password reset endpoint</li>
</ol>
<p>Then do the hard part. Count how many fall in each type. If more than half are preventive and fewer than three are detective, you have just found the shape of a real organisation's blind spot — and the reason breaches go unnoticed for months.</p>
<p>Keep this document. You will map your own projects onto the same grid in module 7.</p>
`
  }
};
