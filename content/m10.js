export default {
  id: 'm10',
  title: 'Security architecture',
  intro: 'Architecture is where security either becomes structural or becomes a list of products. The difference shows up years later, when something fails and you find out whether anything was designed to contain it.',
  lessons: [
    {
      id: 'l1',
      title: 'Segmentation, and what it is actually for',
      html: `
<h2>Segmentation, and what it is actually for</h2>
<p>Segmentation is dividing a network so that reaching one part does not mean reaching all of it. Its purpose is not to prevent intrusion — it is to <b>bound the consequences</b> of one. That distinction decides how you design it.</p>

<h3>The flat network problem</h3>
<p>In a flat network, any compromised host can reach every other host on every port. An attacker who phishes one laptop in marketing can reach the domain controller, the database and the backup server. There is no step between initial access and total compromise, because nothing is in the way.</p>
<p>This is the default state of most networks that grew rather than being designed, and it is the single structural reason ransomware incidents become estate-wide rather than host-wide.</p>

<h3>Levels of segmentation</h3>
<table>
<thead><tr><th>Level</th><th>Boundary</th><th>Effort</th></tr></thead>
<tbody>
<tr><td><b>Perimeter only</b></td><td>Firewall at the edge, flat inside</td><td>Low effort, little containment</td></tr>
<tr><td><b>VLAN segmentation</b></td><td>Broadcast domains, routed through ACLs</td><td>Moderate. The common baseline</td></tr>
<tr><td><b>Zone segmentation</b></td><td>Defined zones — user, server, management, OT, DMZ — with explicit rules between</td><td>Real design work; real containment</td></tr>
<tr><td><b>Microsegmentation</b></td><td>Policy per workload, enforced at the host or hypervisor</td><td>High, and the only thing that contains east-west movement properly</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>East-west is the traffic that matters</h4>
<p>North-south traffic crosses the perimeter and is heavily inspected. East-west traffic moves between internal systems and is usually inspected by nothing at all, because the firewall is at the edge and internal traffic never passes it.</p>
<p>Lateral movement is east-west by definition. A network with an excellent perimeter and no internal controls has invested all its inspection in the traffic the attacker crosses once, and none in the traffic they cross fifty times.</p>
</div>

<h3>The zones that earn their separation</h3>
<ul>
<li><b>Management network.</b> Hypervisor consoles, iLO and iDRAC, switch management, backup consoles. Compromise here is total and bypasses everything else, which is why it must be reachable only from dedicated administrative workstations — never from a general user network, never from the internet.</li>
<li><b>Backup infrastructure.</b> Ransomware operators target backups first and deliberately, because encrypting backups removes your alternative to paying. Backups must be unreachable from the production credentials that would be stolen, which means separate authentication, not merely a separate VLAN.</li>
<li><b>OT and ICS.</b> Industrial and medical systems have decade-long lifecycles, cannot be patched, and often fail when scanned. Separation here is a safety requirement.</li>
<li><b>Cardholder and regulated data.</b> Scope reduction is the main reason organisations segment for PCI DSS: anything that can reach the cardholder environment is in audit scope, so a tight boundary shrinks the audit as well as the risk.</li>
</ul>

<h3>The DMZ, correctly</h3>
<p>A demilitarised zone holds internet-facing services. The rule that makes it a DMZ rather than a label: traffic enters from the internet, and the DMZ <b>may not initiate connections into the internal network</b>. If the web server can open a database connection inward, the DMZ has become a hallway.</p>
<p>The correct pattern is that the internal side initiates: an internal service polls or pulls from the DMZ, or a broker sits between with a one-way flow. More work, and it means that compromising the web server gives an attacker a compromised web server rather than a route to your database.</p>
`
    },
    {
      id: 'l2',
      title: 'Defence in depth, and the layers that are decoration',
      html: `
<h2>Defence in depth, and the layers that are decoration</h2>
<p>Defence in depth means layered controls so that one failure is not total failure. It is sound, and it is also the phrase most often used to justify buying a seventh product that overlaps the previous six.</p>

<h3>Layers that are genuinely independent</h3>
<p>The test for whether a layer counts is simple: <b>does it fail for a different reason than the layer next to it?</b> Two controls that fail together are one control with two invoices.</p>
<p>Consider a SQL injection attempt against a web application:</p>
<ol>
<li><b>WAF</b> blocks recognisable patterns. Fails against novel encoding.</li>
<li><b>Input validation</b> rejects unexpected characters. Fails when a developer forgets one endpoint.</li>
<li><b>Parameterised queries</b> make injection structurally impossible. Fails only where someone built the query by concatenation anyway.</li>
<li><b>Database permissions</b> — the application account can read two tables and write one. Fails if the account is over-privileged, which it usually is.</li>
<li><b>Egress filtering</b> prevents the data leaving. Fails if the exfiltration path is DNS or HTTPS to a permitted host.</li>
<li><b>Detection</b> alerts on anomalous query volume. Fails if nobody is reading alerts at 03:00.</li>
</ol>
<p>Those six fail for six different reasons, which is what makes them depth. Three WAFs from three vendors fail for the same reason and are not.</p>

<div class="callout warn">
<h4>The layer that quietly matters most</h4>
<p>Of that list, the fourth is the one almost always missing. Applications routinely connect to databases as an account with full rights to everything, because that is what the tutorial did and nothing breaks.</p>
<p>Tightening it means the difference between an injection that reads one table and an injection that dumps the schema, reads every table, and writes a web shell to disk through a file primitive. Narrowing the database account is unglamorous, free, and more effective than most products.</p>
</div>

<h3>Secure by design, and what it displaces</h3>
<p>Secure by design means security properties follow from the structure, not from vigilance. The distinction is between a system where an authorisation check is <i>remembered</i> in each controller and one where requests cannot reach a handler without passing through authorisation.</p>
<ul>
<li><b>Secure defaults.</b> The out-of-the-box configuration is the safe one. Enabling insecure behaviour requires a deliberate act, and that act is visible in a code review.</li>
<li><b>Fail closed.</b> When the authorisation service is unreachable, deny. A great many access control failures are a dependency timing out and the code treating "no answer" as "no objection".</li>
<li><b>Complete mediation.</b> Every access checked on every request, not cached from the first one. This is the design that prevents the entire IDOR class rather than catching instances of it.</li>
<li><b>Economy of mechanism.</b> Simpler is more secure, because you can reason about it. A policy engine nobody understands is a policy engine nobody can audit.</li>
<li><b>Open design.</b> Security rests on the key, not on the design being secret. Obscurity may add a little friction; it is never a control and must never be a dependency.</li>
</ul>

<h3>Where obscurity sits, honestly</h3>
<p>It is fashionable to dismiss security through obscurity entirely, and that overcorrects. Moving SSH off port 22 eliminates almost all automated noise, which has real operational value in reduced log volume. Not publishing your internal architecture does slow an attacker down.</p>
<p>The rule is about <i>dependency</i>. Obscurity as a layer on top of real controls is free friction, and is fine. Obscurity as the control — an unauthenticated admin endpoint at a URL you assume nobody will guess — is not a layer at all, and will be found by someone reading your JavaScript bundle.</p>
`
    },
    {
      id: 'l3',
      title: 'Cloud architecture and shared responsibility',
      html: `
<h2>Cloud architecture and shared responsibility</h2>
<p>The shared responsibility model is drawn in every vendor deck and misread constantly. The useful version is not the diagram; it is knowing which specific questions you own.</p>

<h3>The split, by service model</h3>
<table>
<thead><tr><th>Layer</th><th>IaaS</th><th>PaaS</th><th>SaaS</th></tr></thead>
<tbody>
<tr><td>Physical and facility</td><td>Provider</td><td>Provider</td><td>Provider</td></tr>
<tr><td>Hypervisor and host</td><td>Provider</td><td>Provider</td><td>Provider</td></tr>
<tr><td>Guest OS and patching</td><td><b>You</b></td><td>Provider</td><td>Provider</td></tr>
<tr><td>Runtime and middleware</td><td><b>You</b></td><td>Provider</td><td>Provider</td></tr>
<tr><td>Application code</td><td><b>You</b></td><td><b>You</b></td><td>Provider</td></tr>
<tr><td><b>Configuration</b></td><td><b>You</b></td><td><b>You</b></td><td><b>You</b></td></tr>
<tr><td><b>Identity and access</b></td><td><b>You</b></td><td><b>You</b></td><td><b>You</b></td></tr>
<tr><td><b>Data</b></td><td><b>You</b></td><td><b>You</b></td><td><b>You</b></td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>The bottom three rows never move</h4>
<p>Configuration, identity and data are yours in every model, including SaaS. This is the whole lesson, and nearly every cloud breach of the last decade lands in those three rows: a bucket made public, an over-permissive IAM role, a database exposed without authentication, an API key committed to a repository.</p>
<p>"We moved to the cloud, so the provider handles security" describes a transfer that did not include the parts that actually break.</p>
</div>

<h3>What cloud genuinely changes</h3>
<ul>
<li><b>The perimeter is an identity policy.</b> There is no cable to unplug. An IAM policy allowing <code>s3:GetObject</code> from anywhere is an open door with no network component at all, and no firewall will tell you about it.</li>
<li><b>Misconfiguration is a one-line change.</b> A single Terraform attribute can expose a storage bucket globally. The blast radius of a typo is larger than it ever was on-premises.</li>
<li><b>The control plane is the real target.</b> Compromise of cloud administrative credentials is categorically worse than compromise of a server: the attacker can create, destroy, snapshot and exfiltrate anything, and may not need to touch a workload at all. The control plane is the modern domain controller.</li>
<li><b>Everything is logged, if you turn it on.</b> Cloud audit logs are exceptional telemetry and are frequently disabled, unretained, or retained only in the account an attacker controls.</li>
<li><b>Elasticity cuts both ways.</b> Autoscaling absorbs a denial of service attack and converts it into a bill. Economic denial of service is a real failure mode and needs spending limits, not just capacity.</li>
</ul>

<h3>Multi-tenancy and the questions worth asking</h3>
<p>Your workload shares hardware with strangers. The provider's isolation is generally strong and occasionally breached — the Spectre and Meltdown class showed that hardware-level isolation has assumptions in it. For most organisations this is not the thing to worry about.</p>
<p>What <i>is</i> worth asking about any cloud or SaaS provider:</p>
<ol>
<li>Where is the data stored, and under whose jurisdiction? This decides which law applies and which government can compel disclosure.</li>
<li>Who at the provider can access it, under what controls, and is that access logged and visible to you?</li>
<li>Are the encryption keys yours or theirs? Customer-managed keys mean you can revoke; provider-managed means you cannot.</li>
<li>What happens on exit? Data portability and deletion guarantees are easy to agree at signature and impossible to negotiate at termination.</li>
<li>What is the actual availability commitment, and what does the credit for breaching it compensate? Usually a fraction of a month's fee, which is not the cost of your outage.</li>
</ol>

<div class="callout">
<h4>Resilience is an architectural property, not a backup job</h4>
<p>Three terms that are routinely confused. <b>High availability</b> survives component failure without noticeable interruption. <b>Disaster recovery</b> restores service after a site-level failure, within a stated <b>RTO</b> — how long until service returns — and <b>RPO</b> — how much data you accept losing.</p>
<p>The trap is designing high availability and calling it disaster recovery. A synchronously replicated database survives a node failure and faithfully replicates a <code>DROP TABLE</code> or a ransomware encryption to every replica instantly. Replication is not backup. The property backup provides is a copy of a <i>past</i> state, held somewhere the present credentials cannot reach.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Reviewing an architecture, and the trade-offs you will be asked to make',
      html: `
<h2>Reviewing an architecture, and the trade-offs you will be asked to make</h2>
<p>At some point you will be handed a design and asked whether it is secure. This lesson is what to do in that hour.</p>

<h3>The review sequence</h3>
<ol>
<li><b>Get the data flow diagram</b>, or draw one. Module 7's method, applied to infrastructure rather than a feature. If nobody can produce one, that is the first finding.</li>
<li><b>Find the trust boundaries</b> and check that each crossing has authentication, authorisation, validation and encryption decided — explicitly, not by assumption.</li>
<li><b>Follow the data.</b> Where does the most sensitive data live, who can reach it, and by how many distinct paths? Count the paths, including the ones that exist for operational convenience.</li>
<li><b>Find the crown jewels and the keys to them.</b> Domain controllers, cloud control plane, CI/CD pipeline, secrets manager, backup system. Who can administer each, from where, and with what authentication?</li>
<li><b>Ask what happens when each control fails.</b> Not whether it will — when. Does it fail closed or open? Does anything notice?</li>
<li><b>Check detection.</b> If this design is compromised, what evidence exists and who sees it? An architecture with no answer here is a prevention-only design, which module 1 identified as the common blind spot.</li>
</ol>

<div class="callout warn">
<h4>The questions that find the most</h4>
<p>Two questions consistently uncover more than any checklist:</p>
<p><b>"What is not on this diagram?"</b> The answer is usually the legacy sync job, the vendor's remote support tunnel, the admin's personal scripts, the shared service account, and the staging environment with a copy of production data.</p>
<p><b>"If I compromise this one box, what do I get?"</b> Ask it about each component in turn. The answers reveal whether segmentation is real. If compromising the monitoring server yields credentials to everything it monitors — and it usually does, because monitoring needs access everywhere — you have found tier-zero infrastructure nobody classified as such.</p>
</div>

<h3>The trade-offs, stated plainly</h3>
<p>You will be asked to choose, and pretending there is a free answer destroys your credibility. The real ones:</p>
<table>
<thead><tr><th>Trade-off</th><th>The honest position</th></tr></thead>
<tbody>
<tr><td>Security vs usability</td><td>Controls people route around are negative-value: they add cost and remove the visibility you had. A policy requiring 20-character passwords changed monthly produces sticky notes. Design for the behaviour you will get.</td></tr>
<tr><td>Centralised vs distributed</td><td>Centralised is auditable and a single point of failure; distributed is resilient and inconsistent. Centralise policy, distribute enforcement.</td></tr>
<tr><td>Build vs buy</td><td>Buy commodity controls; build what encodes your specific business logic. Nobody should write their own crypto, and nobody should outsource their authorisation model.</td></tr>
<tr><td>Prevention vs detection</td><td>Prevention fails silently; detection fails loudly. A budget spent entirely on prevention produces an estate where you learn of a breach from a third party.</td></tr>
<tr><td>Speed vs assurance</td><td>Real, and usually resolved dishonestly by pretending the review happened. Better to agree explicitly which changes bypass review and accept that as a documented risk.</td></tr>
</tbody>
</table>

<h3>Writing the review so it lands</h3>
<p>An architecture review that lists thirty issues of equal weight gets filed. Structure it as:</p>
<ul>
<li><b>One paragraph</b> stating the single most significant structural weakness and what an attacker achieves through it.</li>
<li><b>Three to five findings</b> ranked by what they enable, each naming the specific design change that resolves it.</li>
<li><b>Explicit assumptions</b> you had to make because information was missing. This both protects your conclusions and prompts the team to fill the gaps.</li>
<li><b>What is good.</b> Genuinely — a review with no positive findings reads as adversarial and will be resisted, and there is almost always something designed well.</li>
</ul>

<div class="callout">
<h4>The architectural question behind all of it</h4>
<p>"When — not if — an attacker gets a foothold here, what stops them, what slows them, and what tells us?" An architecture that cannot answer all three has answered none of them, and the answer to the third is the one most designs lack entirely.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm10q1', type: 'mcq',
        stem: 'What is the primary purpose of network segmentation?',
        options: [
          { t: 'To bound the consequences of a compromise rather than prevent it', correct: true, why: 'Segmentation limits where an attacker can go after gaining a foothold. Prevention is a different set of controls.' },
          { t: 'To prevent attackers from gaining initial access', why: 'Initial access typically arrives through credentials, phishing or an exposed service. Segmentation does not address entry.' },
          { t: 'To improve network performance by reducing broadcast domains', why: 'A genuine operational benefit and not the security purpose.' },
          { t: 'To satisfy audit requirements for separation of duties', why: 'Separation of duties concerns people and approvals, not network topology.' }
        ],
        explain: 'Flat networks are the structural reason ransomware incidents become estate-wide rather than host-wide.'
      },
      {
        id: 'm10q2', type: 'mcq',
        stem: 'Why is east-west traffic more significant than north-south traffic for detecting lateral movement?',
        options: [
          { t: 'Lateral movement is east-west by definition, and internal traffic usually passes no inspection point because the firewall sits at the edge', correct: true, why: 'An attacker crosses the perimeter once and moves internally many times, through controls that mostly do not exist.' },
          { t: 'East-west traffic is always encrypted and therefore harder to inspect', why: 'Internal traffic is frequently unencrypted. Inspection is absent because of placement, not encryption.' },
          { t: 'North-south traffic is not logged by most firewalls', why: 'Perimeter traffic is the most heavily logged traffic in most networks.' },
          { t: 'East-west traffic uses protocols that cannot be inspected', why: 'SMB, RDP, WinRM and LDAP are all inspectable. The problem is that nothing is positioned to inspect them.' }
        ],
        explain: 'All the inspection sits on the traffic the attacker crosses once, and none on the traffic they cross fifty times.'
      },
      {
        id: 'm10q3', type: 'mcq',
        stem: 'A web server in the DMZ opens a connection inward to the internal database server. Why is this a design problem?',
        options: [
          { t: 'A DMZ must not initiate connections into the internal network, or compromising the web server yields a route to internal systems', correct: true, why: 'The containment property of a DMZ is precisely that inbound-facing systems cannot reach inward. Without it the DMZ is a hallway.' },
          { t: 'Database connections should always use TLS, which DMZ hosts cannot terminate', why: 'TLS is advisable and orthogonal to the direction-of-initiation problem.' },
          { t: 'The web server will have excessive latency to the database', why: 'A performance consideration, not the security issue.' },
          { t: 'It is acceptable provided the firewall rule specifies a single port', why: 'A single permitted port is still a permitted inbound route that an attacker on the web server inherits.' }
        ],
        explain: 'The correct pattern is that the internal side pulls, or a broker mediates with a one-way flow.'
      },
      {
        id: 'm10q4', type: 'mcq',
        stem: 'A team deploys WAFs from three different vendors in series and describes this as defence in depth. What is the flaw in the reasoning?',
        options: [
          { t: 'Layers only count as depth if they fail for different reasons, and three pattern-matching WAFs fail against novel encoding together', correct: true, why: 'Controls that share a failure mode are one control with multiple invoices. Depth requires independence.' },
          { t: 'WAFs cannot be chained because they interfere with each other\'s headers', why: 'A practical issue in some deployments and not the conceptual flaw.' },
          { t: 'Defence in depth requires a minimum of five layers', why: 'There is no such requirement. Independence matters, not count.' },
          { t: 'Nothing — vendor diversity is a recognised depth strategy', why: 'Diversity helps against implementation bugs but not against a shared detection approach.' }
        ],
        explain: 'Test each layer by asking what makes it fail. If two answers match, you have one layer.'
      },
      {
        id: 'm10q5', type: 'multi',
        stem: 'Which responsibilities remain with the customer in every cloud service model, including SaaS? Select all that apply.',
        options: [
          { t: 'Configuration of the service', correct: true, why: 'Sharing settings, retention, external access and feature toggles are all customer decisions in SaaS.' },
          { t: 'Identity and access management', correct: true, why: 'Who has accounts, what roles, what MFA — always the customer\'s.' },
          { t: 'The data itself, including classification and retention', correct: true, why: 'The customer decides what goes in and what it is worth. The provider stores it.' },
          { t: 'Patching the application runtime', why: 'The provider patches the runtime in PaaS and SaaS. In IaaS it is the customer\'s.' }
        ],
        explain: 'Nearly every cloud breach of the last decade lands in those three rows.'
      },
      {
        id: 'm10q6', type: 'mcq',
        stem: 'A database is synchronously replicated across three availability zones. Is this a backup?',
        options: [
          { t: 'No — replication copies the present state, including a destructive change, to every replica immediately', correct: true, why: 'Backup provides a copy of a past state held where current credentials cannot reach it. Replication faithfully replicates a DROP TABLE or ransomware encryption.' },
          { t: 'Yes, provided the zones are in different physical buildings', why: 'Geographic separation addresses site failure, not logical destruction.' },
          { t: 'Yes, because three copies satisfy the 3-2-1 rule', why: 'Three live replicas of the same present state are one copy in three places.' },
          { t: 'Only if one replica is read-only', why: 'A read-only replica still receives replicated destructive changes.' }
        ],
        explain: 'High availability survives component failure. Disaster recovery restores from a past state. They are not substitutes.'
      },
      {
        id: 'm10q7', type: 'fill',
        stem: 'Name the recovery metric that states how much data loss is acceptable, measured as a period of time.',
        accept: ['rpo', 'recovery\\s*point\\s*objective'],
        answerShown: 'RPO (recovery point objective)',
        placeholder: 'an acronym or three words',
        explain: 'RTO is how long until service returns. RPO is how far back the restored data is.'
      },
      {
        id: 'm10q8', type: 'mcq',
        stem: 'Why is the cloud control plane described as the modern equivalent of a domain controller?',
        options: [
          { t: 'Compromise of it allows creating, destroying, snapshotting and exfiltrating any resource without necessarily touching a workload', correct: true, why: 'It is the administrative authority over the whole estate, and an attacker holding it may never need to exploit a single server.' },
          { t: 'Because it uses the same Kerberos protocol as Active Directory', why: 'Cloud control planes use their own API authentication, not Kerberos.' },
          { t: 'Because it stores all user password hashes', why: 'Identity may be federated elsewhere entirely. The point is administrative scope, not credential storage.' },
          { t: 'Because it is the only component the provider does not secure', why: 'The provider secures the service; the customer secures access to it. Both are true and neither is the analogy.' }
        ],
        explain: 'Protecting the control plane means MFA, no standing admin, separate identities and alerting on administrative API calls.'
      },
      {
        id: 'm10q9', type: 'mcq',
        stem: 'An application connects to its database using an account with full administrative rights. A SQL injection flaw exists in one endpoint. What does the over-privileged account change?',
        options: [
          { t: 'It turns a read of one table into full schema enumeration, reads of every table, and potentially file write primitives', correct: true, why: 'The injection is the same; the database permissions decide the blast radius. This layer is the one most often missing.' },
          { t: 'Nothing — SQL injection grants the attacker database administrator rights regardless', why: 'Injection runs with the privileges of the connecting account and no more.' },
          { t: 'It only affects whether the attacker can read the users table', why: 'Administrative rights extend far beyond one table, to the schema, other databases and in some engines the filesystem.' },
          { t: 'It prevents the WAF from detecting the attack', why: 'Database permissions are unrelated to detection at the web tier.' }
        ],
        explain: 'Narrowing the database account is unglamorous, free, and more effective than most products.'
      },
      {
        id: 'm10q10', type: 'mcq',
        stem: 'What is the correct position on security through obscurity?',
        options: [
          { t: 'Acceptable as friction layered on top of real controls, never acceptable as a dependency', correct: true, why: 'Moving SSH off port 22 cuts automated noise usefully. An unauthenticated admin endpoint at an unguessable URL is not a control at all.' },
          { t: 'Always worthless and should be removed wherever found', why: 'This overcorrects. Reduced log noise has genuine operational value.' },
          { t: 'Acceptable whenever a real control would be too costly', why: 'That is precisely the dependency case, and it fails as soon as someone reads your JavaScript bundle.' },
          { t: 'Acceptable for internal systems but not for internet-facing ones', why: 'The distinction is dependency versus friction, not internal versus external.' }
        ],
        explain: 'Open design: security rests on the key, not on the design being secret.'
      },
      {
        id: 'm10q11', type: 'multi',
        stem: 'Which zones justify dedicated separation with their own authentication boundary? Select all that apply.',
        options: [
          { t: 'Management interfaces — hypervisor consoles, out-of-band controllers, switch management', correct: true, why: 'Compromise here is total and bypasses other controls, so reachability must be limited to dedicated administrative workstations.' },
          { t: 'Backup infrastructure', correct: true, why: 'Ransomware operators target backups first. Separate authentication, not merely a separate VLAN, is what protects the alternative to paying.' },
          { t: 'Operational technology and medical devices', correct: true, why: 'Decade-long lifecycles, unpatchable, and liable to fail when scanned. Separation is a safety requirement.' },
          { t: 'The corporate wireless guest network', why: 'It should certainly be isolated from internal systems, but it holds nothing and is not a tier-zero asset.' }
        ],
        explain: 'Ask of each component: if I compromise this one box, what do I get? That question finds unclassified tier-zero infrastructure.'
      },
      {
        id: 'm10q12', type: 'mcq',
        stem: 'An access control service times out and the application treats the absence of a response as permission to proceed. Which design principle has been violated?',
        options: [
          { t: 'Fail closed', correct: true, why: 'When a control cannot render a decision, the safe default is denial. Treating no answer as no objection is a very common access control failure.' },
          { t: 'Economy of mechanism', why: 'That concerns simplicity of design, not failure behaviour.' },
          { t: 'Open design', why: 'That concerns not depending on secrecy of the design.' },
          { t: 'Separation of duties', why: 'That concerns splitting sensitive actions between people.' }
        ],
        explain: 'Complete mediation and fail-closed behaviour together prevent whole classes of authorisation bug rather than catching instances.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: review an architecture in one hour',
    html: `
<p>Pick a system you can describe end to end: something you have built, your employer's main application, or a well-documented open-source platform. One hour, one page of output.</p>

<h3>Step 1 — Draw the infrastructure data flow (15 min)</h3>
<p>Components, the data flowing between them, and dashed trust boundaries. Include the parts people leave out: CI/CD, the secrets store, monitoring, backups, the vendor's support access, the staging environment.</p>
<p>If you cannot produce this from knowledge, write down what you had to guess. The guesses are findings.</p>

<h3>Step 2 — The one-box question (20 min)</h3>
<p>For every component on the diagram, answer: <b>if I compromise only this, what do I get?</b> Write the answer in one line each.</p>
<p>Pay specific attention to the ones that are not obviously sensitive. The monitoring server, the CI runner, the log aggregator and the backup system all need credentials to everything they touch, which makes them tier-zero whether or not anybody has classified them that way. Most architectures have at least one of these sitting in a general-purpose zone.</p>

<h3>Step 3 — Failure modes (15 min)</h3>
<p>Pick the five most important controls in the design. For each: what makes it fail, does it fail open or closed, and does anything notice?</p>
<p>The third column is the one that will be empty. Fill it honestly — "nothing notices" is a legitimate and important answer.</p>

<h3>Step 4 — Write the review (10 min)</h3>
<p>One paragraph on the single most significant structural weakness and what an attacker achieves with it. Then three to five ranked findings, each with the specific design change that resolves it. Then your assumptions. Then what is genuinely good about the design.</p>

<h3>The segmentation exercise</h3>
<p>Separately, take the same system and design the segmentation you would want if you were starting again. Define the zones, and for each pair of zones write the rule: what may traverse, in which direction, on which ports, initiated by which side.</p>
<p>Then compare with what exists. The gap is your containment debt, and the most useful form of the output is a short list of the three rules that would most reduce blast radius — because that is a list someone can actually implement, and "we should microsegment" is not.</p>

<div class="callout">
<h4>Check one thing for real</h4>
<p>Find out what privileges your application's database account actually has. Run <code>SHOW GRANTS</code> on MySQL, <code>\\\\dp</code> on PostgreSQL, or read the IAM policy if it is a managed service.</p>
<p>Most people discover it has far more than the application uses. Writing down the minimum set the application genuinely needs takes an afternoon, and it is one of the highest-value hours available in this whole phase.</p>
</div>
`
  }
};
