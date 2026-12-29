export default {
  id: 'm33',
  title: 'Endpoint detection and response',
  intro: 'The endpoint is where code executes, which makes it the richest source of evidence and the place attackers work hardest to be unremarkable.',
  lessons: [
    {
      id: 'l1',
      title: 'What EDR sees, and the process tree',
      html: `
<h2>What EDR sees, and the process tree</h2>
<p>Endpoint detection and response is an agent that records what happens on a host and provides a way to act on it. The recording is the valuable part; the response capability is what distinguishes it from logging.</p>

<h3>The telemetry</h3>
<ul>
<li><b>Process lifecycle</b> — creation, exit, command line, parent, integrity level, user, and the binary's identity.</li>
<li><b>Network activity attributed to a process,</b> which is the join module 30 identified as unavailable from network data alone.</li>
<li><b>File and registry operations,</b> for persistence, staging and tampering.</li>
<li><b>Module and driver loads,</b> for injection and evasion.</li>
<li><b>Authentication events</b> with logon type, which distinguishes interactive from network from service.</li>
<li><b>Script content</b>, where the platform supports it — frequently the only way to see what a script actually did, since command lines may reveal nothing.</li>
</ul>

<div class="callout">
<h4>The process tree is the primary analytic object</h4>
<p>Individual events are ambiguous. The <i>tree</i> — what spawned what, with what arguments, under which account — is where the answer is, and the reason is simple: legitimate software has characteristic parentage, and intrusion activity usually does not.</p>
<p>A document editor spawning a command interpreter. A web server process spawning anything. A browser spawning a scripting engine. A service spawning a process under a different user. None of these events is malicious in isolation, and each parentage relationship is unusual enough to be worth a question.</p>
<p>This is why module 21 identified "a server process spawning a command interpreter" as the catch-all detection for code execution regardless of route. It is a statement about the tree, not about any payload.</p>
</div>

<h3>Baselining a host class</h3>
<p>The question an analyst answers is always comparative: is this normal <i>here</i>? That requires knowing what normal is, per host class.</p>
<p>A build server legitimately compiles code, spawns interpreters and makes outbound connections to package registries. A finance workstation does none of those. The same event is routine on one and a serious finding on the other, and a detection that does not distinguish host classes will be either blind or unusable.</p>
<p>Practically: group hosts by role, baseline each group separately, and scope detections to the groups where the behaviour is genuinely anomalous. This is more work than one global rule and it is the difference between a rule that can be enabled and one that cannot.</p>
`
    },
    {
      id: 'l2',
      title: 'Evasion, from the defender\'s side',
      html: `
<h2>Evasion, from the defender's side</h2>
<p>Understanding what reduces EDR visibility is a defensive requirement: it tells you where your telemetry is weakest and what to monitor as a proxy.</p>

<h3>The categories, and the defensive response to each</h3>
<table>
<thead><tr><th>Category</th><th>Effect on visibility</th><th>Defensive response</th></tr></thead>
<tbody>
<tr><td><b>Living off the land</b></td><td>No malicious binary; activity resembles administration</td><td>Baseline per host class; detect on parentage and argument patterns</td></tr>
<tr><td><b>In-memory execution</b></td><td>Nothing written to disk for file-based detection</td><td>Script block logging, module load events, memory analysis on suspicion</td></tr>
<tr><td><b>Agent tampering</b></td><td>Telemetry stops</td><td>Tamper protection, and alert on agent absence — the most important and least implemented</td></tr>
<tr><td><b>Log clearing</b></td><td>Local evidence destroyed</td><td>Ship off-host immediately; alert on clearing events themselves</td></tr>
<tr><td><b>Signed or trusted binaries</b></td><td>Reputation checks pass</td><td>Behaviour-based detection; signature is context, not a verdict</td></tr>
<tr><td><b>Operating where no agent exists</b></td><td>Complete blindness</td><td>Coverage measurement, from module 30</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>Agent absence is the alert nobody builds</h4>
<p>If the agent stops reporting, every detection on that host stops working, and the console shows nothing — which is indistinguishable from a quiet host. This is module 32's silent failure in its most consequential form.</p>
<p>The detection is trivial: reconcile reporting agents against the asset inventory, continuously, and alert on any host that was reporting and stopped. It requires the inventory from module 12, which is why that module came where it did.</p>
<p>Organisations routinely have thousands of pounds of endpoint tooling and no alert for the agent not running. It is the first thing to check and the first thing to fix.</p>
</div>

<h3>What EDR genuinely cannot tell you</h3>
<ul>
<li><b>What happened before installation.</b> An agent deployed last month has no view of a compromise from last year.</li>
<li><b>What happened on an unmanaged device</b> with access to your systems — contractor laptops, personal devices, appliances.</li>
<li><b>Whether the telemetry is complete,</b> if the attacker had the privilege to interfere with it.</li>
<li><b>What was in memory,</b> unless captured — which is module 38.</li>
<li><b>What happened in a cloud control plane,</b> which has no endpoint at all. Module 24's point: cloud movement traverses no host.</li>
</ul>
<p>Treating an EDR console's silence as evidence of absence is the characteristic error. It is evidence of absence only within the agent's coverage, capability and installation period, and each of those three is measurable.</p>
`
    },
    {
      id: 'l3',
      title: 'Response, isolation and the host decision',
      html: `
<h2>Response, isolation and the host decision</h2>

<h3>The response capabilities</h3>
<ul>
<li><b>Network isolation</b> — the host is cut off except for the agent's own channel, so it can still be investigated. The most useful containment action available, and the one with the most operational consequence.</li>
<li><b>Process termination</b> — immediate and destroys the memory evidence of that process.</li>
<li><b>File quarantine</b> — removes the artefact and, done hastily, removes it before it was collected.</li>
<li><b>Remote shell</b> — investigative access to a live host, which is powerful and is also an attacker's dream if the console is compromised.</li>
<li><b>Artefact collection</b> — pulling files, memory or a triage package for analysis.</li>
</ul>

<div class="callout warn">
<h4>The order that preserves the investigation</h4>
<p>The instinct under pressure is to kill the process and quarantine the file. Doing that first destroys the evidence needed to establish what happened and how far it went.</p>
<ol>
<li><b>Isolate the host,</b> which stops the harm without destroying anything. This is why isolation is the preferred first action.</li>
<li><b>Collect</b> — memory first if the situation warrants it, since memory is the most volatile, then the triage package.</li>
<li><b>Then</b> terminate, quarantine and remediate.</li>
</ol>
<p>Module 12 identified this as the kind of instruction that belongs at the top of a runbook: <b>do not reboot and do not kill the process before collecting</b>, because both are irreversible and the pressure to do them is highest at the worst moment.</p>
</div>

<h3>Isolate or watch?</h3>
<p>A genuine judgement with no default answer, and one that should be made deliberately rather than by instinct:</p>
<p><b>Isolate immediately</b> when active harm is occurring — encryption underway, data leaving, credentials being taken — or when the host holds something whose loss is unacceptable, or when you lack the capability to monitor safely.</p>
<p><b>Observe first</b> when you need to understand scope before acting, when isolating one host would alert the adversary and cause them to accelerate or burn their access, or when you suspect the foothold is one of several and isolating this one loses the thread to the others.</p>
<p>The decision belongs to someone with authority to accept the consequence, and the criteria should be agreed before the incident, not debated during it. Module 39 covers the decision structure; module 40 puts you in it with a clock.</p>

<h3>Operating EDR well</h3>
<ul>
<li><b>Measure coverage</b> against inventory, continuously, and alert on absence.</li>
<li><b>Enable tamper protection,</b> which prevents local privilege from disabling the agent.</li>
<li><b>Baseline per host class,</b> and scope detections accordingly.</li>
<li><b>Treat prevention mode carefully.</b> Blocking is valuable and a false positive in blocking mode is an outage. Deploy progressively and measure before enabling blocking on a rule.</li>
<li><b>Protect the console as tier zero.</b> It can execute commands on every endpoint, which makes it equivalent to domain administration. Module 31 made the same point about the SIEM, and it applies more sharply here because EDR acts.</li>
<li><b>Test the response path,</b> not just the detection. Can you actually isolate a host at 03:00? Who has the permission? Has anyone done it?</li>
</ul>

<div class="callout">
<h4>The rehearsal that is worth an afternoon</h4>
<p>Isolate a test host in production hours, deliberately, with the owner's agreement. Measure how long it takes from decision to isolation, who had to be involved, what broke, and how you restored it.</p>
<p>The organisations that can do this in two minutes have rehearsed it. The ones that discover during an incident that nobody on the on-call rota has the permission have not, and the discovery costs them hours at the worst possible time.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm33q1', type: 'mcq',
        stem: 'Why is the process tree the primary analytic object on an endpoint?',
        options: [
          { t: 'Legitimate software has characteristic parentage and intrusion activity usually does not, so the relationship is informative where individual events are ambiguous', correct: true, why: 'A document editor spawning a command interpreter, or a web server spawning anything, is unusual regardless of what the child process is.' },
          { t: 'Because process trees are smaller than raw event logs', why: 'Size is not the reason.' },
          { t: 'Because the tree contains the file hash of every component', why: 'Hashes are available per process and are the bottom of the pyramid anyway.' },
          { t: 'Because only the root of the tree needs to be investigated', why: 'The relationships throughout the tree are what carry the signal.' }
        ],
        explain: 'Module 21\'s catch-all detection — a server process spawning a command interpreter — is a statement about the tree, not about a payload.'
      },
      {
        id: 'm33q2', type: 'mcq',
        stem: 'Why must endpoint detections be scoped to host classes?',
        options: [
          { t: 'The same event can be routine on one role and a serious finding on another, so a global rule is either blind or unusable', correct: true, why: 'A build server legitimately spawns interpreters and reaches package registries; a finance workstation does neither.' },
          { t: 'Because agents report different fields on different host types', why: 'Field availability varies by platform rather than by role.' },
          { t: 'Because licensing is per host class', why: 'A commercial consideration, not an analytic one.' },
          { t: 'Because servers generate more telemetry than workstations', why: 'Volume differs and is not why scoping is required.' }
        ],
        explain: 'Group by role, baseline each group, scope detections to where the behaviour is genuinely anomalous.'
      },
      {
        id: 'm33q3', type: 'mcq',
        stem: 'Which EDR alert is most consequential and least often implemented?',
        options: [
          { t: 'A host that was reporting and has stopped', correct: true, why: 'Every detection on that host stops working, and the console shows nothing — indistinguishable from a quiet host. It requires the asset inventory from module 12.' },
          { t: 'Detection of a known malicious file hash', why: 'Standard, implemented by default, and the shortest-lived indicator type.' },
          { t: 'A process running with elevated privilege', why: 'Extremely common in normal operation.' },
          { t: 'An outbound connection to a new destination', why: 'Valuable and noisy, and implemented more often than agent absence.' }
        ],
        explain: 'Organisations routinely have extensive endpoint tooling and no alert for the agent not running.'
      },
      {
        id: 'm33q4', type: 'multi',
        stem: 'What can EDR not establish? Select all that apply.',
        options: [
          { t: 'What happened before the agent was installed', correct: true, why: 'An agent deployed last month has no view of a compromise from last year.' },
          { t: 'What happened on unmanaged devices with access to your systems', correct: true, why: 'Contractor laptops, personal devices and appliances are outside its view entirely.' },
          { t: 'What occurred in a cloud control plane', correct: true, why: 'There is no endpoint. Module 24 established that cloud movement traverses no host.' },
          { t: 'Which process made a given network connection', why: 'That attribution is one of EDR\'s most valuable capabilities, and is unavailable from network data alone.' }
        ],
        explain: 'Console silence is evidence of absence only within the agent\'s coverage, capability and installation period — all three measurable.'
      },
      {
        id: 'm33q5', type: 'order',
        stem: 'Put the response actions in the order that preserves the investigation.',
        items: [
          'Isolate the host from the network, retaining the agent channel',
          'Collect memory, if the situation warrants it',
          'Collect the triage package of disk artefacts',
          'Terminate processes, quarantine files and remediate'
        ],
        explain: 'Killing the process and quarantining the file first destroys the evidence needed to establish scope — and the pressure to do so is highest at the worst moment.'
      },
      {
        id: 'm33q6', type: 'mcq',
        stem: 'When is observing a compromised host preferable to isolating it immediately?',
        options: [
          { t: 'When you need scope before acting, or when isolating would alert the adversary and cause them to accelerate or burn other footholds', correct: true, why: 'The decision belongs to someone with authority to accept the consequence, with criteria agreed before the incident.' },
          { t: 'Whenever the host is a production server, because availability takes priority', why: 'Availability is a factor and not a rule; active exfiltration outweighs it.' },
          { t: 'Whenever endpoint telemetry is available, since the agent records everything', why: 'Recording does not stop harm in progress.' },
          { t: 'Never — immediate isolation is always correct', why: 'It is frequently correct and not always; a single isolation can lose the thread to several other footholds.' }
        ],
        explain: 'Isolate immediately when harm is active, when the asset is too valuable to risk, or when you cannot monitor safely.'
      },
      {
        id: 'm33q7', type: 'fill',
        stem: 'Which agent feature prevents local administrative privilege from disabling the endpoint agent?',
        accept: ['tamper\\s*protect', 'anti[\\s-]*tamper', 'tamper'],
        answerShown: 'Tamper protection',
        placeholder: 'two words',
        explain: 'Without it, an attacker who escalates on the host removes your visibility as their first action.'
      },
      {
        id: 'm33q8', type: 'mcq',
        stem: 'Why should the EDR console be treated as tier-zero infrastructure?',
        options: [
          { t: 'It can execute commands on every endpoint, which makes it equivalent to domain administration', correct: true, why: 'Module 31 made the same point about the SIEM, and it applies more sharply here because EDR acts rather than only observes.' },
          { t: 'Because it stores the organisation\'s password hashes', why: 'It stores telemetry, not credential databases.' },
          { t: 'Because it is internet-facing by default', why: 'Cloud-delivered consoles are, and that is not why they are tier zero.' },
          { t: 'Because losing access to it halts all prevention', why: 'Agents continue enforcing policy; the console is the control point.' }
        ],
        explain: 'Test the response path too: can you actually isolate a host at 03:00, and does the on-call rota hold the permission?'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build the process tree view and rehearse isolation',
    html: `
<h3>Part 1 — Get the telemetry</h3>
<p>On a lab host, deploy a free endpoint telemetry agent and enable the full field set: command lines, parent process, network attribution, script content where supported.</p>
<p>Then run ordinary activity for an hour and look at what was recorded. Note how much of it is uninteresting — this is the baseline, and the volume is the reason detections must be scoped.</p>

<h3>Part 2 — Build the baseline per host class</h3>
<p>For two differently-purposed hosts in your lab, record the normal parentage relationships: what spawns what, under which account, how often.</p>
<p>Write down three relationships that are normal on one and would be anomalous on the other. Those three are your first scoped detections.</p>

<h3>Part 3 — Replay phase 2 and read the tree</h3>
<p>Perform the lateral movement from module 24 and the execution routes from module 21 in your lab. Then, in the telemetry, reconstruct what happened purely from the process tree without consulting your own notes.</p>
<p>Where the tree is insufficient to reconstruct a step, note which additional field would have made it clear. That is a telemetry requirement, recorded as module 32 requires.</p>

<h3>Part 4 — The agent absence alert</h3>
<p>Stop the agent on one host. Measure how long before you notice, and by what means.</p>
<p>Then build the reconciliation: reporting agents against your inventory, with an alert on any host that stopped. Verify it fires by stopping the agent again.</p>

<h3>Part 5 — Rehearse the response order</h3>
<p>Simulate a detection on a lab host and walk the full sequence: isolate, collect memory, collect triage package, then remediate. Time it.</p>
<p>Then do it in the wrong order deliberately — terminate first — and observe what evidence you no longer have. The comparison is the argument for the runbook line that goes at the top.</p>

<h3>Part 6 — The permission question</h3>
<p>For any organisation you have access to, find out who can isolate a host, whether anyone on the out-of-hours rota holds that permission, and when it was last exercised.</p>
<p>In many organisations the honest answers are: three people, none of them, and never. That is a finding, and it costs nothing to fix before it matters.</p>
`
  }
};
