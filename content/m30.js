export default {
  id: 'm30',
  title: 'Log sources and normalisation',
  intro: 'Detection is downstream of data. This module is about which data, what it actually contains, and the gap between what a log claims and what it establishes.',
  lessons: [
    {
      id: 'l1',
      title: 'The sources, and what each one can prove',
      html: `
<h2>The sources, and what each one can prove</h2>
<p>Module 12 ranked sources by value per byte. This lesson is about what each can and cannot establish, because that determines what questions it can answer in an investigation.</p>

<h3>Endpoint telemetry</h3>
<p>The richest source for intrusion analysis, and the one with the largest difference between default and useful configuration.</p>
<ul>
<li><b>Process creation with full command line and parent process</b> is the single most valuable field set in security logging. Without command lines, process events tell you something ran and nothing about what it did, which answers almost no investigative question.</li>
<li><b>Network connections per process,</b> which links a flow to the program that made it — the join that network logs alone cannot provide.</li>
<li><b>File and registry modification</b> for persistence and staging.</li>
<li><b>Authentication events,</b> including the logon type, which distinguishes an interactive sign-in from a network authentication from a service start. That distinction is essential to lateral movement analysis.</li>
<li><b>Module and driver loads,</b> for injection and evasion techniques.</li>
</ul>
<p>Default operating system auditing captures a fraction of this. Enabling command-line logging and deploying a dedicated telemetry agent is the highest-value configuration change available in defensive security, and it is free.</p>

<div class="callout warn">
<h4>What endpoint logs cannot establish</h4>
<p>That the host was not compromised before the agent was installed. That the log is complete, if the attacker had privilege to stop the agent. And what happened in memory, unless you collected it — module 38's subject.</p>
<p>An agent's absence of alerts is not evidence of absence. Treat agent coverage as a measured figure, and the hosts without an agent as the ones worth examining first.</p>
</div>

<h3>Network telemetry</h3>
<ul>
<li><b>Flow records</b> — who talked to whom, how much, for how long. Cheap, high-volume, and the only source that reliably establishes exfiltration volume.</li>
<li><b>DNS queries</b> — the highest-value network source, because almost everything resolves a name first, including malware, and the query survives even when the subsequent traffic is encrypted.</li>
<li><b>Proxy and egress logs</b> — URLs, user agents, response sizes, and the destination when traffic is proxied.</li>
<li><b>TLS metadata</b> — certificate details, negotiated parameters and client characteristics, which identify software even without decryption.</li>
</ul>
<p>What network data cannot establish: which process on a host generated a flow, and what was inside an encrypted session. Both require the endpoint, which is why neither source substitutes for the other.</p>

<h3>Identity and cloud</h3>
<p>Module 12 ranked these highest per byte, and module 24 explained why: in cloud environments, movement is a sequence of API calls that traverses no network.</p>
<ul>
<li><b>Identity provider logs</b> — authentication outcome, method, MFA result, source, client, conditional access decisions, and crucially the <i>risk</i> and <i>session</i> identifiers that let you tie activity together.</li>
<li><b>Control plane audit logs</b> — every administrative API call, with the identity, the source and the parameters.</li>
<li><b>Data plane logs</b> — object access in storage, which is the only way to scope an exfiltration from a bucket, and which is frequently disabled because of its cost.</li>
</ul>
<p>The common failure is enabling control plane logging and not data plane logging, which tells you an attacker had access and not what they read.</p>
`
    },
    {
      id: 'l2',
      title: 'Normalisation, and what it discards',
      html: `
<h2>Normalisation, and what it discards</h2>
<p>Every source writes a different format. Normalisation maps them onto common fields so a query means the same thing everywhere — source address, user, action, outcome, asset.</p>

<h3>What it buys</h3>
<ul>
<li>One query across many sources, which is the entire premise of correlation.</li>
<li>Detections written once rather than per source.</li>
<li>Comparable fields, so "user" means the same thing whether it came from a directory, an application or a cloud log.</li>
</ul>

<div class="callout bad">
<h4>What it costs</h4>
<p><b>Normalisation discards what the schema has no field for</b>, and that is frequently the detail an investigation needs. A parser that extracts five fields from an event with forty throws the other thirty-five away.</p>
<p>Keep the raw event alongside the parsed one wherever retention allows. The parsed form is for querying; the raw form is for the moment a question arises that nobody anticipated — which is every significant investigation.</p>
<p>The second cost is silent parser failure. A source changes its format after an upgrade, the parser stops extracting correctly, the events still arrive, and detections silently stop firing. Nothing errors. Monitor parse success rates per source and alert on a drop, because a detection that stopped working looks identical to a quiet environment.</p>
</div>

<h3>Identity resolution, the hard part</h3>
<p>The same person appears as a directory account, an email address, a cloud principal, a local username, a device name and an application user identifier. The same host appears as a hostname, several addresses over time, an instance identifier and an agent identifier.</p>
<p>Correlating activity requires resolving these to one entity, and it is the genuinely difficult part of log engineering. Addresses are reassigned, hostnames change, and cloud instances are ephemeral — so a correlation must account for <i>time</i>: which identifier mapped to which entity during the window in question.</p>
<p>An investigation that assumes an address maps to a host statically will attribute activity to the wrong machine, and the error is invisible.</p>

<h3>Time, again</h3>
<p>Module 12 covered synchronisation. The normalisation-specific points:</p>
<ul>
<li>Store in UTC, and preserve the original timestamp and zone as separate fields.</li>
<li>Distinguish <b>event time</b> from <b>ingest time</b>. A source that buffers for an hour produces events whose ingest time is misleading, and a detection with a short time window will miss them.</li>
<li>Expect out-of-order arrival, and make sure correlation logic tolerates it.</li>
<li>Record source time where the source reports it, because clock skew on a host is itself a finding.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Building a usable pipeline',
      html: `
<h2>Building a usable pipeline</h2>

<h3>The stages</h3>
<ol>
<li><b>Collect</b> — agent, forwarder, API poll, or stream. Prefer push from the source over polling, and prefer the platform's native export to a bespoke collector.</li>
<li><b>Filter at the collector.</b> The cheapest log is the one never ingested. Drop health checks, load balancer noise and verbose debug output before it is charged for.</li>
<li><b>Parse and normalise,</b> retaining the raw event.</li>
<li><b>Enrich</b> — asset, identity, geography, reputation — at ingest, so that queries do not need joins and alerts arrive with context, as module 29 required.</li>
<li><b>Store,</b> tiered: searchable hot storage, cheaper cold storage, with a tested rehydration path.</li>
<li><b>Detect and alert.</b></li>
</ol>

<div class="callout">
<h4>Decide retention from investigation need, not from policy minimums</h4>
<p>Module 12 established the dwell-time argument. The practical question to ask before setting retention: <b>if we discovered today that an intrusion began three months ago, could we reconstruct it?</b></p>
<p>Thirty days answers no. Thirteen months answers yes and costs more. The honest compromise is tiered: short hot retention for the sources you query constantly, long cold retention for the compact high-value sources — authentication, identity, control plane — which are small enough to keep for a year without difficulty.</p>
<p>Note which sources that implies keeping longest: the ones module 12 ranked highest per byte. The budget argument and the investigative argument point the same way here, which is unusual and worth using.</p>
</div>

<h3>Validating that the pipeline works</h3>
<p>A log pipeline fails silently, so it must be tested deliberately:</p>
<ul>
<li><b>Generate a known event and find it.</b> For each source, produce something distinctive and confirm it arrives, parses correctly and is searchable. Then record how long that took end to end.</li>
<li><b>Monitor volume per source.</b> A source that stops sending looks exactly like a quiet source. Alert on the absence of events from any source that normally produces them.</li>
<li><b>Monitor parse success rates,</b> for the silent-failure reason in lesson two.</li>
<li><b>Test rehydration</b> from cold storage, with a timer, before you need it.</li>
<li><b>Verify coverage against inventory</b> — which assets send telemetry, and which do not. The gap is the answer to "where would we not see an intrusion", and it is usually larger than assumed.</li>
</ul>

<div class="callout warn">
<h4>The coverage question, asked properly</h4>
<p>Not "do we have endpoint telemetry?" but <b>"what percentage of assets in the inventory send it, and what are the ones that do not?"</b></p>
<p>The answer is typically that servers are well covered, workstations partially, and the remainder — appliances, network devices, OT, contractor machines, personal devices with access, and the edge devices module 8 identified as a preferred initial access route — not at all.</p>
<p>That last category is the problem. The systems most likely to be the entry point are the systems least likely to be sending you anything, which means the detection effort is concentrated where the intrusion is not.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm30q1', type: 'mcq',
        stem: 'Which single field set makes endpoint process logging investigatively useful?',
        options: [
          { t: 'Full command line together with parent process', correct: true, why: 'Without command lines, process events say that something ran and nothing about what it did, which answers almost no investigative question.' },
          { t: 'Process name and hash', why: 'Identifies the binary and nothing about its use — and living-off-the-land techniques use legitimate binaries.' },
          { t: 'Process start and exit timestamps', why: 'Useful for timeline construction, not for establishing behaviour.' },
          { t: 'The user account under which the process ran', why: 'Essential context and insufficient alone.' }
        ],
        explain: 'Enabling command-line logging is the highest-value configuration change available in defensive security, and it is free.'
      },
      {
        id: 'm30q2', type: 'mcq',
        stem: 'Why is DNS the highest-value network log source?',
        options: [
          { t: 'Almost everything resolves a name first, including malware, and the query survives even when the subsequent traffic is encrypted', correct: true, why: 'It gives visibility into destinations that TLS otherwise conceals, at low volume relative to its value.' },
          { t: 'Because DNS traffic is never encrypted', why: 'Encrypted DNS exists and is increasingly common, which is itself a visibility problem.' },
          { t: 'Because DNS logs include the process that made the query', why: 'They do not. That join requires endpoint telemetry.' },
          { t: 'Because DNS queries contain the full URL requested', why: 'They contain the hostname only.' }
        ],
        explain: 'Network data cannot establish which process generated a flow, which is why endpoint and network sources do not substitute for each other.'
      },
      {
        id: 'm30q3', type: 'mcq',
        stem: 'An organisation enables cloud control plane logging but not data plane logging. What can it not answer?',
        options: [
          { t: 'What the attacker actually read from storage, which is required to scope an exfiltration', correct: true, why: 'Control plane logs establish that access existed. Only object-level access logs establish what was retrieved.' },
          { t: 'Which identity performed administrative actions', why: 'That is exactly what control plane logs record.' },
          { t: 'Whether permissions were modified during the incident', why: 'A control plane action, fully logged.' },
          { t: 'Which region the activity originated from', why: 'Recorded in control plane logs.' }
        ],
        explain: 'Data plane logging is frequently disabled because of its cost, and its absence forces worst-case assumptions in notification.'
      },
      {
        id: 'm30q4', type: 'multi',
        stem: 'What does normalisation cost? Select all that apply.',
        options: [
          { t: 'It discards fields the schema has no place for, often the detail an investigation needs', correct: true, why: 'A parser extracting five fields from a forty-field event throws the rest away. Keep the raw event alongside.' },
          { t: 'It can fail silently when a source changes format after an upgrade', correct: true, why: 'Events still arrive, detections stop firing, and nothing errors. Monitor parse success rates per source.' },
          { t: 'It requires resolving many identifiers to one entity, which must account for time', correct: true, why: 'Addresses are reassigned and instances are ephemeral. An investigation assuming a static mapping attributes activity to the wrong host.' },
          { t: 'It prevents correlation across multiple log sources', why: 'Enabling correlation across sources is its entire purpose.' }
        ],
        explain: 'A detection that stopped working looks identical to a quiet environment, which is why parse monitoring matters.'
      },
      {
        id: 'm30q5', type: 'mcq',
        stem: 'Why must event time be distinguished from ingest time?',
        options: [
          { t: 'A source that buffers produces events whose ingest time is misleading, and a detection with a short window will miss them', correct: true, why: 'Correlation logic must also tolerate out-of-order arrival, which buffering guarantees.' },
          { t: 'Because ingest time is always more accurate', why: 'It is more reliable as a pipeline metric and tells you nothing about when the event occurred.' },
          { t: 'Because regulators require both to be retained', why: 'Not the operational reason.' },
          { t: 'Because event time cannot be trusted from any source', why: 'It can, with the caveat that host clock skew is itself worth recording as a finding.' }
        ],
        explain: 'Store in UTC, preserve the original timestamp and zone as separate fields, and record source time where reported.'
      },
      {
        id: 'm30q6', type: 'mcq',
        stem: 'Which pipeline stage reduces cost most effectively, and where should it sit?',
        options: [
          { t: 'Filtering at the collector, before ingestion is charged for', correct: true, why: 'The cheapest log is the one never ingested. Health checks, load balancer noise and verbose debug output are the usual candidates.' },
          { t: 'Compression at the storage tier', why: 'Helpful and applied after the ingest charge.' },
          { t: 'Sampling at the detection stage', why: 'Sampling security events risks dropping the one that mattered.' },
          { t: 'Shortening retention across all sources equally', why: 'Blunt, and it cuts the compact high-value sources that are cheap to keep.' }
        ],
        explain: 'Enrichment at ingest is the other high-value stage: alerts then arrive with context, as module 29 required.'
      },
      {
        id: 'm30q7', type: 'fill',
        stem: 'What must be monitored per source, because a source that stops sending looks identical to a quiet source?',
        accept: ['volume', 'event\\s*volume', 'log\\s*volume', 'absence\\s*of\\s*events', 'ingest\\s*volume'],
        answerShown: 'Event volume per source',
        placeholder: 'one or two words',
        explain: 'Alert on the absence of events from any source that normally produces them.'
      },
      {
        id: 'm30q8', type: 'mcq',
        stem: 'An organisation reports that it has endpoint telemetry. What is the question that reveals the real position?',
        options: [
          { t: 'What percentage of inventoried assets send it, and specifically which ones do not', correct: true, why: 'Typically servers are covered, workstations partially, and appliances, network devices, OT and edge devices not at all — which is where intrusions begin.' },
          { t: 'Which vendor\'s agent is deployed', why: 'Product choice matters far less than coverage.' },
          { t: 'How long the telemetry is retained', why: 'Important and a separate question.' },
          { t: 'Whether the agent runs in prevention or detection mode', why: 'A configuration question downstream of coverage.' }
        ],
        explain: 'The systems most likely to be the entry point are the ones least likely to be sending you anything.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build and validate a small pipeline',
    html: `
<h3>Part 1 — Turn on what is off</h3>
<p>On a host you own, enable the telemetry that is not on by default: command-line logging in process creation events, and a dedicated telemetry agent if your platform has a free one. Then generate some activity and confirm the command lines appear.</p>
<p>Compare an event before and after. The difference is the argument for this configuration change, and it is the one you will make to an organisation.</p>

<h3>Part 2 — Collect centrally</h3>
<p>Ship logs from two hosts to one place — a simple syslog receiver or a free log platform is sufficient. Confirm the events arrive, and specifically confirm that you can query across both hosts in one search.</p>
<p>Then break it: stop the forwarder on one host and see how long it takes you to notice. That interval is your current blind period, and the fix is the volume monitoring from lesson three.</p>

<h3>Part 3 — Normalise, and see what you lose</h3>
<p>Write a parser for one source that extracts the fields you would query on. Then compare the parsed output against the raw event field by field, and list what the parser discarded.</p>
<p>For each discarded field, ask whether an investigation might want it. You will find at least one that matters, which is the argument for retaining the raw event.</p>

<h3>Part 4 — The known-event test</h3>
<p>For each source in your pipeline, generate something distinctive and find it. Record the end-to-end latency and whether it parsed correctly.</p>
<p>Keep this as a recurring check. It is the only way to know the pipeline works, and running it on a schedule turns silent failure into a detected failure.</p>

<h3>Part 5 — The coverage statement</h3>
<p>List every asset you own — the inventory from module 12 — and mark which send telemetry and which do not. Then write the sentence: "we would not see an intrusion on X, Y and Z."</p>
<p>That sentence is the most useful output of this module, and in an organisation it is the one that gets budget approved.</p>
`
  }
};
