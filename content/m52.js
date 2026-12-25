export default {
  id: 'm52',
  title: 'Capstone',
  intro: 'One environment, built by you, attacked by you, detected by you, responded to by you, and reported on by you. Everything in the preceding 51 modules, in sequence, against a single target.',
  lessons: [
    {
      id: 'l1',
      title: 'The brief',
      html: `
<h2>The brief</h2>
<p>You will build a small environment, assess it, instrument it, attack it again, detect the attack, respond to the incident and write both reports. The whole project takes between twenty and forty hours and produces the two artefacts that demonstrate capability better than any certificate: an assessment report and a detection coverage statement.</p>

<h3>The environment</h3>
<p>Build it in your own lab, on the isolated network from module 13. The minimum:</p>
<ul>
<li><b>A web application</b> you write, with authentication, at least two user roles, object references in URLs, a file upload, and a database. Write it with the vulnerabilities from phase 2 present — deliberately, because you need to find them.</li>
<li><b>A Linux server</b> hosting it, with at least one privilege escalation condition from module 25 present.</li>
<li><b>A second host</b> reachable from the first, with a credential reuse condition from module 24.</li>
<li><b>Central logging,</b> from module 30, receiving from both hosts and the application.</li>
<li><b>Optionally</b> — an identity component, a container deployment, or an LLM feature, if you want to exercise phases 4's material.</li>
</ul>
<p>Build the application badly on purpose and write down what you built in. You will attempt to find it all later without consulting that list, and the comparison is the point: a vulnerability you planted and failed to find is the most informative result in the whole exercise.</p>

<div class="callout bad">
<h4>Scope, for the last time</h4>
<p>Everything in this capstone runs on hardware you own, on an isolated network with no route to anything else. Module 13's rule has applied to every module since and applies here: there are no exceptions, and if you find yourself reasoning toward one, that reasoning is the thing to stop.</p>
<p>Verify the isolation before you start, as you did in module 13. You are about to deliberately deploy a vulnerable application and then attack it.</p>
</div>

<h3>The sequence</h3>
<ol>
<li><b>Build and document</b> the environment. Keep the planted-vulnerability list sealed.</li>
<li><b>Threat model it,</b> per module 7, before you test. Predict what you will find.</li>
<li><b>Assess it</b> as an authorised engagement: recon, enumeration, the full phase 2 method, with notes and a timestamped activity log.</li>
<li><b>Write the assessment report,</b> per module 28, before looking at your planted list.</li>
<li><b>Compare</b> against the planted list and the threat model. Record what you missed and why.</li>
<li><b>Instrument</b> the environment: telemetry, detections, per modules 30 to 33.</li>
<li><b>Attack it again,</b> performing the same techniques, and record what fired.</li>
<li><b>Respond</b> to one of them as an incident, per module 39, with forensics per module 38.</li>
<li><b>Write the detection coverage statement</b> and the post-incident review.</li>
</ol>
`
    },
    {
      id: 'l2',
      title: 'What each phase must produce',
      html: `
<h2>What each phase must produce</h2>

<h3>Phase 1 artefacts — design</h3>
<ul>
<li><b>A data flow diagram</b> with trust boundaries, per module 7.</li>
<li><b>A STRIDE analysis</b> of every boundary crossing, with the threats ranked on likelihood and impact and a one-line rationale each.</li>
<li><b>An assumptions list,</b> marked verified or unverified. This is the artefact module 7 said is often more valuable than the threat list, and the capstone is where you find out whether that is true.</li>
<li><b>A control classification grid,</b> per module 1, showing the shape of what you built.</li>
</ul>

<h3>Phase 2 artefacts — the assessment</h3>
<ul>
<li><b>The four recon lists</b> from module 14: hosts, services, identities, third parties.</li>
<li><b>Enumeration output</b> with the ground-truth comparison from module 15's practical — what the scan inferred against what is actually true.</li>
<li><b>The access control matrix,</b> fully populated, including the cells that correctly denied you. Module 18, and this will be the largest single piece of work.</li>
<li><b>A findings list</b> in module 28's structure, ranked against each other with justifications.</li>
<li><b>The assessment report:</b> executive summary, ranked findings, methodology, coverage statement, positive observations, artefacts created and removed.</li>
<li><b>The comparison document:</b> planted vulnerabilities found, planted vulnerabilities missed and why, and unplanted vulnerabilities discovered. That third category will exist, and it is the most interesting one.</li>
</ul>

<div class="callout warn">
<h4>Write the report before you look at the list</h4>
<p>The discipline matters. If you check the planted list first, the report becomes a verification exercise and you learn nothing about your own coverage.</p>
<p>Writing it blind and then comparing is how you discover which categories you systematically miss — and everybody has some. The usual answers are business logic, the second-order cases, and anything requiring two steps to recognise.</p>
</div>

<h3>Phase 3 artefacts — the defence</h3>
<ul>
<li><b>A telemetry inventory,</b> per module 30: what is collected, from where, with what retention, and the coverage statement naming where you would not see an intrusion.</li>
<li><b>A detection library,</b> each rule taken through module 32's nine-step lifecycle with its tested precision recorded.</li>
<li><b>A purple team result table,</b> per module 42: technique, implementation tested, outcome in the four categories, time to detect, and the variant pass result.</li>
<li><b>One hunt,</b> per module 36, with the negative recorded in the defensible format.</li>
<li><b>An incident response record:</b> decision log, timeline, forensic findings in three confidence levels, containment actions in order, and the post-incident review with findings and owners.</li>
</ul>

<h3>Phase 4 artefacts — if you include them</h3>
<ul>
<li>A cloud or container configuration review, per modules 43 and 44, including the guardrail you set and the attempt to violate it.</li>
<li>A pipeline review answering module 45's question: who can cause code to execute with production credentials?</li>
<li>An AI component assessment, per module 49, with the test library and the rates.</li>
<li>A cryptographic inventory, per module 51, with the data lifetime column populated.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Grading yourself honestly',
      html: `
<h2>Grading yourself honestly</h2>
<p>The capstone has no external assessor, which means the grading is yours and the temptation to be generous is real. These criteria are written to make that harder.</p>

<h3>The assessment, graded</h3>
<ul>
<li><b>Coverage.</b> What proportion of planted vulnerabilities did you find? Below 70% is a methodology problem, not bad luck — identify which category you missed and whether your method had a step that would have caught it.</li>
<li><b>Unplanted findings.</b> Did you find anything you did not plant? If not, you tested against your own expectations rather than against the system, which is the single most common weakness in self-directed assessment.</li>
<li><b>Severity ranking.</b> Re-read your ranking a week later. Would you order it the same way? Where you would not, what changed — new information, or the absence of the pressure to rank at all?</li>
<li><b>Report quality.</b> Give the report to someone else and ask them to reproduce one finding from your steps alone. Where they cannot, that is the finding quality measure from module 28.</li>
<li><b>Coverage statement honesty.</b> Does it name what you did not test? Would a reader relying on it be misled about anything?</li>
</ul>

<h3>The defence, graded</h3>
<ul>
<li><b>Detection recall.</b> Of the techniques you performed, what proportion produced an alert? What proportion produced a log entry with no alert — module 42's most valuable category, because it is a query away?</li>
<li><b>Variant resistance.</b> How many of your detections survived the variant pass? A rule that failed to the first rename was anchored on an artefact, per module 32.</li>
<li><b>Time to detect,</b> including pipeline latency. A perfect rule on a buffered source detects late.</li>
<li><b>Telemetry honesty.</b> Does your coverage statement name the hosts and activities where you would see nothing?</li>
<li><b>Response order.</b> In the incident, did you scope before containing? Did you revoke sessions before resetting credentials? Did you check for added persistence before investigating? Those three orderings are the ones modules 19, 39 and 41 all emphasised, and getting one wrong under self-imposed pressure is the normal outcome.</li>
</ul>

<div class="callout">
<h4>The three questions that matter most</h4>
<p><b>What did you plant and fail to find?</b> That category is your blind spot, and knowing it is worth more than the findings you did make. Write it down and watch for it.</p>
<p><b>What did you detect only because you knew it was coming?</b> Be honest. A detection that fired because you were watching the right screen at the right moment is not a detection, and purple teaming's value depends on this distinction.</p>
<p><b>What would you do differently with the same time again?</b> Not "with more time" — with the same time. That answer is the one that transfers to a real engagement, where the constraint is always time.</p>
</div>

<h3>After the capstone</h3>
<p>Two things are worth doing with the output:</p>
<p><b>Keep the artefacts.</b> The assessment report and the detection coverage statement are portfolio pieces, and they demonstrate judgement rather than knowledge — which is what separates a candidate who has read about this work from one who has done it. Redact nothing because there is nothing to redact: the environment was yours.</p>
<p><b>Then rebuild it differently.</b> Change the application, plant different vulnerabilities, and run it again. The second pass is faster and finds more, and the difference between the first and second is a measurement of what you actually learned rather than what you covered.</p>

<div class="callout warn">
<h4>The last thing</h4>
<p>Fifty-two modules have ended with the same boundary, and it is worth stating once more at the end rather than only at the beginning: everything you now know is indistinguishable, in operation, from what an attacker knows. The only difference is authorisation, it is always in writing, and the reasoning that produces an exception is always available and always wrong.</p>
<p>That is not a disclaimer. It is the professional standard, and it is the thing the whole curriculum has been building alongside the technical content.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm52q1', type: 'mcq',
        stem: 'Why must the assessment report be written before consulting the planted-vulnerability list?',
        options: [
          { t: 'Otherwise the report becomes a verification exercise and you learn nothing about your own coverage', correct: true, why: 'Writing blind and then comparing is how you discover which categories you systematically miss — and everybody has some.' },
          { t: 'Because the planted list may be incomplete', why: 'It may be, and that is why unplanted findings are a separate grading criterion.' },
          { t: 'Because reports must be written within a fixed time of testing', why: 'No such constraint applies.' },
          { t: 'Because consulting the list would invalidate the coverage statement', why: 'The coverage statement describes what you tested, which is unaffected.' }
        ],
        explain: 'The usual systematic misses are business logic, second-order cases, and anything requiring two steps to recognise.'
      },
      {
        id: 'm52q2', type: 'mcq',
        stem: 'You found no vulnerabilities other than the ones you planted. What does that indicate?',
        options: [
          { t: 'You tested against your own expectations rather than against the system', correct: true, why: 'The single most common weakness in self-directed assessment. A real system always contains something the builder did not intend.' },
          { t: 'The environment was built securely apart from the planted issues', why: 'Very unlikely in any system written quickly, and the inference is the wrong way round.' },
          { t: 'The methodology was efficient and well-targeted', why: 'It was targeted at what you already knew, which is the problem.' },
          { t: 'The planted vulnerabilities were comprehensive enough to mask others', why: 'Planted issues do not conceal unplanted ones.' }
        ],
        explain: 'Enumerate until you are bored and then continue — module 13\'s discipline, and this is the result that tells you whether you applied it.'
      },
      {
        id: 'm52q3', type: 'multi',
        stem: 'Which orderings should the capstone incident response test? Select all that apply.',
        options: [
          { t: 'Scope established before containment, where harm is not actively occurring', correct: true, why: 'Module 39: partial containment alerts the adversary while leaving the footholds you did not find.' },
          { t: 'Sessions and tokens revoked before credentials are reset', correct: true, why: 'Modules 19, 26 and 41: disabling an account does nothing to a live token.' },
          { t: 'Added persistence checked before investigating what was done', correct: true, why: 'Module 41: authenticators, grants and trust configuration survive every credential action.' },
          { t: 'Evidence destroyed before the host is returned to service', why: 'Evidence is preserved, not destroyed. Module 38\'s handling requirements apply throughout.' }
        ],
        explain: 'Getting one of the three wrong under self-imposed pressure is the normal outcome, which is why doing it in a lab is worthwhile.'
      },
      {
        id: 'm52q4', type: 'mcq',
        stem: 'In the purple team pass, which outcome category is most valuable and why?',
        options: [
          { t: 'Logged but not alerted — the evidence exists and the detection is a query away', correct: true, why: 'Module 42: it converts a perceived tooling problem into a rule-writing problem, and most gaps fall here.' },
          { t: 'Prevented — the action was blocked outright', why: 'Good, and it teaches nothing about detection for that technique.' },
          { t: 'Not logged — no evidence at all', why: 'Important to record as a telemetry requirement, and a larger and slower fix.' },
          { t: 'Detected and alerted — the target state', why: 'The goal, and it produces no work item.' }
        ],
        explain: 'Then run the variant pass, because a technique detected in one implementation is partial coverage.'
      },
      {
        id: 'm52q5', type: 'mcq',
        stem: 'Which self-grading question is designed to be hardest to answer honestly?',
        options: [
          { t: 'What did you detect only because you knew it was coming?', correct: true, why: 'A detection that fired because you were watching the right screen at the right moment is not a detection, and purple teaming\'s value depends on the distinction.' },
          { t: 'What proportion of planted vulnerabilities did you find?', why: 'A number, uncomfortable and straightforward to compute.' },
          { t: 'How long did each detection take to fire?', why: 'Measurable from timestamps.' },
          { t: 'Which rules survived the variant pass?', why: 'Recorded directly in the result table.' }
        ],
        explain: 'The third hard question is what you would do differently with the same time again — not with more time, because time is always the constraint.'
      },
      {
        id: 'm52q6', type: 'order',
        stem: 'Put the capstone sequence in order.',
        items: [
          'Build and document the environment, keeping the planted-vulnerability list sealed',
          'Threat model it and predict what you will find',
          'Assess it as an authorised engagement, with notes and an activity log',
          'Write the assessment report before consulting the planted list',
          'Compare against the planted list and the threat model, recording what you missed',
          'Instrument the environment with telemetry and detections',
          'Attack it again and record what fired',
          'Respond to one technique as a full incident, with forensics',
          'Write the detection coverage statement and the post-incident review'
        ],
        explain: 'The threat model before testing is what lets you compare your predictions against your findings, which is a second measurement of judgement.'
      },
      {
        id: 'm52q7', type: 'mcq',
        stem: 'Why are the capstone artefacts stronger portfolio evidence than a certificate?',
        options: [
          { t: 'They demonstrate judgement — ranking, coverage honesty, remediation specificity — rather than knowledge', correct: true, why: 'A report that ranks findings against each other and states coverage honestly shows how you think, which is what employers cannot assess from an exam result.' },
          { t: 'Because certificates are not recognised by employers', why: 'Many are valued; the artefacts show something different rather than something better recognised.' },
          { t: 'Because they prove you performed real attacks', why: 'They were performed on your own lab, which is the point and not the value.' },
          { t: 'Because they can be submitted in place of a technical interview', why: 'They inform an interview rather than replacing it.' }
        ],
        explain: 'Redact nothing, because the environment was yours and there is nothing to redact.'
      },
      {
        id: 'm52q8', type: 'mcq',
        stem: 'What has every module in this curriculum shared as its boundary?',
        options: [
          { t: 'Authorisation, always in writing — and the reasoning that produces an exception is always available and always wrong', correct: true, why: 'Everything learned here is indistinguishable in operation from what an attacker knows. The only difference is authorisation, which is the professional standard rather than a disclaimer.' },
          { t: 'That techniques should only be used defensively', why: 'Offensive work is legitimate when authorised; the boundary is authorisation, not direction.' },
          { t: 'That findings must always be reported to the affected party', why: 'Good practice and not the boundary — reporting afterwards does not authorise the testing.' },
          { t: 'That tools must be used only in a laboratory environment', why: 'Authorised engagements happen in production. The constraint is written authorisation.' }
        ],
        explain: 'Module 13 established it, every module since has applied it, and it is the thing the curriculum has been building alongside the technical content.'
      }
    ]
  },

  practical: {
    title: 'The capstone project',
    html: `
<p>This is not an exercise accompanying a lesson. It is the project the whole curriculum has been building toward, and it takes between twenty and forty hours.</p>

<h3>Week 1 — Build and model</h3>
<ol>
<li>Verify your lab isolation, as in module 13.</li>
<li>Build the environment from lesson one. Write the application badly on purpose and keep a sealed list of what you planted.</li>
<li>Threat model it per module 7: data flow diagram with trust boundaries, STRIDE on every crossing, findings ranked with rationales, and the assumptions list.</li>
<li>Write your prediction: which five findings you expect the assessment to produce.</li>
</ol>

<h3>Week 2 — Assess</h3>
<ol start="5">
<li>Recon and enumeration, with the ground-truth comparison from module 15.</li>
<li>The full access control matrix from module 18. Budget most of your time here.</li>
<li>Injection, upload, API, output handling and configuration testing, per modules 17 to 22.</li>
<li>Host and credential work per modules 24 to 26, on your own hosts.</li>
<li>Write the assessment report per module 28, complete, before looking at anything.</li>
<li>Open the sealed list and write the comparison document.</li>
</ol>

<h3>Week 3 — Instrument and detect</h3>
<ol start="11">
<li>Central logging with the full field sets from module 30, and the honest coverage statement.</li>
<li>Detections for every technique you performed, each through module 32's lifecycle with measured precision.</li>
<li>Continuous validation for at least three of them.</li>
<li>One hunt per module 36, with the negative recorded defensibly.</li>
<li>The purple team pass per module 42, including the variant pass.</li>
</ol>

<h3>Week 4 — Respond and report</h3>
<ol start="16">
<li>Pick one technique, perform it, and respond as a full incident: decision log, scoping, containment in the correct order, forensics per module 38, eradication, recovery.</li>
<li>Write the forensic findings in three confidence levels, populating the unknown category honestly.</li>
<li>Write the post-incident review, blameless, with findings and owners.</li>
<li>Write the final detection coverage statement with all three qualifications from module 42.</li>
<li>Grade yourself against lesson three, and answer the three hard questions in writing.</li>
</ol>

<div class="callout">
<h4>Then do it again</h4>
<p>Rebuild with different vulnerabilities and run the whole thing a second time. The second pass is faster and finds more, and the difference between the two is a measurement of what you learned rather than what you covered.</p>
<p>That measurement is the only one in this curriculum that matters, and it is the only one you can take with you.</p>
</div>
`
  }
};
