export default {
  id: 'm12',
  title: 'Security operations basics',
  intro: 'The unglamorous foundation. Inventory, logging, hardening, change control and backups decide whether anything else you build works — and their absence is the reason most incidents become disasters.',
  lessons: [
    {
      id: 'l1',
      title: 'Asset inventory, the control everything depends on',
      html: `
<h2>Asset inventory, the control everything depends on</h2>
<p>CIS lists inventory of enterprise assets and of software as controls 1 and 2, ahead of everything else, and the ordering is not arbitrary. Every other control has a scope, and the scope is the inventory. You cannot patch, monitor, back up or decommission what you do not know exists.</p>

<h3>What an inventory must record</h3>
<p>A list of hostnames is not an inventory. Per asset you need:</p>
<ul>
<li><b>Identity</b> — hostname, addresses, serial or instance id.</li>
<li><b>Owner</b> — a named person accountable for it, not a team mailbox nobody reads.</li>
<li><b>Purpose</b> — what breaks if it stops. This is the field that makes decommissioning possible.</li>
<li><b>Classification</b> — what data it holds or can reach.</li>
<li><b>Exposure</b> — internet-facing or not, and through what.</li>
<li><b>Lifecycle</b> — build date, support status, planned retirement.</li>
</ul>
<p>The <b>owner</b> and <b>purpose</b> fields are the ones organisations skip and the ones that cost them. A critical vulnerability on a server with no owner and no documented purpose produces a two-week internal investigation before anybody dares to patch it, and that investigation happens during the window when exploitation is most likely.</p>

<div class="callout warn">
<h4>Inventory decays, so collect it rather than maintaining it</h4>
<p>A manually maintained spreadsheet is accurate on the day it is written. Within a quarter it is fiction, because the environment changes faster than anyone updates documents.</p>
<p>Collect from authoritative sources instead and reconcile the differences: cloud provider APIs, the identity provider, DHCP and DNS, EDR agent check-ins, the configuration management database, and passive network discovery. The interesting output is the <b>disagreement between sources</b> — a host with an EDR agent that appears in no asset register, or a cloud instance with no owner tag, is exactly the kind of asset that becomes an incident.</p>
</div>

<h3>Classification, kept usable</h3>
<p>Schemes with seven levels are not used. Three or four work: public, internal, confidential, and restricted or equivalent. The important part is not the labels but the <b>handling rules</b> attached to each — where it may be stored, who may access it, whether it may leave the country, how long it is kept, how it is destroyed.</p>
<p>A classification with no handling rules is a label. A classification with rules nobody can follow is a label with extra steps.</p>

<h3>Data lifecycle and the retention argument</h3>
<p>Create, store, use, share, archive, destroy. Security attention clusters on store and share, while the two that reduce risk most are create and destroy.</p>
<p>Retention is where security and the rest of the business genuinely conflict. Product and analytics want data indefinitely because it might be useful; security and privacy want it deleted because it cannot leak if it does not exist. The resolution is neither instinct but a documented retention schedule with a legal basis per data category — and then <b>automated deletion</b>, because manual deletion does not happen.</p>
<p>The argument that wins is concrete: every record retained past its usefulness is a record that appears in your next breach notification, with a cost attached and no corresponding benefit.</p>
`
    },
    {
      id: 'l2',
      title: 'Logging: what to collect and what it costs',
      html: `
<h2>Logging: what to collect and what it costs</h2>
<p>Logging is the control you only miss afterwards, and the one most constrained by budget, because log platforms charge by volume and volume grows faster than budgets.</p>

<h3>What must be logged</h3>
<p>If you collect nothing else, collect these:</p>
<table>
<thead><tr><th>Category</th><th>Specifically</th><th>Why</th></tr></thead>
<tbody>
<tr><td><b>Authentication</b></td><td>Success and failure, source, method, MFA result</td><td>The entry point of most intrusions</td></tr>
<tr><td><b>Authorisation</b></td><td>Privilege use, role changes, consent grants</td><td>Escalation and persistence</td></tr>
<tr><td><b>Account lifecycle</b></td><td>Creation, deletion, credential and MFA changes</td><td>The most reliable persistence indicator there is</td></tr>
<tr><td><b>Process execution</b></td><td>Command lines and parent process, on endpoints and servers</td><td>Without command lines, endpoint logs are nearly useless</td></tr>
<tr><td><b>Network</b></td><td>Flows, DNS queries, proxy and egress</td><td>Command and control, and exfiltration</td></tr>
<tr><td><b>Cloud control plane</b></td><td>Every administrative API call</td><td>The highest-value telemetry in a cloud estate</td></tr>
<tr><td><b>Data access</b></td><td>Bulk reads and exports from databases and object stores</td><td>The only way to scope an exfiltration afterwards</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>Three failures that make logs useless at the moment you need them</h4>
<p><b>Retention shorter than dwell time.</b> Median dwell time for many intrusions is measured in weeks. Thirty days of retention means that when you detect something, the beginning of it is already gone and you can never establish scope.</p>
<p><b>Logs stored where the attacker is.</b> Local logs on a compromised host are attacker-controlled; clearing the Windows Security log is a single command. Ship logs off-host, immediately, to a system that the production credentials being stolen cannot write to.</p>
<p><b>No time synchronisation.</b> Correlating events across hosts with drifting clocks is guesswork. NTP across the estate, UTC everywhere, and timestamps including the zone. An investigation across three systems with three different local times and no offsets recorded is an investigation you will get wrong.</p>
</div>

<h3>Normalisation and the parsing problem</h3>
<p>Every source writes a different format: Windows Event Log XML, syslog, JSON, CSV, CEF. Normalisation maps them onto common fields — source address, user, action, outcome — so a query means the same thing everywhere.</p>
<p>The practical hazard is that normalisation discards what the schema has no field for, which is frequently the detail an investigation needs. Keep the raw event alongside the parsed one if retention allows. Module 30 covers this in depth.</p>

<h3>Spending the budget sensibly</h3>
<p>You will be told to cut log costs. The useful framing is value per gigabyte rather than volume:</p>
<ul>
<li><b>Highest value per byte:</b> authentication, cloud control plane, identity changes, EDR process telemetry. Compact and almost every investigation needs them.</li>
<li><b>High value, high volume:</b> DNS, proxy, network flows. Consider shorter hot retention with longer cold storage you can rehydrate.</li>
<li><b>Low value, high volume:</b> verbose application debug logs, health checks, load balancer noise. Route to cheap storage or drop at the collector.</li>
</ul>
<p>Tiered retention — 30 days searchable, 13 months in cold storage — usually meets both the budget and the investigation requirement. The question to settle before you need it: how long does rehydration take, and have you ever tested it?</p>

<div class="callout">
<h4>Log integrity</h4>
<p>If logs are evidence, they must be defensible: append-only or write-once storage, access control such that the systems being logged cannot alter the records, hashing or signing for chain of custody, and an audit trail of who queried what. The last one matters more than people expect — a SIEM is a searchable index of your organisation's most sensitive activity, and who searches it should itself be logged.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Hardening, baselines and change control',
      html: `
<h2>Hardening, baselines and change control</h2>
<p>Default configurations are built for installation success, not for security. Hardening is the process of removing what you do not need and constraining what you keep.</p>

<h3>Where the baselines come from</h3>
<ul>
<li><b>CIS Benchmarks</b> — consensus configuration guidance per platform, with Level 1 (safe for most environments) and Level 2 (defence in depth, may break things) profiles. The practical starting point.</li>
<li><b>DISA STIGs</b> — US Department of Defense guidance. More prescriptive and stricter; occasionally impractical outside a government context.</li>
<li><b>Vendor guidance</b> — generally weaker than either, because vendors optimise for compatibility.</li>
</ul>
<p>Do not implement a benchmark wholesale and in one change. Read each item, decide whether it applies, document the exceptions with reasons, and roll it out in stages with a rollback plan. A Level 2 benchmark applied blindly to a production fleet will break something, and the resulting outage sets hardening back years politically.</p>

<h3>What hardening actually consists of</h3>
<ol>
<li><b>Remove what is not needed.</b> Unused services, default sample applications, unnecessary packages, dormant accounts. The service you removed cannot be exploited and does not need patching.</li>
<li><b>Change defaults.</b> Default credentials above all. Default ports and paths optionally, as friction.</li>
<li><b>Constrain what remains.</b> Least privilege for services, filesystem permissions, bound to specific interfaces rather than all of them.</li>
<li><b>Enable the platform's own protections.</b> ASLR, DEP, secure boot, SELinux or AppArmor in enforcing mode rather than permissive.</li>
<li><b>Configure logging</b> as part of the baseline, not afterwards.</li>
</ol>

<div class="callout warn">
<h4>Configuration drift is the real problem</h4>
<p>A hardened build is correct on day one. Then someone disables SELinux to make an application work, opens a port for a migration, adds a local account for a contractor, and loosens a permission during an incident. Six months later the running configuration bears little relation to the baseline, and nobody can say which changes were deliberate.</p>
<p>The answers are <b>configuration as code</b> — the baseline is a definition, and the system is rebuilt from it rather than edited — and <b>continuous compliance scanning</b> that reports deviation rather than only initial state. Immutable infrastructure, where servers are replaced rather than modified, removes the class entirely, which is one of the stronger security arguments for containerised deployment.</p>
</div>

<h3>Change management, and why security needs it</h3>
<p>Most outages are caused by changes, and so are most new exposures. Change management exists so that changes are reviewed, recorded, reversible and attributable.</p>
<ul>
<li><b>Standard changes</b> — pre-approved, low risk, routine. Deploying through an established pipeline.</li>
<li><b>Normal changes</b> — assessed and approved before implementation.</li>
<li><b>Emergency changes</b> — implemented first under authority, documented and reviewed after. Legitimate during an incident, and the category most abused.</li>
</ul>
<p>The security interest is specific and worth stating to a change board: a record of what changed and when is what lets you determine whether an anomaly is an attack or a deployment. Teams without change records spend the first hour of every incident establishing whether anything was supposed to have changed.</p>

<div class="callout">
<h4>Security's job in a change process is to be fast</h4>
<p>A security review that adds two weeks to every change will be bypassed, and the bypass will be invisible. The workable model is risk-based: automated checks in the pipeline for everything, human review only for changes that cross a trust boundary, touch authentication, alter network exposure or handle a new data category.</p>
<p>Deciding that 95% of changes need no human security review is not a lowering of standards. It is what makes the 5% get reviewed properly.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Backups, monitoring and the alert nobody reads',
      html: `
<h2>Backups, monitoring and the alert nobody reads</h2>

<h3>Backups, by the property that matters</h3>
<p>The <b>3-2-1 rule</b>: three copies, on two different media, one off-site. Ransomware produced an extension, variously given as 3-2-1-1-0: one copy <b>immutable or offline</b>, and <b>zero errors</b> in a verified restore test.</p>
<p>The immutability requirement is the critical addition, and the reason is specific. Ransomware operators target backups first and deliberately, using the production credentials they have already stolen. A backup reachable with those credentials is not a backup; it is another thing to encrypt.</p>
<ul>
<li><b>Separate authentication.</b> Not merely a separate network. Backup administration must not be reachable with domain or cloud credentials from the production estate.</li>
<li><b>Immutability.</b> Object lock, write-once media, or an air gap. Something that cannot be deleted even by an administrator within the retention window.</li>
<li><b>Tested restores.</b> On a schedule, to a clean environment, with the time recorded. An untested backup is a hypothesis.</li>
<li><b>Restore scope tested too.</b> Restoring one file proves the media works. Restoring a full service proves you can recover, and those are different claims.</li>
</ul>

<div class="callout bad">
<h4>The question that finds the gap</h4>
<p>"When did we last restore a complete production service from backup, and how long did it take?" The common answers are "we test file restores monthly" — which does not answer the question — and silence.</p>
<p>Organisations discover during a ransomware incident that their stated four-hour RTO assumed a restore rate the network cannot sustain, and the real figure is eleven days. That is the number you want to know in advance, because it changes every other decision in the response, including whether paying is even under discussion. Module 40 puts you in that situation with a clock running.</p>
</div>

<h3>Monitoring versus alerting</h3>
<p>Monitoring is collecting and observing. Alerting is interrupting a human. Conflating them produces the characteristic failure of security operations.</p>
<p>The economics are unforgiving: an alert firing a hundred times a day with a 2% true positive rate consumes two analysts and trains everyone to close it unread. The second effect is worse than the first, because it generalises — an analyst who dismisses one noisy alert reflexively starts dismissing others.</p>

<h3>What makes an alert worth creating</h3>
<p>Before adding one, answer all five. If any answer is missing, you are adding noise.</p>
<ol>
<li><b>What does it mean?</b> Specifically, in terms of adversary behaviour, not "anomalous activity detected".</li>
<li><b>What should the responder do?</b> If there is no action, it is a dashboard metric, not an alert.</li>
<li><b>What is the expected false positive rate?</b> Measured, after a tuning period, not estimated.</li>
<li><b>What is the consequence of missing it?</b> This decides priority and whether it pages out of hours.</li>
<li><b>Who owns it?</b> Rules without owners are never tuned and never retired.</li>
</ol>

<div class="callout">
<h4>Alert fatigue is a design failure, not an attitude problem</h4>
<p>When analysts ignore alerts, the instinct is to blame diligence. The cause is almost always volume: a queue growing faster than it can be worked, in which ignoring the noisiest rule is the rational way to clear the rest.</p>
<p>The fixes are structural. Tune aggressively and measure the true positive rate per rule. Delete rules that have never produced a true positive in a year — they are costing you the attention that the working rules need. Suppress known-benign patterns at the rule rather than asking humans to recognise them. Aggregate related events into one investigation. And automate the triage steps that are the same every time, which is most of them.</p>
<p>Module 29 covers running the queue; module 32 covers writing rules that deserve to be in it.</p>
</div>

<h3>Runbooks, and writing them for 03:00</h3>
<p>A runbook is written for a tired person under pressure who did not write it. That constrains the style: numbered steps, exact commands, explicit decision points, named escalation contacts with out-of-hours details, and a clear statement of what <i>not</i> to do.</p>
<p>The last of those is the most valuable and the most often omitted. "Do not reboot the host — it destroys memory evidence" and "do not disable the account before revoking sessions" are the lines that prevent the irreversible mistake, and they belong at the top, not in a note at the end.</p>
<p>A runbook nobody has rehearsed is a document, not a capability. Walk through them in tabletop exercises and fix what the walkthrough reveals, which is usually that a contact has left and a system has been renamed.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm12q1', type: 'mcq',
        stem: 'Why do the CIS Controls place asset and software inventory first?',
        options: [
          { t: 'Because every other control has a scope, and the inventory defines it — you cannot patch, monitor or back up what you do not know exists', correct: true, why: 'Inventory is the dependency for the entire programme, which is why its absence undermines controls that look well implemented.' },
          { t: 'Because inventory is the cheapest control to implement', why: 'A complete inventory is among the harder controls to achieve and maintain.' },
          { t: 'Because auditors always begin with the asset register', why: 'They often do, but the ordering reflects dependency rather than audit convenience.' },
          { t: 'Because inventory directly prevents the most common attacks', why: 'It prevents nothing by itself. It makes everything else possible.' }
        ],
        explain: 'The owner and purpose fields are the ones organisations skip, and the ones that delay every emergency patch.'
      },
      {
        id: 'm12q2', type: 'mcq',
        stem: 'What is the most informative output of reconciling multiple asset discovery sources?',
        options: [
          { t: 'The disagreements — a host with an EDR agent that appears in no register, or a cloud instance with no owner tag', correct: true, why: 'Assets that one authoritative source knows about and another does not are precisely the ones that become incidents.' },
          { t: 'The total asset count, which can then be reported to management', why: 'A count is a number. The discrepancies are the finding.' },
          { t: 'Confirmation that the manually maintained spreadsheet is accurate', why: 'It will not be. Manual inventories are accurate on the day they are written.' },
          { t: 'The average age of assets across the estate', why: 'Useful context and not the point of reconciliation.' }
        ],
        explain: 'Collect inventory from authoritative sources and reconcile, rather than maintaining a document by hand.'
      },
      {
        id: 'm12q3', type: 'multi',
        stem: 'Which log sources give the highest investigative value per gigabyte? Select all that apply.',
        options: [
          { t: 'Authentication events including MFA outcome', correct: true, why: 'Compact, and the entry point of most intrusions. Almost every investigation starts here.' },
          { t: 'Cloud control plane API calls', correct: true, why: 'The highest-value telemetry in a cloud estate, and comparatively low volume.' },
          { t: 'Account and credential lifecycle changes', correct: true, why: 'The most reliable persistence indicator available, and very low volume.' },
          { t: 'Application debug logs at verbose level', why: 'Enormous volume, almost never used in an investigation. Route to cheap storage or drop at the collector.' }
        ],
        explain: 'DNS, proxy and flow logs are high value and high volume — candidates for shorter hot retention with cold storage behind.'
      },
      {
        id: 'm12q4', type: 'mcq',
        stem: 'An organisation retains logs for 30 days. Why is this a problem given typical intrusion dwell times?',
        options: [
          { t: 'Dwell time is frequently longer than 30 days, so by the time an intrusion is detected the beginning of it is gone and scope cannot be established', correct: true, why: 'Without the earliest activity you cannot determine what was accessed, which forces worst-case assumptions in breach notification.' },
          { t: 'Because compliance frameworks universally mandate one year', why: 'Requirements vary by framework and jurisdiction. The operational argument stands independently.' },
          { t: 'Because 30 days is insufficient for machine learning baselines', why: 'A secondary consideration at most.' },
          { t: 'It is not a problem provided alerting is real-time', why: 'Real-time alerting tells you something is happening now; it does not reconstruct what happened before.' }
        ],
        explain: 'Tiered retention — searchable hot storage plus cheaper cold storage you have actually tested rehydrating — usually resolves this.'
      },
      {
        id: 'm12q5', type: 'mcq',
        stem: 'What does the additional "1" and "0" in the 3-2-1-1-0 backup rule represent?',
        options: [
          { t: 'One copy immutable or offline, and zero errors in a verified restore test', correct: true, why: 'Immutability answers ransomware operators who target backups with stolen production credentials; verification answers the untested-backup problem.' },
          { t: 'One copy encrypted, and zero unencrypted copies', why: 'Encryption is advisable and not what the extension denotes.' },
          { t: 'One copy with a third-party provider, and zero copies on removable media', why: 'Neither is the meaning.' },
          { t: 'One restore test per year, and zero manual steps in the restore', why: 'Automation is desirable; the zero refers to errors in verification.' }
        ],
        explain: 'A backup reachable with the production credentials an attacker has already stolen is not a backup.'
      },
      {
        id: 'm12q6', type: 'mcq',
        stem: 'A team reports that it tests file-level restores monthly. What question does this fail to answer?',
        options: [
          { t: 'How long it takes to restore a complete production service, and whether that matches the stated RTO', correct: true, why: 'Restoring a file proves the media works. Restoring a service proves you can recover, and organisations routinely discover during an incident that the real figure is days rather than hours.' },
          { t: 'Whether the backups are encrypted at rest', why: 'A separate and lesser question.' },
          { t: 'Whether backups are stored off-site', why: 'Addressed by the 3-2-1 rule, not by restore testing.' },
          { t: 'Whether the backup software is patched', why: 'Important and unrelated to recovery capability.' }
        ],
        explain: 'That number changes every other decision in a ransomware response, including whether paying is even under discussion.'
      },
      {
        id: 'm12q7', type: 'fill',
        stem: 'What term describes a system\'s running configuration gradually diverging from its hardened baseline?',
        accept: ['config(uration)?\\s*drift', 'drift'],
        answerShown: 'Configuration drift',
        placeholder: 'two words',
        explain: 'Configuration as code and continuous compliance scanning address it; immutable infrastructure removes the class entirely.'
      },
      {
        id: 'm12q8', type: 'mcq',
        stem: 'An alert fires 100 times a day with a 2% true positive rate. What is the most serious consequence?',
        options: [
          { t: 'Analysts learn to dismiss it unread, and that habit generalises to other alerts', correct: true, why: 'The second-order effect is worse than the wasted effort: reflexive dismissal does not stay confined to one rule.' },
          { t: 'The SIEM licence cost increases with alert volume', why: 'Licensing is usually by ingest volume, and cost is not the main harm here.' },
          { t: 'The two true positives per day will be investigated too slowly', why: 'A real effect, and secondary to the behavioural one.' },
          { t: 'Nothing serious, provided the team is adequately staffed', why: 'Staffing does not fix a rule with a 2% true positive rate; it pays more people to close it unread.' }
        ],
        explain: 'Alert fatigue is a design failure. Tune, suppress at the rule, aggregate, and delete rules that have never produced a true positive.'
      },
      {
        id: 'm12q9', type: 'multi',
        stem: 'Which questions must be answerable before creating a new detection alert? Select all that apply.',
        options: [
          { t: 'What specific adversary behaviour does firing indicate?', correct: true, why: '"Anomalous activity detected" is not a meaning and cannot be triaged.' },
          { t: 'What action should the responder take?', correct: true, why: 'If there is no action, it belongs on a dashboard, not in a queue.' },
          { t: 'Who owns the rule and will tune or retire it?', correct: true, why: 'Rules without owners are never tuned and never removed.' },
          { t: 'Which compliance framework requires it?', why: 'Occasionally relevant, and never a sufficient reason to interrupt a human.' }
        ],
        explain: 'Expected false positive rate and the consequence of missing it complete the set of five.'
      },
      {
        id: 'm12q10', type: 'mcq',
        stem: 'Why does the security team have a direct interest in change management records?',
        options: [
          { t: 'They are what distinguishes an attack from a deployment when an anomaly appears', correct: true, why: 'Without change records, the first hour of every incident goes on establishing whether anything was supposed to have changed.' },
          { t: 'Because change approval is a mandatory security control in all frameworks', why: 'Frameworks vary, and that is not the operational reason.' },
          { t: 'Because security must approve every change to maintain assurance', why: 'A review on every change gets bypassed. Risk-based review on a minority is what works.' },
          { t: 'Because change records are required evidence for breach notification', why: 'Useful context, not a notification requirement.' }
        ],
        explain: 'Automated checks on everything, human review only where a change crosses a trust boundary or alters exposure.'
      },
      {
        id: 'm12q11', type: 'mcq',
        stem: 'Why must logs be shipped off-host immediately rather than relied upon locally?',
        options: [
          { t: 'Local logs on a compromised host are attacker-controlled, and clearing them is a single command', correct: true, why: 'Log destruction is standard anti-forensic practice. Off-host logs must also be written to a system the stolen production credentials cannot modify.' },
          { t: 'Because local disks fill faster than network storage', why: 'An operational concern, not the security reason.' },
          { t: 'Because local timestamps cannot be synchronised', why: 'Time synchronisation is a separate requirement and applies to both.' },
          { t: 'Because compliance frameworks forbid local log storage', why: 'They generally require centralisation rather than forbidding local copies.' }
        ],
        explain: 'Append-only storage, access control excluding the logged systems, and an audit trail of who queried the SIEM.'
      },
      {
        id: 'm12q12', type: 'mcq',
        stem: 'What is the most valuable and most frequently omitted element of an incident runbook?',
        options: [
          { t: 'An explicit statement of what not to do, placed at the top', correct: true, why: '"Do not reboot — it destroys memory evidence" and "do not disable the account before revoking sessions" prevent the irreversible mistake a tired responder makes at 03:00.' },
          { t: 'A diagram of the affected system architecture', why: 'Helpful context, rarely decisive under pressure.' },
          { t: 'The version history of the runbook', why: 'Useful for maintenance and not for the responder.' },
          { t: 'A list of relevant compliance obligations', why: 'Belongs in the plan, not in the step-by-step procedure.' }
        ],
        explain: 'A runbook nobody has rehearsed is a document, not a capability. Tabletop exercises find the departed contact and the renamed system.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: audit the operational foundation',
    html: `
<p>Four audits on a real environment — your own machine, a project you run, or an organisation you can ask questions of. Each produces a written answer. The gaps you find here are the gaps that make every later module harder.</p>

<h3>Audit 1 — Inventory</h3>
<p>List every system you are responsible for, with owner, purpose, classification, exposure and support status. For a personal estate this includes every VPS, domain, cloud account, SaaS subscription and device.</p>
<p>Then find one you had forgotten. There will be one — a domain renewing automatically, a droplet from a project you abandoned, a storage bucket from a migration. Decide whether to decommission it, and do that now rather than adding it to the list.</p>

<h3>Audit 2 — Logging</h3>
<p>For one system you run, answer: what is logged, where is it stored, for how long, and could the system itself delete it?</p>
<p>Then check the clock. Run <code>timedatectl</code> or <code>date -u</code> and confirm NTP is synchronised and the timezone recorded in logs is unambiguous. Then pick an event from a month ago — a login, a deployment — and try to find it. Note how long that took and what you could not establish.</p>

<h3>Audit 3 — Hardening against a baseline</h3>
<p>Download the CIS Benchmark for an operating system you run — they are free for personal use — and work through the Level 1 items for one host. Do not apply them blindly. For each: does it apply here, is it already satisfied, and if you are not applying it, why not?</p>
<p>Produce three columns: compliant, non-compliant with a fix, and accepted exception with a reason. The third column is the honest part and the one that makes the exercise real.</p>

<h3>Audit 4 — The restore test</h3>
<p>This is the one nobody does, and it is the most valuable hour in the module.</p>
<ol>
<li>Pick something you have backed up.</li>
<li>Restore it to a different location — not over the original.</li>
<li>Verify the restored data is complete and usable, not merely present.</li>
<li>Record how long it took, every step you had to look up, and every credential you needed.</li>
</ol>
<p>Then extrapolate honestly: if this were ten times the data, over the network you actually have, under pressure, at 03:00, what would the real recovery time be? Compare that figure against whatever RTO you would have claimed before testing.</p>

<div class="callout warn">
<h4>Write the runbook while it is fresh</h4>
<p>Immediately after the restore test, write the runbook for it: numbered steps, exact commands, where the credentials live, what not to do, and the honest time estimate you just measured.</p>
<p>That document is worth more than anything else you will produce in this phase, because it is the only one written from direct experience of the task rather than from a description of it. It is also the template for every runbook in module 39.</p>
</div>
`
  }
};
