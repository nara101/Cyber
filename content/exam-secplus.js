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
  }),

  /* ---------- D1 General Security Concepts (6 more) ---------- */
  q('e41', 'D1', 'mcq', 'An organisation issues each administrator a separate account for privileged work, distinct from the account they use for email and browsing. Which principle does this implement?', {
    options: [
      { t: 'Separation of privilege through distinct administrative identities', correct: true, why: 'Phishing and web-borne compromise land on the day-to-day account, which holds no elevated rights.' },
      { t: 'Separation of duties', why: 'That splits a single sensitive action between two people, which is a different control.' },
      { t: 'Defence in depth', why: 'A broader principle; this is a specific application of least privilege.' },
      { t: 'Non-repudiation', why: 'Concerns proving who performed an action, not limiting what an account can do.' }
    ],
    explain: 'Combine it with removing standing privilege so the administrative account holds rights only when elevated.'
  }),
  q('e42', 'D1', 'multi', 'Which properties does a digital signature provide? Select all that apply.', {
    options: [
      { t: 'Integrity', correct: true, why: 'Any modification invalidates the signature.' },
      { t: 'Authenticity', correct: true, why: 'Only the private key holder could have produced it.' },
      { t: 'Non-repudiation', correct: true, why: 'The signer cannot credibly deny having signed.' },
      { t: 'Confidentiality', why: 'Signing does not conceal the content. The message remains readable.' }
    ],
    explain: 'A hash alone gives integrity. Adding a private key gives the other two.'
  }),
  q('e43', 'D1', 'mcq', 'A deployment refuses all requests when the authorisation service is unreachable. Which design principle is being followed?', {
    options: [
      { t: 'Fail closed', correct: true, why: 'When a control cannot render a decision, the safe default is denial.' },
      { t: 'Implicit deny', why: 'Related, and that concerns what is not expressly permitted rather than what happens on failure.' },
      { t: 'Least privilege', why: 'Concerns the scope of granted access, not failure behaviour.' },
      { t: 'Defence in depth', why: 'Concerns layering independent controls.' }
    ],
    explain: 'Treating no answer as no objection is one of the most common access control failures.'
  }),
  q('e44', 'D1', 'mcq', 'Which statement about hashing and encryption is correct?', {
    options: [
      { t: 'Hashing is one-way and keyless; encryption is reversible with the appropriate key', correct: true, why: 'Hashing provides integrity. Encryption provides confidentiality and is designed to be reversed.' },
      { t: 'Both are reversible given sufficient computational resources', why: 'A cryptographic hash is not designed to be reversed, and preimage resistance is the property that prevents it.' },
      { t: 'Hashing uses a key and encryption does not', why: 'The reverse. A keyed hash is an HMAC, which is a distinct construction.' },
      { t: 'Encryption provides integrity and hashing provides confidentiality', why: 'Both halves are inverted. Encryption alone does not detect tampering.' }
    ],
    explain: 'Encryption without integrity is a half-measure, which is why authenticated encryption modes exist.'
  }),
  q('e45', 'D1', 'mcq', 'A company deploys bollards outside its data centre entrance. Classify this control.', {
    options: [
      { t: 'Physical and preventive', correct: true, why: 'It acts in the physical world and physically stops a vehicle regardless of intent.' },
      { t: 'Physical and deterrent', why: 'Bollards do more than discourage; they physically prevent the action.' },
      { t: 'Operational and preventive', why: 'Operational controls are carried out by people as a daily duty.' },
      { t: 'Technical and compensating', why: 'Not technology-implemented, and nothing indicates it substitutes for an unavailable control.' }
    ],
    explain: 'Category and type are separate dimensions applied to the same control.'
  }),
  q('e46', 'D1', 'fill', 'Name the principle stating that a subject should receive only the access required to perform its function, and no more.', {
    accept: ['least\\s*privilege', 'polp', 'principle\\s*of\\s*least\\s*privilege'],
    answerShown: 'Least privilege',
    placeholder: 'two words',
    explain: 'It applies to service accounts and workload identities as much as to people, and is most often neglected there.'
  }),

  /* ---------- D2 Threats, Vulnerabilities and Attacks (10 more) ---------- */
  q('e47', 'D2', 'mcq', 'An attacker sends one commonly used password against five thousand accounts, one attempt each. Account lockout is set at five failures. What happens?', {
    options: [
      { t: 'No account approaches the lockout threshold, so the control provides no protection', correct: true, why: 'Lockout counts failures per account. Detection requires counting distinct usernames per source across the tenant.' },
      { t: 'Every account locks after the first failure', why: 'One failure is well below a threshold of five.' },
      { t: 'The source address is blocked automatically', why: 'Only if a separate source-based control exists, which lockout is not.' },
      { t: 'The attack fails because the password is too common to be accepted', why: 'Password policy governs what users may set, not what an attacker may try.' }
    ],
    explain: 'Password spraying is designed specifically to stay under per-account thresholds.'
  }),
  q('e48', 'D2', 'mcq', 'A specialist breaches organisations and sells the resulting access to ransomware affiliates. What is this role called?', {
    options: [
      { t: 'Initial access broker', correct: true, why: 'They separate intrusion from monetisation, which is why weeks often pass between breach and deployment.' },
      { t: 'Ransomware-as-a-service operator', why: 'That role builds and maintains the encryptor and leak site.' },
      { t: 'Affiliate', why: 'The affiliate performs the deployment using the operator\'s tooling.' },
      { t: 'Hacktivist', why: 'Motivated by message rather than money.' }
    ],
    explain: 'The gap between brokered access and deployment is a detection window most organisations fail to use.'
  }),
  q('e49', 'D2', 'mcq', 'An application builds a filesystem path from a user-supplied parameter and returns the file. Which remediation is most reliable?', {
    options: [
      { t: 'Accept an identifier and map it to a fixed set of permitted files rather than accepting a path at all', correct: true, why: 'Input that cannot name a location cannot escape the directory. Filtering traversal sequences has a long bypass history.' },
      { t: 'Strip traversal sequences from the parameter before use', why: 'Encoding variants and normalisation differences defeat this repeatedly.' },
      { t: 'Run the application as an unprivileged user', why: 'Bounds impact; the traversal still occurs.' },
      { t: 'Store the files outside the web root', why: 'Good practice that does not prevent a constructed path from reaching them.' }
    ],
    explain: 'If a path must be accepted, resolve to a canonical absolute path first and then verify it lies inside the permitted directory.'
  }),
  q('e50', 'D2', 'multi', 'Which are characteristics of adversary-in-the-middle phishing? Select all that apply.', {
    options: [
      { t: 'It proxies the genuine login page so everything the victim sees is real', correct: true, why: 'There is no visual indicator for the user to detect.' },
      { t: 'It relays the multi-factor challenge in real time', correct: true, why: 'This is why TOTP and push notification are defeated.' },
      { t: 'It captures the resulting session cookie rather than only credentials', correct: true, why: 'The session is the objective, because it bypasses the authentication stage entirely.' },
      { t: 'It succeeds against FIDO2 security keys', why: 'Origin binding means the authenticator will not sign for the proxy domain.' }
    ],
    explain: 'Phishing-resistant authentication is the control that defeats this technique rather than mitigating it.'
  }),
  q('e51', 'D2', 'mcq', 'A vulnerability has a CVSS base score of 9.8, an EPSS score of 0.0003, and the affected function is unreachable from the application\'s code. How should it be prioritised?', {
    options: [
      { t: 'Low, because exploitation likelihood and reachability are both negligible despite the severity score', correct: true, why: 'CVSS base describes a worst-case deployment. Severity, likelihood, exposure and asset value together determine priority.' },
      { t: 'Critical, because any score above 9.0 requires emergency remediation', why: 'This is the CVSS trap: sorting a backlog by base score alone.' },
      { t: 'Critical, because EPSS scores are unreliable for new vulnerabilities', why: 'Unreachability alone would justify deprioritising it.' },
      { t: 'It cannot be prioritised without a penetration test', why: 'Reachability analysis answers this from the codebase.' }
    ],
    explain: 'A 6.5 on an internet-facing appliance listed in KEV outranks this comfortably.'
  }),
  q('e52', 'D2', 'mcq', 'An internal package name is registered on a public registry with a higher version number, and the build resolves to it. What is this attack?', {
    options: [
      { t: 'Dependency confusion', correct: true, why: 'The resolver prefers the highest version across configured sources, and internal names are discoverable from public artefacts.' },
      { t: 'Typosquatting', why: 'That relies on a developer mistyping a package name.' },
      { t: 'Maintainer account compromise', why: 'That publishes a malicious version of a genuine package.' },
      { t: 'Build system compromise', why: 'There the source is clean and the artefact is not.' }
    ],
    explain: 'Scope internal names under an organisation namespace and bind them to the private registry only.'
  }),
  q('e53', 'D2', 'mcq', 'Which initial access method accounts for the largest share of current intrusions?', {
    options: [
      { t: 'Valid credentials obtained through phishing, infostealer malware or purchase', correct: true, why: 'No exploit is involved, which is why identity has become the primary perimeter.' },
      { t: 'Zero-day exploitation of desktop operating systems', why: 'Real and comparatively rare.' },
      { t: 'Physical access to corporate premises', why: 'Uncommon as a primary route at scale.' },
      { t: 'Denial of service as a precursor to intrusion', why: 'Disruptive rather than an access method.' }
    ],
    explain: 'Exploitation of internet-facing edge devices and third-party compromise complete the leading set.'
  }),
  q('e54', 'D2', 'mcq', 'A user approves a consent prompt from their genuine identity provider, granting a third-party application mailbox read and offline access. What remediation removes the access?', {
    options: [
      { t: 'Revoking the application\'s OAuth grant and refresh tokens', correct: true, why: 'No credential was stolen, so password resets and MFA re-enrolment leave the grant intact.' },
      { t: 'Forcing a password reset for the user', why: 'The refresh token was issued legitimately and survives it.' },
      { t: 'Re-enrolling the user\'s multi-factor method', why: 'The grant does not depend on MFA registration.' },
      { t: 'Blocking the sender domain of the originating email', why: 'Prevents recurrence without removing the existing access.' }
    ],
    explain: 'Consent phishing requires no credential theft, so credential remediation does not touch it.'
  }),
  q('e55', 'D2', 'fill', 'Name the ransomware tactic of exfiltrating data before encrypting it, so that restoring from backup does not end the incident.', {
    accept: ['double\\s*extortion', 'dual\\s*extortion'],
    answerShown: 'Double extortion',
    placeholder: 'two words',
    explain: 'It became standard once backups defeated encryption-only attacks.'
  }),
  q('e56', 'D2', 'mcq', 'An attacker modifies an XML document so that a valid signature covers one element while the service provider reads a different, unsigned element. What is this?', {
    options: [
      { t: 'XML signature wrapping', correct: true, why: 'The library verifies a genuine signature over an element the application never consumes.' },
      { t: 'XML external entity injection', why: 'That abuses entity resolution to read files or reach internal services.' },
      { t: 'Cross-site request forgery', why: 'Unrelated mechanism.' },
      { t: 'Session fixation', why: 'Concerns a session identifier planted before authentication.' }
    ],
    explain: 'Correct validation requires confirming that the element consumed is the element that was signed.'
  }),

  /* ---------- D3 Security Architecture (8 more) ---------- */
  q('e57', 'D3', 'mcq', 'Why must a DMZ be prevented from initiating connections into the internal network?', {
    options: [
      { t: 'Otherwise compromising an internet-facing host yields a route to internal systems, which removes the DMZ\'s containment property', correct: true, why: 'The correct pattern is that the internal side pulls, or a broker mediates with a one-way flow.' },
      { t: 'Because inbound traffic must be inspected before it reaches the DMZ', why: 'Perimeter inspection is a separate control.' },
      { t: 'Because DMZ hosts cannot terminate TLS connections', why: 'They routinely do.' },
      { t: 'Because internal systems use private addressing that the DMZ cannot route', why: 'Routing is a configuration choice; the requirement is a security property.' }
    ],
    explain: 'A single permitted inbound port is still a route an attacker on the web server inherits.'
  }),
  q('e58', 'D3', 'mcq', 'A database is synchronously replicated across three availability zones. Does this satisfy the organisation\'s backup requirement?', {
    options: [
      { t: 'No — replication copies the current state, including destructive changes, to every replica', correct: true, why: 'Backup provides a copy of a past state held where current credentials cannot reach it.' },
      { t: 'Yes, provided the zones are geographically separated', why: 'Geographic separation addresses site failure, not logical destruction.' },
      { t: 'Yes, because three copies satisfy the 3-2-1 rule', why: 'Three live replicas of one present state are a single copy in three places.' },
      { t: 'Only if one replica is configured as read-only', why: 'A read-only replica still receives replicated destructive changes.' }
    ],
    explain: 'High availability survives component failure. Disaster recovery restores from a past state.'
  }),
  q('e59', 'D3', 'multi', 'Which responsibilities remain with the customer under a SaaS model? Select all that apply.', {
    options: [
      { t: 'Configuration of the service, including sharing and retention settings', correct: true, why: 'Provider defaults are a starting point; the settings are the customer\'s decision.' },
      { t: 'Identity and access management for their users', correct: true, why: 'Who has accounts, with what roles and what authentication strength.' },
      { t: 'The data itself, including classification and retention', correct: true, why: 'The customer decides what goes in and what it is worth.' },
      { t: 'Patching the underlying application platform', why: 'The provider patches the platform in a SaaS model.' }
    ],
    explain: 'Configuration, identity and data never move, which is where most cloud breaches occur.'
  }),
  q('e60', 'D3', 'mcq', 'An organisation deploys three web application firewalls from three vendors in series and describes it as defence in depth. What is wrong with the reasoning?', {
    options: [
      { t: 'Layers count as depth only when they fail for different reasons, and pattern-matching filters share a failure mode', correct: true, why: 'Controls with a common failure mode are one control with several invoices.' },
      { t: 'Chaining web application firewalls is technically unsupported', why: 'A deployment detail rather than the conceptual flaw.' },
      { t: 'Defence in depth requires controls at different network layers specifically', why: 'It requires independence, which may or may not involve different layers.' },
      { t: 'Nothing — vendor diversity is a recognised depth strategy', why: 'Diversity helps against implementation bugs but not a shared detection approach.' }
    ],
    explain: 'Test each layer by asking what makes it fail. Matching answers mean one layer.'
  }),
  q('e61', 'D3', 'mcq', 'Which cloud component is most closely analogous to a domain controller in terms of compromise impact?', {
    options: [
      { t: 'The control plane API', correct: true, why: 'It is the administrative authority over the estate; an attacker holding it may never touch a workload.' },
      { t: 'The virtual private cloud network configuration', why: 'Significant and far narrower in reach.' },
      { t: 'The container registry', why: 'A supply chain concern rather than estate-wide administrative authority.' },
      { t: 'The managed database service', why: 'Holds data without conferring administrative control.' }
    ],
    explain: 'Protect it with phishing-resistant MFA, no standing admin, separate identities and alerting on administrative API calls.'
  }),
  q('e62', 'D3', 'mcq', 'What property distinguishes a container from a virtual machine for isolation purposes?', {
    options: [
      { t: 'A container shares the host kernel, so a kernel vulnerability reachable from inside can reach the host', correct: true, why: 'A hypervisor boundary means compromising a guest kernel does not yield the host.' },
      { t: 'Containers have no filesystem isolation', why: 'They have a restricted filesystem view.' },
      { t: 'Containers cannot restrict network access', why: 'Network namespaces provide it.' },
      { t: 'Virtual machines cannot be escaped under any circumstances', why: 'Escapes exist; they are far rarer and harder.' }
    ],
    explain: 'For running your own code, container isolation is appropriate. For untrusted code it is not.'
  }),
  q('e63', 'D3', 'mcq', 'An organisation separates development, staging and production into distinct cloud accounts. What security property does this provide?', {
    options: [
      { t: 'A boundary above the policy layer, so an identity in one account cannot reach another regardless of its permissions', correct: true, why: 'It also bounds control plane compromise to a single account and leaves no shared network to misconfigure.' },
      { t: 'Automatic encryption of all cross-account traffic', why: 'Encryption is configured separately.' },
      { t: 'Elimination of the need for identity and access management', why: 'IAM remains essential within each account.' },
      { t: 'Reduced cloud provider costs through isolation', why: 'Costs are generally unaffected or slightly higher.' }
    ],
    explain: 'It is segmentation in a form that is both stronger and easier to operate than network segmentation.'
  }),
  q('e64', 'D3', 'fill', 'Name the recovery metric that specifies the maximum acceptable data loss, expressed as a period of time.', {
    accept: ['rpo', 'recovery\\s*point\\s*objective'],
    answerShown: 'RPO (recovery point objective)',
    placeholder: 'an acronym or three words',
    explain: 'RTO specifies how long until service returns; RPO specifies how far back the restored data is.'
  }),

  /* ---------- D4 Security Operations (11 more) ---------- */
  q('e65', 'D4', 'mcq', 'A detection rule fires one hundred times daily with a two percent true positive rate. What is the most serious consequence?', {
    options: [
      { t: 'Analysts learn to dismiss it unread, and that habit generalises to other alerts', correct: true, why: 'The second-order behavioural effect is worse than the wasted effort.' },
      { t: 'Increased SIEM licensing costs from alert volume', why: 'Licensing is usually by ingest volume, and cost is not the main harm.' },
      { t: 'The two daily true positives are investigated more slowly', why: 'A real effect, secondary to the behavioural one.' },
      { t: 'Nothing, provided the team is adequately staffed', why: 'Staffing pays more people to close it unread.' }
    ],
    explain: 'Tune aggressively, suppress known-benign patterns at the rule, and delete rules that have never produced a true positive.'
  }),
  q('e66', 'D4', 'mcq', 'An organisation retains security logs for thirty days. Why is this problematic?', {
    options: [
      { t: 'Intrusion dwell time frequently exceeds thirty days, so the beginning of an incident is gone when it is detected', correct: true, why: 'Without the earliest activity you cannot bound the incident, which forces worst-case assumptions in notification.' },
      { t: 'Thirty days is insufficient for anomaly detection baselines', why: 'A secondary consideration.' },
      { t: 'All compliance frameworks mandate twelve months', why: 'Requirements vary; the operational argument stands independently.' },
      { t: 'It is not problematic provided alerting is real-time', why: 'Real-time alerting does not reconstruct what happened before.' }
    ],
    explain: 'Tiered retention with tested rehydration usually satisfies both budget and investigation requirements.'
  }),
  q('e67', 'D4', 'order', 'An account compromise is confirmed. Put the remediation steps in the order that actually ends the attacker\'s access.', {
    items: [
      'Revoke all active sessions and refresh tokens',
      'Reset or disable the credential',
      'Remove authenticators, application grants and other persistence the attacker added',
      'Investigate what was done during the period of access'
    ],
    explain: 'Resetting the password first leaves the live session running. Authenticators and OAuth grants survive both the revocation and the reset.'
  }),
  q('e68', 'D4', 'mcq', 'Which endpoint telemetry field set makes process logging investigatively useful?', {
    options: [
      { t: 'Full command line together with the parent process', correct: true, why: 'Without command lines, process events record that something ran and nothing about what it did.' },
      { t: 'Process name and file hash', why: 'Identifies the binary, and living-off-the-land techniques use legitimate binaries.' },
      { t: 'Process start and exit timestamps', why: 'Useful for timeline construction, not for establishing behaviour.' },
      { t: 'CPU and memory consumption per process', why: 'A performance signal rather than a security one.' }
    ],
    explain: 'Enabling command-line logging is among the highest-value free configuration changes available.'
  }),
  q('e69', 'D4', 'mcq', 'During incident response, which action should precede collecting volatile evidence?', {
    options: [
      { t: 'Network isolation of the affected host, which stops harm without destroying evidence', correct: true, why: 'Terminating processes and quarantining files first destroys the memory evidence needed to establish scope.' },
      { t: 'Terminating the suspicious process', why: 'Irreversible, and it destroys that process\'s memory.' },
      { t: 'Rebooting the host to clear the infection', why: 'Destroys memory, connections and running process state in one action.' },
      { t: 'Quarantining the suspicious file', why: 'May remove the artefact before it was collected.' }
    ],
    explain: 'Isolate, collect memory, collect the triage package, then terminate and remediate.'
  }),
  q('e70', 'D4', 'multi', 'Which network observations survive TLS encryption without decryption? Select all that apply.', {
    options: [
      { t: 'Connection volume, direction and duration', correct: true, why: 'Sufficient to establish exfiltration volume and timing.' },
      { t: 'The DNS query that preceded the connection', correct: true, why: 'It names the destination even when the session does not.' },
      { t: 'Timing regularity across repeated connections', correct: true, why: 'This is where beaconing detection lives, and it is a property of timing rather than content.' },
      { t: 'The HTTP request path and query parameters', why: 'Inside the encrypted session.' }
    ],
    explain: 'Beaconing detection is computable from flow records alone, needing no decryption, agent or signature.'
  }),
  q('e71', 'D4', 'mcq', 'An endpoint agent stops reporting from a host. Why is this among the most consequential alerts to configure?', {
    options: [
      { t: 'Every detection on that host stops working while the console shows nothing, which is indistinguishable from a quiet host', correct: true, why: 'Reconciling reporting agents against the asset inventory is the detection, and it requires that inventory to exist.' },
      { t: 'The agent licence is wasted while it is not running', why: 'A cost consideration, not a security one.' },
      { t: 'Agent restarts always indicate tampering', why: 'Updates and reboots also cause them; the alert prompts investigation rather than asserting compromise.' },
      { t: 'The host will fail compliance reporting', why: 'True and far less consequential than the visibility loss.' }
    ],
    explain: 'Organisations routinely hold extensive endpoint tooling with no alert for the agent not running.'
  }),
  q('e72', 'D4', 'mcq', 'A SOC analyst closes an alert with the reason "false positive". What is inadequate about this?', {
    options: [
      { t: 'It cannot be aggregated, so it provides no material for tuning the rule', correct: true, why: 'A rule whose closures are mostly "matched scheduled backup job" should have that job excluded at the rule.' },
      { t: 'It may be inaccurate, and the alert could be a true positive', why: 'A separate accuracy concern rather than the reason\'s usefulness.' },
      { t: 'Compliance frameworks require a detailed justification for every closure', why: 'Not the operational reason.' },
      { t: 'It does not record the time taken to triage', why: 'Timing is captured separately.' }
    ],
    explain: 'Aggregated closure reasons per rule are the raw material for tuning, and are the queue\'s most valuable output.'
  }),
  q('e73', 'D4', 'mcq', 'Which of these indicator types costs an adversary the most to change when you detect on it?', {
    options: [
      { t: 'Tactics, techniques and procedures', correct: true, why: 'Changing how they operate requires retraining and retooling, and the detection remains valid for years.' },
      { t: 'File hashes', why: 'A single byte change produces a new hash.' },
      { t: 'IP addresses', why: 'Cheap to rotate and often rented by the hour.' },
      { t: 'Domain names', why: 'Annoying in volume and far below behaviour in cost.' }
    ],
    explain: 'This is the Pyramid of Pain, and it is the argument for behavioural detection over indicator feeds.'
  }),
  q('e74', 'D4', 'mcq', 'An organisation\'s backups are stored on a server reachable with domain administrator credentials. Why is this a critical finding in the context of ransomware?', {
    options: [
      { t: 'Ransomware operators hold those credentials before deploying and destroy backups first, removing the alternative to paying', correct: true, why: 'Backups require separate authentication and immutability, not merely a separate network segment.' },
      { t: 'Domain credentials expire too frequently for reliable backup jobs', why: 'An operational concern unrelated to the risk.' },
      { t: 'Backup traffic would not be encrypted in transit', why: 'A separate consideration.' },
      { t: 'It prevents the backup server from being patched', why: 'Unrelated.' }
    ],
    explain: 'Immutable, separately authenticated, restore-tested backups determine whether an incident is a bad week or an existential event.'
  }),
  q('e75', 'D4', 'fill', 'Name the condition where a system\'s running configuration gradually diverges from its hardened baseline.', {
    accept: ['config(uration)?\\s*drift', 'drift'],
    answerShown: 'Configuration drift',
    placeholder: 'two words',
    explain: 'Configuration as code and continuous compliance scanning address it; immutable infrastructure removes the category.'
  }),

  /* ---------- D5 Security Program Management and Oversight (5 more) ---------- */
  q('e76', 'D5', 'mcq', 'An asset valued at 400,000 would lose 50% of its value in an incident expected once every five years. What is the annualised loss expectancy?', {
    options: [
      { t: '40,000', correct: true, why: 'SLE = 400,000 x 0.5 = 200,000. ARO = 0.2. ALE = 200,000 x 0.2 = 40,000.' },
      { t: '200,000', why: 'That is the single loss expectancy, before annualising by frequency.' },
      { t: '80,000', why: 'This applies an ARO of 0.4 rather than 0.2.' },
      { t: '1,000,000', why: 'This multiplies by five rather than by one fifth.' }
    ],
    explain: 'The arithmetic is trivial; the annualised rate of occurrence is the estimate that dominates the result.'
  }),
  q('e77', 'D5', 'mcq', 'A vendor states that it holds ISO/IEC 27001 certification. What should be examined first?', {
    options: [
      { t: 'The scope statement on the certificate and the Statement of Applicability', correct: true, why: 'Scope is routinely narrower than assumed, and the Statement of Applicability records which controls were excluded and why.' },
      { t: 'The certificate\'s expiry date', why: 'Worth checking and far less informative.' },
      { t: 'The number of Annex A controls implemented', why: 'A count without exclusions and justifications says little.' },
      { t: 'The certification body\'s accreditation', why: 'Relevant and it does not tell you what was certified.' }
    ],
    explain: 'A certification claim without a scope is a marketing statement.'
  }),
  q('e78', 'D5', 'mcq', 'Under GDPR, when does the seventy-two hour breach notification period begin?', {
    options: [
      { t: 'When the organisation becomes aware of the breach', correct: true, why: 'Partial notification with follow-up detail is expected; waiting for investigative certainty is the common cause of missed deadlines.' },
      { t: 'When a forensic investigation confirms the scope', why: 'Confirmation is not the trigger.' },
      { t: 'When affected data subjects are first notified', why: 'That is a separate obligation with a different trigger.' },
      { t: 'When the supervisory authority makes contact', why: 'The duty to notify is proactive.' }
    ],
    explain: 'Indonesia\'s PDP Law specifies 3x24 hours and requires notifying the data subject as well as the authority.'
  }),
  q('e79', 'D5', 'mcq', 'A finding is recorded as "risk accepted" with no further detail. What is missing?', {
    options: [
      { t: 'Who accepted it, on what date, with what justification, and when it will be reviewed', correct: true, why: 'Without those four, there is no accountable decision — the finding is unassigned rather than accepted.' },
      { t: 'A CVSS score for the finding', why: 'Useful context; it does not create accountability.' },
      { t: 'A compensating control, which acceptance always requires', why: 'Acceptance means proceeding without further control; adding one makes it mitigation.' },
      { t: 'Nothing — acceptance is a complete response in itself', why: 'As a decision it is legitimate; as an undated, unowned record it is indistinguishable from being ignored.' }
    ],
    explain: 'Acceptance is the response most often abused, because it is what "ignored" is called in writing.'
  }),
  q('e80', 'D5', 'multi', 'Which sources provide genuine information when assessing a supplier\'s security posture? Select all that apply.', {
    options: [
      { t: 'The exceptions section of a SOC 2 Type II report', correct: true, why: 'Every report has exceptions; what they were and how they were handled is the signal.' },
      { t: 'Contract terms covering breach notification, subprocessors and data deletion', correct: true, why: 'The questionnaire is advisory; the contract is the only part that binds.' },
      { t: 'Published post-incident write-ups the supplier has produced about itself', correct: true, why: 'Rare, and the best available signal of how an organisation behaves under pressure.' },
      { t: 'A completed vendor security questionnaire', why: 'Usually answered by a sales engineer and rarely verified. It produces documentation rather than information.' }
    ],
    explain: 'Grade diligence by the access and data the supplier holds, not by contract value.'
  })
];
