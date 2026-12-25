export default {
  id: 'm46',
  title: 'Zero trust in practice',
  intro: 'Module 1 gave the principles and named where they are oversold. This module is about implementing them, and about being honest with a vendor who claims to sell them.',
  lessons: [
    {
      id: 'l1',
      title: 'What implementation actually requires',
      html: `
<h2>What implementation actually requires</h2>
<p>Zero trust is an architectural goal: stop treating network location as evidence of trustworthiness, verify explicitly on every request, grant least privilege, and assume breach. Nobody sells it in a box, and the implementation is mostly work you have already encountered in this curriculum.</p>

<h3>The components, and where each was covered</h3>
<table>
<thead><tr><th>Requirement</th><th>Means</th><th>Covered in</th></tr></thead>
<tbody>
<tr><td>Strong identity</td><td>Phishing-resistant MFA, no standing privilege, non-human identity inventory</td><td>Modules 5, 25</td></tr>
<tr><td>Device posture</td><td>Managed, compliant, measurable device state as an access input</td><td>Modules 12, 33</td></tr>
<tr><td>Per-request authorisation</td><td>Complete mediation, deny by default, policy at a single enforcement layer</td><td>Modules 10, 18</td></tr>
<tr><td>Microsegmentation</td><td>Policy per workload, enforced at host or orchestrator</td><td>Modules 10, 44</td></tr>
<tr><td>Encryption of internal traffic</td><td>Mutual TLS between services</td><td>Modules 4, 22</td></tr>
<tr><td>Comprehensive telemetry</td><td>Identity, endpoint, control plane, network</td><td>Modules 30, 31</td></tr>
<tr><td>Continuous evaluation</td><td>Re-checking conditions mid-session, not only at sign-in</td><td>Module 5</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Which is to say: zero trust is the sum of this curriculum</h4>
<p>There is no zero trust product because there is no single control. An organisation that has done the identity work, the segmentation work, the telemetry work and the authorisation work has implemented it, whatever it calls the result.</p>
<p>This is useful when a vendor presents a zero trust platform: ask which of the seven rows it addresses. The honest answer is usually one or two — commonly identity-aware access to applications, which is genuinely valuable and is not the architecture.</p>
</div>

<h3>A realistic sequence</h3>
<p>Nobody implements this at once. The order that produces value earliest:</p>
<ol>
<li><b>Identity first.</b> Phishing-resistant MFA, no standing administrative privilege, conditional access on sensitive applications. Highest value, and everything else depends on identity being trustworthy.</li>
<li><b>Device posture as an access condition,</b> which requires the management and telemetry from modules 12 and 33.</li>
<li><b>Application access without network access.</b> Replace broad network connectivity — the traditional VPN model — with per-application access brokered by identity. A contractor who needs one application receives one application, not a route into the network.</li>
<li><b>Internal segmentation,</b> starting with the zones from module 10 that earn their separation: management, backup, OT, regulated data.</li>
<li><b>Service-to-service authentication,</b> so internal calls are authenticated rather than trusted by origin.</li>
<li><b>Continuous evaluation,</b> which is the hardest and last.</li>
</ol>
<p>Step three is where most organisations get the largest single improvement, because it removes the structural problem that one compromised remote credential yields a network position.</p>
`
    },
    {
      id: 'l2',
      title: 'Where it is oversold, in detail',
      html: `
<h2>Where it is oversold, in detail</h2>
<p>Module 1 stated the limitation. This lesson develops it, because being able to argue both sides is what distinguishes understanding from recitation.</p>

<div class="callout bad">
<h4>The attack zero trust does not stop</h4>
<p>A dormant integration credential, issued in 2022 for a pilot, never revoked, with the access it was granted then. An attacker using it authenticates successfully, from a plausible source, with valid authorisation for everything it requests.</p>
<p>Every zero trust check passes, because <i>nothing about the request is anomalous</i>. The identity is verified. The authorisation is correct. The request is exactly what that credential is permitted to do.</p>
<p>The control that catches this is credential lifecycle management — an inventory with an owner and an expiry against every non-human identity, from module 5 — plus behavioural baselining of what that identity normally does, from module 31. Neither is what vendors mean by zero trust, and both are unglamorous inventory work.</p>
</div>

<h3>The other honest limitations</h3>
<ul>
<li><b>It does not address application vulnerabilities.</b> Verifying the identity of the user exploiting your broken access control does not prevent the exploitation. All of phase 2 remains.</li>
<li><b>It does not address insider misuse.</b> A legitimate user with legitimate access, acting against the organisation, passes every check by construction.</li>
<li><b>It increases dependency on the identity provider,</b> which becomes the single point of both trust and failure. An outage is a total outage, and a compromise is a total compromise — which is why break-glass accounts from module 5 matter more, not less.</li>
<li><b>It can degrade usability</b> enough to be routed around, per module 11's policy test. Access decisions that interrupt work get exceptions, and exceptions accumulate — module 9's exception register, in a new form.</li>
<li><b>"Continuous verification" is usually periodic,</b> at an interval that may be hours. A token stolen mid-session is valid until the next evaluation, which is module 5's token theft problem persisting under a new architecture.</li>
</ul>

<h3>Arguing both sides</h3>
<p>The defensible position, which you should be able to state:</p>
<p><b>For:</b> network location is genuinely not evidence of trustworthiness, flat internal trust has caused enormous damage, and identity-centric per-request authorisation is the correct direction. The specific improvements — removing standing privilege, replacing network access with application access, phishing-resistant authentication — are real and substantial.</p>
<p><b>Against the framing:</b> it is an architectural goal presented as a product category, it does not address the attack that uses entirely valid credentials with entirely valid permissions, and an organisation that buys a platform while leaving dormant credentials, unpatched applications and no behavioural baselining has bought a label.</p>
<p>Being able to make both arguments is what lets you evaluate a proposal rather than react to the term.</p>
`
    },
    {
      id: 'l3',
      title: 'Measuring it, and the legacy problem',
      html: `
<h2>Measuring it, and the legacy problem</h2>

<h3>Measuring progress without a maturity score</h3>
<p>Maturity models for zero trust exist and have the same defect as ATT&CK coverage percentages from module 32: they produce a number executives like and practitioners cannot use.</p>
<p>Better measures, each answerable:</p>
<ul>
<li><b>What proportion of human identities use phishing-resistant authentication?</b> A number, trending.</li>
<li><b>How many accounts hold standing administrative privilege?</b> Should trend toward zero.</li>
<li><b>How many non-human identities have an owner and an expiry?</b> The measure that addresses lesson two's attack.</li>
<li><b>What proportion of application access is brokered per-application rather than via network connectivity?</b></li>
<li><b>Can an arbitrary internal host reach the management network, the backup system, or another workstation on administrative protocols?</b> A yes or no per pair, from module 10.</li>
<li><b>Is internal service-to-service traffic authenticated, and what proportion?</b></li>
<li><b>If a session token is stolen, how long until it stops working?</b> The continuous evaluation measure, stated as a duration.</li>
</ul>
<p>That last question is the sharpest, because it converts an architectural claim into a number and most organisations have never calculated it.</p>

<div class="callout warn">
<h4>Legacy, which is where the architecture meets reality</h4>
<p>Every organisation has systems that cannot participate: applications that only support a password, appliances with no modern authentication, industrial systems with decade-long lifecycles, software whose vendor no longer exists.</p>
<p>The honest approach is module 1's compensating control, applied deliberately:</p>
<ol>
<li><b>Inventory them,</b> explicitly, as a list of exceptions to the architecture.</li>
<li><b>Place them behind a broker</b> that does support modern authentication, so the identity check happens somewhere even if not at the application.</li>
<li><b>Segment them tightly,</b> since they cannot protect themselves.</li>
<li><b>Monitor them disproportionately,</b> because prevention is unavailable — which is exactly the compensating control definition from module 1.</li>
<li><b>Give each an owner and a planned end date,</b> and review it, so the list does not become module 9's permanent exception register.</li>
</ol>
<p>An architecture document that does not contain this list is describing a different organisation.</p>
</div>

<h3>What to do if you can only do three things</h3>
<ol>
<li><b>Phishing-resistant MFA on every human identity,</b> with recovery and enrolment hardened per module 19 — because the recovery path becomes the weakest path once the front door is strong.</li>
<li><b>Remove standing administrative privilege,</b> replacing it with time-bound elevation.</li>
<li><b>Replace network access with per-application access</b> for remote and third-party users.</li>
</ol>
<p>Those three deliver most of the practical benefit and require no platform marketed as zero trust. The remainder — segmentation, service authentication, continuous evaluation — is substantial work with real but smaller marginal value, and sequencing it after the three is the defensible plan.</p>

<div class="callout">
<h4>The sentence to carry</h4>
<p>Zero trust is a direction, not a destination, and its value is in the specific controls rather than in the framing. An organisation that has removed standing privilege, made authentication unphishable, replaced network access with application access, and knows who owns every credential has achieved the outcome — and whether anyone calls it zero trust is immaterial.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm46q1', type: 'mcq',
        stem: 'A vendor presents a zero trust platform. What is the useful question to ask?',
        options: [
          { t: 'Which of the architecture\'s requirements it addresses — identity, device posture, per-request authorisation, segmentation, internal encryption, telemetry, continuous evaluation', correct: true, why: 'The honest answer is usually one or two, commonly identity-aware application access, which is genuinely valuable and is not the architecture.' },
          { t: 'Whether it is certified against a zero trust standard', why: 'No such certification meaningfully exists.' },
          { t: 'What its maturity score would give the organisation', why: 'Maturity scores have the same defect as ATT&CK coverage percentages.' },
          { t: 'Whether it replaces the existing VPN', why: 'A specific capability question rather than an architectural one.' }
        ],
        explain: 'There is no zero trust product because there is no single control — it is the sum of identity, segmentation, telemetry and authorisation work.'
      },
      {
        id: 'm46q2', type: 'mcq',
        stem: 'Which attack passes every zero trust check, and what actually catches it?',
        options: [
          { t: 'A dormant integration credential with valid permissions — caught by credential lifecycle management and behavioural baselining, not by verification', correct: true, why: 'Nothing about the request is anomalous: identity verified, authorisation correct, request permitted. Both controls are unglamorous inventory work.' },
          { t: 'Credential phishing — caught by stronger MFA', why: 'Phishing-resistant MFA does address this, which is why it is not the limitation.' },
          { t: 'Lateral movement — caught by microsegmentation', why: 'Segmentation genuinely addresses this.' },
          { t: 'Token theft — caught by continuous evaluation', why: 'Partially addressed, which is why it is a limitation of degree rather than of kind.' }
        ],
        explain: 'Module 1 named this; module 5 provides the control, which is an inventory with an owner and an expiry against every non-human identity.'
      },
      {
        id: 'm46q3', type: 'multi',
        stem: 'Which are honest limitations of a zero trust architecture? Select all that apply.',
        options: [
          { t: 'It does not address application vulnerabilities', correct: true, why: 'Verifying the identity of the user exploiting your broken access control does not prevent the exploitation.' },
          { t: 'It increases dependency on the identity provider as a single point of trust and failure', correct: true, why: 'An outage is total and a compromise is total, which makes break-glass accounts matter more rather than less.' },
          { t: '"Continuous verification" is usually periodic at an interval of hours', correct: true, why: 'A token stolen mid-session is valid until the next evaluation — module 5\'s token theft problem under a new architecture.' },
          { t: 'It requires replacing all network infrastructure', why: 'It does not. The components are largely identity, policy and telemetry work on existing infrastructure.' }
        ],
        explain: 'Insider misuse by a legitimate user with legitimate access passes every check by construction.'
      },
      {
        id: 'm46q4', type: 'mcq',
        stem: 'Which implementation step typically produces the largest single improvement?',
        options: [
          { t: 'Replacing broad network connectivity with per-application access brokered by identity', correct: true, why: 'It removes the structural problem that one compromised remote credential yields a network position.' },
          { t: 'Encrypting all internal service-to-service traffic', why: 'Valuable and a smaller marginal improvement than removing network-level reach.' },
          { t: 'Deploying continuous evaluation of session conditions', why: 'The hardest and last step, with real but narrower benefit.' },
          { t: 'Implementing microsegmentation across the entire estate', why: 'Substantial work; the highest-value zones should be done first rather than the whole estate.' }
        ],
        explain: 'A contractor who needs one application receives one application, not a route into the network.'
      },
      {
        id: 'm46q5', type: 'mcq',
        stem: 'Which measurement converts an architectural claim into a number most organisations have never calculated?',
        options: [
          { t: 'If a session token is stolen, how long until it stops working?', correct: true, why: 'It is the continuous evaluation measure stated as a duration, and it exposes whether "continuous" means anything.' },
          { t: 'What proportion of identities use phishing-resistant authentication?', why: 'Valuable, measurable and commonly tracked.' },
          { t: 'How many accounts hold standing administrative privilege?', why: 'Also commonly tracked and readily answered.' },
          { t: 'What is the organisation\'s zero trust maturity score?', why: 'Produces a number practitioners cannot use, like ATT&CK coverage percentages.' }
        ],
        explain: 'Each of the better measures is answerable, which is what distinguishes them from a maturity rating.'
      },
      {
        id: 'm46q6', type: 'order',
        stem: 'Put the handling of a legacy system that cannot participate in the architecture in order.',
        items: [
          'Inventory it explicitly as an exception to the architecture',
          'Place it behind a broker that supports modern authentication',
          'Segment it tightly, since it cannot protect itself',
          'Monitor it disproportionately, because prevention is unavailable',
          'Give it an owner and a planned end date, and review it'
        ],
        explain: 'Step four is module 1\'s compensating control definition exactly. Step five prevents the list becoming module 9\'s permanent exception register.'
      },
      {
        id: 'm46q7', type: 'multi',
        stem: 'If an organisation can only do three things, which deliver most of the practical benefit? Select all that apply.',
        options: [
          { t: 'Phishing-resistant MFA on every human identity, with recovery and enrolment hardened', correct: true, why: 'The recovery path becomes the weakest path once the front door is strong, per module 19.' },
          { t: 'Removing standing administrative privilege in favour of time-bound elevation', correct: true, why: 'An attacker compromising an account at 03:00 finds an account with no elevated rights.' },
          { t: 'Replacing network access with per-application access for remote and third-party users', correct: true, why: 'Removes the structural problem that a remote credential yields a network position.' },
          { t: 'Deploying a zero trust network access platform from a single vendor', why: 'A platform may deliver one of the three; buying one is not itself one of the three.' }
        ],
        explain: 'None of the three requires a product marketed as zero trust.'
      },
      {
        id: 'm46q8', type: 'fill',
        stem: 'Which accounts become more important rather than less as dependency on the identity provider increases?',
        accept: ['break[\\s-]*glass', 'emergency\\s*access'],
        answerShown: 'Break-glass accounts',
        placeholder: 'two words',
        explain: 'An identity provider outage is a total outage and a compromise is a total compromise, which is why the excluded emergency path must exist.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: assess an architecture against the seven requirements',
    html: `
<h3>Part 1 — Score the seven rows</h3>
<p>For an organisation you know, assess each requirement from lesson one: strong identity, device posture, per-request authorisation, microsegmentation, internal encryption, telemetry, continuous evaluation.</p>
<p>For each, write what exists, what does not, and what the next concrete step would be. Not a score — a state and a next action.</p>

<h3>Part 2 — Answer the seven measures</h3>
<p>Answer each measurement question from lesson three, with a number where one exists. Several will be unanswerable, and recording which is itself the finding.</p>
<p>Spend the most effort on the last: if a session token is stolen, how long until it stops working? Find out by revoking a session and testing a captured token, on your own account.</p>

<h3>Part 3 — The dormant credential test</h3>
<p>List every non-human identity you can find in one environment. For each: who owns it, when was it created, when was it last used, and does it have an expiry?</p>
<p>Any entry where two or more of those are unknown is the attack from lesson two, waiting. Count them. That count is a more honest measure of the architecture than any maturity rating.</p>

<h3>Part 4 — The legacy list</h3>
<p>Enumerate the systems that cannot participate. For each, apply the five steps from lesson three and record which are in place.</p>
<p>Then check the owner and end date for each. Where those are absent, the exception is permanent, and naming that is the point of the exercise.</p>

<h3>Part 5 — Argue both sides in writing</h3>
<p>Write two paragraphs: the case for the architecture, and the case against the framing. Both should be persuasive and neither should be a straw man.</p>
<p>Then write the third paragraph — your actual recommendation, which should be specific controls in a sequence rather than an endorsement or a dismissal. This is the deliverable a decision-maker can act on, and producing it is the skill this module exists to build.</p>
`
  }
};
