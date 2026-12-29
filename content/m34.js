export default {
  id: 'm34',
  title: 'Network defence',
  intro: 'Network telemetry answers questions the endpoint cannot, and encryption has removed much of what it used to answer. Knowing which half is which is the skill.',
  lessons: [
    {
      id: 'l1',
      title: 'IDS, IPS, and where each belongs',
      html: `
<h2>IDS, IPS, and where each belongs</h2>
<p>An <b>intrusion detection system</b> observes a copy of traffic and alerts. An <b>intrusion prevention system</b> sits inline and can drop. The difference is not capability but consequence: an IPS false positive is an outage.</p>

<table>
<thead><tr><th></th><th>IDS</th><th>IPS</th></tr></thead>
<tbody>
<tr><td>Position</td><td>Out of band, on a tap or mirror port</td><td>Inline, in the traffic path</td></tr>
<tr><td>Failure mode</td><td>Misses things</td><td>Blocks legitimate traffic, or fails and becomes a bottleneck</td></tr>
<tr><td>Latency</td><td>None added</td><td>Adds latency; throughput becomes a capacity question</td></tr>
<tr><td>Appropriate for</td><td>Broad visibility, tuning ground</td><td>A small set of high-confidence, measured rules</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>The deployment pattern that works</h4>
<p>Deploy detection first, tune against real traffic for weeks, measure precision per rule, and promote to blocking only the rules whose precision you have measured. Module 33 made the same point about endpoint prevention mode.</p>
<p>The common failure is enabling a vendor's full ruleset in blocking mode on day one. It generates an outage, the organisation disables blocking entirely, and the capability is politically dead for years. Going slowly is not caution here — it is the only route to a blocking deployment that survives.</p>
</div>

<h3>Signature versus anomaly</h3>
<p><b>Signature-based</b> matching looks for known patterns. It is precise, explainable, and limited to what someone has already characterised. The limitation is module 17's: a signature matches a representation, not a meaning.</p>
<p><b>Anomaly-based</b> detection compares against a learned baseline. It can find novel activity and generates false positives proportional to how varied the environment is. In practice it works well on narrow, stable dimensions — connection volume per host pair, periodicity, protocol conformance — and poorly as a general-purpose model of "normal network traffic".</p>
<p>The useful combination is signatures for known-bad, plus narrow anomaly detection on dimensions you have deliberately chosen, plus the baseline comparisons from module 31.</p>

<h3>Protocol analysis, which is the underrated one</h3>
<p>Rather than matching payload patterns, a protocol analyser parses the protocol and records what happened: which TLS certificate, which HTTP method and host, which DNS query and answer, which SMB share was accessed, how long the session lasted, how many bytes in each direction.</p>
<p>This produces structured records rather than alerts, and that is its value — it is the network equivalent of module 30's endpoint telemetry. You cannot write the baseline comparisons from module 31 without it, because an alert tells you one thing fired and a record lets you ask any question later.</p>
<p>If an organisation chooses one network capability, structured protocol logging beats signature matching, because signatures are useful only for what you anticipated and records are useful for everything else.</p>
`
    },
    {
      id: 'l2',
      title: 'Encryption, and what survives it',
      html: `
<h2>Encryption, and what survives it</h2>
<p>Most traffic is now encrypted, which removed payload inspection as a general capability. Defenders overstate the loss: a great deal survives, and it is the more durable half.</p>

<h3>What remains visible without decryption</h3>
<ul>
<li><b>Who talked to whom, when, how much, for how long.</b> Flow records, which are sufficient to establish exfiltration volume and timing.</li>
<li><b>The DNS query</b> that preceded the connection, which names the destination even when the session does not.</li>
<li><b>The server name requested during the handshake,</b> which identifies the intended host on shared infrastructure.</li>
<li><b>The certificate</b> — issuer, validity, subject, and whether it is self-signed or from a free automated authority.</li>
<li><b>Client characteristics</b> — the ordering and selection of parameters a client offers during negotiation is distinctive enough to identify the software, which is how unexpected clients are found on a host that should only run one browser.</li>
<li><b>Timing and volume patterns,</b> which is where beaconing lives.</li>
</ul>

<div class="callout">
<h4>Beaconing is the most valuable network detection there is</h4>
<p>Command and control requires the implant to check in. Checking in is periodic. Periodicity is statistically unusual in human-driven traffic, and it survives encryption entirely because it is a property of timing rather than content.</p>
<p>The signal: a host contacting the same destination at a regular interval, with similar small payload sizes, over a long period, with a low ratio of data received to connections made. Adversaries add jitter to disrupt this, which helps less than expected — jittered intervals are still far more regular than genuine human browsing, and the detection is a measure of regularity rather than an exact interval match.</p>
<p>It is also cheap to compute from flow records alone, which means it needs no decryption, no agent and no signature. If you build one network detection, build this.</p>
</div>

<h3>Decryption, and the honest trade-off</h3>
<p>Inline decryption gives payload visibility at a real cost: a device holding the keys to inspect all traffic is a very attractive target, certificate pinning in applications breaks, privacy and legal obligations apply to staff traffic, performance suffers, and some categories — health, banking, legal — are frequently excluded by policy anyway.</p>
<p>The defensible position is selective: decrypt where the risk justifies it and the law permits it, and rely on metadata, DNS and endpoint telemetry elsewhere. Note that the endpoint sees plaintext by definition, which is why module 33's telemetry is the better answer to "what was in that session" than network decryption is.</p>

<h3>DNS as a control point</h3>
<p>DNS is the highest-leverage network control available, as module 30 ranked it:</p>
<ul>
<li><b>Log every query,</b> with the client, the name and the answer.</li>
<li><b>Resolve through controlled resolvers,</b> and block direct outbound DNS to anything else — otherwise the logging is advisory.</li>
<li><b>Detect tunnelling:</b> high query volume to one domain, unusually long names, high subdomain entropy, and unusual record types. These are characteristic enough to be reliable.</li>
<li><b>Detect newly registered and newly seen domains,</b> which correlates strongly with phishing and command and control infrastructure.</li>
<li><b>Watch for encrypted DNS bypassing your resolver,</b> because a client resolving over HTTPS to an external provider has removed your visibility entirely. Block or control it deliberately rather than discovering it later.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Segmentation monitoring, egress, and operating it',
      html: `
<h2>Segmentation monitoring, egress, and operating it</h2>

<h3>Monitor the boundaries you drew</h3>
<p>Module 10 established segmentation. The monitoring consequence: every boundary you defined is a place where a violation is unambiguous.</p>
<p>Traffic that crosses a boundary in a direction your design forbids is not an anomaly requiring interpretation — it is a policy violation, which makes it a high-precision alert. Specifically worth alerting on:</p>
<ul>
<li>Any connection from the DMZ inward, per module 10's rule.</li>
<li>Any connection to the management network from outside the administrative segment.</li>
<li>Any workstation-to-workstation administrative protocol traffic, per module 24.</li>
<li>Any connection to backup infrastructure from a production credential context.</li>
<li>Any OT-to-corporate or corporate-to-OT traffic outside the defined paths.</li>
</ul>
<p>These are the cheapest high-fidelity detections available, and they are available only to organisations that actually segmented. That is a reasonable argument to make when segmentation is being deferred: it is a detection investment as well as a containment one.</p>

<div class="callout warn">
<h4>Egress filtering, which is the control most often missing</h4>
<p>Module 24 noted that most tunnelling requires an outbound connection. An environment permitting arbitrary outbound traffic has conceded the containment argument before it starts.</p>
<p>A defensible egress posture: servers reach only what they need, by explicit allowlist; workstations reach the internet through a proxy that logs; direct outbound DNS, and direct outbound traffic on unusual ports, are blocked; and anything unexpected is alerted rather than merely dropped — because a dropped connection attempt from inside is itself a finding.</p>
<p>The objection is always that allowlisting server egress is too much work. The answer is that server egress is far more stable than people assume: most servers talk to a handful of destinations, and a week of flow logs produces the allowlist for you.</p>
</div>

<h3>Operating network monitoring well</h3>
<ul>
<li><b>Know where your sensors are and what they miss.</b> A sensor at the perimeter sees nothing east-west; one in a data centre sees nothing from remote workers. Draw the coverage on the network diagram.</li>
<li><b>Verify the tap.</b> A mirror port that was reconfigured during a maintenance window and now carries nothing is module 32's silent failure in network form. Generate known traffic and confirm it appears.</li>
<li><b>Monitor your own sensors</b> for drop rates. A sensor dropping packets under load is silently incomplete.</li>
<li><b>Plan for volume honestly.</b> Full packet capture is expensive and rarely affordable at scale; structured protocol records plus flows cost a fraction and answer most questions. Capture full packets only at chokepoints, and only for a short rolling window.</li>
<li><b>Remember the remote worker.</b> Traffic from a laptop at home to a cloud service touches none of your network, which is why endpoint and identity telemetry have displaced network monitoring as the primary source in most organisations.</li>
</ul>

<div class="callout">
<h4>The honest summary of this module</h4>
<p>Network monitoring was once the primary defensive source and is now a supporting one, for two reasons: encryption removed payload visibility, and traffic stopped traversing networks you control.</p>
<p>What it retains is unique and worth keeping: flow volumes that establish exfiltration, DNS that names destinations, periodicity that reveals command and control, and boundary violations that are unambiguous by construction. Those four are not available from any other source.</p>
<p>So the correct posture is neither to abandon network monitoring nor to treat it as the centre. It is to build the four things it alone can do, and to put the primary detection effort at the endpoint and the identity provider, where the evidence now lives.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm34q1', type: 'mcq',
        stem: 'What is the essential difference between deploying an IDS and an IPS?',
        options: [
          { t: 'Consequence — an IPS false positive is an outage, because it sits inline and drops', correct: true, why: 'Capability is largely shared. Position in the traffic path is what changes the cost of being wrong.' },
          { t: 'An IPS can inspect encrypted traffic and an IDS cannot', why: 'Both face the same encryption limitation.' },
          { t: 'An IDS uses signatures and an IPS uses anomaly detection', why: 'Both use either approach.' },
          { t: 'An IPS requires full packet capture and an IDS does not', why: 'Neither requires it.' }
        ],
        explain: 'Deploy detection first, tune for weeks, measure precision per rule, and promote only measured rules to blocking.'
      },
      {
        id: 'm34q2', type: 'mcq',
        stem: 'Why does enabling a vendor\'s full ruleset in blocking mode on day one damage the capability long-term?',
        options: [
          { t: 'It causes an outage, the organisation disables blocking entirely, and the capability becomes politically dead for years', correct: true, why: 'Going slowly is not caution — it is the only route to a blocking deployment that survives contact with the business.' },
          { t: 'Vendor rulesets are not compatible with blocking mode', why: 'They support it; the problem is untuned precision.' },
          { t: 'Blocking mode requires a licence upgrade in most products', why: 'A commercial detail, not the structural problem.' },
          { t: 'The ruleset will exceed the device\'s throughput capacity', why: 'A capacity concern and secondary to the false positive outage.' }
        ],
        explain: 'Module 33 made the same point about endpoint prevention mode: measure precision before enabling blocking on a rule.'
      },
      {
        id: 'm34q3', type: 'multi',
        stem: 'What remains visible in encrypted traffic without decryption? Select all that apply.',
        options: [
          { t: 'Flow volume, direction and duration', correct: true, why: 'Sufficient to establish exfiltration volume and timing.' },
          { t: 'The DNS query that preceded the connection', correct: true, why: 'It names the destination even when the session does not.' },
          { t: 'Client software characteristics from how it negotiates the session', correct: true, why: 'Distinctive enough to identify unexpected clients on a host that should run only one browser.' },
          { t: 'The HTTP request path and parameters', why: 'Inside the encrypted session. The requested server name is visible; the path is not.' }
        ],
        explain: 'Certificate details and timing patterns complete the set, and timing is where beaconing lives.'
      },
      {
        id: 'm34q4', type: 'mcq',
        stem: 'Why is beaconing detection described as the most valuable network detection?',
        options: [
          { t: 'Command and control requires periodic check-in, periodicity is unusual in human traffic, and it survives encryption because it is a timing property', correct: true, why: 'It is also cheap to compute from flow records alone — no decryption, no agent, no signature.' },
          { t: 'Because it identifies the specific malware family in use', why: 'It identifies the behaviour, not the family.' },
          { t: 'Because jitter cannot be added to command and control intervals', why: 'Jitter is routinely added; jittered traffic is still far more regular than genuine browsing.' },
          { t: 'Because it requires full packet capture, which is highly reliable', why: 'It requires only flow records, which is part of why it is valuable.' }
        ],
        explain: 'The detection measures regularity rather than matching an exact interval, which is why jitter helps the adversary less than expected.'
      },
      {
        id: 'm34q5', type: 'mcq',
        stem: 'What is the honest trade-off on inline TLS decryption?',
        options: [
          { t: 'Payload visibility at the cost of an extremely attractive target holding all keys, broken certificate pinning, privacy and legal obligations, and performance', correct: true, why: 'The defensible position is selective decryption where risk justifies it, with metadata, DNS and endpoint telemetry elsewhere.' },
          { t: 'There is no trade-off; decryption is strictly better visibility', why: 'It introduces a high-value target and real legal and operational costs.' },
          { t: 'It is prohibited by privacy law in all jurisdictions', why: 'It is constrained rather than prohibited, with categories commonly excluded by policy.' },
          { t: 'It is unnecessary because endpoint agents cannot see plaintext', why: 'Endpoints see plaintext by definition, which is why they are the better answer to what was in a session.' }
        ],
        explain: 'The endpoint is the better source for session content; the network is the better source for volume, timing and destination.'
      },
      {
        id: 'm34q6', type: 'multi',
        stem: 'Which DNS controls make DNS logging meaningful rather than advisory? Select all that apply.',
        options: [
          { t: 'Forcing resolution through controlled resolvers and blocking direct outbound DNS elsewhere', correct: true, why: 'Without this, clients bypass the resolver and the logging covers only the compliant traffic.' },
          { t: 'Controlling or blocking encrypted DNS to external providers', correct: true, why: 'A client resolving over HTTPS to an external provider removes your visibility entirely.' },
          { t: 'Alerting on newly registered and newly seen domains', correct: true, why: 'Correlates strongly with phishing and command and control infrastructure.' },
          { t: 'Disabling DNS caching on clients to ensure every lookup is logged', why: 'Harms performance substantially for marginal logging gain, and resolver-side logging already captures the queries that matter.' }
        ],
        explain: 'Tunnelling shows as high query volume to one domain, long names, high subdomain entropy and unusual record types.'
      },
      {
        id: 'm34q7', type: 'fill',
        stem: 'Which network control, frequently missing, prevents a compromised internal host from establishing an outbound tunnel?',
        accept: ['egress\\s*filter', 'egress\\s*control', 'egress', 'outbound\\s*filter'],
        answerShown: 'Egress filtering',
        placeholder: 'two words',
        explain: 'Server egress is more stable than people assume — a week of flow logs produces the allowlist for you.'
      },
      {
        id: 'm34q8', type: 'mcq',
        stem: 'Why are segmentation boundary violations unusually high-precision alerts?',
        options: [
          { t: 'Traffic crossing a boundary in a forbidden direction is a policy violation rather than an anomaly requiring interpretation', correct: true, why: 'There is nothing to judge: the design says it should not happen. These are available only to organisations that actually segmented.' },
          { t: 'Because boundary traffic is always encrypted and therefore distinctive', why: 'Encryption is irrelevant to the policy question.' },
          { t: 'Because firewalls log boundary traffic in more detail', why: 'Logging detail varies and is not why precision is high.' },
          { t: 'Because such traffic is rare enough that volume alone is a signal', why: 'Rarity helps; the precision comes from it being forbidden by design.' }
        ],
        explain: 'This is a reasonable argument when segmentation is deferred: it is a detection investment as well as a containment one.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build beaconing detection from flow data',
    html: `
<h3>Part 1 — Capture structured records</h3>
<p>On your lab network, deploy a protocol analyser that writes structured logs rather than alerts. Generate ordinary traffic and read the records: connections, DNS queries, TLS handshakes.</p>
<p>Note what the records contain that an alert would not. This is module 30's argument applied to the network.</p>

<h3>Part 2 — Simulate a beacon</h3>
<p>Write a script that connects to a host you control every 60 seconds with a small payload, and let it run. Then add jitter — a random 20% variation — and let that run too.</p>
<p>Both are your own traffic between your own machines, which is the only place to do this.</p>

<h3>Part 3 — Detect it</h3>
<p>From the flow records alone, compute for each source-destination pair: the number of connections, the mean interval, the standard deviation of the interval, and the ratio of bytes received to connections made.</p>
<p>Then find your beacon in the output, and find it again in the jittered version. Note how much the jitter actually changed the regularity measure — less than you expect, which is the lesson.</p>

<h3>Part 4 — Establish the false positive floor</h3>
<p>Run the same analysis over your normal traffic. You will find legitimate periodic connections: update checks, telemetry, monitoring agents, mail polling.</p>
<p>Those are the false positives. Write the exclusions narrowly — by destination, not by pattern — and document them, per module 31. The remaining alert volume is your rule's real precision.</p>

<h3>Part 5 — Verify the tap</h3>
<p>Generate a distinctive packet and confirm it appears in your sensor's records. Then deliberately break the mirror configuration and confirm that nothing alerts you to the absence.</p>
<p>Build the check that would have: known traffic generated on a schedule, with an alert if it does not appear. This is module 32's continuous validation, applied to network collection.</p>

<h3>Part 6 — Draw the coverage</h3>
<p>On a diagram of your lab, or of a network you know, mark where sensors sit and shade everything they do not see. Then add the remote worker case: a laptop at home reaching a cloud service, which touches none of it.</p>
<p>That shaded area is the argument for why endpoint and identity telemetry became primary, and it is worth being able to draw from memory.</p>
`
  }
};
