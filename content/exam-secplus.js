export const exam = {
  id: 'sy0-801',
  name: 'CompTIA Security+ SY0-801 (V8)',
  note: 'Practice questions written against the V8 blueprint. Not real exam items, and not affiliated with CompTIA.',
  questionCount: 40,
  minutes: 90,
  passScaled: 750,
  domains: [
    { id: 'D1', name: 'General Security Concepts', weight: 16 },
    { id: 'D2', name: 'Threats, Vulnerabilities and Attacks', weight: 24 },
    { id: 'D3', name: 'Security Architecture', weight: 19 },
    { id: 'D4', name: 'Security Operations', weight: 27 },
    { id: 'D5', name: 'Security Program Management and Oversight', weight: 14 }
  ]
};

const q = (id, domain, type, stem, extra) => ({ id, domain, type, stem, ...extra });

export const questions = [
  /* ---------- D1 General Security Concepts (6) ---------- */
  q('e01', 'D1', 'mcq', 'A company stores a hash of each uploaded firmware image and checks it before installation. Which property does this primarily provide?', {
    options: [
      { t: 'Integrity', correct: true, why: 'A hash detects modification. It does not conceal, authenticate or guarantee availability.' },
      { t: 'Confidentiality', why: 'Hashing does not hide content. The image is still readable.' },
      { t: 'Availability', why: 'Checking a hash does not make the image more reachable.' },
      { t: 'Non-repudiation', why: 'Anyone can compute a hash, so it binds the data to nobody.' }
    ],
    explain: 'To add authenticity and non-repudiation you would sign the hash with a private key.'
  }),
  q('e02', 'D1', 'mcq', 'An organisation grants temporary administrative rights that expire after two hours and must be requested each time. Which principle is being applied?', {
    options: [
      { t: 'Just-in-time least privilege', correct: true, why: 'Access is the minimum needed and exists only while required, which removes standing admin rights.' },
      { t: 'Separation of duties', why: 'That splits one sensitive action across two people, which is not described here.' },
      { t: 'Defence in depth', why: 'That is layering independent controls, not time-bounding one of them.' },
      { t: 'Implicit deny', why: 'That is denying anything not expressly permitted, a different idea.' }
    ],
    explain: 'Standing privilege is the thing being removed. Time-boxing is how.'
  }),
  q('e03', 'D1', 'mcq', 'Which of the following is a managerial control?', {
    options: [
      { t: 'An annual vendor risk assessment required before contract renewal', correct: true, why: 'A governance process and decision about security.' },
      { t: 'A host-based firewall rule set', why: 'Implemented by technology, so technical.' },
      { t: 'A security guard verifying badges', why: 'A daily human activity, so operational.' },
      { t: 'A turnstile at the building entrance', why: 'Acts on the physical world, so physical.' }
    ],
    explain: 'Category asks what kind of thing it is; type asks what it does about the event.'
  }),
  q('e04', 'D1', 'mcq', 'A system cannot be patched because the vendor has gone out of business. The team adds strict network isolation and continuous monitoring specifically because the patch is unavailable. These are best classified as:', {
    options: [
      { t: 'Compensating controls', correct: true, why: 'They substitute for a control that cannot be implemented, which is the definition.' },
      { t: 'Corrective controls', why: 'Corrective controls restore after an event; these are in place beforehand.' },
      { t: 'Directive controls', why: 'Directive controls instruct people what to do.' },
      { t: 'Deterrent controls', why: 'Nothing here is intended to change an attacker\'s mind.' }
    ],
    explain: 'The phrase "because the patch is unavailable" is the exam\'s signal for compensating.'
  }),
  q('e05', 'D1', 'mcq', 'Which statement about an organisation adopting zero trust is most accurate?', {
    options: [
      { t: 'It is an architectural approach requiring explicit verification per request, not a product that can be purchased', correct: true, why: 'Zero trust is a set of principles implemented across identity, device, network and data.' },
      { t: 'It eliminates the need for network segmentation', why: 'Microsegmentation is part of it, not replaced by it.' },
      { t: 'It means no user is ever granted access to anything', why: 'It means trust is never implied by location, not that access is denied.' },
      { t: 'It is achieved by deploying a next-generation firewall', why: 'A firewall is one component among many.' }
    ],
    explain: 'Be ready to state both the principles and the limits: a valid credential with valid permissions still passes every check.'
  }),
  q('e06', 'D1', 'order', 'A change is proposed to a production firewall rule set. Place the change management steps in the correct order.', {
    items: ['Submit the request with business justification and scope', 'Assess technical and security impact', 'Obtain approval from the change advisory board', 'Implement during the agreed maintenance window', 'Verify, document and update the configuration baseline'],
    explain: 'Backout planning belongs with impact assessment. Documentation is part of the change, not an optional extra.'
  }),

  /* ---------- D2 Threats, Vulnerabilities and Attacks (10) ---------- */
  q('e07', 'D2', 'mcq', 'An attacker calls a help desk, impersonates an executive under time pressure, and persuades an agent to reset multi-factor enrolment. Which technique is this?', {
    options: [
      { t: 'Vishing combined with pretexting', correct: true, why: 'Voice phishing using a fabricated scenario and authority pressure.' },
      { t: 'Whaling', why: 'Whaling targets an executive; here the executive is impersonated, and the target is the agent.' },
      { t: 'Smishing', why: 'Smishing is over SMS.' },
      { t: 'Tailgating', why: 'That is physical entry behind an authorised person.' }
    ],
    explain: 'In 2026 a single call to one employee opened roughly 42 million customer records at a major US telecoms provider. Help-desk identity verification is the control.'
  }),
  q('e08', 'D2', 'mcq', 'Authentication logs show one password attempted against 400 accounts over eight hours, one attempt per account. Which attack is this, and why does account lockout not help?', {
    options: [
      { t: 'Password spraying; it stays below the lockout threshold per account', correct: true, why: 'Lockout counts failures per account, and spraying never exceeds that count.' },
      { t: 'Brute force; lockout does help and must be misconfigured', why: 'Brute force is many passwords against one account, the opposite pattern.' },
      { t: 'Credential stuffing; lockout does not apply to reused credentials', why: 'Stuffing replays known username and password pairs, often succeeding first try.' },
      { t: 'Rainbow table attack; lockout is irrelevant to offline attacks', why: 'Rainbow tables are offline against stolen hashes and leave no logon failures.' }
    ],
    explain: 'Detect spraying by counting distinct accounts per source, not failures per account.'
  }),
  q('e09', 'D2', 'mcq', 'A supplier\'s build server is compromised and a signed update containing a backdoor is distributed to customers. Which OWASP Top 10:2025 category best describes the customers\' exposure?', {
    options: [
      { t: 'A03:2025 Software Supply Chain Failures', correct: true, why: 'The 2025 list expanded vulnerable components into a broader supply chain category covering build systems and distribution.' },
      { t: 'A01:2025 Broken Access Control', why: 'No authorisation check was bypassed at the customer.' },
      { t: 'A05:2025 Injection', why: 'No untrusted input was interpreted as a command or query.' },
      { t: 'A07:2025 Authentication Failures', why: 'Authentication worked; the signed artefact was genuinely signed.' }
    ],
    explain: 'Signing proves origin, not intent. A compromised build pipeline signs malicious code correctly.'
  }),
  q('e10', 'D2', 'mcq', 'Which indicator most strongly suggests command-and-control beaconing rather than normal application traffic?', {
    options: [
      { t: 'Connections at a near-constant interval with consistent small payload sizes', correct: true, why: 'Regularity and uniformity are machine behaviour. Human-driven traffic is bursty and variable.' },
      { t: 'A large download during business hours', why: 'Common and unremarkable on its own.' },
      { t: 'Traffic to a well-known content delivery network', why: 'Expected on nearly every network.' },
      { t: 'Use of TLS on port 443', why: 'That describes almost all modern traffic.' }
    ],
    explain: 'Jitter is added by better implants precisely because regularity gives them away.'
  }),
  q('e11', 'D2', 'mcq', 'A threat actor group is financially motivated, operates as a service with affiliates, and uses double extortion. This is best characterised as:', {
    options: [
      { t: 'Organised crime running a ransomware-as-a-service operation', correct: true, why: 'Affiliate structure plus financial motive plus double extortion is the RaaS model.' },
      { t: 'A nation-state actor conducting espionage', why: 'Espionage actors prioritise long-term quiet access, not extortion payment.' },
      { t: 'A hacktivist collective', why: 'Hacktivists are ideologically motivated and usually seek publicity rather than payment.' },
      { t: 'An unintentional insider threat', why: 'No insider or accident is described.' }
    ],
    explain: 'Motivation and structure drive which controls matter. Extortion actors attack backups first.'
  }),
  q('e12', 'D2', 'multi', 'Which are characteristic of an advanced persistent threat? Select all that apply.', {
    options: [
      { t: 'Long dwell time with an emphasis on remaining undetected', correct: true, why: 'Persistence and stealth define the category.' },
      { t: 'Use of legitimate system tools to avoid file-based detection', correct: true, why: 'Living off the land is standard practice for these actors.' },
      { t: 'Immediate encryption of systems for ransom', why: 'That is loud and ends access, which is the opposite of the objective.' },
      { t: 'Targeting selected organisations rather than opportunistic scanning', correct: true, why: 'Target selection is deliberate and intelligence-driven.' }
    ],
    explain: 'Persistent is the operative word. Speed is a ransomware trait, not an APT trait.'
  }),
  q('e13', 'D2', 'mcq', 'A web application takes a user-supplied URL and fetches it server side. An attacker supplies an internal metadata address and retrieves cloud credentials. Which category covers this in the 2025 list?', {
    options: [
      { t: 'A01:2025 Broken Access Control, which now includes SSRF', correct: true, why: 'Server-side request forgery was folded into Broken Access Control in the 2025 edition.' },
      { t: 'A02:2025 Security Misconfiguration', why: 'The metadata service being reachable contributes, but the flaw is the unvalidated server-side fetch.' },
      { t: 'A05:2025 Injection', why: 'SSRF has its own home and is no longer grouped under injection.' },
      { t: 'A10:2025 Mishandling of Exceptional Conditions', why: 'That covers error and edge-case handling, which is not the mechanism here.' }
    ],
    explain: 'Knowing where a category moved between 2021 and 2025 is itself testable.'
  }),
  q('e14', 'D2', 'mcq', 'Which attack takes advantage of the window between a resource being checked and being used?', {
    options: [
      { t: 'Time-of-check to time-of-use race condition', correct: true, why: 'TOCTOU exploits exactly that interval.' },
      { t: 'Buffer overflow', why: 'That writes beyond allocated memory, a different class.' },
      { t: 'Directory traversal', why: 'That escapes an intended path using relative references.' },
      { t: 'Replay attack', why: 'That resends captured valid data.' }
    ],
    explain: 'The fix is atomicity: check and use as one operation, or lock between them.'
  }),
  q('e15', 'D2', 'mcq', 'A model-backed application accepts a document and follows instructions embedded inside it, exfiltrating data the user could not otherwise reach. This is:', {
    options: [
      { t: 'Indirect prompt injection', correct: true, why: 'Instructions arrive through content the model processes, not from the user, and the model acts on them.' },
      { t: 'Model inversion', why: 'That extracts training data by probing outputs.' },
      { t: 'Data poisoning', why: 'That corrupts training or fine-tuning data before deployment.' },
      { t: 'Denial of wallet', why: 'That is cost exhaustion through excessive consumption.' }
    ],
    explain: 'SY0-801 added AI-related risk as an objective. Prompt injection is ranked first in OWASP\'s LLM list.'
  }),
  q('e16', 'D2', 'mcq', 'Which best describes a watering hole attack?', {
    options: [
      { t: 'Compromising a legitimate site the target group is known to visit', correct: true, why: 'The attacker waits where the targets already go, rather than contacting them.' },
      { t: 'Flooding a target with traffic from many sources', why: 'That is a distributed denial of service.' },
      { t: 'Sending tailored emails to a small set of named individuals', why: 'That is spear phishing.' },
      { t: 'Placing a rogue access point near a target office', why: 'That is an evil twin or rogue AP attack.' }
    ],
    explain: 'It works because the compromised site is genuinely trusted by the victim.'
  }),

  /* ---------- D3 Security Architecture (8) ---------- */
  q('e17', 'D3', 'mcq', 'Under the shared responsibility model for infrastructure as a service, which is always the customer\'s responsibility?', {
    options: [
      { t: 'Operating system patching and data classification in their instances', correct: true, why: 'With IaaS the provider secures the infrastructure; everything from the guest OS upward is the customer\'s.' },
      { t: 'Physical security of the data centre', why: 'Always the provider\'s.' },
      { t: 'Hypervisor patching', why: 'Provider responsibility in IaaS.' },
      { t: 'Power and cooling redundancy', why: 'Provider responsibility.' }
    ],
    explain: 'The boundary moves with the service model. In SaaS the customer still owns data, identity and access configuration.'
  }),
  q('e18', 'D3', 'mcq', 'Which design best limits the blast radius of a compromised workstation on a flat corporate network?', {
    options: [
      { t: 'Segment the network and apply egress filtering with an allowlist', correct: true, why: 'Segmentation bounds lateral reach; egress filtering constrains command and control and exfiltration.' },
      { t: 'Require longer passwords for all users', why: 'Useful generally, irrelevant once the attacker is already on the host.' },
      { t: 'Deploy an additional perimeter firewall', why: 'Another perimeter control does nothing about movement inside it.' },
      { t: 'Increase log retention from 30 to 90 days', why: 'Helps investigation afterwards, not containment.' }
    ],
    explain: 'Assume breach: ask what each control does after the attacker is inside.'
  }),
  q('e19', 'D3', 'mcq', 'An architecture places a reverse proxy, a WAF, input validation in the application, and a database account with read-only access to one schema. This is an example of:', {
    options: [
      { t: 'Defence in depth', correct: true, why: 'Independent layers, so a failure in one does not become total failure.' },
      { t: 'Separation of duties', why: 'That concerns splitting an action between people.' },
      { t: 'Fail open design', why: 'Nothing described allows traffic on failure.' },
      { t: 'Security through obscurity', why: 'None of these controls depends on secrecy of design.' }
    ],
    explain: 'The layers must be independent. Four controls that all fail to the same bypass are one control.'
  }),
  q('e20', 'D3', 'mcq', 'Which statement about TLS and application security is correct?', {
    options: [
      { t: 'TLS protects data in transit but does nothing about flaws in the application it carries', correct: true, why: 'An encrypted channel to a vulnerable application is still a route to compromise.' },
      { t: 'TLS prevents SQL injection by encrypting parameters', why: 'The server decrypts and then processes the payload as usual.' },
      { t: 'TLS provides availability guarantees', why: 'It has no bearing on availability.' },
      { t: 'TLS 1.3 removes the need to validate certificates', why: 'Validation remains essential.' }
    ],
    explain: 'The most common real TLS failure is disabled certificate validation, which leaves encryption without authentication.'
  }),
  q('e21', 'D3', 'mcq', 'An organisation needs the ability to recover an encrypted archive if the holder of the key leaves. Which mechanism addresses this, and what does it cost?', {
    options: [
      { t: 'Key escrow, at the cost of an additional place the key can be compromised', correct: true, why: 'Recovery becomes possible, and so does theft from the escrow.' },
      { t: 'Perfect forward secrecy, at the cost of performance', why: 'Forward secrecy makes past sessions unrecoverable, which is the opposite of the requirement.' },
      { t: 'Certificate pinning, at the cost of operational flexibility', why: 'Pinning concerns trusting specific certificates, not key recovery.' },
      { t: 'Salting, at the cost of storage', why: 'Salting applies to password hashing.' }
    ],
    explain: 'Every availability gain in cryptography is usually a confidentiality cost. Name both.'
  }),
  q('e22', 'D3', 'multi', 'Which are valid reasons to place a system in a screened subnet rather than the internal network? Select all that apply.', {
    options: [
      { t: 'It must accept connections from the internet', correct: true, why: 'Internet-facing services belong where a compromise does not land inside.' },
      { t: 'A compromise of it should not grant direct access to internal systems', correct: true, why: 'Containment is the purpose of the design.' },
      { t: 'It stores the organisation\'s most sensitive data', why: 'Sensitive data should be deeper, not in the most exposed zone.' },
      { t: 'Traffic between it and internal systems can be tightly controlled and inspected', correct: true, why: 'A defined choke point is one of the benefits.' }
    ],
    explain: 'The screened subnet exists so that the exposed thing is not the trusted thing.'
  }),
  q('e23', 'D3', 'mcq', 'An organisation must keep data confidential for twenty-five years and currently uses RSA-2048 for key exchange. What is the relevant risk today?', {
    options: [
      { t: 'Harvest now, decrypt later: recorded traffic may be decrypted once quantum capability arrives', correct: true, why: 'For long confidentiality horizons the risk is present even though the capability is not.' },
      { t: 'None, because RSA-2048 is not currently breakable', why: 'That reasoning ignores the retention requirement.' },
      { t: 'RSA-2048 provides no integrity protection', why: 'True in isolation but not the risk the scenario asks about.' },
      { t: 'Key length affects availability', why: 'Not materially.' }
    ],
    explain: 'NIST\'s transition guidance deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035.'
  }),
  q('e24', 'D3', 'mcq', 'Which control most directly addresses the risk that a third-party integration credential remains valid long after the project it was issued for ended?', {
    options: [
      { t: 'Credential lifecycle management with scheduled review and automatic expiry', correct: true, why: 'The flaw is a credential outliving its purpose, which only lifecycle management closes.' },
      { t: 'Continuous verification under zero trust', why: 'Verification passes, because the credential is genuinely valid.' },
      { t: 'Multi-factor authentication for interactive users', why: 'Machine integrations typically do not use interactive MFA.' },
      { t: 'Network intrusion detection at the perimeter', why: 'The traffic is authorised API use and looks legitimate.' }
    ],
    explain: 'A 2026 breach at a vendor platform traced to a credential issued for a pilot four years earlier. Nothing about the request was anomalous.'
  }),

  /* ---------- D4 Security Operations (11) ---------- */
  q('e25', 'D4', 'order', 'Place the NIST SP 800-61 incident response phases in order.', {
    items: ['Preparation', 'Detection and analysis', 'Containment, eradication and recovery', 'Post-incident activity'],
    explain: 'Preparation is a phase, not a precondition. Most of the quality of a response is decided before the incident.'
  }),
  q('e26', 'D4', 'mcq', 'During an active intrusion, an analyst disables the compromised account but data continues to leave. What was most likely missed?', {
    options: [
      { t: 'Existing sessions and tokens were not revoked', correct: true, why: 'Disabling an account stops new authentication. Issued tokens and live sessions keep working until revoked.' },
      { t: 'The password was not complex enough', why: 'Password strength is irrelevant once a session exists.' },
      { t: 'The firewall was not rebooted', why: 'Not a containment step and not related to the mechanism.' },
      { t: 'Antivirus signatures were out of date', why: 'No malware is implicated in the scenario.' }
    ],
    explain: 'Account disable plus session and token revocation plus credential rotation. All three, in that order.'
  }),
  q('e27', 'D4', 'mcq', 'A vulnerability has CVSS 9.8 but no known exploit and is unreachable from any network the organisation operates. Another has CVSS 6.5, is on the CISA KEV list, and is internet facing. Which should be remediated first and why?', {
    options: [
      { t: 'The 6.5, because known exploitation and exposure outweigh base severity', correct: true, why: 'CVSS base score is severity, not risk. KEV plus exposure is evidence of real attack.' },
      { t: 'The 9.8, because CVSS base score determines priority', why: 'Base score excludes environmental and threat context by design.' },
      { t: 'Neither, because both are below the critical threshold', why: '9.8 is critical by any threshold.' },
      { t: 'Both simultaneously, since priority cannot be determined', why: 'Priority is exactly what the evidence here lets you determine.' }
    ],
    explain: 'EPSS estimates exploitation probability and KEV records confirmed exploitation. Both beat base score for sequencing.'
  }),
  q('e28', 'D4', 'mcq', 'An alert fires because a web server process spawned a command shell. What is the appropriate first assessment?', {
    options: [
      { t: 'Treat as probable remote code execution and begin containment while verifying', correct: true, why: 'This parent-child relationship has almost no legitimate cause, making it high fidelity.' },
      { t: 'Close as a false positive, since web servers run scripts routinely', why: 'Running scripts in-process is not the same as spawning a shell.' },
      { t: 'Wait for a second alert before acting', why: 'For a high-fidelity indicator, waiting only extends dwell time.' },
      { t: 'Reboot the server to clear the process', why: 'That destroys volatile evidence and does not remove the underlying flaw.' }
    ],
    explain: 'Rebooting is the classic evidence-destroying reflex. Capture memory first if the playbook allows.'
  }),
  q('e29', 'D4', 'mcq', 'Which Windows event ID should be treated as an incident in its own right whenever it appears unexpectedly?', {
    options: [
      { t: '1102 — the audit log was cleared', correct: true, why: 'Clearing audit logs is rarely benign and is a standard anti-forensic step.' },
      { t: '4624 — successful logon', why: 'Occurs constantly in normal operation.' },
      { t: '4634 — logoff', why: 'Routine.' },
      { t: '4672 — special privileges assigned', why: 'Worth monitoring, but normal whenever an administrator logs on.' }
    ],
    explain: 'This is also why logs are forwarded off-host in real time: local logs are only as trustworthy as the host.'
  }),
  q('e30', 'D4', 'multi', 'Which actions preserve evidence during incident response? Select all that apply.', {
    options: [
      { t: 'Capture a memory image before powering down', correct: true, why: 'Volatile memory holds process state, network connections and keys that are lost on shutdown.' },
      { t: 'Record hashes of collected images and maintain chain of custody', correct: true, why: 'Integrity and provenance are what make evidence usable later.' },
      { t: 'Isolate the host from the network rather than shutting it down', correct: true, why: 'Isolation stops the attacker while preserving volatile state.' },
      { t: 'Log in to the host interactively to look around', why: 'That alters timestamps, creates artefacts and can trigger attacker tripwires.' }
    ],
    explain: 'Order of volatility: memory, network state, running processes, disk, backups.'
  }),
  q('e31', 'D4', 'mcq', 'A SOC receives 3,000 alerts a day from one rule, and 98% are benign. What is the correct response?', {
    options: [
      { t: 'Tune the rule against the benign pattern and measure the false-positive rate afterwards', correct: true, why: 'Untuned noise causes real alerts to be missed, which is a detection failure, not a volume problem.' },
      { t: 'Hire more tier-one analysts to work the queue', why: 'Scaling people to absorb noise is expensive and still misses the signal.' },
      { t: 'Disable the rule entirely', why: 'That removes the 2% that matter along with the noise.' },
      { t: 'Raise the severity so analysts take it more seriously', why: 'Higher severity on mostly-benign alerts accelerates alert fatigue.' }
    ],
    explain: 'Alert fatigue is a detection control failing, which is why detection engineering treats false-positive rate as a product metric.'
  }),
  q('e32', 'D4', 'mcq', 'Which statement about backups and ransomware is most accurate?', {
    options: [
      { t: 'Backups must be offline or immutable and restoration must be tested, because attackers target backups first', correct: true, why: 'Reachable backups are encrypted or deleted during the intrusion, before detonation.' },
      { t: 'Daily backups to a mapped network drive are sufficient', why: 'A mapped drive is reachable by the ransomware process.' },
      { t: 'Backups make incident response unnecessary', why: 'Restoration does not address the entry vector, which is still open.' },
      { t: 'Cloud synchronisation provides the same protection as backup', why: 'Sync replicates encryption to the cloud copy.' }
    ],
    explain: 'An untested backup is a hypothesis, not a control. Restore time is as important as the backup existing.'
  }),
  q('e33', 'D4', 'mcq', 'An organisation wants to detect techniques rather than specific files. Which approach best supports this?', {
    options: [
      { t: 'Behavioural detection mapped to ATT&CK techniques', correct: true, why: 'Technique-level detection survives tool changes; hashes do not.' },
      { t: 'Signature matching against file hashes', why: 'A one-byte change defeats it, and living off the land uses legitimate binaries.' },
      { t: 'Blocklisting known malicious IP addresses', why: 'Infrastructure rotates cheaply and quickly.' },
      { t: 'Scheduled weekly antivirus full scans', why: 'Too slow and still file-focused.' }
    ],
    explain: 'The Pyramid of Pain: hashes are trivial for an attacker to change, TTPs are expensive.'
  }),
  q('e34', 'D4', 'mcq', 'Which describes the correct use of an allowlist versus a blocklist for application execution?', {
    options: [
      { t: 'An allowlist permits only approved software and denies everything else by default', correct: true, why: 'Implicit deny, which is far stronger though more operationally demanding.' },
      { t: 'An allowlist blocks known malicious software and permits everything else', why: 'That is a blocklist.' },
      { t: 'They are functionally equivalent in effect', why: 'Opposite default postures, with very different failure modes.' },
      { t: 'A blocklist is preferred in high-security environments', why: 'High-security environments prefer allowlisting precisely because unknown equals denied.' }
    ],
    explain: 'Allowlisting is one of the few controls that stops a novel binary you have never seen.'
  }),
  q('e35', 'D4', 'mcq', 'An automated playbook isolates any host generating a malware alert. One morning it isolates forty production servers from a false positive. What does this illustrate?', {
    options: [
      { t: 'Automated response must be scoped and bounded, because an automated error happens at machine speed', correct: true, why: 'Automation multiplies both correct and incorrect decisions. Blast-radius limits and approval gates are the control.' },
      { t: 'Automation should never be used in security operations', why: 'An over-correction. Automation is essential at scale.' },
      { t: 'The alerting rule should be disabled', why: 'Tuning the rule is right; the lesson about unbounded automation is the broader point.' },
      { t: 'Production servers should be excluded from all monitoring', why: 'That trades a containment problem for a blindness problem.' }
    ],
    explain: 'Self-inflicted disruption is a scored outcome in this curriculum\'s incident simulations for exactly this reason.'
  }),

  /* ---------- D5 Program Management and Oversight (5) ---------- */
  q('e36', 'D5', 'mcq', 'A risk is assessed with an annual loss expectancy of $40,000. A control costing $55,000 per year would reduce it to near zero. What is the defensible recommendation?', {
    options: [
      { t: 'Do not implement this control; consider cheaper mitigation, transfer, or documented acceptance', correct: true, why: 'Spending more than the expected loss destroys value. Other treatments may fit the budget.' },
      { t: 'Implement it, because all risk must be eliminated', why: 'Risk elimination is neither achievable nor economically rational.' },
      { t: 'Ignore the risk entirely and document nothing', why: 'Acceptance is a decision that must be recorded and owned.' },
      { t: 'Transfer the risk by purchasing insurance regardless of cost', why: 'Transfer is one option, but not unconditionally and not at any price.' }
    ],
    explain: 'The four treatments are mitigate, transfer, avoid and accept. Accept is legitimate when documented and owned at the right level.'
  }),
  q('e37', 'D5', 'mcq', 'Which pair of metrics describes recovery objectives correctly?', {
    options: [
      { t: 'RPO is the maximum tolerable data loss; RTO is the maximum tolerable time to restore service', correct: true, why: 'RPO looks backward to the last good state; RTO looks forward to restoration.' },
      { t: 'RPO is time to restore; RTO is acceptable data loss', why: 'Reversed.' },
      { t: 'Both measure mean time between failures', why: 'MTBF is a reliability metric, unrelated.' },
      { t: 'Both are determined by the security team alone', why: 'They are business decisions informed by impact analysis.' }
    ],
    explain: 'RPO drives backup frequency; RTO drives recovery architecture and spend.'
  }),
  q('e38', 'D5', 'mcq', 'Under GDPR, a controller must notify the supervisory authority of a personal data breach within what period, and from when?', {
    options: [
      { t: '72 hours from becoming aware of the breach', correct: true, why: 'The clock starts at awareness, not at the breach, and not at completion of the investigation.' },
      { t: '30 days from the date of the breach', why: 'Too long and the wrong trigger.' },
      { t: '24 hours from the first alert', why: 'Not the GDPR standard.' },
      { t: 'Only after the investigation concludes', why: 'Notification is explicitly not contingent on a completed investigation.' }
    ],
    explain: 'Notification may be phased as facts emerge. Being unable to scope the breach does not pause the clock, which is one reason logging matters commercially.'
  }),
  q('e39', 'D5', 'multi', 'Which belong in a third-party risk management programme? Select all that apply.', {
    options: [
      { t: 'Security assessment before contract signature', correct: true, why: 'Due diligence is the first gate.' },
      { t: 'Contractual security requirements and a right to audit', correct: true, why: 'Expectations must be enforceable.' },
      { t: 'Scheduled review and revocation of vendor credentials and access', correct: true, why: 'Offboarding failures are a leading breach vector.' },
      { t: 'Assuming the vendor\'s certification covers your specific risks', why: 'A certificate attests to a scope that may not include what you rely on.' }
    ],
    explain: 'The single highest-value item is the third: dormant vendor access caused several of 2026\'s largest incidents.'
  }),
  q('e40', 'D5', 'mcq', 'What is the primary purpose of a business impact analysis?', {
    options: [
      { t: 'To identify critical functions and the consequences of their disruption over time, informing recovery priorities', correct: true, why: 'It establishes what matters, how quickly, and therefore what to restore first.' },
      { t: 'To enumerate technical vulnerabilities in the environment', why: 'That is vulnerability assessment.' },
      { t: 'To test whether staff can detect phishing', why: 'That is security awareness testing.' },
      { t: 'To satisfy an auditor with documentation', why: 'A by-product, not the purpose.' }
    ],
    explain: 'BIA produces the dependency map and the RTO and RPO values that everything in continuity planning depends on.'
  })
];
