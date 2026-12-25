export default {
  id: 'm24',
  title: 'Network and infrastructure exploitation',
  intro: 'What happens after a foothold: moving through a network, and why the movement is far more detectable than the entry.',
  lessons: [
    {
      id: 'l1',
      title: 'From foothold to objective',
      html: `
<h2>From foothold to objective</h2>
<p>Initial access gives an attacker code execution somewhere unimportant — a workstation, a web server in a DMZ, a container. The objective is elsewhere. Everything between is lateral movement, and it is the phase where defenders have the most opportunity.</p>

<h3>The loop</h3>
<p>Module 8 noted that ATT&CK tactics are not a sequence. The actual pattern is a loop, repeated until the objective is reached:</p>
<ol>
<li><b>Discovery</b> — what is this host, what network is it on, what can it reach, who is logged in, what credentials are present.</li>
<li><b>Credential access</b> — take whatever this host holds.</li>
<li><b>Lateral movement</b> — use those credentials to reach the next host.</li>
<li><b>Repeat</b> from the new position, which has different reach and different credentials.</li>
</ol>
<p>Each iteration widens access. The defensive consequence is important: <b>there are many iterations and each one generates telemetry.</b> Initial access may be a single quiet event; movement is dozens of noisy ones, which is why detection effort concentrated here outperforms detection concentrated at the perimeter.</p>

<div class="callout">
<h4>Living off the land</h4>
<p>Modern intrusions prefer tools already present on the host — administrative utilities, scripting engines, remote management features, the package manager, the container runtime. The reasons are practical: no file to be detected, no unusual binary, and the activity resembles administration because it <i>is</i> administration, performed by the wrong person.</p>
<p>This is why signature-based endpoint detection underperforms against competent intrusions, and why module 33's behavioural approach exists. The question shifts from "is this binary malicious" to "is this binary, with these arguments, from this parent process, at this time, on this host, normal?" — and that question can only be answered against a baseline.</p>
</div>

<h3>Pivoting and tunnelling, conceptually</h3>
<p>A compromised host that can reach a network segment the attacker cannot becomes a relay. The mechanisms are ordinary: port forwarding over an administrative protocol, a reverse connection to an attacker-controlled server, a tunnel inside an allowed protocol.</p>
<p>Two defensive observations follow. First, <b>egress filtering is the control</b> — most tunnelling requires an outbound connection from inside, and an environment that permits arbitrary outbound traffic has conceded this. Second, tunnelling inside an allowed protocol is specifically a reason to inspect rather than merely permit: DNS and HTTPS to permitted destinations are the usual carriers precisely because they are always allowed.</p>

<h3>Exploitation frameworks</h3>
<p>Tools such as Metasploit matter to you for two reasons, and neither is the exploitation.</p>
<p>They are a <b>standard target for detection engineering</b>: default payload behaviour, default named pipes, default certificate characteristics and default traffic patterns are well documented, which makes them excellent material for writing and testing detections in module 42.</p>
<p>And they are a <b>calibration tool in an authorised assessment</b>: a framework's exploit for a known vulnerability is a reliable way to confirm that the vulnerability is genuinely exploitable in this environment, rather than merely indicated by a banner — which module 15 identified as the field's most common false positive.</p>
`
    },
    {
      id: 'l2',
      title: 'Where lateral movement comes from',
      html: `
<h2>Where lateral movement comes from</h2>
<p>Almost all of it reduces to one of four conditions, and all four are configuration rather than software defects.</p>

<h3>1. Credentials that work in more than one place</h3>
<p>A local administrator password identical across every workstation means compromising one workstation compromises all of them. The same applies to shared service accounts, embedded credentials in scripts, and any credential stored on a host that is also valid elsewhere.</p>
<p>The control is unique per-host credentials, managed and rotated automatically. This single change removes the most reliable lateral movement path in enterprise networks, and it is free in the sense that the tooling ships with the platform.</p>

<h3>2. Flat networks</h3>
<p>Module 10 covered this. Without internal segmentation, every compromised host can reach every other host on every port, so movement requires no cleverness at all.</p>

<h3>3. Excessive privilege on the account that was compromised</h3>
<p>An administrator account used for routine work, a service account with domain-wide rights, a cloud role with wildcard permissions. The intrusion's reach is the account's reach, and module 5's access review queries are what find these before an attacker does.</p>

<h3>4. Unmonitored administrative protocols</h3>
<p>Remote management is how administration works and how movement works, using the same protocols. Remote shell, remote command execution, remote service creation, scheduled task creation, remote registry, management instrumentation, container runtime APIs, orchestrator APIs.</p>
<p>These cannot be blocked without breaking administration. They can be <b>restricted</b> — permitted only from administrative workstations, only to the hosts each administrator manages, only during expected hours — and they can be <b>monitored</b>, which is the realistic answer in most environments.</p>

<div class="callout warn">
<h4>The highest-value detections in this entire module</h4>
<p>Lateral movement, in a normal environment, is anomalous in ways that are cheap to express:</p>
<ul>
<li><b>Workstation-to-workstation connections.</b> In almost every organisation, workstations talk to servers and not to each other. Any peer-to-peer administrative protocol traffic between workstations is worth an alert, and the false positive rate is close to zero.</li>
<li><b>Administrative protocol use from a non-administrative host.</b> If remote management originates somewhere other than an administrative workstation, something is wrong.</li>
<li><b>An account authenticating to hosts it has never touched.</b> Per-account host-access baselines are among the most effective detections available and among the least implemented.</li>
<li><b>Service or scheduled task creation on a host,</b> which is rare, high-signal, and a persistence indicator as well as a movement one.</li>
<li><b>A server process spawning a command interpreter,</b> which module 21 already identified as the catch-all for execution.</li>
</ul>
<p>Note what these have in common: none matches a payload. All compare behaviour against a baseline of what is normal in this environment. That is the entire argument of module 32.</p>
</div>

<h3>The cloud and container versions</h3>
<p>The same four conditions, in different clothes:</p>
<ul>
<li><b>Credentials that work elsewhere</b> becomes a workload role with broad permissions, or a credential retrievable from instance metadata as in module 18.</li>
<li><b>Flat networks</b> becomes permissive security groups and unrestricted pod-to-pod networking.</li>
<li><b>Excessive privilege</b> becomes wildcard IAM policies and cluster-admin role bindings.</li>
<li><b>Unmonitored administration</b> becomes the control plane API, which module 10 identified as the modern domain controller.</li>
</ul>
<p>Movement in cloud environments frequently does not traverse the network at all — it is a sequence of API calls from a stolen credential. That makes network monitoring irrelevant and control plane audit logs essential, which is why module 12 ranked them as the highest-value telemetry in a cloud estate.</p>
`
    },
    {
      id: 'l3',
      title: 'Assessing movement, and reporting it',
      html: `
<h2>Assessing movement, and reporting it</h2>

<h3>What to establish in an authorised assessment</h3>
<p>The client question is not "can you get in" — module 8 established that a determined attacker can. It is <b>"what happens next, and would we see it"</b>. So the assessment objectives are:</p>
<ol>
<li><b>Reach.</b> From the initial foothold, what is reachable? This is a segmentation finding and is usually the most valuable output.</li>
<li><b>Credential exposure.</b> What does each compromised host hold, and where else is it valid?</li>
<li><b>Path to objective.</b> The shortest sequence from foothold to the asset that matters, with each step's enabling condition named.</li>
<li><b>Detection.</b> Which steps generated an alert, which generated a log entry nobody looked at, and which generated nothing at all.</li>
</ol>
<p>That fourth item is frequently the most important finding, and it requires coordination with the client agreed in advance — module 13's third conversation.</p>

<div class="callout">
<h4>Report the condition, not the step</h4>
<p>A report that says "we moved from host A to host B using credentials found on host A" is a narrative. A report that says "local administrator credentials are identical across all 340 workstations, so compromise of any one yields all of them" is a finding with a fix.</p>
<p>Every movement step has an enabling condition from lesson two. Name the condition. The client cannot act on your path; they can act on the four conditions that made it possible, and fixing one condition closes many paths at once.</p>
</div>

<h3>Constraints specific to this phase</h3>
<p>Post-exploitation carries the highest risk of causing damage in an engagement, so module 13's rules bind hardest here:</p>
<ul>
<li><b>Stay in scope as the network opens up.</b> Movement reveals hosts that were never in the scope document. Write them down and ask; do not test them.</li>
<li><b>Create nothing you do not record.</b> Every account, service, scheduled task, tunnel and uploaded file must be listed in the report and removed. The removal list is a deliverable.</li>
<li><b>Avoid credential material you do not need.</b> Extracting more credentials than the assessment requires creates a liability and, in many environments, an availability risk.</li>
<li><b>Treat domain controllers and cloud control planes with particular care.</b> Actions there are high-impact and some are not reversible.</li>
<li><b>Prove and stop.</b> Demonstrating that you reached the asset is the objective; doing anything with it is not.</li>
</ul>

<h3>The defensive priorities this module produces</h3>
<p>If an organisation does only four things about lateral movement, these are the four, in order:</p>
<ol>
<li><b>Unique local administrator credentials per host,</b> managed automatically.</li>
<li><b>No administration from general-purpose workstations</b> — separate admin identities and, where possible, separate devices.</li>
<li><b>Block workstation-to-workstation administrative traffic,</b> which breaks nothing in most organisations and removes a whole movement class.</li>
<li><b>Baseline which accounts authenticate to which hosts,</b> and alert on deviation.</li>
</ol>
<p>Each is cheap relative to its effect, and none requires a product. Compare that against the typical response to a lateral movement finding, which is to buy a detection platform and leave all four conditions in place.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm24q1', type: 'order',
        stem: 'Put the lateral movement loop in order.',
        items: [
          'Discovery — establish what this host is and what it can reach',
          'Credential access — take whatever this host holds',
          'Lateral movement — use those credentials to reach the next host',
          'Repeat from the new position, with different reach and credentials'
        ],
        explain: 'Initial access may be one quiet event. Movement is dozens of noisy ones, which is why detection concentrated here outperforms perimeter detection.'
      },
      {
        id: 'm24q2', type: 'mcq',
        stem: 'Why does living off the land defeat signature-based endpoint detection?',
        options: [
          { t: 'The tools are already present and legitimate, so the activity resembles administration because it is administration performed by the wrong person', correct: true, why: 'There is no malicious file and no unusual binary. The question becomes whether this binary, with these arguments, from this parent, is normal here.' },
          { t: 'Because the tools are digitally signed by the operating system vendor', why: 'True and secondary — the deeper issue is that the behaviour is indistinguishable from legitimate use.' },
          { t: 'Because built-in tools run in kernel mode where agents cannot observe them', why: 'They run in user mode and are observable.' },
          { t: 'Because antivirus vendors do not write signatures for system utilities', why: 'They do, and the resulting false positives are precisely why signatures are a poor fit.' }
        ],
        explain: 'Only a baseline of normal behaviour can answer the question, which is the argument underpinning module 32.'
      },
      {
        id: 'm24q3', type: 'multi',
        stem: 'Which conditions enable almost all lateral movement? Select all that apply.',
        options: [
          { t: 'Credentials valid on more than one host', correct: true, why: 'Identical local administrator passwords across workstations is the most reliable path in enterprise networks.' },
          { t: 'Absence of internal network segmentation', correct: true, why: 'Movement then requires no cleverness, because nothing is in the way.' },
          { t: 'Excessive privilege on the compromised account', correct: true, why: 'The intrusion\'s reach is the account\'s reach.' },
          { t: 'Unpatched remote code execution vulnerabilities on internal servers', why: 'A real route and not one of the four structural conditions — most movement uses valid credentials and legitimate protocols rather than exploits.' }
        ],
        explain: 'Unmonitored administrative protocols completes the four. All are configuration rather than software defects.'
      },
      {
        id: 'm24q4', type: 'mcq',
        stem: 'Which detection has a near-zero false positive rate in most organisations and removes a whole movement class when blocked?',
        options: [
          { t: 'Administrative protocol traffic between two workstations', correct: true, why: 'Workstations talk to servers, not to each other. Blocking peer-to-peer administrative traffic breaks nothing and closes a major path.' },
          { t: 'Any use of remote management protocols', why: 'That is how administration works; alerting on all of it is unusable.' },
          { t: 'Outbound HTTPS to previously unseen destinations', why: 'Valuable and noisy, given normal web browsing.' },
          { t: 'Failed authentication attempts on servers', why: 'Common in normal operation and a weaker signal on its own.' }
        ],
        explain: 'It is both a detection and a prevention, and the prevention costs nothing in most environments.'
      },
      {
        id: 'm24q5', type: 'mcq',
        stem: 'Why is network monitoring often irrelevant to lateral movement in cloud environments?',
        options: [
          { t: 'Movement is frequently a sequence of control plane API calls from a stolen credential, which traverses no internal network', correct: true, why: 'This is why control plane audit logs are the highest-value telemetry in a cloud estate, as module 12 ranked them.' },
          { t: 'Because cloud providers encrypt all internal traffic', why: 'Encryption is not why the traffic is absent — there is no traffic to observe.' },
          { t: 'Because virtual networks cannot be monitored by customers', why: 'Flow logs are available; they simply do not record API calls.' },
          { t: 'Because cloud workloads do not communicate with each other', why: 'They do, which is why permissive security groups still matter.' }
        ],
        explain: 'The four conditions reappear in cloud form: broad workload roles, permissive security groups, wildcard policies, and an unmonitored control plane.'
      },
      {
        id: 'm24q6', type: 'mcq',
        stem: 'How should a lateral movement path be reported?',
        options: [
          { t: 'By naming the enabling condition for each step, because fixing one condition closes many paths', correct: true, why: '"Local administrator credentials are identical across all 340 workstations" is actionable. The narrative of how you moved is not.' },
          { t: 'As a step-by-step narrative, so the client can reproduce the path', why: 'Reproduction is not the client\'s goal; remediation is, and the narrative does not tell them what to change.' },
          { t: 'As a single critical finding, since the whole path is one issue', why: 'The conditions are separate findings with separate owners and separate fixes.' },
          { t: 'Only the final objective reached, since intermediate steps are implementation detail', why: 'The intermediate conditions are the remediable part.' }
        ],
        explain: 'The client cannot act on your path. They can act on the four conditions that made it possible.'
      },
      {
        id: 'm24q7', type: 'fill',
        stem: 'Which control most directly prevents an attacker from tunnelling out of a compromised internal host?',
        accept: ['egress\\s*filter', 'egress\\s*control', 'outbound\\s*filter', 'egress'],
        answerShown: 'Egress filtering',
        placeholder: 'two words',
        explain: 'Most tunnelling requires an outbound connection from inside. An environment permitting arbitrary outbound traffic has conceded this.'
      },
      {
        id: 'm24q8', type: 'multi',
        stem: 'Which constraints bind particularly hard during authorised post-exploitation? Select all that apply.',
        options: [
          { t: 'Hosts revealed by movement but absent from the scope document must be reported and not tested', correct: true, why: 'Movement always reveals assets nobody listed. Write them down and ask.' },
          { t: 'Every account, service, task, tunnel and file created must be recorded and removed', correct: true, why: 'The removal list is a deliverable, so the client can verify no access was retained.' },
          { t: 'Credential material beyond what the assessment requires should not be extracted', correct: true, why: 'It creates a liability and, in many environments, an availability risk.' },
          { t: 'Domain controllers should be excluded from all testing by default', why: 'They are frequently in scope and are the objective. The requirement is particular care, not exclusion.' }
        ],
        explain: 'Prove and stop. Demonstrating you reached the asset is the objective; doing anything with it is not.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: movement in your own lab, and the detections for it',
    html: `
<p>This requires the multi-host lab from module 13 — at minimum two Linux targets and one Windows target on your isolated network. All of it runs on machines you own.</p>

<h3>Part 1 — Map reach from a foothold</h3>
<p>From one target, establish what else is reachable: which hosts, which ports, which services respond. Do it with the tools present on the host rather than by installing anything, which is the living-off-the-land constraint and the realistic one.</p>
<p>Draw the reachability graph. Then compare it against what you would have expected from your network configuration — the difference is the segmentation finding.</p>

<h3>Part 2 — Credential reuse, demonstrated</h3>
<p>Set the same local administrator password on two targets. Compromise one and observe that the credential works on the other. Then change one to a unique password and observe the path close.</p>
<p>This takes ten minutes and makes the first defensive priority from lesson three concrete in a way no amount of reading does.</p>

<h3>Part 3 — Watch it from the defender's chair</h3>
<p>This is the part that matters for phase 3. While performing the movement above, collect on the target side:</p>
<ul>
<li>Authentication events on the destination host — which account, from which source, by which method.</li>
<li>Process creation events with command lines and parent process.</li>
<li>Network flows between the two hosts.</li>
<li>Any service or scheduled task creation.</li>
</ul>
<p>Then write down, for each movement step, what evidence it produced and where. Several steps will produce evidence in more than one place, and one or two will produce almost none — and knowing which is which is the foundation of detection engineering.</p>

<h3>Part 4 — Write the four detections</h3>
<p>From lesson two, write the rules in plain language against the telemetry you just collected:</p>
<ol>
<li>Peer-to-peer administrative traffic between workstations.</li>
<li>Administrative protocol use from a non-administrative source.</li>
<li>An account authenticating to a host it has never touched.</li>
<li>Service or scheduled task creation.</li>
</ol>
<p>For each, state the log source, the field, the condition and the expected false positives. These become Sigma rules in module 32 and you will test them against this same lab in module 42.</p>

<div class="callout bad">
<h4>Scope</h4>
<p>Your isolated lab, with no route to your LAN — verify that again before starting, as module 13 required. Lateral movement techniques applied outside an authorised scope are unauthorised access to each host reached, separately, and the count of offences rises with every hop.</p>
</div>
`
  }
};
