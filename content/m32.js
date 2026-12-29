export default {
  id: 'm32',
  title: 'Detection engineering',
  intro: 'Writing detections that fire on attacks and not on Tuesdays. It is a software engineering discipline applied to security, and treating it as anything else is why most detection content is poor.',
  lessons: [
    {
      id: 'l1',
      title: 'What to detect, and the Pyramid of Pain',
      html: `
<h2>What to detect, and the Pyramid of Pain</h2>
<p>Module 8 introduced the pyramid. It is the single most useful framework in detection engineering, because it tells you where to spend effort.</p>

<table>
<thead><tr><th>Indicator</th><th>Cost to the adversary when detected</th><th>Detection lifespan</th></tr></thead>
<tbody>
<tr><td>File hashes</td><td>Trivial — recompile</td><td>Hours</td></tr>
<tr><td>IP addresses</td><td>Easy — rent another</td><td>Days</td></tr>
<tr><td>Domain names</td><td>Annoying — register another</td><td>Weeks</td></tr>
<tr><td>Network and host artefacts</td><td>Painful — change tooling configuration</td><td>Months</td></tr>
<tr><td>Tools</td><td>Challenging — adopt or build different tooling</td><td>Months to years</td></tr>
<tr><td><b>TTPs</b></td><td><b>Tough — change how they operate</b></td><td><b>Years</b></td></tr>
</tbody>
</table>

<div class="callout">
<h4>What follows practically</h4>
<p>Indicator feeds are not detection engineering. They are useful for retrospective search — "have we ever seen this" — and for blocking known-bad cheaply, and they expire almost immediately.</p>
<p>Detection engineering is building rules at the top three rows: the behaviour, the artefacts that behaviour leaves, and the tooling characteristics. Those rules survive because changing them costs the adversary real effort, and an adversary who must change how they operate is one you have genuinely impeded.</p>
</div>

<h3>Choosing what to build</h3>
<p>You cannot detect everything, so the selection criteria matter:</p>
<ol>
<li><b>Techniques used against your sector,</b> from the threat profile in module 8. Build for the adversaries you actually face.</li>
<li><b>Chokepoints.</b> Techniques that appear in nearly every intrusion regardless of actor — credential access, lateral movement, persistence establishment, discovery. A detection at a chokepoint catches many different intrusions.</li>
<li><b>High-impact, low-volume behaviours.</b> Domain credential material access, replication from a non-controller, control plane policy modification, service creation. Rare in normal operation, severe when real.</li>
<li><b>What your telemetry can actually see,</b> from module 30. A detection you cannot build with available data is a telemetry requirement, not a detection — and recording it as such is how telemetry gaps get funded.</li>
</ol>

<div class="callout warn">
<h4>Why ATT&CK coverage percentages mislead</h4>
<p>Module 8 noted this; it matters most here. A heat map showing 60% coverage implies three-fifths of adversary behaviour is detected. It does not, for three reasons.</p>
<p>Techniques are not equally common, not equally severe, and not equally detectable. Partial coverage of a technique frequently means detecting one trivial variant of twelve. And a rule marked as covering a technique may never have been tested against it at all.</p>
<p>Report coverage as a list of specific detections with their tested precision, not as a percentage. The percentage is a number executives like and analysts cannot use.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Writing a detection properly',
      html: `
<h2>Writing a detection properly</h2>
<p>A detection is software. It has requirements, an implementation, tests, a deployment process, an owner and a lifecycle — and treating it as a configuration setting is why so much detection content is unmaintained.</p>

<h3>The lifecycle</h3>
<ol>
<li><b>Hypothesis.</b> What adversary behaviour, specifically, and what observable evidence does it produce?</li>
<li><b>Data check.</b> Does the telemetry contain that evidence, from the assets that matter? If not, stop and record the telemetry gap.</li>
<li><b>Logic.</b> Write the query, using the shapes from module 31.</li>
<li><b>Baseline.</b> Run it over historical data. How much does it return in a normal environment? This step, skipped, is why queues are full.</li>
<li><b>Tune.</b> Exclude recurring benign causes at the rule, narrowly and documented.</li>
<li><b>Test.</b> Generate the behaviour and confirm the rule fires. A rule never tested against the behaviour it claims to detect is a hypothesis with a schedule.</li>
<li><b>Document.</b> Meaning, response actions, expected false positives, owner, data dependencies.</li>
<li><b>Deploy</b> and measure precision in production.</li>
<li><b>Maintain.</b> Review when telemetry changes, when the environment changes, and when precision drifts.</li>
</ol>

<div class="callout bad">
<h4>Steps four and six are the ones skipped</h4>
<p>Writing the logic is the enjoyable part and takes an hour. Baselining over historical data and testing against generated behaviour take a day and are what separate a detection from an aspiration.</p>
<p>Without the baseline you do not know the volume, so the rule enters the queue blind. Without the test you do not know it fires, so the rule may be providing no coverage at all while appearing on the coverage report. Both failures are invisible until an incident.</p>
</div>

<h3>Detection as code</h3>
<p>The practice that makes this maintainable:</p>
<ul>
<li><b>Rules in version control,</b> with review on change. A detection modified without review is a control removed without review.</li>
<li><b>A portable format.</b> Sigma is the common one: a vendor-neutral YAML description of a log-based detection, converted to each platform's query language. It makes rules shareable and survives a platform migration.</li>
<li><b>Automated testing in a pipeline,</b> generating the behaviour against a test environment and asserting the rule fires. This is the step that turns detection content into something that cannot silently rot.</li>
<li><b>Metadata with every rule</b> — technique reference, data sources required, tested precision, owner, last review.</li>
</ul>

<h3>Writing logic that resists evasion</h3>
<ul>
<li><b>Detect the behaviour, not the string.</b> A rule matching a specific tool name fails when the tool is renamed; a rule matching what the tool does survives it.</li>
<li><b>Anchor on things that are hard to change.</b> Parent-child process relationships, the sequence of operations, the privilege required, the network behaviour that the technique requires to function.</li>
<li><b>Prefer multiple weak signals over one strong one.</b> A rule requiring three mildly unusual properties is harder to evade than one requiring a single distinctive one, because the adversary must avoid all three.</li>
<li><b>Write the evasion yourself.</b> After writing a rule, spend ten minutes trying to perform the behaviour without triggering it. You will usually succeed, and the attempt tells you what to add.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Measuring, maintaining, and the honest coverage report',
      html: `
<h2>Measuring, maintaining, and the honest coverage report</h2>

<h3>The measures that matter</h3>
<ul>
<li><b>Precision</b> — of the alerts this rule produced, what fraction were true positives? Measurable, and the number that decides whether the rule stays.</li>
<li><b>Recall</b> — of the instances of this behaviour that occurred, what fraction did the rule catch? Not directly measurable, which is why purple teaming exists (module 42): deliberately generating the behaviour is the only way to test recall.</li>
<li><b>Time to detect</b> — from the behaviour to the alert, including pipeline latency. A perfect rule on a source that buffers for an hour detects in an hour.</li>
<li><b>Data dependency health</b> — is the rule's source still arriving and still parsing? Module 30's silent failure, which makes a rule stop working with no indication.</li>
</ul>

<div class="callout warn">
<h4>The rule that stopped working</h4>
<p>A detection can fail silently in four ways: its log source stopped arriving, the source's format changed and the parser broke, a field was renamed in an upgrade, or an exclusion added for an unrelated reason now swallows the detection.</p>
<p>All four look identical from the outside: the rule does not fire, which is also what a quiet environment looks like. The only defence is <b>continuous validation</b> — periodically generating the behaviour and asserting the rule fires. Automated, this is the single highest-value piece of detection infrastructure you can build.</p>
</div>

<h3>Maintenance, which is most of the work</h3>
<p>A detection library is not a project that completes. It needs:</p>
<ul>
<li><b>Review when the environment changes.</b> A new deployment platform, a new administration method, a migration — each invalidates assumptions baked into rules.</li>
<li><b>Review when precision drifts.</b> A rule at 70% precision that falls to 20% has had its environment change under it.</li>
<li><b>Retirement.</b> Rules for techniques that are no longer relevant, or platforms no longer in use, should be removed. A library of 400 rules of which 150 are dead is harder to maintain than one of 250 that all work.</li>
<li><b>An owner per rule,</b> because unowned rules are never reviewed, never tuned and never retired.</li>
</ul>

<h3>Reporting coverage honestly</h3>
<p>The question "what do we detect?" deserves a better answer than a percentage. The honest format:</p>
<ul>
<li><b>By technique</b>, with the specific rules that address it, the variants tested, and the measured precision of each.</li>
<li><b>By chokepoint</b>, which is more useful to a decision-maker: can we detect credential access, lateral movement, persistence and exfiltration, and with what confidence?</li>
<li><b>Gaps named explicitly,</b> separated into "no telemetry", which is a funding request, and "telemetry exists, no detection written", which is a work item.</li>
<li><b>Untested rules listed as untested,</b> because a rule that has never been validated is not coverage.</li>
</ul>

<div class="callout">
<h4>The relationship with phase 2</h4>
<p>Every module in phase 2 ended with a detection section, and this is where those become real. Re-read what you wrote: the access control denial rate, the database syntax error rule, the build egress baseline, the credential store access rule, the mail rule creation alert, the peer-to-peer administrative traffic rule.</p>
<p>Each of those is a detection hypothesis with a stated data requirement. Taking them through the nine-step lifecycle in this lesson converts a phase of offensive study into a working detection library, and that conversion — attacker knowledge turned into defensive capability — is the point of structuring the curriculum in this order.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm32q1', type: 'order',
        stem: 'Order these indicator types by how much it costs the adversary when you detect on them, cheapest first.',
        items: [
          'File hashes',
          'IP addresses',
          'Domain names',
          'Network and host artefacts',
          'Tools',
          'Tactics, techniques and procedures'
        ],
        explain: 'Detection engineering builds at the top three rows. Indicator feeds are for retrospective search and cheap blocking.'
      },
      {
        id: 'm32q2', type: 'multi',
        stem: 'Which criteria should guide what detections to build? Select all that apply.',
        options: [
          { t: 'Techniques used against your sector, from a threat profile', correct: true, why: 'Build for the adversaries you actually face rather than for a generic list.' },
          { t: 'Chokepoints that appear in nearly every intrusion regardless of actor', correct: true, why: 'Credential access, lateral movement, persistence and discovery. One detection catches many intrusions.' },
          { t: 'High-impact behaviours that are rare in normal operation', correct: true, why: 'Replication from a non-controller, control plane policy modification, service creation — severe when real and quiet otherwise.' },
          { t: 'Whichever techniques have the most public detection content available', why: 'Availability of content is not relevance, and copied rules are untuned by definition.' }
        ],
        explain: 'A detection you cannot build with available data is a telemetry requirement. Recording it as such is how gaps get funded.'
      },
      {
        id: 'm32q3', type: 'mcq',
        stem: 'Why does an ATT&CK coverage percentage mislead?',
        options: [
          { t: 'Techniques are not equally common, severe or detectable, and partial coverage often means detecting one trivial variant of many', correct: true, why: 'A rule marked as covering a technique may also never have been tested against it. Report specific detections with tested precision instead.' },
          { t: 'Because the ATT&CK matrix changes too frequently to measure against', why: 'It is updated periodically and remains measurable.' },
          { t: 'Because coverage can only be assessed by an external assessor', why: 'It can be assessed internally, and should be.' },
          { t: 'Because percentages cannot express partial detection', why: 'They can express it and that is precisely the problem — the number hides what the partiality consists of.' }
        ],
        explain: 'It is a number executives like and analysts cannot use.'
      },
      {
        id: 'm32q4', type: 'mcq',
        stem: 'Which two steps of the detection lifecycle are most often skipped, and why does it matter?',
        options: [
          { t: 'Baselining over historical data and testing against generated behaviour — without them you know neither the volume nor whether the rule fires', correct: true, why: 'Writing the logic takes an hour; these take a day. Both failures are invisible until an incident.' },
          { t: 'Documentation and ownership assignment', why: 'Frequently skipped and their absence shows up in maintenance rather than in whether the rule works.' },
          { t: 'Hypothesis formation and data checking', why: 'Usually done, because without them there is nothing to write.' },
          { t: 'Deployment and precision measurement', why: 'Deployment necessarily happens; measurement is often weak but is downstream of the two above.' }
        ],
        explain: 'A rule never tested against the behaviour it claims to detect is a hypothesis with a schedule.'
      },
      {
        id: 'm32q5', type: 'mcq',
        stem: 'What is Sigma, and why does it matter?',
        options: [
          { t: 'A vendor-neutral YAML format for log-based detections, converted to each platform\'s query language — making rules shareable and surviving platform migration', correct: true, why: 'It is the enabling format for treating detections as versioned, reviewable code rather than as platform configuration.' },
          { t: 'A scoring system for detection quality', why: 'It is a rule format, not a metric.' },
          { t: 'A framework for mapping detections to ATT&CK', why: 'Sigma rules can carry ATT&CK references; that is metadata rather than its purpose.' },
          { t: 'An open-source SIEM platform', why: 'It is a format, not a platform.' }
        ],
        explain: 'Detections in version control with review on change: a detection modified without review is a control removed without review.'
      },
      {
        id: 'm32q6', type: 'mcq',
        stem: 'Which approach produces detection logic that resists evasion?',
        options: [
          { t: 'Anchoring on things hard to change — parent-child process relationships, operation sequence, required privilege, necessary network behaviour', correct: true, why: 'And preferring several weak signals over one strong one, because the adversary must then avoid all of them.' },
          { t: 'Matching the specific tool name used in observed intrusions', why: 'Fails the moment the tool is renamed, which costs the adversary nothing.' },
          { t: 'Matching file hashes of known malicious binaries', why: 'Bottom of the pyramid; lifespan measured in hours.' },
          { t: 'Alerting on any use of the affected system utility', why: 'Unusable volume, because the utility is used legitimately.' }
        ],
        explain: 'After writing a rule, spend ten minutes trying to evade it yourself. You usually will, and the attempt tells you what to add.'
      },
      {
        id: 'm32q7', type: 'mcq',
        stem: 'Why is recall not directly measurable, and what addresses it?',
        options: [
          { t: 'You cannot know how many instances of the behaviour occurred undetected; deliberately generating it — purple teaming — is the only test', correct: true, why: 'Precision is measurable from the alerts produced. Recall requires knowing the denominator, which only controlled generation provides.' },
          { t: 'Because recall requires access to the adversary\'s own records', why: 'Controlled generation substitutes for that entirely.' },
          { t: 'Because recall is only meaningful for network detections', why: 'It applies to every detection type.' },
          { t: 'Because SIEM platforms do not expose the necessary counters', why: 'The limitation is epistemic, not a platform feature gap.' }
        ],
        explain: 'Module 42 is where this becomes a practice rather than an observation.'
      },
      {
        id: 'm32q8', type: 'multi',
        stem: 'In which ways can a detection fail silently? Select all that apply.',
        options: [
          { t: 'Its log source stopped arriving', correct: true, why: 'Module 30\'s volume monitoring exists for exactly this.' },
          { t: 'The source format changed after an upgrade and the parser broke', correct: true, why: 'Events still arrive, parsing fails, nothing errors.' },
          { t: 'An exclusion added for an unrelated reason now swallows the detection', correct: true, why: 'Which is part of why exclusions must be narrow and documented.' },
          { t: 'The rule was disabled by an administrator', why: 'A real risk and not a silent one — it is visible in the rule state and in the change record.' }
        ],
        explain: 'All the silent modes look identical to a quiet environment. Continuous validation is the only defence.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: take your phase 2 detections through the lifecycle',
    html: `
<h3>Part 1 — Collect what you already wrote</h3>
<p>Every module from 17 to 27 ended with detection ideas you were asked to write down. Gather them into one list. You should have fifteen or more hypotheses, each with a stated data requirement.</p>
<p>That list is a detection backlog derived from understanding attacks, which is a far better starting point than a vendor rule library.</p>

<h3>Part 2 — Take three through all nine steps</h3>
<p>Choose three — ideally one endpoint, one identity and one network — and run the full lifecycle in your lab: hypothesis, data check, logic, baseline, tune, test, document, deploy, measure.</p>
<p>Record how long each step took. The ratio between writing the logic and baselining plus testing is the lesson, and it is the argument you will make when someone wants twenty rules by Friday.</p>

<h3>Part 3 — Express one as Sigma</h3>
<p>Write one of your rules in Sigma format, with full metadata: technique reference, data sources required, tested precision, owner, review date. Then convert it to your platform's query language and confirm the converted version still fires.</p>
<p>You now have a rule that survives a platform change, which is the practical argument for the format.</p>

<h3>Part 4 — Evade your own rule</h3>
<p>For each of the three, spend ten minutes performing the behaviour in a way that does not trigger it. Document what worked. Then strengthen the rule and try again.</p>
<p>This exercise is the direct application of phase 2 to phase 3, and it is why the curriculum is ordered this way.</p>

<h3>Part 5 — Build continuous validation</h3>
<p>Write a script that generates the behaviour for one rule and asserts that the rule fired within a time budget. Schedule it.</p>
<p>That is the single highest-value piece of detection infrastructure available, because it converts the four silent failure modes into a detected failure. Most organisations do not have it.</p>

<h3>Part 6 — Write the honest coverage report</h3>
<p>For your lab, produce the report in the lesson-three format: by chokepoint, with specific rules, tested variants, measured precision, and gaps separated into telemetry gaps and unwritten detections.</p>
<p>Compare it against what a percentage would have conveyed. The difference is why the format matters.</p>
`
  }
};
