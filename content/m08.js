export default {
  id: 'm08',
  title: 'Threat landscape and actors',
  intro: 'Threats are not weather. They are people and organisations with budgets, incentives and constraints, and understanding the incentives predicts the behaviour better than any indicator feed.',
  lessons: [
    {
      id: 'l1',
      title: 'Who is actually attacking, and why',
      html: `
<h2>Who is actually attacking, and why</h2>
<p>Classify actors by <b>capability</b> and <b>motivation</b>, because together those two predict what they will do to you and how long they will persist.</p>

<table>
<thead><tr><th>Actor</th><th>Motivation</th><th>Capability</th><th>Gives up when</th></tr></thead>
<tbody>
<tr><td><b>Nation-state</b></td><td>Espionage, pre-positioning, sabotage</td><td>Very high — bespoke tooling, zero-days, years of patience</td><td>Never, for a target in scope</td></tr>
<tr><td><b>Organised crime</b></td><td>Money</td><td>High, professionalised, buys what it needs</td><td>The return on effort drops below the next target's</td></tr>
<tr><td><b>Hacktivist</b></td><td>Message, disruption, embarrassment</td><td>Low to medium; leans on availability and leaks</td><td>The news cycle moves on</td></tr>
<tr><td><b>Insider</b></td><td>Grievance, money, or pure accident</td><td>Low technically, enormous in access</td><td>Not applicable — they are already inside</td></tr>
<tr><td><b>Opportunist</b></td><td>Whatever is reachable</td><td>Low — public exploits against unpatched things</td><td>Immediately, if you are slightly harder than average</td></tr>
</tbody>
</table>

<div class="callout">
<h4>The economic read, which is the useful one</h4>
<p>Against a <b>financially motivated</b> actor, you do not need to be impenetrable. You need to be more expensive than the next organisation on their list. Patching, MFA and backups move you down that list cheaply, and most of the value of a security programme is exactly this.</p>
<p>Against a <b>nation-state</b> with your organisation specifically in scope, that logic fails entirely. They are not comparing you to anyone. Here the goal shifts from prevention to detection, containment and resilience: assume entry, make movement loud, and make recovery possible.</p>
<p>Knowing which of those two you face determines where your budget should go, and organisations that cannot answer it spend badly in both directions.</p>
</div>

<h3>The ransomware ecosystem, because it is a supply chain</h3>
<p>Treating ransomware as "a virus" misses what it is: a specialised industry with division of labour. The roles matter because each one is a separate point of disruption and a separate set of indicators.</p>
<ul>
<li><b>Initial access brokers</b> — specialists who breach organisations and sell the access on, usually for a few thousand dollars. Their methods are dull and effective: stolen VPN credentials, exposed RDP, unpatched edge devices, phishing. The gap between initial access and ransomware deployment is often weeks, which is a detection window most organisations fail to use.</li>
<li><b>Ransomware-as-a-service operators</b> — build and maintain the encryptor, the leak site and the negotiation portal, and take a cut.</li>
<li><b>Affiliates</b> — do the intrusion and deployment using the operator's tooling. This is why the same ransomware family shows wildly different tradecraft between incidents: different affiliates, different habits.</li>
<li><b>Launderers and negotiators</b> — move the proceeds, and in some cases negotiate on both sides of the same incident.</li>
</ul>
<p><b>Double extortion</b> — exfiltrate first, then encrypt — became standard because backups defeated encryption-only attacks. The consequence for you is that a clean restore no longer ends the incident: the data is already gone, and the disclosure obligation stands. Some groups have dropped encryption entirely and simply steal and extort, because encryption is the noisy part.</p>

<h3>Insiders, split into three</h3>
<p>Lumping insiders together produces controls that address none of them.</p>
<ul>
<li><b>Malicious</b> — acting deliberately, usually around resignation or after a grievance. The signal is behavioural, not technical: bulk access to data outside their role, especially in their final weeks.</li>
<li><b>Negligent</b> — the overwhelming majority of actual incidents. Misconfigured bucket, mistyped email recipient, credentials in a public repository. No malice and the data is equally gone.</li>
<li><b>Compromised</b> — a legitimate user whose account is under someone else's control. Indistinguishable from the real user in access logs, which is precisely the point and why identity analytics exist.</li>
</ul>
<p>The compromised case is the one that breaks naive monitoring, because every control that asks "is this a valid user" answers yes.</p>
`
    },
    {
      id: 'l2',
      title: 'MITRE ATT&CK, structurally',
      html: `
<h2>MITRE ATT&CK, structurally</h2>
<p>ATT&CK is a catalogue of what adversaries actually do, built from observed intrusions rather than theory. It is the shared vocabulary of defensive security, and knowing its <i>structure</i> matters more than memorising entries.</p>

<h3>The hierarchy</h3>
<ul>
<li><b>Tactic</b> — the adversary's objective at a point in time. "Credential Access" is a tactic. There are 14 in the enterprise matrix.</li>
<li><b>Technique</b> — how the objective is achieved. "OS Credential Dumping" (T1003) is a technique.</li>
<li><b>Sub-technique</b> — a specific variant. "LSASS Memory" (T1003.001) is a sub-technique.</li>
<li><b>Procedure</b> — the concrete implementation a particular group used. "Group X used a renamed copy of procdump to write an LSASS minidump to C:\\Windows\\Temp" is a procedure.</li>
</ul>
<p>The enterprise tactics, in rough order of an intrusion: Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact.</p>

<div class="callout warn">
<h4>It is not a sequence, and treating it as one causes mistakes</h4>
<p>The tactics are arranged for readability, not as a timeline. A real intrusion loops: discovery, then lateral movement, then more discovery, then credential access, then back to lateral movement. Some tactics never occur; some occur a dozen times.</p>
<p>The <b>Cyber Kill Chain</b> is the model that <i>is</i> a sequence — reconnaissance, weaponisation, delivery, exploitation, installation, command and control, actions on objectives. It is useful for explaining an intrusion to a non-technical audience and is a poor fit for modern attacks, which frequently begin with valid credentials and therefore skip weaponisation, delivery and exploitation entirely.</p>
</div>

<h3>What ATT&CK is good for</h3>
<ul>
<li><b>Coverage mapping.</b> Which techniques can you detect, and where are the gaps? Honest answer: fewer than the heat map suggests, because "we have an EDR" is not coverage of a technique.</li>
<li><b>A common language.</b> "They used T1566.001" is unambiguous; "spear phishing" is not.</li>
<li><b>Threat-informed prioritisation.</b> Which techniques do the groups that target your sector actually use? Build detection for those first.</li>
<li><b>Purple teaming.</b> Emulate a technique, check whether the detection fires, fix it. Module 42.</li>
</ul>

<h3>What it is not good for</h3>
<p>Counting. A heat map showing 60% coverage says nothing useful, because techniques are not equally weighted, equally common, or equally detectable, and partial coverage of a technique often means detecting one trivial variant of twelve. Treat ATT&CK as a checklist of <i>what to think about</i>, not a scoreboard. Module 32 covers building detections against it, including why coverage metrics mislead management.</p>

<h3>Related models, in one paragraph each</h3>
<p><b>The Diamond Model</b>: every intrusion event has an adversary, a capability, an infrastructure and a victim, and pivoting along any vertex finds related activity. Seeing a domain in one incident and searching for other victims of the same infrastructure is the Diamond Model in practice. It is an analytic tool, not a taxonomy.</p>
<p><b>The Pyramid of Pain</b>: ranks indicator types by how much it costs the adversary when you detect on them. Hashes are trivial to change, IP addresses easy, domains annoying, network and host artefacts painful, and <b>tools and TTPs</b> genuinely costly. This is the single best argument for behavioural detection over indicator feeds, and module 32 builds on it.</p>
`
    },
    {
      id: 'l3',
      title: 'Vectors, surfaces and how intrusions actually start',
      html: `
<h2>Vectors, surfaces and how intrusions actually start</h2>
<p>An <b>attack surface</b> is everything reachable that could be attacked. A <b>vector</b> is the specific route taken. Reducing surface is cheaper than defending it, which is why asset inventory is a security control and not an IT chore.</p>

<h3>Where intrusions begin, in practice</h3>
<p>Year after year, the same small set dominates, and it is not exotic:</p>
<ol>
<li><b>Valid credentials</b> — phished, stolen by infostealer, bought from a broker, or reused from an unrelated breach. No exploit involved. This is now the leading initial access method and it is why identity is the perimeter.</li>
<li><b>Public-facing application and edge device exploitation</b> — VPN concentrators, file transfer appliances, firewalls and management interfaces. These are internet-facing by design, often unpatched because patching them means an outage, and frequently excluded from EDR because they are appliances.</li>
<li><b>Phishing</b> — for credentials, for a session token, for consent, or to run something.</li>
<li><b>Third parties</b> — a supplier, a managed service provider, or a software update. Your controls are irrelevant if the access comes through someone you authorised.</li>
<li><b>Exposed services</b> — RDP on the internet, a database with no authentication, a staging environment with production data, a bucket set to public.</li>
</ol>

<div class="callout bad">
<h4>Edge devices deserve their own paragraph</h4>
<p>Security appliances have become a preferred initial access route, and the reasons are structural. They are internet-facing by function, they run closed firmware you cannot inspect, they rarely support an EDR agent, their logs are often local and thin, and patching them requires a maintenance window people postpone. A vulnerability in one is reachable by everyone and exploitable before most organisations have scheduled the update.</p>
<p>The practical consequence: treat the management interface of every security device as the most sensitive thing in your estate, never expose it to the internet, and track its patch state more aggressively than your servers.</p>
</div>

<h3>The human path, because it keeps working</h3>
<p>Phishing persists not because people are careless but because the attack exploits the correct behaviour — reading email and acting on it is the job. Current variants worth knowing:</p>
<ul>
<li><b>Adversary-in-the-middle</b> — a proxy of the real login page that relays MFA in real time and captures the session cookie. Defeats TOTP and push outright; defeated by FIDO2.</li>
<li><b>Consent phishing</b> — no credentials taken; the user approves an OAuth application. Covered in module 5.</li>
<li><b>Help desk social engineering</b> — phone the IT help desk, claim to be an employee who has lost their phone, and have MFA reset. Has been the entry point for several major intrusions. The control is identity verification procedures that do not rely on facts available on a public profile.</li>
<li><b>Callback and voice phishing</b> — an email with no link, asking the victim to call a number. Defeats link analysis because there is no link.</li>
</ul>

<h3>Shadow IT and the surface nobody mapped</h3>
<p>The assets that hurt you are the ones not on the inventory: a SaaS trial someone signed up for with a corporate address, a demo server from 2021 still running, a subdomain pointing at a decommissioned cloud resource that anyone can now claim, a developer's personal API key with production scope.</p>
<p><b>Subdomain takeover</b> deserves specific mention because it is common, trivial to exploit, and easy to find: a DNS record points at a cloud service that no longer exists, an attacker registers that resource name, and now serves content from your domain — with your cookies, your reputation and a valid certificate. Finding these is the direct use of the certificate transparency techniques in module 14.</p>

<div class="callout">
<h4>The question worth asking in any organisation</h4>
<p>"How would we know if an employee signed up for a new SaaS product with their work email this morning?" Most organisations cannot answer it. The answer determines whether your attack surface is a thing you manage or a thing you discover during an incident.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Reading threat reporting without being misled',
      html: `
<h2>Reading threat reporting without being misled</h2>
<p>You will consume a great deal of threat reporting, and most of it is written by vendors with something to sell. Reading it well is a specific skill with specific habits.</p>

<h3>Actor naming is a mess, deliberately</h3>
<p>Every vendor maintains its own naming scheme, so one group has five names. The schemes encode nothing you can rely on across vendors, and mapping between them is genuinely hard because the groupings themselves differ — two vendors may draw the boundary around a "group" in different places based on different telemetry.</p>
<p>Practical approach: use ATT&CK group IDs (G0016 and similar) as the anchor where one exists, note the aliases, and resist assuming that two reports about "the same group" are about the same set of humans. <b>Attribution is an inference, not an observation.</b> The reasoning behind an attribution is more informative than the conclusion, and a report that does not show its reasoning is asking you to take it on faith.</p>

<div class="callout warn">
<h4>Read a vendor report for the TTPs, not the narrative</h4>
<p>The narrative — threat actor names, geopolitical framing, sophistication adjectives — is largely marketing. The useful content is in three places, usually near the end:</p>
<ol>
<li><b>The ATT&CK mapping.</b> Which techniques, specifically.</li>
<li><b>The detection opportunities.</b> What would have caught this, and where in the chain.</li>
<li><b>The IOC appendix.</b> Low value and short-lived, but useful for a retrospective search.</li>
</ol>
<p>Word "sophisticated" appears in nearly every breach report, including those describing an unpatched internet-facing appliance and a password reused from a 2019 dump. Treat it as meaning "we would prefer you not to ask about the entry point".</p>
</div>

<h3>Base rates, which reporting systematically distorts</h3>
<p>Threat reporting is drawn from incidents that were <i>detected and investigated</i>, usually by the organisations that hire incident response firms. That sample is not the population. The effects are predictable and you should correct for them:</p>
<ul>
<li>Large organisations are over-represented, because they are the ones with retainers.</li>
<li>Novel techniques are over-represented, because dull ones do not make good reports — the result is attention on zero-days when credential reuse causes far more incidents.</li>
<li>Successfully detected intrusions are over-represented by definition. The ones that were never found appear in nobody's statistics, which is the most important limitation of the entire field.</li>
</ul>
<p>When a report says a technique is "increasingly common", ask whether it became more common or more <i>visible</i> — a new detection capability produces a wave of apparent new activity that was always happening.</p>

<h3>Zero-day, in proportion</h3>
<p>A <b>zero-day</b> is a vulnerability with no patch available when exploitation begins. They are real, they matter, and they are the wrong thing for most organisations to worry about.</p>
<p>The overwhelming majority of successful intrusions use known vulnerabilities with available patches, valid credentials, or misconfiguration. An organisation that cannot patch a six-month-old critical vulnerability on an internet-facing system does not have a zero-day problem; it has a patching problem, and buying a product that claims to stop zero-days will not fix it.</p>
<p>The honest prioritisation, in order: exposed services and credentials, known-exploited vulnerabilities, phishing resistance, then novel threats. Module 9 gives you the tooling to be specific about that second item.</p>

<div class="callout">
<h4>Sources worth your time</h4>
<p>Prefer primary and non-commercial sources: <b>CISA advisories and the Known Exploited Vulnerabilities catalogue</b>, national CERT advisories including BSSN for Indonesia, the <b>MITRE ATT&CK</b> knowledge base itself, vendor incident write-ups where they publish technical detail rather than a narrative, and post-incident reports organisations publish about themselves — which are rare and the most instructive material in the field.</p>
<p>Treat any report whose conclusion is that you should buy the author's product as an advertisement that happens to contain data. Extract the data.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm08q1', type: 'mcq',
        stem: 'Against a financially motivated attacker, what is the most accurate description of a reasonable defensive goal?',
        options: [
          { t: 'Be more expensive to attack than comparable organisations, so the attacker moves to the next target', correct: true, why: 'Criminal operations optimise return on effort. Raising cost moves you down the list, which is where most of the value of basic controls comes from.' },
          { t: 'Achieve complete prevention of all intrusion attempts', why: 'Not achievable, and the attempt consumes budget that detection and recovery need.' },
          { t: 'Focus primarily on detecting zero-day exploitation', why: 'Financially motivated actors mostly use known vulnerabilities and stolen credentials, because those are cheaper.' },
          { t: 'Ensure attribution of every attempt so law enforcement can act', why: 'Attribution is slow, uncertain, and rarely changes your exposure.' }
        ],
        explain: 'This logic fails entirely against a nation-state with you specifically in scope, where the goal shifts to detection and resilience.'
      },
      {
        id: 'm08q2', type: 'mcq',
        stem: 'What is an initial access broker?',
        options: [
          { t: 'A specialist who breaches organisations and sells the access to others, typically ransomware affiliates', correct: true, why: 'They separate intrusion from monetisation, which is why there is often a gap of weeks between breach and ransomware deployment.' },
          { t: 'A vendor that sells VPN and remote access products', why: 'That is a legitimate supplier, not a criminal role.' },
          { t: 'The affiliate who deploys the ransomware encryptor', why: 'That is the affiliate. The broker sold them the way in.' },
          { t: 'A negotiator who handles ransom payment discussions', why: 'A separate role again, downstream of deployment.' }
        ],
        explain: 'The dwell time between brokered access and deployment is a detection window most organisations fail to use.'
      },
      {
        id: 'm08q3', type: 'order',
        stem: 'Put the ATT&CK hierarchy in order from most general to most specific.',
        items: [
          'Tactic — the adversary objective, such as Credential Access',
          'Technique — how it is achieved, such as OS Credential Dumping',
          'Sub-technique — a specific variant, such as LSASS Memory',
          'Procedure — the concrete implementation a particular group used'
        ],
        explain: 'Detections are usually written at technique or sub-technique level. Indicators sit at procedure level and age out fastest.'
      },
      {
        id: 'm08q4', type: 'mcq',
        stem: 'Why is it a mistake to treat the ATT&CK enterprise tactics as a sequence?',
        options: [
          { t: 'Real intrusions loop between tactics and skip many entirely; the ordering is for readability, not chronology', correct: true, why: 'Discovery, lateral movement and credential access repeat in cycles. An intrusion starting with valid credentials skips several tactics outright.' },
          { t: 'Because ATT&CK tactics are listed alphabetically', why: 'They are not alphabetical. They are in a rough intrusion order that is nonetheless not a timeline.' },
          { t: 'Because every intrusion must include all fourteen tactics', why: 'Most include a minority of them.' },
          { t: 'Because the Cyber Kill Chain replaced ATT&CK as the sequential model', why: 'The Kill Chain predates ATT&CK and is the sequential model, but it was not a replacement and fits modern credential-based intrusions poorly.' }
        ],
        explain: 'Use the Kill Chain for explaining an intrusion narratively; use ATT&CK for detection coverage.'
      },
      {
        id: 'm08q5', type: 'mcq',
        stem: 'According to the Pyramid of Pain, detecting which indicator type costs the adversary the most?',
        options: [
          { t: 'Tools and TTPs', correct: true, why: 'Changing how they operate requires retraining and retooling. Changing a hash requires recompiling.' },
          { t: 'File hashes', why: 'Trivially changed. A single byte produces a new hash.' },
          { t: 'IP addresses', why: 'Cheap to rotate, often rented by the hour.' },
          { t: 'Domain names', why: 'Annoying and costly in small amounts, far below behaviour.' }
        ],
        explain: 'This is the whole argument for behavioural detection over indicator feeds, and the foundation of module 32.'
      },
      {
        id: 'm08q6', type: 'multi',
        stem: 'Which are among the dominant initial access methods in current intrusions? Select all that apply.',
        options: [
          { t: 'Valid credentials, obtained by phishing, infostealer malware or purchase', correct: true, why: 'Now the leading method, and it involves no exploit at all.' },
          { t: 'Exploitation of internet-facing edge devices such as VPNs and file transfer appliances', correct: true, why: 'Internet-facing by design, rarely covered by EDR, and patched late because patching means an outage.' },
          { t: 'Compromise of a third party with authorised access', correct: true, why: 'Your controls do not apply to access you granted to someone else.' },
          { t: 'Zero-day exploitation of desktop operating systems', why: 'Real but comparatively rare. Known vulnerabilities and credentials account for far more intrusions.' }
        ],
        explain: 'The honest priority order: exposed services and credentials, then known-exploited vulnerabilities, then phishing resistance, then novel threats.'
      },
      {
        id: 'm08q7', type: 'mcq',
        stem: 'A DNS record for status.example.com points at a cloud service that was decommissioned. What is the risk?',
        options: [
          { t: 'Subdomain takeover — an attacker registers the service name and serves their own content from your domain with a valid certificate', correct: true, why: 'They inherit the domain\'s reputation, can obtain a certificate, and may receive cookies scoped to the parent domain.' },
          { t: 'None, because the service no longer exists so requests fail', why: 'Requests fail only until someone claims the dangling resource name.' },
          { t: 'Denial of service against the main application', why: 'The main application is unaffected in availability terms.' },
          { t: 'Certificate revocation for the whole domain', why: 'Nothing about a dangling record revokes existing certificates.' }
        ],
        explain: 'These are found with certificate transparency and DNS enumeration, which is module 14, and they are startlingly common.'
      },
      {
        id: 'm08q8', type: 'fill',
        stem: 'Name the ransomware tactic of stealing data before encrypting it, so that backups alone do not resolve the incident.',
        accept: ['double\\s*extortion', 'dual\\s*extortion'],
        answerShown: 'Double extortion',
        placeholder: 'two words',
        explain: 'It became standard once backups defeated encryption-only attacks. A clean restore no longer ends the incident.'
      },
      {
        id: 'm08q9', type: 'mcq',
        stem: 'Which insider category accounts for the largest share of actual incidents?',
        options: [
          { t: 'Negligent — misconfiguration, mistyped recipients, credentials committed to public repositories', correct: true, why: 'No malice and the data is equally exposed. Volume far exceeds deliberate insider activity.' },
          { t: 'Malicious — deliberate theft or sabotage, usually around resignation', why: 'Serious and far less frequent.' },
          { t: 'Compromised — a legitimate account under external control', why: 'Common as an attack path, but conventionally counted as external intrusion rather than insider activity.' },
          { t: 'Contractors with excessive access', why: 'A real exposure, but a description of access rather than an insider category.' }
        ],
        explain: 'Controls aimed only at malicious insiders miss the majority of incidents. The negligent case needs guardrails, not monitoring.'
      },
      {
        id: 'm08q10', type: 'mcq',
        stem: 'A vendor report describes an intrusion as "highly sophisticated". The entry point was an unpatched internet-facing appliance. How should you read this?',
        options: [
          { t: 'Sceptically — the adjective is doing public relations work and the real lesson is in the patching failure', correct: true, why: 'Sophistication claims appear in almost all breach reporting, including incidents with mundane entry points. Read for the TTPs and detection opportunities instead.' },
          { t: 'At face value — vendors assess sophistication against a standard rubric', why: 'There is no shared rubric. The term is unregulated and routinely self-serving.' },
          { t: 'As evidence of nation-state involvement', why: 'It implies nothing about attribution.' },
          { t: 'As a reason to prioritise zero-day detection capability', why: 'An unpatched known vulnerability is the opposite of a zero-day problem.' }
        ],
        explain: 'Read vendor reports for the ATT&CK mapping, the detection opportunities and the IOC appendix. Skip the narrative.'
      },
      {
        id: 'm08q11', type: 'multi',
        stem: 'Which biases affect threat reporting drawn from incident response engagements? Select all that apply.',
        options: [
          { t: 'Large organisations are over-represented because they retain incident response firms', correct: true, why: 'The sample reflects who can afford investigation, not who gets attacked.' },
          { t: 'Novel techniques are over-represented because mundane ones do not make compelling reports', correct: true, why: 'This drives attention toward zero-days and away from credential reuse, which causes far more incidents.' },
          { t: 'Undetected intrusions are absent from the statistics entirely', correct: true, why: 'The most important limitation of the field: what was never found appears in nobody\'s data.' },
          { t: 'Reports systematically understate the role of phishing', why: 'Phishing is well covered. If anything it is the best-documented vector.' }
        ],
        explain: 'When a report says a technique is "increasingly common", ask whether it became more common or merely more visible.'
      },
      {
        id: 'm08q12', type: 'mcq',
        stem: 'Why should you treat threat actor attribution in a vendor report as an inference rather than a fact?',
        options: [
          { t: 'Because attribution is built from indirect evidence, and vendors draw group boundaries differently based on different telemetry', correct: true, why: 'Two reports naming "the same group" may describe different sets of activity. The reasoning matters more than the conclusion.' },
          { t: 'Because vendors are legally barred from naming states', why: 'No such bar exists; many vendors do name states directly.' },
          { t: 'Because ATT&CK group IDs supersede all vendor attribution', why: 'Group IDs are a helpful anchor for aliases, not an authoritative ruling on identity.' },
          { t: 'Because attribution is never useful operationally', why: 'It can inform which TTPs to prioritise. The point is to hold it with appropriate confidence.' }
        ],
        explain: 'A report that shows its attribution reasoning is far more useful than one that states a conclusion.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build a threat profile for one organisation',
    html: `
<p>Pick an organisation you know well — your employer, your university, or a company whose sector you understand. Produce a two-page threat profile from public information only. No scanning, no probing, no contact with their systems; this is an analytic exercise.</p>

<h3>Part 1 — Who would target this, and why</h3>
<p>For each actor category from lesson one, write one or two sentences on whether it applies and what it would want. Be specific about the asset: "customer payment data", "the student record system", "operational uptime during enrolment week".</p>
<p>Then rank. Most organisations face organised crime and opportunists as the realistic set, and a minority genuinely face nation-state interest. Decide which this is and write down why — if the answer is nation-state, name the reason it would be in scope.</p>

<h3>Part 2 — Attack surface from the outside</h3>
<p>Using only passive sources — the organisation's own website, job advertisements, public DNS, and certificate transparency search such as crt.sh — list what an attacker would learn before touching anything. Job ads are the richest source: a posting asking for experience with a specific VPN product, CRM or cloud platform has told you the technology stack for free.</p>
<p>Then list the internet-facing categories you would expect: remote access, webmail, file transfer, customer portals, marketing subdomains. For each, note the known initial access methods from lesson three.</p>

<h3>Part 3 — Map to ATT&CK</h3>
<p>Choose the five techniques you consider most likely to be used against this organisation, and give each an ATT&CK ID. Justify each in one sentence from the profile, not from general plausibility.</p>
<p>Then — the part that matters — for each one, write what would have to exist for it to be <b>detected</b>. Not prevented: detected. "Phishing for credentials would be detected by..." If you cannot complete the sentence, that is the finding, and it is the most useful output of the whole exercise.</p>

<h3>Part 4 — The one-paragraph version</h3>
<p>Compress the whole profile into a single paragraph a non-technical executive would act on. It should name the most likely actor, the most likely route in, the asset at risk, and the one control that would most reduce the risk.</p>
<p>If you cannot do that in one paragraph, you do not yet have a view — you have notes. The compression is the analysis, and it is the skill that distinguishes a threat profile from a list of fears.</p>

<div class="callout warn">
<h4>Passive means passive</h4>
<p>Reading a company's public website, its job postings, its DNS records and certificate transparency logs is passive and lawful. Running a port scan, fuzzing an endpoint, or attempting to log in anywhere is not, regardless of how harmless it feels or whether anything breaks.</p>
<p>Module 13 establishes scope and authorisation properly before module 15 hands you a scanner. The order is deliberate.</p>
</div>
`
  }
};
