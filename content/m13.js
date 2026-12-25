export default {
  id: 'm13',
  title: 'Lab, method and ethics',
  intro: 'Phase 2 hands you tools that are indistinguishable, in operation, from the tools criminals use. The only thing that separates the job from the charge is authorisation, and this module is about getting that right before you touch anything.',
  lessons: [
    {
      id: 'l1',
      title: 'The legal line, stated precisely',
      html: `
<h2>The legal line, stated precisely</h2>
<p>Read this lesson before you install anything. The distinction it draws is not a formality and it is not about intent.</p>

<div class="callout bad">
<h4>Authorisation is the whole test</h4>
<p>Accessing or testing a computer system without authorisation is a criminal offence in essentially every jurisdiction, and the offence is generally complete <b>regardless of</b> whether you caused damage, whether you intended harm, whether you reported what you found, or whether the system was poorly secured.</p>
<p>"I was only checking", "it was already vulnerable", "I wanted to help" and "no damage resulted" are not defences anywhere. People have been prosecuted after reporting findings in good faith.</p>
</div>

<h3>The statutes you are most likely to meet</h3>
<ul>
<li><b>Indonesia</b> — UU No. 11/2008 on Electronic Information and Transactions, as amended (notably by UU No. 19/2016 and subsequent amendment), criminalises unauthorised access to electronic systems, interception, and interference with electronic systems or data. Penalties include imprisonment and substantial fines. UU No. 27/2022 adds offences relating to unlawfully obtaining or disclosing personal data.</li>
<li><b>United Kingdom</b> — Computer Misuse Act 1990. Section 1 criminalises unauthorised access with no damage requirement whatsoever.</li>
<li><b>United States</b> — Computer Fraud and Abuse Act. Historically applied broadly, though subsequent interpretation has narrowed what counts as exceeding authorised access.</li>
<li><b>European Union</b> — Directive 2013/40/EU, implemented in national law across member states.</li>
</ul>
<p>Note that jurisdiction attaches to the target, not to you. Testing a server in Singapore from Jakarta can engage Singaporean law, Indonesian law, and the law wherever the traffic transits. Cloud hosting makes this routinely unclear, which is another reason authorisation must be explicit rather than assumed.</p>

<h3>What "authorised" actually requires</h3>
<p>Authorisation is written, specific and from someone with the standing to give it.</p>
<ul>
<li><b>Written.</b> Verbal permission from a manager is not evidence you can produce later, and the person who gave it may not remember it the same way.</li>
<li><b>From the system owner.</b> Your client's permission does not cover their cloud provider's infrastructure, their SaaS vendor's platform, or a shared host where your target is one tenant among many. Major cloud providers publish their own penetration testing policies; read them.</li>
<li><b>Specific about targets.</b> Named hosts, named domains, named IP ranges. "The production environment" is not a scope; it is an argument waiting to happen.</li>
<li><b>Specific about techniques.</b> Denial of service, social engineering against staff, physical entry and data exfiltration each need explicit inclusion or exclusion.</li>
<li><b>Time-bounded.</b> With dates, and ideally with a window, so that activity outside it is unambiguous.</li>
</ul>

<div class="callout warn">
<h4>Bug bounty scope is narrower than it looks</h4>
<p>A bounty programme's scope page is your authorisation, and it is binding in both directions. Out-of-scope domains are out of scope even if they are obviously the same company. Prohibited techniques — automated scanning, denial of service, social engineering, testing against production data — are prohibited even when they would find more.</p>
<p>Researchers have had findings rejected, accounts banned and legal letters sent for testing something adjacent to the scope. If you think an asset should be in scope, ask for it to be added. Do not test it and argue afterwards.</p>
</div>

<h3>Where this course puts the line</h3>
<p>Everything you practise against in this curriculum is either supplied by this site, or a deliberately vulnerable system you run on your own hardware, or a platform that exists to be attacked and says so in writing. There is no exercise anywhere in these 52 modules that asks you to touch a system you do not own or have explicit written permission to test.</p>
<p>If you find yourself reasoning toward an exception, stop. The reasoning that produces an exception is the same reasoning that ends careers, and it is always available.</p>
`
    },
    {
      id: 'l2',
      title: 'Building the lab',
      html: `
<h2>Building the lab</h2>
<p>You need an environment where you can break things, run malware, and make mistakes without consequence. The design priority is <b>isolation</b>, because a deliberately vulnerable machine on your home network is a deliberately vulnerable machine on your home network.</p>

<h3>The minimum viable lab</h3>
<table>
<thead><tr><th>Component</th><th>Purpose</th><th>Notes</th></tr></thead>
<tbody>
<tr><td><b>Hypervisor</b></td><td>Run isolated guests</td><td>VirtualBox or VMware Workstation Player free; Proxmox or ESXi if you have spare hardware</td></tr>
<tr><td><b>Attacker VM</b></td><td>Your tooling</td><td>Kali or Parrot. 4 GB RAM minimum, 8 preferred</td></tr>
<tr><td><b>Linux targets</b></td><td>Practice</td><td>Metasploitable 2 and 3, DVWA, OWASP Juice Shop, WebGoat</td></tr>
<tr><td><b>Windows target</b></td><td>AD and endpoint practice</td><td>Evaluation ISOs are time-limited but free and resettable</td></tr>
<tr><td><b>Domain controller</b></td><td>Kerberos, AD attacks</td><td>Needed from module 25 onward. GOAD and similar build it for you</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>Network isolation, done properly</h4>
<p>Set the lab network to <b>host-only</b> or an <b>internal network</b>, not bridged and not NAT with port forwarding. Vulnerable VMs must not be reachable from your LAN, and ideally cannot reach the internet.</p>
<p>When a target needs internet access to install something, give it temporarily and take it away afterwards. Metasploitable has default credentials on half a dozen services and is compromised within minutes of being reachable — by someone else's automation, not by you.</p>
<p>Snapshot every target the moment it is configured and before each exercise. The ability to revert in thirty seconds is what makes a lab a lab rather than a maintenance burden, and it is what lets you try the destructive option.</p>
</div>

<h3>Containers, where they fit</h3>
<p>Docker is excellent for vulnerable web applications — <code>docker run</code> and Juice Shop is up in seconds — and it is the right tool for modules 16 through 23. It is the wrong tool for anything involving kernel exploitation, malware detonation, or Windows internals, because containers share the host kernel and the isolation boundary is much weaker than a hypervisor's.</p>
<p>Rule of thumb: containers for web targets, virtual machines for anything that runs code you did not write.</p>

<h3>Online platforms, and what they are good for</h3>
<p>Hosted platforms exist specifically to be attacked, which solves the authorisation question entirely. TryHackMe is structured and guided, suiting the early modules; Hack The Box is less guided and closer to real assessment; PortSwigger's Web Security Academy is free, exceptional on web vulnerabilities, and maps closely onto modules 16 to 22; and OverTheWire's wargames teach Linux fluency properly.</p>
<p>Use these for breadth and for keeping momentum. Use your own lab for the things that require breaking something permanently, and for understanding why a thing works rather than that it works. Both matter; platforms make you fast, and a local lab makes you understand.</p>

<div class="callout warn">
<h4>One habit to adopt now</h4>
<p>Take notes from the first exercise. Not afterwards — during. Command, output, what you concluded, what you tried next. Obsidian, CherryTree, a plain directory of markdown files; the tool is irrelevant and the habit is not.</p>
<p>Two reasons, both practical. In an engagement you must reconstruct exactly what you did and when, sometimes months later and sometimes for a lawyer. And in learning, the write-up is where understanding consolidates: a technique you have documented is a technique you can apply to a different target, and one you merely executed is not.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Methodology, and why it beats talent',
      html: `
<h2>Methodology, and why it beats talent</h2>
<p>The difference between a competent tester and a lucky one is method. A methodology is boring, repeatable, and the reason you find the thing on the fourth target that you missed on the first.</p>

<h3>The assessment lifecycle</h3>
<ol>
<li><b>Scoping</b> — what, when, how, and what is forbidden. Lesson four.</li>
<li><b>Reconnaissance</b> — everything knowable without touching the target, then everything knowable by touching it lightly. Module 14.</li>
<li><b>Enumeration</b> — services, versions, users, shares, endpoints. Module 15. This is where most findings actually originate.</li>
<li><b>Vulnerability analysis</b> — map what you found onto what is known and what you suspect.</li>
<li><b>Exploitation</b> — confirm the finding. The shortest phase, and the one everyone imagines is the whole job.</li>
<li><b>Post-exploitation</b> — privilege escalation, lateral movement, persistence, and establishing real impact. Modules 24 and 25.</li>
<li><b>Reporting</b> — the deliverable. Module 28, and the only part the client actually receives.</li>
<li><b>Retest</b> — verify the fixes. Skipped more often than it should be.</li>
</ol>

<div class="callout">
<h4>Enumeration is where the findings are</h4>
<p>Newcomers over-invest in exploitation and under-invest in enumeration, and it is the single most reliable predictor of a weak assessment. The finding is almost never a clever exploit; it is the service on a high port nobody documented, the backup file left in the web root, the test account with a weak password, the API endpoint missing from the documentation.</p>
<p>The discipline that produces this: <b>enumerate until you are bored, and then keep going for another twenty minutes</b>. The thing you find after you thought you were finished is the thing the previous tester missed.</p>
</div>

<h3>Assessment types, distinguished</h3>
<table>
<thead><tr><th>Type</th><th>Goal</th><th>Breadth vs depth</th></tr></thead>
<tbody>
<tr><td><b>Vulnerability assessment</b></td><td>Enumerate known weaknesses</td><td>Broad, shallow, largely automated</td></tr>
<tr><td><b>Penetration test</b></td><td>Demonstrate exploitability and impact</td><td>Narrower, deeper, manual</td></tr>
<tr><td><b>Red team</b></td><td>Test detection and response against an objective</td><td>Narrow, deep, stealthy, goal-driven</td></tr>
<tr><td><b>Purple team</b></td><td>Improve detection collaboratively</td><td>Open, iterative, both teams in the room</td></tr>
</tbody>
</table>
<p>Clients ask for a penetration test and frequently want a vulnerability assessment, or ask for a red team when they have no detection capability to test. A red team against an organisation with no SOC produces an expensive report stating that nobody noticed — which was knowable in advance for free. Part of the job is correcting the request before the engagement rather than after.</p>

<h3>Knowledge levels</h3>
<ul>
<li><b>Black box</b> — no information. Realistic for an external attacker and wasteful, because you spend budget rediscovering what the client could have told you in an email.</li>
<li><b>Grey box</b> — partial information, usually credentials and architecture. The best value in most engagements, because the time goes into depth rather than discovery.</li>
<li><b>White box</b> — full information, including source code. Finds the most per hour and least resembles an external attack.</li>
</ul>
<p>The argument for grey box is worth being able to make, because clients often want black box for realism. Realism is not the objective; finding the vulnerabilities is. An attacker has months; you have ten days.</p>

<div class="callout warn">
<h4>Keep a log, not just notes</h4>
<p>Separately from your technical notes, keep a timestamped activity log: what you ran, against what, at what time. When the client's SOC asks whether the 14:32 scan from your address was you, you need an answer in seconds.</p>
<p>It also protects you. If something breaks during your engagement window, the first question is whether you caused it, and a log that shows you were testing a different subnet at the time is the only answer that settles it.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Rules of engagement, and the conversations to have first',
      html: `
<h2>Rules of engagement, and the conversations to have first</h2>
<p>The rules of engagement document is the contract that makes the work lawful and the one that saves you when something goes wrong. Write it as though it will be read by a lawyer, because it may be.</p>

<h3>What it must contain</h3>
<ul>
<li><b>Scope, positively defined.</b> Specific IP ranges, domains, applications, accounts. Include the convention for subdomains, since <code>*.example.com</code> and <code>example.com</code> are different grants.</li>
<li><b>Explicit exclusions.</b> Third-party hosted services, shared infrastructure, anything belonging to a different legal entity, production databases, named fragile systems.</li>
<li><b>Permitted techniques.</b> Scanning, exploitation, privilege escalation, lateral movement, persistence. Each stated.</li>
<li><b>Forbidden techniques.</b> Typically denial of service, social engineering, physical entry, and any modification or deletion of data.</li>
<li><b>Data handling.</b> May you exfiltrate to prove impact? If so, how much, where is it stored, how is it encrypted, and when is it destroyed? A tester holding a client's customer data after the engagement is a breach waiting to be attributed to them.</li>
<li><b>Testing window.</b> Dates and hours. Out-of-hours testing avoids business disruption and means nobody is available when you break something.</li>
<li><b>Contacts.</b> A named technical contact and a named escalation contact, both with out-of-hours numbers that have been tested.</li>
<li><b>Stop conditions.</b> What halts the test immediately — and who may call it.</li>
<li><b>Evidence of authorisation.</b> Signed by someone with authority to bind the organisation, and carried with you.</li>
</ul>

<div class="callout bad">
<h4>Four conversations to have before you start</h4>
<p><b>1. "What happens if I find something critical mid-test?"</b> Agree now: do you stop and report immediately, or continue and report at the end? For an unauthenticated path to customer data, immediate notification is almost always right, and agreeing it in advance avoids a judgement call under pressure.</p>
<p><b>2. "What happens if I find evidence of an existing compromise?"</b> This happens more often than people expect. Agree the process now, because it changes the engagement into an incident response and involves people who are not in the room.</p>
<p><b>3. "Who knows this is happening?"</b> If the SOC has not been told, you are also testing detection, which may or may not be the intention. If they have, their response is suppressed and you will learn nothing about it. Either is valid; drifting into one accidentally is not.</p>
<p><b>4. "What is actually off limits, as opposed to officially off limits?"</b> Ask for the systems nobody wants touched, by name, and write them down. There is always a 2009 server running something load-bearing that nobody will put in writing.</p>
</div>

<h3>Causing an outage, which you eventually will</h3>
<p>Scans crash things. A fragile legacy application, a printer, a controller, an application with a connection pool of ten. When it happens:</p>
<ol>
<li><b>Stop immediately.</b> All testing, not just the suspected cause.</li>
<li><b>Notify the technical contact at once</b>, before you have finished diagnosing. They need to begin recovery, and a delay to establish fault is a delay to recovery.</li>
<li><b>Say exactly what you ran.</b> Command, target, time. Your log makes this a thirty-second answer.</li>
<li><b>Assist if asked, and stay out of the way if not.</b></li>
<li><b>Document it</b>, and put it in the report. An outage caused by a routine scan is itself a finding about the fragility of that system.</li>
</ol>
<p>Concealing it is the one unrecoverable mistake. The outage is forgivable and the concealment is not, and it will be discovered, because the logs show your address.</p>

<h3>Professional conduct, briefly</h3>
<ul>
<li><b>Stay in scope.</b> When you find an interesting host that is out of scope, write it down and ask. Do not test it.</li>
<li><b>Minimise impact.</b> Prove the finding and stop. You do not need to dump the whole database to demonstrate SQL injection; one row and the schema is sufficient and far safer.</li>
<li><b>Protect what you learn.</b> Credentials, data and architecture from an engagement are confidential indefinitely. Encrypt your notes and destroy evidence on the agreed schedule.</li>
<li><b>Report honestly.</b> Including what you could not test, what you ran out of time for, and where your coverage was incomplete. A report implying full coverage you did not achieve is a false assurance, and the client will act on it.</li>
<li><b>Never retain access.</b> Remove every account, shell, implant and scheduled task you created, and list them in the report so the client can verify.</li>
</ul>

<div class="callout">
<h4>The question to ask yourself before any action</h4>
<p>"If this goes wrong and I have to explain it, is my authorisation for this specific action in writing?"</p>
<p>If the answer is no, do not do it. That question, asked consistently, is the entire difference between a career and a conviction, and it costs you nothing to ask.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm13q1', type: 'mcq',
        stem: 'A researcher finds a vulnerability in a company\'s website, tests it carefully to avoid damage, and reports it responsibly. The company had no disclosure programme. What is the legal position in most jurisdictions?',
        options: [
          { t: 'The testing was unauthorised access and is an offence regardless of care taken, lack of damage, or good faith reporting', correct: true, why: 'The offence turns on authorisation, not on intent or outcome. Researchers acting in good faith have been prosecuted on exactly these facts.' },
          { t: 'Lawful, because no damage was caused', why: 'Damage is not an element of the basic offence in most computer misuse statutes.' },
          { t: 'Lawful, because the finding was reported responsibly', why: 'Reporting afterwards does not retroactively authorise the access.' },
          { t: 'Lawful, because the company failed to secure the system adequately', why: 'The victim\'s poor security is not a defence anywhere.' }
        ],
        explain: 'Report the observation, offer to demonstrate under written authorisation, and let them invite you.'
      },
      {
        id: 'm13q2', type: 'multi',
        stem: 'What must authorisation for a penetration test include? Select all that apply.',
        options: [
          { t: 'Specific named targets — IP ranges, domains, applications', correct: true, why: '"The production environment" is not a scope. Ambiguity becomes a dispute at the worst moment.' },
          { t: 'Explicit statements on which techniques are permitted and forbidden', correct: true, why: 'Denial of service, social engineering, physical entry and data exfiltration each need explicit inclusion or exclusion.' },
          { t: 'A signature from someone with authority to bind the organisation', correct: true, why: 'Permission from someone without standing to give it is not authorisation.' },
          { t: 'Approval from the target\'s internet service provider', why: 'Not generally required, though cloud providers publish their own testing policies which must be read for hosted targets.' }
        ],
        explain: 'Written, specific, time-bounded, and from the system owner. Verbal permission is not evidence you can produce later.'
      },
      {
        id: 'm13q3', type: 'mcq',
        stem: 'Why should vulnerable lab virtual machines be placed on a host-only or internal network rather than a bridged one?',
        options: [
          { t: 'Because they are deliberately insecure and would otherwise be reachable from the LAN and compromised by automated attacks', correct: true, why: 'Metasploitable has default credentials on several services and is compromised within minutes of being reachable — by someone else, not by you.' },
          { t: 'Because bridged networking causes IP address conflicts with the host', why: 'An occasional nuisance, not the security reason.' },
          { t: 'Because penetration testing tools do not work across bridged interfaces', why: 'They work fine. The issue is exposure of the target.' },
          { t: 'Because hypervisors cannot snapshot bridged virtual machines', why: 'Snapshotting is independent of network mode.' }
        ],
        explain: 'Snapshot every target when configured and before each exercise. Thirty-second reverts are what make a lab usable.'
      },
      {
        id: 'm13q4', type: 'order',
        stem: 'Put the phases of a penetration testing engagement in order.',
        items: [
          'Scoping and rules of engagement',
          'Reconnaissance',
          'Enumeration',
          'Vulnerability analysis',
          'Exploitation',
          'Post-exploitation',
          'Reporting',
          'Retest'
        ],
        explain: 'Exploitation is the shortest phase and the one everyone imagines is the whole job. Enumeration is where the findings are.'
      },
      {
        id: 'm13q5', type: 'mcq',
        stem: 'A client with no security monitoring capability requests a red team engagement. What is the appropriate response?',
        options: [
          { t: 'Explain that a red team tests detection and response, which they do not have, and propose a penetration test instead', correct: true, why: 'A red team against an organisation with no SOC produces an expensive report stating that nobody noticed — knowable in advance for free.' },
          { t: 'Proceed as requested, since the client has specified what they want', why: 'Correcting the request before the engagement is part of the job. Afterwards it reads as an excuse.' },
          { t: 'Proceed but quietly conduct a penetration test instead', why: 'Delivering something other than what was agreed is a professional failure regardless of its merits.' },
          { t: 'Decline the engagement entirely', why: 'Unnecessary. There is valuable work to do; it is simply a different engagement.' }
        ],
        explain: 'Clients frequently ask for a penetration test and want a vulnerability assessment, or vice versa. Clarify before contracting.'
      },
      {
        id: 'm13q6', type: 'mcq',
        stem: 'Why is grey box testing often better value than black box for a time-limited engagement?',
        options: [
          { t: 'Budget goes into depth rather than into rediscovering information the client could have supplied in an email', correct: true, why: 'An attacker has months; a tester has ten days. Realism is not the objective — finding the vulnerabilities is.' },
          { t: 'Because black box testing is prohibited by most frameworks', why: 'It is not prohibited anywhere.' },
          { t: 'Because grey box testing cannot cause outages', why: 'It can cause outages exactly as readily.' },
          { t: 'Because black box results are not accepted by auditors', why: 'They are accepted. The argument is about efficiency, not acceptance.' }
        ],
        explain: 'Being able to make this argument to a client who wants realism is part of the professional skill.'
      },
      {
        id: 'm13q7', type: 'mcq',
        stem: 'During an authorised test, a scan crashes a legacy application. What should you do first?',
        options: [
          { t: 'Stop all testing and notify the technical contact immediately, before finishing your own diagnosis', correct: true, why: 'They need to begin recovery. A delay to establish fault is a delay to recovery, and your log answers the "what did you run" question in seconds.' },
          { t: 'Determine conclusively whether your activity caused it before reporting', why: 'That delay costs recovery time, and the client can investigate in parallel.' },
          { t: 'Continue testing other targets while the issue is investigated', why: 'Stop everything. You do not yet know what else may be affected.' },
          { t: 'Note it in the report and continue, since the system was evidently fragile', why: 'Concealment or delay is the one unrecoverable mistake, and the logs show your address.' }
        ],
        explain: 'The outage is forgivable. Concealing it is not. It is also a legitimate finding about that system\'s fragility.'
      },
      {
        id: 'm13q8', type: 'fill',
        stem: 'What document defines scope, permitted techniques, testing window, contacts and stop conditions for an engagement?',
        accept: ['rules\\s*of\\s*engagement', 'roe'],
        answerShown: 'Rules of engagement (RoE)',
        placeholder: 'three words or an acronym',
        explain: 'Write it as though a lawyer will read it, because one might.'
      },
      {
        id: 'm13q9', type: 'mcq',
        stem: 'You demonstrate SQL injection in a client application. How much data should you extract?',
        options: [
          { t: 'The minimum that proves the finding — typically the schema and a single row', correct: true, why: 'Minimise impact. Dumping the full database creates a copy of the client\'s sensitive data in your possession for no additional evidential value.' },
          { t: 'The full database, to establish the complete scope of exposure', why: 'The scope is established by demonstrating access to the table, not by copying it.' },
          { t: 'Enough records to show the data is real, typically a few thousand', why: 'One row shows the data is real.' },
          { t: 'None — a proof of concept payload alone is sufficient evidence', why: 'Demonstrating actual data retrieval is usually necessary to establish impact, and one row does that.' }
        ],
        explain: 'A tester holding client customer data after an engagement is a breach waiting to be attributed to them.'
      },
      {
        id: 'm13q10', type: 'multi',
        stem: 'Which conversations should happen before an engagement begins? Select all that apply.',
        options: [
          { t: 'What to do if a critical finding emerges mid-test — stop and report, or continue?', correct: true, why: 'Agreeing it in advance avoids a judgement call under pressure. For unauthenticated access to customer data, immediate notification is almost always right.' },
          { t: 'What to do if evidence of an existing compromise is found', correct: true, why: 'More common than expected, and it converts the engagement into an incident response involving people not in the room.' },
          { t: 'Whether the security operations team has been informed', correct: true, why: 'If not, you are also testing detection. If so, their response is suppressed. Either is valid; drifting into one accidentally is not.' },
          { t: 'Which specific CVEs the client expects to be found', why: 'Not a useful pre-engagement question and would bias the assessment.' }
        ],
        explain: 'Also ask, by name, which systems nobody wants touched. There is always one nobody will put in writing.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build the lab and write your own rules of engagement',
    html: `
<h3>Part 1 — Build the lab</h3>
<ol>
<li>Install a hypervisor. VirtualBox is free on every platform and sufficient for everything in phase 2.</li>
<li>Create an <b>internal network</b> or <b>host-only network</b> with no route to your LAN. Verify the isolation: from the target VM, try to ping your router and your own laptop. Both must fail. Do not proceed until they do.</li>
<li>Install Kali or Parrot as the attacker VM. Update it once, then snapshot it as "clean".</li>
<li>Deploy one vulnerable target — Metasploitable 2 is the traditional first one — and snapshot it immediately as "pristine".</li>
<li>Confirm the attacker VM can reach the target and nothing else can.</li>
</ol>
<p>Then deliberately break something and revert the snapshot. You need to know the revert works, and to know how long it takes, before you depend on it.</p>

<h3>Part 2 — Containers for web targets</h3>
<p>Bring up OWASP Juice Shop with Docker and reach it from your browser. This is your target for modules 16 to 22, and you will restart it many times. Note how much faster the container cycle is than the VM cycle — and then note which of your modules will still need a VM, and why.</p>

<h3>Part 3 — Write a rules of engagement document</h3>
<p>Write a complete RoE for a fictional engagement against a small company with a website, a VPN, a mail server and an office. Include every element from lesson four: scope in and out, permitted and forbidden techniques, data handling, window, contacts, stop conditions, authorisation.</p>
<p>Then have someone else read it and try to find an ambiguity — a sentence under which you could justify testing something the client did not intend. There will be one. Fix it and look again.</p>
<p>Keep this document. You will reuse the structure, and writing one before you need one means your first real engagement does not begin with a blank page.</p>

<h3>Part 4 — Set up your notes</h3>
<p>Create the note structure you will use for the next fifteen modules. At minimum:</p>
<ul>
<li>One file per target or exercise, with the date.</li>
<li>Commands and their output, verbatim. Not paraphrased.</li>
<li>A separate timestamped activity log: time, command, target.</li>
<li>A findings file written in report language from the start, so that writing the report later is editing rather than reconstruction.</li>
</ul>
<p>Use it from the first exercise in module 14. The habit does not form retroactively, and the people who try to adopt it in module 28 discover they cannot remember what they did in module 17.</p>

<div class="callout bad">
<h4>Before you continue to module 14</h4>
<p>Confirm, in writing to yourself, which targets you are authorised to test: your own lab VMs, your own containers, and any hosted platform whose terms permit it. Write the list down.</p>
<p>From here on, every exercise in this curriculum assumes that list and nothing beyond it. When a later module says "scan the target", it means a target on that list. There are no exceptions anywhere in the remaining 39 modules, and if you find yourself constructing one, that is the moment to stop and reread lesson one.</p>
</div>
`
  }
};
