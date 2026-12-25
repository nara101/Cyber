export default {
  id: 'm09',
  title: 'Vulnerability management',
  intro: 'Nobody fixes everything. Vulnerability management is the discipline of deciding what to fix first and being able to defend that decision — which makes it a prioritisation problem wearing a technical costume.',
  lessons: [
    {
      id: 'l1',
      title: 'The identifiers, and what each one is for',
      html: `
<h2>The identifiers, and what each one is for</h2>
<p>Four systems you will use constantly. They answer different questions, and confusing them is the root of most bad prioritisation.</p>

<table>
<thead><tr><th>System</th><th>Answers</th><th>Nature</th></tr></thead>
<tbody>
<tr><td><b>CVE</b></td><td>Which vulnerability are we talking about?</td><td>An identifier. Carries no severity at all</td></tr>
<tr><td><b>CVSS</b></td><td>How bad is it if exploited?</td><td>A severity score, largely static</td></tr>
<tr><td><b>EPSS</b></td><td>How likely is it to be exploited in the next 30 days?</td><td>A probability, updated daily</td></tr>
<tr><td><b>KEV</b></td><td>Is it being exploited right now?</td><td>A binary fact, observed not predicted</td></tr>
</tbody>
</table>

<h3>CVE</h3>
<p>A <b>CVE identifier</b> — CVE-2026-12345 — names one vulnerability in one product so that two people can be sure they mean the same thing. That is its entire job. A CVE is not a severity, not a priority, and not evidence that anything is exploitable in your environment. "We have 4,000 CVEs" is a sentence with no information in it.</p>
<p>Related: <b>CWE</b> names the <i>class</i> of weakness rather than an instance. CWE-89 is SQL injection generally; a CVE is one occurrence of it in one product. When you write a finding, cite the CWE — it tells the developer what kind of mistake to stop making.</p>

<h3>CVSS, and its honest limitations</h3>
<p>CVSS produces a 0.0–10.0 severity score from characteristics of the vulnerability. Version 4.0 restructured it into four metric groups: Base, Threat, Environmental and Supplemental.</p>
<p>Almost everyone uses Base alone, and Base deliberately describes the vulnerability <i>in the abstract</i> — assuming a reachable, exposed, worst-case deployment. That is the correct design for a universal score and the reason it must not be used as a priority on its own.</p>

<div class="callout warn">
<h4>The CVSS trap, concretely</h4>
<p>A 9.8 in a library your application imports but never calls on the affected code path is not urgent. A 6.5 in your internet-facing VPN appliance that is being exploited in the wild this week is an emergency. Sorting your backlog by CVSS Base puts the first one on top.</p>
<p>CVSS v4 added <b>Threat</b> metrics for exploit maturity and <b>Environmental</b> metrics so you can adjust for your own deployment, which fixes this in theory. In practice almost nobody populates them, so the gap persists. A tool that reports "CVSS 9.8" without environmental adjustment has told you the vulnerability is severe somewhere, not that it is severe here.</p>
</div>

<h3>EPSS</h3>
<p>The <b>Exploit Prediction Scoring System</b> gives the probability that a vulnerability will be exploited in the wild in the next 30 days, from a model trained on real exploitation data. It is recalculated daily.</p>
<p>The distribution is the useful insight: the large majority of CVEs score below 0.01 — under a 1% chance — while a small number score above 0.5. This reflects reality, since only a small fraction of published vulnerabilities are ever exploited at scale. EPSS is the tool that lets you say "this 9.8 has an EPSS of 0.0004, and this 7.5 has an EPSS of 0.87" and be <i>right</i> to patch the second first.</p>

<h3>KEV</h3>
<p>CISA's <b>Known Exploited Vulnerabilities</b> catalogue lists vulnerabilities with confirmed active exploitation. It is not a prediction and not a score — it is an observation, with a remediation due date attached for US federal agencies.</p>
<p>Treat KEV as a hard interrupt. If something in your estate is on KEV, it is being exploited by someone, somewhere, today, and no CVSS argument outranks that. It is the single highest-signal free feed available and it should drive your emergency patch process directly.</p>

<div class="callout">
<h4>The prioritisation formula worth remembering</h4>
<p><b>Severity (CVSS) × Likelihood (EPSS or KEV) × Exposure (yours) × Asset value (yours)</b></p>
<p>The first two come free from public data. The last two are the ones only you can supply, and they are the ones that actually decide the answer. A vulnerability management programme that uses only the first two is running on someone else's context.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Finding them: scanning, and what each kind misses',
      html: `
<h2>Finding them: scanning, and what each kind misses</h2>
<p>Every discovery method has a characteristic blind spot. Knowing the blind spot is more useful than knowing the tool.</p>

<table>
<thead><tr><th>Method</th><th>Finds</th><th>Misses</th></tr></thead>
<tbody>
<tr><td><b>Network scanning</b></td><td>Exposed services, versions, missing patches</td><td>Anything requiring authentication; logic flaws</td></tr>
<tr><td><b>Authenticated scanning</b></td><td>Installed package versions, configuration, local privilege issues</td><td>Runtime behaviour; anything the agent cannot see</td></tr>
<tr><td><b>SAST</b> — static code analysis</td><td>Injection patterns, hardcoded secrets, unsafe functions</td><td>Everything depending on runtime context. High false positive rate</td></tr>
<tr><td><b>DAST</b> — dynamic testing</td><td>Reachable, exploitable web flaws in a running app</td><td>Unreachable code paths; anything behind complex workflows</td></tr>
<tr><td><b>SCA</b> — dependency analysis</td><td>Known vulnerabilities in third-party packages</td><td>Whether the vulnerable function is ever actually called</td></tr>
<tr><td><b>Penetration testing</b></td><td>Chained flaws, logic errors, things tools cannot reason about</td><td>Everything outside the scope and the time box</td></tr>
</tbody>
</table>

<h3>Authenticated versus unauthenticated</h3>
<p>An unauthenticated scan sees what an unauthenticated attacker sees, which is a genuinely useful perspective and a small fraction of your actual exposure. An authenticated scan reads installed versions and configuration directly and finds perhaps an order of magnitude more.</p>
<p>The trade-off is credential management: the scanner needs privileged access to every host, which makes the scanner itself a high-value target. A compromised vulnerability scanner is a pre-built map of every weakness in your estate, with credentials. Treat it as tier-zero infrastructure.</p>

<div class="callout warn">
<h4>Reachability is the question SCA cannot answer</h4>
<p>Your lockfile lists a package with a critical CVE. Three questions follow, and tooling answers only the first.</p>
<ol>
<li><b>Is the package present?</b> SCA answers this. Yes.</li>
<li><b>Is the vulnerable function reachable from your code?</b> Often not. Many libraries have large surfaces and you call three functions.</li>
<li><b>Is it reachable with attacker-controlled input?</b> The only question that determines exploitability.</li>
</ol>
<p>This is why dependency alert fatigue is so destructive: a team drowning in unreachable criticals stops reading the alerts, and misses the one that is reachable. Reachability analysis — now present in better SCA tools — is the single biggest improvement available to most dependency programmes.</p>
</div>

<h3>Scanning without causing an incident</h3>
<p>A scan is traffic, and traffic breaks things. Printers that print, VoIP phones that reboot, industrial controllers that stop, and legacy applications that exhaust their connection pool are all routine casualties of a default-configured scan.</p>
<ul>
<li>Never scan OT or medical networks without explicit agreement and a passive-only configuration. A scan that disables a controller is a safety incident, not an IT one.</li>
<li>Exclude fragile hosts explicitly and keep that list reviewed, because "fragile" often means "unpatched" and the exclusion list quietly becomes the risk register.</li>
<li>Rate-limit, and notify the operations team before a first scan of anything.</li>
<li>Expect your own scanner to generate the SOC's loudest alerts. Tell them; the alternative is a late-night investigation of your own activity.</li>
</ul>

<h3>SBOM, and why it matters now</h3>
<p>A <b>software bill of materials</b> lists the components in a piece of software, in a machine-readable format — CycloneDX or SPDX. The reason it matters is a question that recurs: <i>"are we affected?"</i></p>
<p>When a critical vulnerability lands in a widely used library, the organisations that answer in an hour have an SBOM for every deployed artefact. Those that answer in three weeks are grepping repositories and asking teams. The second group also makes avoidable decisions in the meantime, because urgency without information produces panic patching.</p>
<p>Generating SBOMs is now cheap and largely automated in build pipelines. Having them and never querying them is the common failure; an SBOM you cannot search by component name across all deployed versions is a compliance artefact rather than a control.</p>
`
    },
    {
      id: 'l3',
      title: 'Fixing them, and the exception that never expires',
      html: `
<h2>Fixing them, and the exception that never expires</h2>
<p>Discovery is easy and well-tooled. Remediation is where programmes succeed or fail, and the obstacles are organisational rather than technical.</p>

<h3>The four honest responses</h3>
<ul>
<li><b>Patch</b> — the default, and the only one that removes the vulnerability.</li>
<li><b>Mitigate</b> — reduce exploitability without fixing: disable the feature, block the path, add a WAF rule, restrict the network. Legitimate as a bridge; dangerous as a destination, because the mitigation is forgotten and the underlying flaw remains.</li>
<li><b>Accept</b> — documented, owned, time-boxed, reviewed. Same discipline as module 7.</li>
<li><b>Decommission</b> — frequently the right answer and almost never chosen. The vulnerable system nobody uses should be switched off, not patched.</li>
</ul>

<div class="callout bad">
<h4>The exception register is where risk goes to hide</h4>
<p>Every organisation has one. In a healthy programme it is short, every entry has an owner and an expiry date, and entries leave it. In most organisations it contains items from four years ago, with owners who have left, and justifications referring to migrations that completed or were cancelled.</p>
<p>When you join a team, read the exception register first. It is a precise inventory of what the organisation has decided not to fix, which is a far better guide to where an intrusion will succeed than any scan report. If you audit one thing a quarter, audit this.</p>
</div>

<h3>Why patching is hard, stated without judgement</h3>
<p>Security people find patch delays infuriating and usually misdiagnose them. The real reasons are mostly legitimate:</p>
<ul>
<li><b>Patches break things.</b> Not often, but often enough that an organisation burned by one bad update patches more slowly for years. This is rational behaviour from the people who had to restore production at 2am.</li>
<li><b>Downtime has a cost</b> that is visible and immediate, while the risk it prevents is invisible and probabilistic. That asymmetry is not irrationality; it is how human risk perception works.</li>
<li><b>Vendor dependency.</b> You cannot patch a system whose vendor has not shipped a fix, or whose support contract voids on an unapproved patch. Medical and industrial equipment is routinely in this position.</li>
<li><b>Nobody knows what the system does.</b> An undocumented server with no owner and unclear dependencies is genuinely frightening to touch.</li>
</ul>
<p>Treating these as excuses produces a security team nobody cooperates with. Addressing them — maintenance windows, tested rollback, canary deployment, asset ownership — produces one that gets things patched. The second approach is slower to set up and the only one that works.</p>

<h3>Measuring the programme</h3>
<p>Count of open vulnerabilities is a vanity metric: it moves with scanner coverage and tells you nothing about risk. Measure instead:</p>
<ul>
<li><b>Mean time to remediate</b>, split by severity and by whether the asset is internet-facing. One number for everything hides the problem.</li>
<li><b>Percentage of KEV items remediated within your own SLA.</b> This is the metric that correlates most directly with getting breached.</li>
<li><b>Age distribution of open findings.</b> A long tail of items older than a year is the real finding, and it is invisible in a total count.</li>
<li><b>Exception register size and average age.</b> Trending upward means the programme is accumulating debt, whatever the headline count does.</li>
<li><b>Coverage.</b> What fraction of assets are scanned at all? An impressive dashboard covering 60% of the estate is describing someone else's network.</li>
</ul>

<div class="callout">
<h4>Patch Tuesday, and the window</h4>
<p>Microsoft ships on the second Tuesday of each month, and other large vendors follow similar cadences. Predictability helps defenders plan — and helps attackers, who reverse-engineer patches to build exploits, sometimes within hours. The informal term for the following day is "Exploit Wednesday".</p>
<p>The practical consequence: patch latency on internet-facing systems after a scheduled release is measured against an exploitation clock that starts when the patch is published, not when the vulnerability was discovered. For anything on KEV, that clock has already run.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Disclosure, and the other side of the table',
      html: `
<h2>Disclosure, and the other side of the table</h2>
<p>You will find vulnerabilities in other people's software. How you handle that determines whether you are a researcher or a defendant, and the difference is mostly process.</p>

<h3>The disclosure models</h3>
<ul>
<li><b>Coordinated disclosure</b> — report privately, agree a timeline, publish after the fix. The norm, and what a responsible researcher does by default. Typical windows are 90 days, extendable for genuine engineering difficulty.</li>
<li><b>Full disclosure</b> — publish immediately and publicly. Defensible when a vendor is unresponsive or hostile, or when exploitation is already occurring and users need to defend themselves. Carries real cost to users in the interim.</li>
<li><b>Non-disclosure</b> — tell nobody, or sell it. The exploit broker market exists and is legal in many places. It is also the choice that leaves users undefended by design.</li>
</ul>

<h3>Reporting without creating a problem for yourself</h3>
<p>Check for a <b>security.txt</b> file at <code>/.well-known/security.txt</code> and a published policy before anything else. An organisation with a <b>vulnerability disclosure programme</b> has told you in writing what it welcomes and under what terms, which is the legal and practical basis for the whole interaction. Safe harbour language in that policy is the most important sentence on the page.</p>

<div class="callout bad">
<h4>Finding and verifying are different acts</h4>
<p>Noticing that a login page reflects input is observation. Confirming it with a proof-of-concept payload is testing, and testing a system you have no authorisation to test is an offence in most jurisdictions — including Indonesia's ITE Law, the UK Computer Misuse Act, and the US Computer Fraud and Abuse Act — regardless of intent and regardless of whether anything broke.</p>
<p>Researchers have been prosecuted for exactly this, having reported in good faith. The line is authorisation, not motive, and "I was only checking" is not a defence anywhere.</p>
<p>The safe path: report the observation without the proof, offer to demonstrate under written authorisation, and let them invite you. Module 13 covers scoping and rules of engagement properly before phase 2 hands you tools.</p>
</div>

<h3>Writing a report that gets fixed</h3>
<p>A report competes for attention against features. Make it easy to act on:</p>
<ol>
<li><b>One-line summary</b> naming the vulnerability class and the affected component.</li>
<li><b>Impact</b> in terms of what an attacker gains — data, access, money — not in terms of a CVSS score.</li>
<li><b>Reproduction steps</b> precise enough that a developer reproduces it first try. This is the section that determines whether you are believed.</li>
<li><b>Suggested remediation</b>, specific where you can be. "Use parameterised queries" is better than "sanitise input".</li>
<li><b>Your disclosure timeline</b>, stated plainly at the outset so it is not a surprise later.</li>
</ol>
<p>Module 28 covers this at length for engagement reports. The structure is the same; the audience here simply has less obligation to read it.</p>

<h3>Bug bounty, realistically</h3>
<p>Bounty programmes are a useful supplement and a poor substitute for a security programme. They find what crowds find: large numbers of relatively shallow issues across a broad surface. They are weak at business logic, at chained attacks requiring deep context, and at anything needing privileged access to understand.</p>
<p>From the researcher's side, be clear-eyed: income is highly variable, duplicate reports are common and unpaid, scope disputes are frequent, and the median payout for a valid finding is modest. As a way to build and demonstrate skill on authorised targets it is excellent. As a career plan it suits very few people, and the ones it suits are extremely good.</p>

<div class="callout">
<h4>Running the receiving side</h4>
<p>If you ever operate a disclosure programme, three things determine whether researchers engage with you: a monitored contact address, an acknowledgement within days rather than weeks, and explicit safe harbour. The organisations that get useful reports are the ones that make reporting feel safe, and the ones that threaten researchers get their vulnerabilities disclosed on a blog instead.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm09q1', type: 'mcq',
        stem: 'What does a CVE identifier tell you about severity?',
        options: [
          { t: 'Nothing — it is an identifier for one vulnerability in one product and carries no severity information', correct: true, why: 'Severity comes from CVSS, likelihood from EPSS or KEV. A CVE is a name so that two people mean the same thing.' },
          { t: 'The severity is encoded in the year portion of the identifier', why: 'The year indicates when the identifier was assigned, not how bad the vulnerability is.' },
          { t: 'A CVE is only assigned to vulnerabilities rated high or critical', why: 'CVEs are assigned across the full severity range, including informational issues.' },
          { t: 'The sequence number reflects severity ranking within the year', why: 'It is an allocation counter with no ordering meaning.' }
        ],
        explain: '"We have 4,000 CVEs" is a sentence with no information in it.'
      },
      {
        id: 'm09q2', type: 'mcq',
        stem: 'Vulnerability A is CVSS 9.8 in a library whose vulnerable function your code never calls. Vulnerability B is CVSS 6.5 in your internet-facing VPN appliance and appears in the CISA KEV catalogue. Which do you remediate first and why?',
        options: [
          { t: 'B, because KEV means confirmed active exploitation on an exposed asset, which outranks a higher abstract severity', correct: true, why: 'KEV is an observation, not a prediction. Combined with internet exposure it is the clearest emergency signal available.' },
          { t: 'A, because 9.8 is critical and criticals are remediated first', why: 'This is exactly the CVSS trap. Base score describes worst-case deployment, not yours.' },
          { t: 'A, because library vulnerabilities affect more systems', why: 'Breadth of the component is irrelevant if the vulnerable path is unreachable.' },
          { t: 'Either — the difference is within normal scoring uncertainty', why: 'The difference is categorical: one is being exploited today and one may never be.' }
        ],
        explain: 'Severity times likelihood times exposure times asset value. Only the first comes from the CVSS score.'
      },
      {
        id: 'm09q3', type: 'mcq',
        stem: 'What does an EPSS score of 0.87 mean?',
        options: [
          { t: 'An estimated 87% probability of exploitation in the wild within the next 30 days', correct: true, why: 'EPSS is a probability from a model trained on observed exploitation, recalculated daily.' },
          { t: 'The vulnerability is 87% as severe as the maximum', why: 'That would be a severity score. EPSS measures likelihood.' },
          { t: '87% of installations are affected', why: 'EPSS says nothing about installed base.' },
          { t: 'The exploit works 87% of the time', why: 'Reliability of an exploit is not what EPSS models.' }
        ],
        explain: 'Most CVEs score below 0.01, reflecting the reality that only a small fraction are ever exploited at scale.'
      },
      {
        id: 'm09q4', type: 'multi',
        stem: 'Which questions does software composition analysis typically fail to answer? Select all that apply.',
        options: [
          { t: 'Whether the vulnerable function is reachable from your own code', correct: true, why: 'Presence in the lockfile is not reachability. Many libraries have large surfaces of which you use a fraction.' },
          { t: 'Whether the reachable path can be driven by attacker-controlled input', correct: true, why: 'The question that determines exploitability, and the one basic SCA cannot address.' },
          { t: 'Whether a known vulnerability exists in a declared dependency', why: 'This is precisely what SCA does answer, and does well.' },
          { t: 'Which version of the dependency is installed', why: 'Also squarely within SCA capability.' }
        ],
        explain: 'Alert fatigue from unreachable criticals is why teams stop reading dependency alerts and miss the reachable one.'
      },
      {
        id: 'm09q5', type: 'mcq',
        stem: 'A team plans its first authenticated vulnerability scan across all servers. What additional risk does this introduce compared with an unauthenticated scan?',
        options: [
          { t: 'The scanner holds privileged credentials to the entire estate, making it a high-value target and a pre-built map of every weakness', correct: true, why: 'A compromised scanner yields both credentials and a complete vulnerability inventory. It must be treated as tier-zero infrastructure.' },
          { t: 'Authenticated scans cannot detect missing patches', why: 'They detect them far more accurately than unauthenticated scans.' },
          { t: 'Authenticated scanning is prohibited under most compliance frameworks', why: 'It is generally expected, not prohibited.' },
          { t: 'The results cannot be compared with previous unauthenticated results', why: 'A practical inconvenience, not a risk.' }
        ],
        explain: 'Scan credential sprawl is one of the quieter ways organisations hand an attacker a complete map.'
      },
      {
        id: 'm09q6', type: 'mcq',
        stem: 'Why should a vulnerability exception register be audited regularly?',
        options: [
          { t: 'Because it is a precise inventory of what the organisation has decided not to fix, and entries routinely outlive their owners and justifications', correct: true, why: 'Stale exceptions referencing completed or cancelled migrations are where intrusions succeed. Reading it is the fastest way to understand real exposure.' },
          { t: 'Because auditors require the register to be reviewed quarterly', why: 'Frameworks may require it, but that is not why it is valuable.' },
          { t: 'Because exceptions automatically expire and must be renewed', why: 'In most organisations they do not expire, which is the whole problem.' },
          { t: 'Because the register determines CVSS environmental scores', why: 'Unrelated mechanisms.' }
        ],
        explain: 'Read the exception register first when you join a team. It is a better guide to exposure than any scan report.'
      },
      {
        id: 'm09q7', type: 'fill',
        stem: 'Name the machine-readable inventory of components in a piece of software, produced in formats such as CycloneDX or SPDX.',
        accept: ['sbom', 'software\\s*bill\\s*of\\s*materials', 'bill\\s*of\\s*materials'],
        answerShown: 'SBOM (software bill of materials)',
        placeholder: 'an acronym or four words',
        explain: 'Its value is answering "are we affected?" in an hour rather than three weeks.'
      },
      {
        id: 'm09q8', type: 'multi',
        stem: 'Which are meaningful vulnerability management metrics? Select all that apply.',
        options: [
          { t: 'Mean time to remediate, split by severity and by internet exposure', correct: true, why: 'A single blended figure hides the problem. Exposure and severity must be separated.' },
          { t: 'Percentage of KEV items remediated within the organisation\'s SLA', correct: true, why: 'The metric most directly correlated with avoiding a breach.' },
          { t: 'Scan coverage as a proportion of known assets', correct: true, why: 'A dashboard covering 60% of the estate describes someone else\'s network.' },
          { t: 'Total count of open vulnerabilities', why: 'A vanity metric. It moves with scanner coverage and tells you nothing about risk.' }
        ],
        explain: 'Age distribution matters too: a long tail older than a year is invisible in a total count.'
      },
      {
        id: 'm09q9', type: 'mcq',
        stem: 'A researcher notices that a third-party login page appears to reflect input, and sends a proof-of-concept XSS payload to confirm before reporting. What is the problem?',
        options: [
          { t: 'Sending the payload is unauthorised testing, which is an offence in most jurisdictions regardless of intent or outcome', correct: true, why: 'The line is authorisation, not motive. Researchers acting in good faith have been prosecuted for exactly this step.' },
          { t: 'Nothing, provided the payload is non-destructive', why: 'Destructiveness is not the legal test. Unauthorised access is.' },
          { t: 'Nothing, provided the finding is reported within 90 days', why: 'A disclosure timeline does not retroactively authorise the testing.' },
          { t: 'The problem is only that XSS is low severity and not worth reporting', why: 'Severity is irrelevant to the authorisation question.' }
        ],
        explain: 'Report the observation, offer to demonstrate under written authorisation, and let them invite you.'
      },
      {
        id: 'm09q10', type: 'mcq',
        stem: 'Which remediation option is frequently correct and almost never chosen?',
        options: [
          { t: 'Decommission the system', correct: true, why: 'A vulnerable system nobody uses should be switched off rather than patched. It is the cheapest permanent fix and requires someone to own the decision.' },
          { t: 'Apply a WAF rule to block the exploit path', why: 'A legitimate bridge, and the most over-chosen option because it requires no coordination.' },
          { t: 'Patch to the latest version', why: 'The default and the most commonly chosen.' },
          { t: 'Accept the risk with documented justification', why: 'Commonly chosen — too commonly, and often without the documentation.' }
        ],
        explain: 'Mitigations are dangerous as destinations: the compensating control is forgotten and the flaw remains.'
      },
      {
        id: 'm09q11', type: 'mcq',
        stem: 'Why do defenders care that Microsoft releases patches on a predictable monthly schedule?',
        options: [
          { t: 'Predictability helps defenders plan, and also helps attackers, who reverse-engineer published patches to build exploits within hours', correct: true, why: 'The exploitation clock starts when the patch is published, not when the vulnerability was found. Hence the informal term "Exploit Wednesday".' },
          { t: 'Because patches released on a schedule are less thoroughly tested', why: 'Scheduled releases generally receive more testing than emergency ones.' },
          { t: 'Because the schedule means no out-of-band emergency patches are ever issued', why: 'Out-of-band releases happen for actively exploited issues.' },
          { t: 'Because CVSS scores are recalculated monthly to match the cadence', why: 'No such relationship exists.' }
        ],
        explain: 'Patch latency on internet-facing systems is measured against that clock.'
      },
      {
        id: 'm09q12', type: 'mcq',
        stem: 'What is the difference between a CVE and a CWE?',
        options: [
          { t: 'A CWE names a class of weakness; a CVE names one instance of a weakness in one product', correct: true, why: 'CWE-89 is SQL injection generally. A CVE is one occurrence in one product. Cite the CWE in findings so developers know what to stop doing.' },
          { t: 'A CWE is assigned by the vendor and a CVE by a researcher', why: 'Both are assigned through defined processes unrelated to this distinction.' },
          { t: 'A CWE applies to hardware and a CVE to software', why: 'Both cover software, and CVEs are issued for hardware too.' },
          { t: 'A CWE is a severity rating and a CVE is an identifier', why: 'Neither is a severity rating. That is CVSS.' }
        ],
        explain: 'Class versus instance. A report citing only a CVE tells a developer which patch; one citing the CWE tells them which habit.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: prioritise a realistic backlog',
    html: `
<p>This exercise is the actual job. You have ten findings, limited capacity, and must defend your ordering to someone who will ask why.</p>

<h3>The backlog</h3>
<table>
<thead><tr><th>#</th><th>Finding</th><th>CVSS</th><th>EPSS</th><th>KEV</th><th>Asset</th></tr></thead>
<tbody>
<tr><td>1</td><td>RCE in image parsing library</td><td class="mono">9.8</td><td class="mono">0.0004</td><td>No</td><td>Internal batch job, library present but parser never invoked</td></tr>
<tr><td>2</td><td>Authentication bypass in VPN appliance</td><td class="mono">7.5</td><td class="mono">0.91</td><td><b>Yes</b></td><td>Internet-facing, all staff remote access</td></tr>
<tr><td>3</td><td>SQL injection in customer portal</td><td class="mono">8.1</td><td class="mono">n/a</td><td>No</td><td>Internet-facing, found by penetration test, holds 400k records</td></tr>
<tr><td>4</td><td>Privilege escalation in Linux kernel</td><td class="mono">7.8</td><td class="mono">0.12</td><td>No</td><td>All 300 servers; requires local access first</td></tr>
<tr><td>5</td><td>Outdated TLS 1.0 on internal API</td><td class="mono">3.7</td><td class="mono">0.001</td><td>No</td><td>Internal only, flagged by compliance audit</td></tr>
<tr><td>6</td><td>Hardcoded credential in public GitHub repo</td><td class="mono">n/a</td><td class="mono">n/a</td><td>No</td><td>Grants read access to the staging database</td></tr>
<tr><td>7</td><td>Stored XSS in admin panel</td><td class="mono">6.1</td><td class="mono">n/a</td><td>No</td><td>Requires an authenticated admin to view the page</td></tr>
<tr><td>8</td><td>DoS in a logging dependency</td><td class="mono">7.5</td><td class="mono">0.03</td><td>No</td><td>Present in 40 services</td></tr>
<tr><td>9</td><td>Public S3 bucket</td><td class="mono">n/a</td><td class="mono">n/a</td><td>No</td><td>Contains marketing assets and, in one prefix, 2023 invoices</td></tr>
<tr><td>10</td><td>Unsupported Windows Server 2012 R2</td><td class="mono">n/a</td><td class="mono">n/a</td><td>No</td><td>Runs the payroll application; vendor will not certify a newer OS</td></tr>
</tbody>
</table>

<h3>What to produce</h3>
<ol>
<li><b>Rank all ten</b>, most urgent first, with one sentence of justification each. The justification must reference exposure and asset value, not only the score.</li>
<li><b>Name the response</b> for each: patch, mitigate, accept or decommission. At least one should be decommission and at least one should be accept — if nothing is accepted, you have not made a real plan.</li>
<li><b>Write the acceptance</b> for item 10 in full: owner, date, justification, compensating controls, review date. This is the one the auditor will read.</li>
<li><b>State what you would do in the first hour</b> if you had only one hour. Then state what you would do with one week.</li>
</ol>

<h3>The questions that reveal whether you understood</h3>
<ul>
<li>Which item has the highest CVSS and the lowest urgency, and can you explain that to a manager without sounding evasive?</li>
<li>Three items have no CVSS at all. Does that make them less important? What does it tell you about relying on scanner output alone?</li>
<li>Item 6 — what is the remediation, exactly? Deleting the commit is not sufficient, and knowing why is the point.</li>
<li>Item 9 — what do you fix first: the bucket policy, or the fact that nobody knew invoices were in there?</li>
</ul>

<div class="callout">
<h4>Then do it for real</h4>
<p>Take a project of your own and run <code>npm audit</code>, <code>pip-audit</code>, <code>cargo audit</code> or whatever fits. Take the output and apply exactly this process: for each finding, establish whether the vulnerable code path is reachable from your own code before you touch anything.</p>
<p>Most people have never checked. You will typically find that the great majority are unreachable, and that one or two are not — and separating those two groups is the skill this whole module exists to teach.</p>
</div>
`
  }
};
