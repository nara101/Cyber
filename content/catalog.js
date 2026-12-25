export const phases = [
  { n: 1, title: 'Fundamentals', blurb: 'Networking, operating systems, cryptography, identity, web basics, risk and governance.', hours: '100-140' },
  { n: 2, title: 'Application & offensive security', blurb: 'Recon, OWASP Top 10:2025, exploitation, privilege escalation, reporting.', hours: '180-260' },
  { n: 3, title: 'Defensive security & SOC', blurb: 'Log analysis, SIEM, detection engineering, threat hunting, forensics, incident response.', hours: '150-220' },
  { n: 4, title: 'AI & cloud security', blurb: 'Cloud and container security, DevSecOps, LLM and agentic AI risk, post-quantum readiness.', hours: '60-90' }
];

const M = (n, phase, title, summary, opts = {}) => ({
  id: 'm' + String(n).padStart(2, '0'),
  n, phase, title, summary,
  ready: !!opts.ready,
  prerequisites: opts.prereq || (n > 1 ? ['m' + String(n - 1).padStart(2, '0')] : []),
  certDomains: opts.cert || []
});

export const modules = [
  // Phase 1
  M(1, 1, 'Security first principles', 'CIA triad, AAA, non-repudiation, zero trust, least privilege, and the six types of control.', { ready: true, cert: ['SY0-801 1.1'] }),
  M(2, 1, 'Networking for security', 'TCP/IP, the handshake a scanner abuses, DNS, ARP, DHCP and the TLS handshake.', { ready: true, cert: ['SY0-801 3.1'] }),
  M(3, 1, 'Operating systems and privilege', 'Linux permissions and SUID, Windows SAM, LSASS and tokens, and where credentials live.', { ready: true, cert: ['SY0-801 4.1'] }),
  M(4, 1, 'Cryptography', 'Symmetric and asymmetric, hashing, PKI, certificates, key management, post-quantum algorithms.', { cert: ['SY0-801 1.3'] }),
  M(5, 1, 'Identity and access management', 'Authentication vs authorisation, MFA, SAML, OIDC, OAuth 2.0, Kerberos, privileged access.', { cert: ['SY0-801 4.5'] }),
  M(6, 1, 'Web application fundamentals', 'HTTP, cookies, sessions, same-origin policy, CORS, CSP and security headers.'),
  M(7, 1, 'Threat modelling', 'STRIDE, attack trees, abuse cases and trust boundaries, applied to your own code.'),
  M(8, 1, 'Threat landscape and actors', 'Nation-state, ransomware ecosystem, access brokers, insiders, and the structure of MITRE ATT&CK.', { cert: ['SY0-801 2.1'] }),
  M(9, 1, 'Vulnerability management', 'CVE, CVSS v4, EPSS, CISA KEV, SBOM, and prioritisation when you cannot fix everything.', { cert: ['SY0-801 4.3'] }),
  M(10, 1, 'Security architecture', 'Segmentation, defence in depth, secure by design, cloud shared responsibility.', { cert: ['SY0-801 3.1'] }),
  M(11, 1, 'Governance, risk and compliance', 'Risk management, NIST CSF 2.0, ISO/IEC 27001:2022, GDPR, Indonesia PDP Law, audits, third-party risk.', { cert: ['SY0-801 5.1'] }),
  M(12, 1, 'Security operations basics', 'Logging, monitoring, alerting, hardening, asset inventory and change management.', { cert: ['SY0-801 4.1'] }),
  // Phase 2
  M(13, 2, 'Lab, method and ethics', 'Kali, target VMs, scoping, rules of engagement and the legal line you never cross.'),
  M(14, 2, 'Reconnaissance and OSINT', 'Passive and active recon, DNS and subdomain enumeration, certificate transparency.'),
  M(15, 2, 'Scanning and enumeration', 'Nmap, service fingerprinting, SMB, LDAP and SNMP enumeration.'),
  M(16, 2, 'OWASP Top 10:2025, end to end', 'All ten categories, what changed from 2021, and how to test each one.'),
  M(17, 2, 'Injection in depth', 'SQLi union, blind and time-based, NoSQL, command injection, SSTI, LDAP injection.'),
  M(18, 2, 'Broken access control', 'IDOR, missing function-level checks, CORS mistakes and SSRF.'),
  M(19, 2, 'Authentication and session attacks', 'Credential stuffing, JWT flaws, session fixation, OAuth misconfiguration.'),
  M(20, 2, 'Client-side attacks', 'Reflected, stored and DOM XSS, CSRF, clickjacking, prototype pollution.'),
  M(21, 2, 'File upload, deserialisation and RCE', 'Upload filters, polyglots, PHP and Python deserialisation, path traversal.'),
  M(22, 2, 'API security', 'REST and GraphQL, OWASP API Top 10, BOLA, BFLA, mass assignment.'),
  M(23, 2, 'Supply chain attacks', 'Dependency confusion, typosquatting, CI/CD compromise, SBOM verification.'),
  M(24, 2, 'Network and infrastructure exploitation', 'Metasploit, service exploits, pivoting, tunnelling, lateral movement.'),
  M(25, 2, 'Privilege escalation', 'Linux SUID, sudo and cron; Windows tokens and services; Kerberoasting and DCSync.'),
  M(26, 2, 'Password and credential attacks', 'Hashcat, rule-based cracking, pass-the-hash, credential dumping.'),
  M(27, 2, 'Social engineering', 'Phishing, vishing, pretexting, and why the human path keeps winning.'),
  M(28, 2, 'Reporting and remediation', 'Writing findings, risk rating, executive summaries, retest discipline.'),
  // Phase 3
  M(29, 3, 'SOC structure and triage', 'Analyst tiers, alert queues, SLAs, escalation and handover notes.'),
  M(30, 3, 'Log sources and normalisation', 'Windows event IDs, Sysmon, auditd, cloud audit logs, network flows.'),
  M(31, 3, 'SIEM fundamentals', 'Query languages, correlation, dashboards and the economics of retention.'),
  M(32, 3, 'Detection engineering', 'Sigma rules, ATT&CK mapping, the Pyramid of Pain, detection-as-code, tuning.'),
  M(33, 3, 'Endpoint detection and response', 'Process trees, telemetry, behavioural detection and evasion from the defender side.'),
  M(34, 3, 'Network defence', 'IDS and IPS, Suricata, Zeek, DNS and TLS monitoring, beaconing detection.'),
  M(35, 3, 'Threat intelligence', 'IOCs vs TTPs, Diamond Model, kill chain, STIX and TAXII.'),
  M(36, 3, 'Threat hunting', 'Hypothesis-driven and ATT&CK-driven hunts, and documenting what you did not find.'),
  M(37, 3, 'Malware analysis basics', 'Static and dynamic triage, sandboxing, strings, packing, YARA rules.'),
  M(38, 3, 'Digital forensics', 'Disk and memory forensics, Volatility, timeline analysis, Windows artefacts.'),
  M(39, 3, 'Incident response', 'NIST SP 800-61 lifecycle, containment strategy, evidence handling, lessons learned.'),
  M(40, 3, 'Ransomware response', 'Double extortion, the payment decision, recovery sequencing, disclosure duties.'),
  M(41, 3, 'Cloud and identity incident response', 'Token theft, OAuth consent abuse, cloud log analysis, revocation mechanics.'),
  M(42, 3, 'Purple teaming', 'Adversary emulation, Atomic Red Team, Caldera, detection gap analysis.'),
  // Phase 4
  M(43, 4, 'Cloud security fundamentals', 'IAM policy, shared responsibility, storage and network misconfiguration, CSPM.'),
  M(44, 4, 'Container and Kubernetes security', 'Image scanning, runtime security, RBAC, isolation, container escape.'),
  M(45, 4, 'DevSecOps and pipeline security', 'SAST, DAST, SCA, secrets management, signed builds.'),
  M(46, 4, 'Zero trust in practice', 'Identity-centric access, microsegmentation, and where zero trust is oversold.'),
  M(47, 4, 'LLM application security', 'Prompt injection, sensitive information disclosure, improper output handling, system prompt leakage.'),
  M(48, 4, 'Agentic AI security', 'Goal hijack, tool misuse, privilege abuse, memory poisoning, inter-agent communication.'),
  M(49, 4, 'AI red teaming', 'Jailbreaks, evaluation harnesses, guardrail testing.'),
  M(50, 4, 'Defending AI systems', 'MITRE ATLAS, model supply chain, AI bill of materials, agent behaviour monitoring.'),
  M(51, 4, 'Post-quantum readiness', 'Harvest-now-decrypt-later, ML-KEM and ML-DSA, crypto inventory, migration sequencing.'),
  M(52, 4, 'Capstone', 'One environment you attack, detect, respond to and report on, graded end to end.')
];

export const loaders = {
  m01: () => import('./m01.js'),
  m02: () => import('./m02.js'),
  m03: () => import('./m03.js')
};

export function moduleById(id) { return modules.find(m => m.id === id); }
