export default {
  id: 'm39',
  title: 'Incident response',
  intro: 'Incident response is decision-making under uncertainty with a clock running. The technical work is the easy part; the structure around it is what determines whether the response helps.',
  lessons: [
    {
      id: 'l1',
      title: 'The lifecycle, and where it actually goes wrong',
      html: `
<h2>The lifecycle, and where it actually goes wrong</h2>
<p>The NIST SP 800-61 lifecycle is the standard structure, and knowing where each phase fails in practice is more useful than knowing the names.</p>

<table>
<thead><tr><th>Phase</th><th>Contains</th><th>Where it fails</th></tr></thead>
<tbody>
<tr><td><b>Preparation</b></td><td>Plans, tooling, telemetry, training, contacts</td><td>Everything. Most response failures are preparation failures discovered late</td></tr>
<tr><td><b>Detection and analysis</b></td><td>Identifying and scoping the incident</td><td>Scope is established too narrowly, and the response addresses part of it</td></tr>
<tr><td><b>Containment, eradication, recovery</b></td><td>Stopping it, removing it, restoring</td><td>Containment before scope; eradication before the access route is known</td></tr>
<tr><td><b>Post-incident activity</b></td><td>Lessons learned, improvements</td><td>Skipped, or produces findings nobody actions</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>The single most common structural error</h4>
<p><b>Eradicating before the initial access route is known.</b> The team removes the malware, resets the credentials, rebuilds the host — and the adversary returns within days through the same route, which nobody identified.</p>
<p>This is why module 38 named the initial access question as the one that matters most and is most often unanswered. The discipline is to resist the pressure to declare it finished until you can say how they got in, or can state explicitly that you could not establish it and what that means for the risk of recurrence.</p>
</div>

<h3>Preparation, which is where responses are won</h3>
<p>Everything that makes a response work is decided before it starts:</p>
<ul>
<li><b>Telemetry and retention,</b> from module 30. You cannot investigate what was not recorded, and you cannot scope beyond your retention.</li>
<li><b>Asset inventory,</b> from module 12, so that "which systems are affected" is answerable.</li>
<li><b>Tested backups,</b> from module 12, with a measured restore time rather than an assumed one.</li>
<li><b>Contacts</b> — technical, legal, communications, executive, external responders, insurer, regulator — with out-of-hours numbers that have been tested.</li>
<li><b>Authority,</b> explicitly: who can isolate a host, disable an account, take a service offline, or engage external help, and who can do so at 03:00 on a Sunday.</li>
<li><b>An out-of-band communication channel,</b> because if the environment is compromised the adversary may be reading the incident channel. This is frequently discovered during the incident, which is the worst time.</li>
<li><b>Rehearsal,</b> because a plan nobody has walked through is a document.</li>
</ul>

<div class="callout warn">
<h4>The authority question, tested</h4>
<p>Module 33 posed it for host isolation. It generalises: for each containment action, name the person who can authorise it and verify that someone on the out-of-hours rota holds that authority.</p>
<p>In many organisations the honest answer is that nobody on call can take a production service offline without waking an executive who does not answer. That delay is measured in hours and it is entirely avoidable, and discovering it in advance costs an afternoon.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Containment, and the order that matters',
      html: `
<h2>Containment, and the order that matters</h2>

<h3>Scope before containment</h3>
<p>The instinct is to contain immediately. Doing so before scope is established produces partial containment, which is worse than visible compromise: the adversary knows they were noticed, retains access through the footholds you did not find, and becomes harder to track.</p>
<p>So the sequence is a judgement, and the factors are:</p>
<ul>
<li><b>Is harm occurring now?</b> Encryption in progress, data leaving, credentials being taken. If yes, contain the harm immediately and scope in parallel.</li>
<li><b>Is this one foothold or several?</b> If you suspect several, containing one alerts the adversary and costs you the others.</li>
<li><b>Can you monitor safely while scoping?</b> If your visibility is poor, waiting is not observation — it is hoping.</li>
<li><b>What is the cost of the containment action itself?</b> Taking a production service offline has a known cost; the compromise has an uncertain one.</li>
</ul>
<p>Module 33's isolate-or-watch decision, generalised to the whole incident. It belongs to someone with authority to accept the consequence, and the criteria should be agreed in preparation rather than argued during.</p>

<div class="callout warn">
<h4>The order within containment</h4>
<p>Module 19 and module 26 both established this for credentials, and it generalises:</p>
<ol>
<li><b>Stop active access first</b> — revoke sessions and tokens, isolate hosts. This is what ends current harm and destroys nothing.</li>
<li><b>Then prevent re-entry</b> — reset credentials, disable accounts, close the access route.</li>
<li><b>Then remove persistence</b> — authenticators, application grants, scheduled tasks, services, keys. These survive both of the above, which is why they come after and must not be forgotten.</li>
<li><b>Then eradicate and recover.</b></li>
</ol>
<p>Doing this in the intuitive order — reset the password first — leaves live sessions running while you work. The reason this specific error recurs is that resetting a password feels decisive and revoking sessions feels administrative, and the feeling is exactly backwards.</p>
</div>

<h3>Containment strategies</h3>
<ul>
<li><b>Network isolation</b> of affected hosts, retaining investigative access.</li>
<li><b>Account disablement and session revocation,</b> in that order and not that order alone.</li>
<li><b>Segmentation tightening,</b> temporarily blocking paths between zones — effective where segmentation exists, which is module 10's argument again.</li>
<li><b>Service suspension,</b> which is the highest-cost option and sometimes correct.</li>
<li><b>Credential rotation at scale,</b> which is slow, disruptive and necessary where directory credential material was accessible.</li>
<li><b>Blocking at egress,</b> which stops exfiltration and command and control, and which module 24 noted requires the egress control to exist.</li>
</ul>

<h3>Eradication and recovery</h3>
<ul>
<li><b>Rebuild rather than clean,</b> where the compromise involved code execution with privilege. You cannot prove a host is clean; you can prove a rebuilt host started clean.</li>
<li><b>Restore from a known-good point,</b> which requires knowing when the compromise began — the question module 38 identified as hardest.</li>
<li><b>Close the access route,</b> verified, before returning anything to service.</li>
<li><b>Rotate everything the adversary could have reached,</b> on the capability-to-assumption basis from module 37.</li>
<li><b>Stage the return to service,</b> with enhanced monitoring on the restored systems, because the most common time to discover an incomplete eradication is immediately after recovery.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Communication, decisions and the review',
      html: `
<h2>Communication, decisions and the review</h2>

<h3>Roles, because unassigned work is undone</h3>
<ul>
<li><b>Incident commander</b> — makes decisions, owns the timeline, and does not do technical work. An organisation whose best engineer is also the commander has neither.</li>
<li><b>Technical lead</b> — directs the investigation and containment.</li>
<li><b>Scribe</b> — records decisions, times and rationale contemporaneously. The most undervalued role, and the one whose absence makes the post-incident review guesswork.</li>
<li><b>Communications</b> — internal and external messaging.</li>
<li><b>Legal and compliance</b> — notification obligations, evidence handling, regulatory engagement.</li>
<li><b>Executive liaison</b> — insulates the response from executive interruption, which is a genuine and significant function.</li>
</ul>

<div class="callout">
<h4>The decision log</h4>
<p>Record every significant decision with the time, the options considered, what was chosen, the reasoning, and the information available at the time. That last clause is what makes it useful: decisions look obvious in hindsight and were made with less information.</p>
<p>It serves three purposes. During the incident it prevents the same question being relitigated every time someone joins. Afterwards it allows an honest review of decision quality rather than outcome quality — a sound decision can have a poor outcome and should not be criticised as though it were a mistake. And where there is a regulatory or legal dimension, it is the record of diligence.</p>
</div>

<h3>Notification, which is a legal question with a technical dependency</h3>
<p>Module 11 covered the obligations: 72 hours under GDPR from awareness, 3×24 hours under Indonesia's PDP Law to both the regulator and the data subject, with sector-specific rules on top.</p>
<p>The technical dependency is scope. You cannot notify accurately without knowing what was accessed, and when the logs do not establish it you must either assume the worst case or state the uncertainty — which is module 38's third confidence category, now with a legal consequence attached.</p>
<p>Three practical points: the clock starts at awareness rather than at confirmation; partial notification with follow-up is expected and acceptable; and the decision to notify is legal counsel's with technical input, not the security team's alone. Knowing where that boundary sits before an incident avoids a serious error.</p>

<div class="callout warn">
<h4>Communication under pressure</h4>
<ul>
<li><b>Use the out-of-band channel</b> if the environment may be compromised. Assume the incident channel is being read until you have established otherwise.</li>
<li><b>Say what is known, what is not, and when you will next update.</b> The third element is what prevents repeated interruption.</li>
<li><b>Do not speculate externally.</b> An early public statement that proves wrong is worse than a later accurate one, and it will be quoted back indefinitely.</li>
<li><b>Expect, and resist, pressure to declare resolution early.</b> "Is it over?" is asked continuously and the honest answer is frequently "we do not yet know".</li>
</ul>
</div>

<h3>The post-incident review</h3>
<p>The phase most often skipped, and the one that converts an incident into improvement.</p>
<ul>
<li><b>Blameless.</b> Not because individuals never err, but because a review that assigns blame produces concealment in the next incident, and concealment is far more expensive than any single mistake.</li>
<li><b>Timeline of the incident and of the response,</b> separately. How long from compromise to detection, from detection to containment, from containment to recovery. Those three intervals are the measurement.</li>
<li><b>What worked.</b> Genuinely — controls that functioned, detections that fired, decisions that were right.</li>
<li><b>What did not, as findings with owners and dates.</b> A review producing twenty observations and no owners produces nothing.</li>
<li><b>The detection question:</b> what would have caught this earlier, and do we now have it? This is the input to module 32.</li>
<li><b>The preparation question:</b> what did we wish we had? Telemetry, authority, contacts, backups, rehearsal.</li>
</ul>
<p>Then — and this is the step that distinguishes organisations that improve — <b>track the findings to completion</b> and review them at the next incident. A post-incident review whose findings are still open when the next incident occurs has told you something important about the organisation.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm39q1', type: 'mcq',
        stem: 'What is the most common structural error in incident response?',
        options: [
          { t: 'Eradicating before the initial access route is known, so the adversary returns through the same route', correct: true, why: 'The team removes the malware and rebuilds the host, and nobody identified how they got in. Module 38 named this as the question most often unanswered.' },
          { t: 'Containing too aggressively and causing an outage', why: 'A real cost and a judgement rather than a structural error.' },
          { t: 'Failing to notify regulators within the required window', why: 'Serious and downstream of the scoping problem.' },
          { t: 'Engaging external responders too late', why: 'Common and not the defining structural failure.' }
        ],
        explain: 'Resist declaring it finished until you can say how they got in, or can state explicitly that you could not establish it.'
      },
      {
        id: 'm39q2', type: 'order',
        stem: 'Put the containment actions in the order that actually ends an attacker\'s access.',
        items: [
          'Stop active access — revoke sessions and tokens, isolate hosts',
          'Prevent re-entry — reset credentials, disable accounts, close the route',
          'Remove persistence — authenticators, application grants, tasks, services, keys',
          'Eradicate and recover'
        ],
        explain: 'Resetting the password first leaves live sessions running. Resetting feels decisive and revoking feels administrative, and the feeling is backwards.'
      },
      {
        id: 'm39q3', type: 'mcq',
        stem: 'Why is containing before establishing scope sometimes worse than visible compromise?',
        options: [
          { t: 'Partial containment alerts the adversary while leaving the footholds you did not find, and makes them harder to track', correct: true, why: 'If you suspect several footholds, containing one costs you the others. The decision belongs to someone who can accept the consequence.' },
          { t: 'Because containment actions cannot be reversed', why: 'Isolation and session revocation are both reversible.' },
          { t: 'Because containment always causes an outage', why: 'Isolation of a single host frequently does not.' },
          { t: 'Because regulators require scope before any containment', why: 'No such requirement exists; stopping harm takes priority.' }
        ],
        explain: 'If harm is occurring now, contain the harm immediately and scope in parallel. If visibility is poor, waiting is hoping rather than observing.'
      },
      {
        id: 'm39q4', type: 'mcq',
        stem: 'Why rebuild rather than clean a host that was compromised with privileged code execution?',
        options: [
          { t: 'You cannot prove a host is clean; you can prove a rebuilt host started clean', correct: true, why: 'The asymmetry is the whole argument. Cleaning requires knowing everything that was changed.' },
          { t: 'Because cleaning tools are unreliable', why: 'Reliability varies and is not the structural reason.' },
          { t: 'Because rebuilding is faster than cleaning', why: 'Frequently slower, and still correct.' },
          { t: 'Because compliance frameworks mandate rebuilding', why: 'Not a general requirement.' }
        ],
        explain: 'Restoring also requires knowing when the compromise began, which module 38 identified as the hardest question.'
      },
      {
        id: 'm39q5', type: 'mcq',
        stem: 'Which incident response role is most undervalued, and what does its absence cost?',
        options: [
          { t: 'The scribe — without contemporaneous records, the post-incident review is guesswork', correct: true, why: 'Decisions look obvious in hindsight and were made with less information; only a contemporaneous record preserves what was known at the time.' },
          { t: 'The executive liaison', why: 'Genuinely important — insulating the response from interruption — and more often recognised.' },
          { t: 'The communications lead', why: 'Usually resourced, because the consequences of poor external messaging are visible.' },
          { t: 'The technical lead', why: 'Never omitted; it is the role everyone assumes.' }
        ],
        explain: 'The incident commander should also not be doing technical work — an organisation whose best engineer is also commander has neither.'
      },
      {
        id: 'm39q6', type: 'multi',
        stem: 'What must preparation establish before an incident? Select all that apply.',
        options: [
          { t: 'Who can authorise each containment action, and whether someone on the out-of-hours rota holds that authority', correct: true, why: 'In many organisations nobody on call can take a service offline without waking an unreachable executive. That delay is avoidable.' },
          { t: 'An out-of-band communication channel', correct: true, why: 'If the environment is compromised the adversary may be reading the incident channel — a thing frequently discovered during the incident.' },
          { t: 'A measured rather than assumed restore time for backups', correct: true, why: 'Module 12\'s question: when did we last restore a complete service, and how long did it take?' },
          { t: 'A pre-agreed public statement for media enquiries', why: 'Useful to prepare and not a precondition for responding effectively.' }
        ],
        explain: 'Most response failures are preparation failures discovered late.'
      },
      {
        id: 'm39q7', type: 'mcq',
        stem: 'Who makes the decision to notify a regulator of a breach?',
        options: [
          { t: 'Legal counsel, with technical input on scope — not the security team alone', correct: true, why: 'Knowing where that boundary sits before an incident avoids a serious error in either direction.' },
          { t: 'The incident commander, as the decision owner during an incident', why: 'They own operational decisions; notification is a legal determination.' },
          { t: 'The security team, since they hold the technical facts', why: 'They supply the facts and do not make the legal call.' },
          { t: 'The executive sponsor, as the accountable officer', why: 'They may approve it; the determination requires legal analysis.' }
        ],
        explain: 'The clock starts at awareness, not at confirmation, and partial notification with follow-up is expected.'
      },
      {
        id: 'm39q8', type: 'mcq',
        stem: 'Why must a post-incident review be blameless?',
        options: [
          { t: 'A review that assigns blame produces concealment in the next incident, which is far more expensive than any single mistake', correct: true, why: 'The purpose is improvement, and improvement depends on people reporting what actually happened.' },
          { t: 'Because individuals are never responsible for incidents', why: 'Sometimes they are. Blamelessness is about the review\'s effect, not about denying causation.' },
          { t: 'Because employment law prohibits attributing fault in such reviews', why: 'No such general prohibition exists.' },
          { t: 'Because blame slows the review process', why: 'A secondary effect rather than the reason.' }
        ],
        explain: 'Track the findings to completion. A review whose findings are still open at the next incident has told you something about the organisation.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: write the plan and run the tabletop',
    html: `
<h3>Part 1 — Answer the preparation questions</h3>
<p>For an organisation you know, or your own environment, answer each honestly in writing:</p>
<ul>
<li>Who can isolate a host, disable an account, take a service offline, engage external responders? Can anyone on the out-of-hours rota do each?</li>
<li>What is the out-of-band communication channel, and has it ever been used?</li>
<li>How long would a complete restore take, measured rather than assumed?</li>
<li>What is the log retention per source, and what is the oldest period you could reconstruct?</li>
<li>Who are the legal, insurance and regulatory contacts, and have the numbers been tested?</li>
</ul>
<p>The unanswerable ones are your preparation findings, and each is cheaper to fix now than during an incident.</p>

<h3>Part 2 — Write one playbook properly</h3>
<p>Choose a scenario — compromised credential, ransomware on one host, data exposed in a public bucket — and write the playbook: what not to do at the top, the roles, the first ten minutes, the decision points with criteria, the containment order, the notification trigger, and the contacts.</p>
<p>Keep it to two pages. A longer document is not read at 03:00.</p>

<h3>Part 3 — Run a tabletop</h3>
<p>Walk the scenario with at least one other person, in real time, using only the playbook. Inject a complication halfway — the backup is older than you thought, or the account owner is unreachable, or a journalist calls.</p>
<p>Record every point where the playbook did not answer the question. Those gaps are the output, and they are what the exercise exists to find.</p>

<h3>Part 4 — The decision log</h3>
<p>During the tabletop, keep a decision log: time, options considered, choice, reasoning, information available. Then review it afterwards and assess decision quality separately from outcome quality.</p>
<p>That separation is a discipline worth practising, because in a real incident a sound decision with a poor outcome will be criticised as a mistake unless the record shows otherwise.</p>

<h3>Part 5 — Use the simulations</h3>
<p>The incident simulations in this site put you under a running clock with a rising consequence meter and no undo, which is the part a tabletop cannot reproduce. Run one, then compare how your decisions differed from the ones you made with time to think.</p>
<p>The difference between the two is the thing this module is really about, and module 40 raises the stakes further.</p>
`
  }
};
