export default {
  id: 'm29',
  title: 'SOC structure and triage',
  intro: 'A security operations centre is a queue, some people, and a set of decisions made under time pressure. Most of what goes wrong is queue design rather than analysis skill.',
  lessons: [
    {
      id: 'l1',
      title: 'How a SOC is actually structured',
      html: `
<h2>How a SOC is actually structured</h2>
<p>The tiered model is the conventional description and is worth knowing, including where it breaks.</p>

<table>
<thead><tr><th>Tier</th><th>Does</th><th>Decides</th></tr></thead>
<tbody>
<tr><td><b>Tier 1 — triage</b></td><td>Works the alert queue, applies runbooks, closes benign alerts</td><td>Escalate or close</td></tr>
<tr><td><b>Tier 2 — investigation</b></td><td>Investigates escalations, correlates across sources, scopes activity</td><td>Incident or not</td></tr>
<tr><td><b>Tier 3 — hunting and engineering</b></td><td>Proactive hunting, detection engineering, deep forensics</td><td>What to look for next</td></tr>
<tr><td><b>Incident response</b></td><td>Handles declared incidents end to end</td><td>Containment and recovery actions</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>Where the tiered model fails</h4>
<p><b>It optimises for throughput over learning.</b> Tier 1 closes alerts without ever seeing whether the closure was right, which means the people generating the most data about rule quality are structurally disconnected from the people tuning the rules.</p>
<p><b>It produces high turnover.</b> Working a queue of mostly-false alerts with no investigative latitude is the least satisfying work in security, and organisations that staff it as a permanent role rather than a route into the profession lose people constantly.</p>
<p><b>It encourages mechanical closure.</b> A runbook that says "if the user confirms they performed the action, close" trains an analyst not to ask whether the user is the one who performed it.</p>
<p>Many organisations now run flatter models: fewer tiers, more automation of the mechanical triage, and analysts who both investigate and write detections. The important property is not the number of tiers but whether <b>the person closing an alert can change the rule that produced it.</b> Where they cannot, rule quality never improves.</p>
</div>

<h3>Measuring a SOC without distorting it</h3>
<p>Metrics shape behaviour, and badly chosen ones shape it harmfully:</p>
<ul>
<li><b>Alerts closed per analyst per hour</b> is the worst metric in security operations. It rewards closing without investigating, and it will be optimised.</li>
<li><b>Mean time to detect and mean time to respond</b> are reasonable, provided they are measured from the earliest evidence rather than from the alert — otherwise an undetected intrusion improves the figure by not generating an alert at all.</li>
<li><b>True positive rate per rule</b> is the most useful operational metric, because it identifies which rules to tune or delete.</li>
<li><b>Escalation accuracy in both directions</b> — not only false escalations, but missed ones found later. The second is harder to measure and more important.</li>
<li><b>Coverage</b> — which log sources, which assets, which techniques. A SOC monitoring 60% of the estate is monitoring someone else's network, as module 9 noted of scanning.</li>
</ul>
`
    },
    {
      id: 'l2',
      title: 'Triage as a decision process',
      html: `
<h2>Triage as a decision process</h2>
<p>Triage answers one question quickly: <b>does this need more attention than I can give it in the next five minutes?</b> It is not investigation, and treating it as investigation is how queues collapse.</p>

<h3>The sequence</h3>
<ol>
<li><b>Read the alert and establish what it claims.</b> Which rule, what it means in terms of adversary behaviour. If the rule's meaning is unclear, that is a rule defect to record.</li>
<li><b>Establish the asset.</b> What is this host or account, who owns it, how sensitive is it, is it internet-facing. This is module 12's inventory, and its absence makes triage guesswork.</li>
<li><b>Establish the context.</b> Is this expected? A change record, a scheduled job, a known test, an administrator doing their job. Module 12 noted that this is the single reason change records matter to security.</li>
<li><b>Look for corroboration.</b> One signal is ambiguous; two correlated signals rarely are. Did anything else involving this asset or account fire nearby in time?</li>
<li><b>Decide.</b> Close with a reason, escalate with your reasoning, or request information.</li>
</ol>

<div class="callout">
<h4>Write the reason, always</h4>
<p>A closed alert with no reason is a lost data point. "Benign — matched scheduled backup job, verified in change record CHG-4412" tells the next analyst and the detection engineer something. "False positive" tells nobody anything and cannot be aggregated.</p>
<p>Closure reasons, aggregated per rule, are the raw material for tuning. A rule whose closures are 80% "matched scheduled job" should have that job excluded at the rule, not rediscovered by a human every day.</p>
</div>

<h3>The four hazards</h3>
<ul>
<li><b>Alert fatigue,</b> from module 12. The structural consequence is that the noisiest rule trains analysts to dismiss, and the dismissal generalises.</li>
<li><b>Anchoring.</b> The rule name frames the investigation. An alert titled "possible ransomware" directs attention toward encryption behaviour and away from what the evidence actually shows. Read the evidence before the title where you can.</li>
<li><b>Confirmation of the benign hypothesis.</b> Most alerts are benign, so the prior is correct and the search for a benign explanation is efficient — right up until it finds one that is plausible but wrong. The guard is to ask what else would be true if the benign explanation held, and check that.</li>
<li><b>Closing on the user's word.</b> "The user confirmed they logged in from that location" is evidence only if you are confident you are speaking to the user. In a credential compromise, the attacker is the one answering.</li>
</ul>

<h3>Handover, which is where incidents are lost</h3>
<p>Shift handover is a structural weak point: an analyst with partial context hands to someone with none. A usable handover note states what is open, what has been established, what was explicitly ruled out and on what basis, what is pending, and what the next action is.</p>
<p>That third item is the one that is always omitted and most valuable — the next analyst otherwise repeats the work, or assumes something was checked that was not.</p>
`
    },
    {
      id: 'l3',
      title: 'Automation, and what to automate first',
      html: `
<h2>Automation, and what to automate first</h2>
<p>Most triage work is mechanical, identical every time, and better done by a machine. The question is which parts.</p>

<h3>Enrichment: automate all of it</h3>
<p>Every piece of context an analyst looks up manually should already be in the alert:</p>
<ul>
<li>Asset details — owner, function, sensitivity, exposure, patch state.</li>
<li>Account details — role, privileges, normal working hours, normal locations, manager.</li>
<li>Reputation and history for addresses and domains, plus whether the organisation has seen them before.</li>
<li>Related alerts for the same asset or account in a time window.</li>
<li>Open change records affecting the asset.</li>
<li>Prior closure reasons for this rule on this asset.</li>
</ul>
<p>This is pure gain: it removes no judgement and returns the analyst's attention to the decision. If a SOC automates one thing, automate enrichment.</p>

<div class="callout warn">
<h4>Response automation, more carefully</h4>
<p>Automated containment is tempting and has a failure mode: a false positive now disables an account or isolates a host automatically, which is a self-inflicted availability incident at scale.</p>
<p>The useful division:</p>
<p><b>Automate freely</b> where the action is reversible and low-impact — enriching, gathering, snapshotting, opening a ticket, notifying, revoking a single suspicious session.</p>
<p><b>Require a human</b> where the action affects availability or is hard to reverse — disabling accounts, isolating production hosts, blocking at the perimeter, deleting anything.</p>
<p><b>Never automate</b> on a rule whose true positive rate you have not measured. Automation multiplies the rule's error rate by its action's impact, and a rule at 2% precision wired to an isolation action is an outage generator.</p>
</div>

<h3>Playbooks that survive contact</h3>
<p>Module 12 covered runbook writing. The triage-specific points:</p>
<ul>
<li><b>Decision points, not just steps.</b> "If X, escalate; if Y, close with reason Z" — because the analyst's job is deciding, and a linear procedure does not help them decide.</li>
<li><b>What not to do,</b> at the top. Module 12's most valuable and most omitted element.</li>
<li><b>An explicit escalation criterion.</b> Vague criteria produce both over-escalation and under-escalation from the same team.</li>
<li><b>A named owner and a review date,</b> because playbooks referencing renamed systems and departed contacts are the normal state.</li>
</ul>

<div class="callout">
<h4>The question that improves a SOC most</h4>
<p>Not "how do we detect more?" but <b>"for each rule in the queue, what is its true positive rate, and who owns it?"</b></p>
<p>Running that audit typically reveals that a small number of rules generate most of the volume and almost none of the value, and that a meaningful share of rules have never produced a true positive at all. Deleting those is not a reduction in coverage — it is a return of attention to the rules that work, and it is the highest-leverage action available to most security operations teams.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm29q1', type: 'mcq',
        stem: 'What is the most important structural property of a SOC, regardless of how many tiers it has?',
        options: [
          { t: 'That the person closing an alert can change the rule that produced it', correct: true, why: 'Where they cannot, the people generating the most data about rule quality are disconnected from the people tuning rules, and quality never improves.' },
          { t: 'That tier 1 analysts follow runbooks without deviation', why: 'Mechanical closure is a failure mode, not a goal.' },
          { t: 'That escalations always pass through every tier in order', why: 'Adds latency without adding judgement.' },
          { t: 'That tier 3 handles all detection engineering exclusively', why: 'Concentrating it away from the queue is exactly the disconnection described above.' }
        ],
        explain: 'Flatter models with more automation and analysts who both investigate and write detections address this directly.'
      },
      {
        id: 'm29q2', type: 'mcq',
        stem: 'Why is "alerts closed per analyst per hour" the worst metric in security operations?',
        options: [
          { t: 'It rewards closing without investigating, and it will be optimised', correct: true, why: 'Metrics shape behaviour. This one shapes it toward exactly the failure the queue exists to avoid.' },
          { t: 'Because alert volume varies too much between days to compare', why: 'Variance is a measurement problem; the incentive is the real harm.' },
          { t: 'Because it cannot be collected reliably from most platforms', why: 'It is among the easiest metrics to collect, which is part of why it is used.' },
          { t: 'Because analysts work at different speeds for legitimate reasons', why: 'True and secondary to the incentive effect.' }
        ],
        explain: 'True positive rate per rule is the most useful operational metric, because it identifies what to tune or delete.'
      },
      {
        id: 'm29q3', type: 'mcq',
        stem: 'Why must mean time to detect be measured from the earliest evidence rather than from the alert?',
        options: [
          { t: 'Otherwise an intrusion that generated no alert improves the figure by never being counted', correct: true, why: 'Measuring from the alert rewards the absence of detection, which inverts the metric entirely.' },
          { t: 'Because alert timestamps are unreliable across time zones', why: 'A real issue addressed by time synchronisation, not the measurement flaw here.' },
          { t: 'Because regulators require detection to be measured from compromise', why: 'Requirements vary, and the argument stands independently.' },
          { t: 'Because the earliest evidence is always in the first alert', why: 'It frequently predates any alert, which is the point.' }
        ],
        explain: 'Retrospective analysis after an incident establishes the earliest evidence, which is often weeks before the alert.'
      },
      {
        id: 'm29q4', type: 'order',
        stem: 'Put the triage sequence in order.',
        items: [
          'Read the alert and establish what the rule claims in terms of adversary behaviour',
          'Establish the asset — what it is, who owns it, how sensitive, how exposed',
          'Establish whether the activity is expected, from change records and schedules',
          'Look for corroborating signals involving the same asset or account',
          'Decide: close with a reason, escalate with reasoning, or request information'
        ],
        explain: 'Triage asks whether this needs more attention than five minutes. Treating it as investigation is how queues collapse.'
      },
      {
        id: 'm29q5', type: 'mcq',
        stem: 'Why is "false positive" an inadequate closure reason?',
        options: [
          { t: 'It cannot be aggregated, so it provides no material for tuning the rule', correct: true, why: 'A rule whose closures are 80% "matched scheduled job" should have that job excluded at the rule rather than rediscovered daily by a human.' },
          { t: 'Because it may be inaccurate and the alert may be a true positive', why: 'A separate concern about accuracy rather than about the reason\'s usefulness.' },
          { t: 'Because compliance frameworks require a detailed justification', why: 'Not the operational reason.' },
          { t: 'Because it does not record how long the triage took', why: 'Timing is captured separately and is not the issue.' }
        ],
        explain: 'Closure reasons aggregated per rule are the raw material for tuning. They are the queue\'s most valuable output.'
      },
      {
        id: 'm29q6', type: 'multi',
        stem: 'Which cognitive hazards affect triage? Select all that apply.',
        options: [
          { t: 'Anchoring on the rule name, which frames the investigation before the evidence is read', correct: true, why: 'An alert titled "possible ransomware" directs attention toward encryption and away from what the evidence shows.' },
          { t: 'Accepting a plausible but wrong benign explanation, because the benign prior is usually correct', correct: true, why: 'The guard is to ask what else would be true if the benign explanation held, and check that.' },
          { t: 'Closing on the user\'s confirmation, when in a credential compromise the attacker is the one answering', correct: true, why: 'User confirmation is evidence only if you are confident you are speaking to the user.' },
          { t: 'Escalating too readily because the consequence of a missed detection is severe', why: 'Over-escalation is an operational cost rather than a cognitive bias, and it is usually caused by vague escalation criteria.' }
        ],
        explain: 'Alert fatigue underlies all of them: a queue growing faster than it can be worked makes dismissal rational.'
      },
      {
        id: 'm29q7', type: 'mcq',
        stem: 'What is most valuable in a shift handover note and most often omitted?',
        options: [
          { t: 'What was explicitly ruled out, and on what basis', correct: true, why: 'Without it the next analyst repeats the work, or assumes something was checked that was not.' },
          { t: 'A complete list of alerts closed during the shift', why: 'Available from the queue and rarely needed.' },
          { t: 'The names of analysts who worked each item', why: 'Useful for follow-up questions and not decision-relevant.' },
          { t: 'The total alert volume for the shift', why: 'A metric, not handover context.' }
        ],
        explain: 'Shift handover is a structural weak point: partial context handed to someone with none.'
      },
      {
        id: 'm29q8', type: 'mcq',
        stem: 'Which triage activity should be automated without reservation?',
        options: [
          { t: 'Enrichment — asset, account, reputation, related alerts, change records and prior closure reasons', correct: true, why: 'It removes no judgement and returns the analyst\'s attention to the decision. If a SOC automates one thing, automate this.' },
          { t: 'Account disabling on high-severity alerts', why: 'Affects availability and is hard to reverse. Requires a human, and never on an unmeasured rule.' },
          { t: 'Host isolation when endpoint telemetry indicates execution', why: 'Same category — automation multiplies the rule\'s error rate by the action\'s impact.' },
          { t: 'Closing alerts matching a previously closed pattern', why: 'Automates the judgement rather than the lookup, and hides recurrence from tuning.' }
        ],
        explain: 'Automate freely where actions are reversible; require a human where they affect availability.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: audit a queue and write the triage playbook',
    html: `
<h3>Part 1 — The rule audit</h3>
<p>For any alerting system you have access to — your own host\'s security logs with a few rules you wrote in phase 2, or a lab SIEM — list every rule and record: volume over a period, number of true positives, and who owns it.</p>
<p>Then identify the rules that have never produced a true positive. Deleting them is not a reduction in coverage; it is a return of attention to the rules that work. Do it.</p>

<h3>Part 2 — Build the enrichment</h3>
<p>Take one rule and write down every piece of context you look up manually when it fires. Then automate as much of it as you can — a script that takes the alert and returns the asset, the account, prior closures and anything correlated.</p>
<p>Measure the triage time before and after. The difference is the argument for enrichment, in numbers from your own environment.</p>

<h3>Part 3 — Write a triage playbook with decision points</h3>
<p>For one detection you wrote in phase 2 — the lateral movement rules from module 24, or the credential store rules from module 26 — write the playbook:</p>
<ul>
<li>What the rule means, in adversary-behaviour terms.</li>
<li>What not to do, at the top.</li>
<li>The enrichment the analyst should already have.</li>
<li>Decision points: if X, escalate; if Y, close with reason Z.</li>
<li>The explicit escalation criterion.</li>
<li>Owner and review date.</li>
</ul>

<h3>Part 4 — Test it on yourself</h3>
<p>Generate the activity the rule detects in your lab, then work the resulting alert using only your own playbook, as though you had not written it. Note every point where you had to use knowledge the playbook does not contain.</p>
<p>Those gaps are what a real analyst at 03:00 would not have. Fill them, and the playbook becomes usable rather than merely written.</p>
`
  }
};
