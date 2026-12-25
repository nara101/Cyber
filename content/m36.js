export default {
  id: 'm36',
  title: 'Threat hunting',
  intro: 'Hunting is looking for what your detections would have missed. It is hypothesis-driven, it mostly finds nothing, and the nothing is a result worth recording.',
  lessons: [
    {
      id: 'l1',
      title: 'What hunting is, and what it is not',
      html: `
<h2>What hunting is, and what it is not</h2>
<p>Threat hunting is the proactive search for adversary activity that existing detections did not catch. It starts from a hypothesis, not from an alert, and that distinction is what separates it from everything else a SOC does.</p>

<table>
<thead><tr><th>Activity</th><th>Starts from</th><th>Produces</th></tr></thead>
<tbody>
<tr><td><b>Triage</b></td><td>An alert</td><td>Escalate or close</td></tr>
<tr><td><b>Investigation</b></td><td>An escalation</td><td>Incident or not</td></tr>
<tr><td><b>Hunting</b></td><td>A hypothesis</td><td>A finding, or a documented negative, or a new detection</td></tr>
<tr><td><b>Monitoring</b></td><td>A dashboard</td><td>Situational awareness</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>What hunting is not</h4>
<p><b>Not reviewing the alert backlog.</b> That is triage with a different name, and calling it hunting means nobody is hunting.</p>
<p><b>Not running indicator searches.</b> Searching for a list of hashes is retrospective search, which is valuable and automatable, and requires no hypothesis.</p>
<p><b>Not browsing data hoping something looks odd.</b> Everything looks odd in a large environment if you stare long enough. Without a hypothesis there is no criterion for what counts as a finding and no way to know when you have finished.</p>
<p><b>Not a prerequisite for maturity.</b> An organisation without reliable telemetry, an asset inventory and a tuned detection library should build those first. Hunting over incomplete data produces confident conclusions about a fraction of the environment, which is worse than no conclusion.</p>
</div>

<h3>Where hypotheses come from</h3>
<ol>
<li><b>Intelligence.</b> A technique reported against your sector, from module 35. "Group X uses this persistence method; would we see it, and is it present?"</li>
<li><b>Detection gaps.</b> Module 32's coverage report names what you cannot detect. Each gap is a hunt: if we cannot detect it, has it happened?</li>
<li><b>The environment.</b> "We have 340 workstations with a shared local administrator password" — module 24's condition — "so has anyone used it to move laterally?"</li>
<li><b>Anomaly.</b> Something in the data that does not fit, noticed during other work. The weakest starting point and occasionally the most productive.</li>
<li><b>Assumption.</b> Module 7's assumptions list. "We assume only our services write to that queue." Has anything else?</li>
</ol>
<p>The fifth is the most underused. An unverified assumption is a hypothesis already written, and module 7's practical produced a list of them.</p>
`
    },
    {
      id: 'l2',
      title: 'Running a hunt',
      html: `
<h2>Running a hunt</h2>

<h3>The structure</h3>
<ol>
<li><b>State the hypothesis</b> in falsifiable terms. "An adversary has established persistence via scheduled tasks on our servers" is testable. "There might be something bad on the network" is not.</li>
<li><b>Identify the evidence</b> the hypothesis implies. If this were true, what would exist in the data?</li>
<li><b>Check the data exists,</b> across the assets that matter. If it does not, the hunt stops and becomes a telemetry requirement — which is a legitimate and common outcome.</li>
<li><b>Define the scope.</b> Which assets, what time range. A hunt over everything for all time does not complete.</li>
<li><b>Establish normal.</b> This is the bulk of the work. You cannot identify the anomalous without knowing the usual, and in most hunts the baseline takes longer than the search.</li>
<li><b>Search and triage the outliers.</b> Expect most to be benign and unknown rather than benign and understood.</li>
<li><b>Record the outcome</b> — finding, negative, or telemetry gap.</li>
<li><b>Convert to a detection</b> if the hunt found something worth watching for continuously. This is the most valuable output.</li>
</ol>

<div class="callout">
<h4>Step five is where hunts succeed or fail</h4>
<p>The characteristic beginner error is to search before baselining. The search returns four hundred results, none of which can be judged, and the hunt stalls.</p>
<p>Baselining first turns the same search into a short list. "What scheduled tasks exist across our servers, grouped by name and command, with counts" produces a distribution in which the task appearing on one host out of three hundred is immediately visible — and that single outlier is the hunt's entire output, reachable in one query once you think in distributions rather than in matches.</p>
<p>The general technique is <b>stack counting</b>: aggregate by a field, sort ascending by frequency, and look at the rare values. It works for process names, parent-child pairs, scheduled tasks, services, loaded modules, user agents, DNS domains, and almost anything else. It is the single most productive hunting technique and it needs no tooling beyond aggregation.</p>
</div>

<h3>Negative results, recorded properly</h3>
<p>Most hunts find nothing, and the nothing has value if it is recorded in a form that means something. "We hunted for scheduled task persistence and found nothing" is nearly useless. A useful negative states:</p>
<ul>
<li>The hypothesis.</li>
<li>The scope — which assets, which period.</li>
<li>The data used, and its known completeness.</li>
<li>The method, in enough detail to repeat.</li>
<li>What would have been found if present, and what would not.</li>
<li>The confidence, and the limitations.</li>
</ul>
<p>That record is what lets a future analyst know this ground has been covered, and lets you repeat the hunt mechanically rather than redesigning it. It also, honestly stated, tells management what the hunt did <i>not</i> cover — which is the part that distinguishes a defensible negative from reassurance.</p>

<h3>Time-boxing</h3>
<p>Hunts expand without limit. Set a budget — a day, a week — and stop at it, recording where you reached. An unfinished hunt with a documented stopping point is a usable artefact; an open-ended hunt that quietly fades is not.</p>
`
    },
    {
      id: 'l3',
      title: 'Productive hunts, and the output that matters',
      html: `
<h2>Productive hunts, and the output that matters</h2>

<h3>Hunts that reliably find things</h3>
<p>These are worth running in almost any environment, because they target conditions that accumulate rather than specific adversaries:</p>
<ol>
<li><b>Persistence stack count.</b> Scheduled tasks, services, autostart entries and startup items across all hosts, aggregated and sorted by rarity. The entries appearing once are either legitimate and undocumented or not legitimate, and both are findings.</li>
<li><b>Rare parent-child process pairs.</b> Module 33's tree, aggregated. Pairs occurring once or twice across the estate are where the interesting cases are.</li>
<li><b>Outbound destination rarity.</b> Which external destinations have been contacted by exactly one host, once. Combined with module 34's beaconing measure, this is the highest-yield network hunt.</li>
<li><b>Accounts authenticating to hosts they have never touched,</b> which is module 24's detection run retrospectively over history.</li>
<li><b>Agent and telemetry coverage gaps,</b> from module 33 — hosts that should report and do not. Frequently finds forgotten infrastructure rather than intrusion, which is still a finding.</li>
<li><b>Dormant account activity.</b> Accounts with no sign-in for six months that suddenly authenticate.</li>
<li><b>Mail and forwarding rules</b> across all mailboxes, which module 27 identified as the standard post-compromise action.</li>
<li><b>Administrative protocol traffic from non-administrative sources,</b> also from module 24.</li>
</ol>

<div class="callout warn">
<h4>What you will actually find</h4>
<p>Be prepared for the realistic outcome, because it affects how you report hunting internally. In most organisations, hunts predominantly find:</p>
<ul>
<li><b>Undocumented legitimate activity</b> — a script somebody wrote in 2021 that runs nightly and nobody owns.</li>
<li><b>Misconfiguration</b> — a service running as an inappropriate account, a credential in a scheduled task.</li>
<li><b>Policy violation</b> — unapproved software, personal accounts, unmanaged devices on the network.</li>
<li><b>Telemetry gaps,</b> discovered because the hunt needed data that was not there.</li>
<li><b>Occasionally, intrusion.</b></li>
</ul>
<p>The first four are genuine value and should be reported as such. A hunting programme judged solely on intrusions found will be cancelled in its second year, and a programme that reports its misconfiguration and visibility findings honestly demonstrates value every month.</p>
</div>

<h3>The output that matters most</h3>
<p>Not the finding. <b>The detection.</b></p>
<p>A hunt that discovers something and closes has defended against one instance. A hunt whose method becomes a scheduled detection defends continuously, and that conversion is the measure of a mature hunting function: what proportion of hunts produced a durable detection or a documented telemetry requirement?</p>
<p>Practically, every hunt should end with one of three artefacts:</p>
<ul>
<li>A new detection, taken through module 32's lifecycle.</li>
<li>A telemetry requirement, recorded with the hunt it blocked.</li>
<li>A documented negative, in the lesson-two format, repeatable on a schedule.</li>
</ul>

<div class="callout">
<h4>Hunting and purple teaming, which complete each other</h4>
<p>Module 32 noted that recall cannot be measured directly. Hunting and purple teaming are the two responses to that, from opposite directions.</p>
<p><b>Hunting</b> asks: is the behaviour present, and did we miss it? <b>Purple teaming</b>, in module 42, generates the behaviour deliberately and asks whether the detection fires. Together they close the loop — one tells you what you missed, the other tells you what you would miss.</p>
<p>A hunt that finds nothing, followed by a purple team exercise that generates the same behaviour and is also not detected, tells you the hunt's negative was meaningless. That pairing is the only way to know whether a clean hunt result means a clean environment or a blind one.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm36q1', type: 'mcq',
        stem: 'What distinguishes hunting from triage and investigation?',
        options: [
          { t: 'It starts from a hypothesis rather than from an alert', correct: true, why: 'Triage starts from an alert, investigation from an escalation. Hunting starts from a question nobody has been alerted about.' },
          { t: 'It is performed by more senior analysts', why: 'Often true organisationally and not what defines the activity.' },
          { t: 'It uses different tooling from triage', why: 'Usually the same platform and the same data.' },
          { t: 'It produces incidents rather than closures', why: 'Most hunts produce documented negatives.' }
        ],
        explain: 'Reviewing the alert backlog is triage with a different name, and calling it hunting means nobody is hunting.'
      },
      {
        id: 'm36q2', type: 'mcq',
        stem: 'Why should an organisation without reliable telemetry not start hunting?',
        options: [
          { t: 'Hunting over incomplete data produces confident conclusions about a fraction of the environment, which is worse than no conclusion', correct: true, why: 'Telemetry, inventory and a tuned detection library come first. A clean hunt result over partial data is reassurance, not evidence.' },
          { t: 'Because hunting requires a dedicated platform', why: 'It requires data and aggregation, not a product.' },
          { t: 'Because hunting is only effective against advanced adversaries', why: 'It is effective against accumulated conditions and misconfiguration too.' },
          { t: 'Because hunting generates too many alerts for an immature SOC', why: 'Hunting does not generate alerts; it generates findings.' }
        ],
        explain: 'Hunting is not a prerequisite for maturity — it depends on it.'
      },
      {
        id: 'm36q3', type: 'mcq',
        stem: 'Which hypothesis source is most underused, and why is it already written?',
        options: [
          { t: 'The assumptions list from threat modelling — an unverified assumption is a hypothesis in a different form', correct: true, why: '"We assume only our services write to that queue" is directly testable, and module 7\'s practical produced a list of them.' },
          { t: 'Threat intelligence reports about your sector', why: 'A strong source and one that is widely used.' },
          { t: 'Anomalies noticed during other work', why: 'The weakest starting point, though occasionally productive.' },
          { t: 'Detection coverage gaps', why: 'A strong source and already a standard practice where a coverage report exists.' }
        ],
        explain: 'Go through the assumptions list and mark each verified or unverified. The unverified ones are hunts.'
      },
      {
        id: 'm36q4', type: 'mcq',
        stem: 'What is the characteristic beginner error in running a hunt?',
        options: [
          { t: 'Searching before establishing the baseline, so the results cannot be judged', correct: true, why: 'The search returns four hundred results, none assessable, and the hunt stalls. Baselining is usually the bulk of the work.' },
          { t: 'Stating the hypothesis too narrowly', why: 'A narrow hypothesis is testable and therefore good.' },
          { t: 'Scoping to too few assets', why: 'A bounded scope is what allows a hunt to complete.' },
          { t: 'Recording negative results in too much detail', why: 'Detailed negatives are the useful kind.' }
        ],
        explain: 'Stack counting — aggregate by a field, sort ascending by frequency, examine the rare values — is the single most productive technique.'
      },
      {
        id: 'm36q5', type: 'multi',
        stem: 'What must a useful negative hunt result record? Select all that apply.',
        options: [
          { t: 'The scope — which assets and which period were covered', correct: true, why: 'Without it, nobody knows what ground was covered.' },
          { t: 'The data used and its known completeness', correct: true, why: 'A negative over partial telemetry means something different from one over full telemetry.' },
          { t: 'What would have been found if present, and what would not', correct: true, why: 'This is what distinguishes a defensible negative from reassurance.' },
          { t: 'The names of the analysts who performed it', why: 'Useful administratively and not part of what makes the negative meaningful.' }
        ],
        explain: 'The record also lets the hunt be repeated mechanically rather than redesigned.'
      },
      {
        id: 'm36q6', type: 'multi',
        stem: 'Which hunts reliably find something in almost any environment? Select all that apply.',
        options: [
          { t: 'Stack counting persistence mechanisms across all hosts and examining the rare entries', correct: true, why: 'Entries appearing once are either legitimate and undocumented or not legitimate. Both are findings.' },
          { t: 'External destinations contacted by exactly one host, once', correct: true, why: 'Combined with beaconing regularity from module 34, the highest-yield network hunt.' },
          { t: 'Mail and forwarding rules across all mailboxes', correct: true, why: 'Module 27 identified rule creation as the standard post-compromise action in a mailbox takeover.' },
          { t: 'Searching all logs for known malicious file hashes', why: 'That is retrospective indicator search — valuable, automatable, and requiring no hypothesis.' }
        ],
        explain: 'Rare parent-child process pairs, dormant account activity and coverage gaps complete the list.'
      },
      {
        id: 'm36q7', type: 'fill',
        stem: 'Name the technique of aggregating by a field, sorting ascending by frequency, and examining the rare values.',
        accept: ['stack\\s*count', 'stacking', 'frequency\\s*analysis', 'least\\s*frequen'],
        answerShown: 'Stack counting',
        placeholder: 'two words',
        explain: 'It works for process names, parent-child pairs, tasks, services, modules, user agents and DNS domains alike.'
      },
      {
        id: 'm36q8', type: 'mcq',
        stem: 'What is the most valuable output of a hunt?',
        options: [
          { t: 'A durable detection built from the hunt\'s method', correct: true, why: 'A hunt that finds something and closes defends against one instance. A hunt whose method becomes a scheduled detection defends continuously.' },
          { t: 'The intrusion discovered', why: 'Valuable when it happens, and most hunts find none.' },
          { t: 'The volume of data reviewed', why: 'Measures effort, not outcome.' },
          { t: 'A report demonstrating the environment is clean', why: 'Only meaningful with the completeness and scope caveats, and never as the primary purpose.' }
        ],
        explain: 'Every hunt should end with a detection, a recorded telemetry requirement, or a repeatable documented negative.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: run three hunts to completion',
    html: `
<h3>Part 1 — The persistence stack count</h3>
<p>Across every host in your lab, enumerate scheduled tasks, services and autostart entries. Aggregate by name and command, sort ascending by count, and examine everything appearing once.</p>
<p>On a lab this is a short list. On a real estate it is the single most productive hunt there is, and the method is identical at both scales.</p>

<h3>Part 2 — The parent-child hunt</h3>
<p>From the endpoint telemetry collected in module 33, aggregate parent-child process pairs across all hosts and sort by rarity.</p>
<p>Then plant something: run the module 21 execution route again and confirm it appears in the rare tail. Note how far down the list it sits, and what else is near it.</p>

<h3>Part 3 — The outbound rarity hunt</h3>
<p>From the flow records in module 34, list external destinations contacted by exactly one host. Combine with the beaconing regularity measure and sort by both.</p>
<p>Your simulated beacon should appear. Note whether it would have been visible from rarity alone, from regularity alone, or only from both — which tells you which measure to prioritise.</p>

<h3>Part 4 — Write one negative properly</h3>
<p>Pick a hypothesis for something that is genuinely not present in your lab, and hunt for it. Then write the negative in the lesson-two format: hypothesis, scope, data and completeness, method, what would and would not have been found, confidence and limitations.</p>
<p>Read it back and ask whether it would let a colleague know this ground was covered. Most first attempts do not, and the gap is instructive.</p>

<h3>Part 5 — Convert and close the loop</h3>
<p>Take whichever hunt was most productive and convert its method into a scheduled detection via module 32's lifecycle.</p>
<p>Then run the complementary check from lesson three: generate the behaviour deliberately and confirm the new detection fires. A hunt negative followed by an undetected generation of the same behaviour means the negative was meaningless — and establishing which of those you have is the point.</p>
`
  }
};
