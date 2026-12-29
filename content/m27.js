export default {
  id: 'm27',
  title: 'Social engineering',
  intro: 'The human path keeps working not because people are careless, but because the attack exploits them doing their jobs correctly. Defences that assume carelessness therefore fail.',
  lessons: [
    {
      id: 'l1',
      title: 'Why it works, and the levers involved',
      html: `
<h2>Why it works, and the levers involved</h2>
<p>Social engineering manipulates a person into an action that undermines security. The framing that matters: the target is usually behaving reasonably given what they were shown. Reading email and acting on it is the job; helping a colleague who is stuck is the job; responding quickly to a senior request is the job.</p>

<h3>The levers</h3>
<table>
<thead><tr><th>Lever</th><th>Mechanism</th><th>Appears as</th></tr></thead>
<tbody>
<tr><td><b>Authority</b></td><td>Compliance with apparent legitimate power</td><td>A message appearing to come from an executive, IT, or a regulator</td></tr>
<tr><td><b>Urgency</b></td><td>Pressure removes the pause in which verification happens</td><td>Deadlines, threatened consequences, "before close of business"</td></tr>
<tr><td><b>Fear</b></td><td>Threat narrows attention to the escape route offered</td><td>Account suspension, legal action, a security alert</td></tr>
<tr><td><b>Helpfulness</b></td><td>Exploits the disposition to assist</td><td>A new starter who cannot get in, a colleague locked out</td></tr>
<tr><td><b>Social proof</b></td><td>Others have apparently done this already</td><td>"Everyone in your team has completed this"</td></tr>
<tr><td><b>Familiarity</b></td><td>Trust transfers from a known context</td><td>A compromised colleague's real account, a thread you were already in</td></tr>
<tr><td><b>Reciprocity and scarcity</b></td><td>Obligation, and fear of missing out</td><td>Offers, limited availability, something given first</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>Urgency is the one to train against</h4>
<p>Every other lever varies by pretext. Urgency appears in nearly all of them, because it removes the interval in which a person would otherwise check — and checking is the only reliable defence a person has.</p>
<p>So the most useful thing to teach is not a list of indicators. It is a rule: <b>any request that combines urgency with an unusual action gets verified through an independent channel, and that verification is always acceptable.</b> The second clause matters as much as the first — people skip verification because they fear looking distrustful or slow, so the organisation has to make it explicitly safe.</p>
</div>

<h3>The forms worth distinguishing</h3>
<ul>
<li><b>Phishing</b> — untargeted, at volume. Cheap and still effective.</li>
<li><b>Spear phishing</b> — targeted, researched using the recon of module 14. Far higher success rate.</li>
<li><b>Whaling</b> — targeting executives, who have broad access and the least patience for process.</li>
<li><b>Business email compromise</b> — no malware and no link: a genuine or spoofed account requests a payment or a data transfer. Consistently among the highest-loss attack categories, and defeated entirely by a payment verification process rather than by anything technical.</li>
<li><b>Vishing</b> — by telephone, which carries more authority and leaves less evidence. Module 8 noted help desk social engineering as a documented initial access route in real intrusions.</li>
<li><b>Smishing and messaging-platform attacks</b> — where link analysis and mail security controls do not apply.</li>
<li><b>Pretexting</b> — a constructed scenario sustained over multiple interactions, which is how physical and help desk approaches usually work.</li>
<li><b>Baiting and physical approaches</b> — dropped devices, tailgating, impersonating a contractor.</li>
</ul>
<p>Note which of these your technical controls touch. Mail security addresses the first three partially. It does nothing for a phone call, a message on a personal platform, or a person walking through a door behind someone.</p>
`
    },
    {
      id: 'l2',
      title: 'The technical controls, and their limits',
      html: `
<h2>The technical controls, and their limits</h2>
<p>Awareness training is the control everyone names and the weakest of the available set. The controls that remove whole categories are technical and procedural.</p>

<h3>Mail authentication</h3>
<p>Module 14 covered SPF, DKIM and DMARC from the reconnaissance side. From the defensive side:</p>
<ul>
<li><b>DMARC at enforcement</b> — <code>p=reject</code> or <code>p=quarantine</code> — stops direct spoofing of your own domain. A domain at <code>p=none</code> can be impersonated to its own staff, and that is a one-query finding.</li>
<li><b>It does nothing about look-alike domains,</b> which is where attackers go once enforcement is in place. Certificate transparency monitoring from module 14 is the detection for those.</li>
<li><b>It does nothing about a compromised legitimate account,</b> which passes every check because the mail genuinely is from that domain. This is the hardest phishing to detect and the most effective.</li>
<li><b>External sender marking</b> helps, and degrades as people stop seeing the banner. Reserve stronger marking for mail that impersonates an internal display name, which is a narrow and high-signal case.</li>
</ul>

<div class="callout">
<h4>The control that actually ends credential phishing</h4>
<p>Phishing-resistant MFA, as established in module 5. A relay proxy that captures credentials and relays the second factor in real time defeats TOTP and push outright. It gets nothing from an origin-bound authenticator, because the authenticator will not sign for the look-alike domain and cannot be persuaded otherwise.</p>
<p>This is the single highest-value anti-phishing investment available, and it is a technical control rather than a human one. The residual exposure is then the recovery and enrolment paths from module 19 — which is where attackers move next, and why those paths must be hardened at the same time rather than later.</p>
</div>

<h3>Procedural controls</h3>
<p>For the categories technology cannot reach:</p>
<ul>
<li><b>Payment and data-transfer verification.</b> Any change to bank details, any payment above a threshold, any bulk data transfer: verified by callback to a number already on record, never a number in the request. This single process defeats business email compromise, which is otherwise among the costliest categories there is.</li>
<li><b>Help desk identity verification</b> that does not rely on facts available on a public profile. Something only the real employee has — a managed device, an existing authenticator, verification by a known manager through a known channel.</li>
<li><b>Separation of duties</b> on financial actions, from module 1, so no single person can complete a transfer alone.</li>
<li><b>A reporting route that is faster than the attack.</b> One click, no form, no judgement call about whether it is worth reporting, and visible appreciation for reports including the wrong ones.</li>
<li><b>Physical access procedures</b> that make challenging someone normal rather than awkward.</li>
</ul>

<div class="callout warn">
<h4>Reporting speed matters more than reporting accuracy</h4>
<p>In a real campaign, the value of a report is that it lets the security team find and remove every copy of the message, and warn everyone else, before more people act on it. A report at minute three is worth far more than a thorough analysis at hour two.</p>
<p>So optimise for speed and volume: make reporting trivial, accept a high false positive rate, respond to every report with acknowledgement, and never make anyone feel foolish for reporting something benign. An organisation where people hesitate to report has traded its best detection capability for the appearance of efficiency.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Awareness that works, testing, and detection',
      html: `
<h2>Awareness that works, testing, and detection</h2>

<h3>Why most awareness programmes fail</h3>
<p>Annual compliance training teaches indicator-spotting — check the sender, hover over links, look for spelling errors. The problem is that the indicators are what attackers fix first, and a competent spear phish has none of them. Training people to look for bad grammar prepares them for the attacks that would have failed anyway.</p>
<p>What generalises:</p>
<ul>
<li><b>One behavioural rule,</b> as in lesson one: urgency plus unusual action equals verify through an independent channel, always acceptable.</li>
<li><b>Role-specific content.</b> Finance needs payment verification; developers need package and repository awareness from module 23; executives need to know they are targeted specifically; help desk staff need the verification procedure and explicit authority to refuse.</li>
<li><b>Short and frequent</b> rather than annual and long.</li>
<li><b>Reporting practised,</b> so the mechanism is familiar under pressure.</li>
<li><b>Real examples from your own organisation,</b> which are far more persuasive than generic ones.</li>
</ul>

<div class="callout bad">
<h4>Simulated phishing, done without damaging trust</h4>
<p>Simulations are useful and frequently run in ways that cause lasting harm. The rules:</p>
<p><b>Measure reporting rate, not click rate.</b> Click rate measures an individual's attention on one day; reporting rate measures whether your detection pipeline works. A campaign where 20% clicked and 60% reported within five minutes is a good outcome, and one where 5% clicked and nobody reported is a bad one.</p>
<p><b>Never punish clicks.</b> Punishment produces concealment, and concealment is the opposite of what you need. A person who clicked and immediately reported should be thanked, publicly.</p>
<p><b>Do not use cruel pretexts.</b> Fake bonus announcements, fake redundancy notices, fake benefits changes — these work extremely well and cost you the organisation's willingness to cooperate with security for years. The test is not whether a pretext would succeed; it is whether you would be comfortable explaining it to the people you sent it to.</p>
<p><b>Follow up with the lesson, immediately,</b> and make it about the rule rather than the indicator.</p>
</div>

<h3>Authorised social engineering engagements</h3>
<p>Testing people requires more care than testing systems, and module 13's rules extend here:</p>
<ul>
<li><b>Authorisation from someone who can authorise testing of staff,</b> which is a different and higher bar than system testing — usually involving HR and, in many jurisdictions, consideration of employment and privacy law.</li>
<li><b>Pretexts agreed in advance,</b> in writing, including what will not be used.</li>
<li><b>No personal distress.</b> No pretexts involving health, family, employment security or anything with a real emotional cost.</li>
<li><b>Report behaviour in aggregate.</b> Individuals are not findings; the process that allowed the outcome is the finding.</li>
<li><b>A stop condition and a visible authorisation letter</b> for anyone performing physical entry, because being detained by security while unable to prove authorisation is a predictable outcome of doing this badly.</li>
<li><b>Data minimisation,</b> from module 14: collect the least about named individuals that the engagement requires, hold it encrypted, destroy it on schedule.</li>
</ul>

<h3>Detection</h3>
<ul>
<li><b>Newly registered domains resembling yours,</b> from certificate transparency monitoring. An attacker preparing a campaign usually obtains a certificate first, which gives you warning before the mail arrives.</li>
<li><b>Mail from external senders using internal display names,</b> a narrow high-signal rule.</li>
<li><b>Clusters of similar messages</b> arriving across many recipients in a short window.</li>
<li><b>User reports themselves,</b> treated as a primary detection source and triaged accordingly.</li>
<li><b>Authentication from unfamiliar contexts shortly after a reported campaign,</b> correlating the two.</li>
<li><b>Mail rule and forwarding rule creation,</b> which is the standard post-compromise action in a mailbox takeover and is both high-signal and low-volume.</li>
<li><b>Help desk actions on privileged accounts</b> — MFA resets, password resets — reviewed as a matter of course rather than on suspicion.</li>
</ul>
<p>That last one closes the loop with module 8: help desk social engineering was the documented entry point for several major intrusions, and reviewing those actions is a small operational burden against a demonstrated route.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm27q1', type: 'mcq',
        stem: 'Why do defences premised on user carelessness fail against social engineering?',
        options: [
          { t: 'The target is usually behaving reasonably given what they were shown — reading email and acting on it is the job', correct: true, why: 'The attack exploits correct behaviour, so training that treats it as a failure of attention addresses the wrong thing.' },
          { t: 'Because users cannot be trained effectively on any security topic', why: 'They can, on behavioural rules rather than indicator-spotting.' },
          { t: 'Because technical controls make user behaviour irrelevant', why: 'Technical controls reach only some categories, and not phone calls or physical approaches.' },
          { t: 'Because carelessness is impossible to measure', why: 'Measurability is not the issue.' }
        ],
        explain: 'The useful rule: urgency plus an unusual action equals verification through an independent channel, and that verification is always acceptable.'
      },
      {
        id: 'm27q2', type: 'mcq',
        stem: 'Which lever appears in nearly every pretext, and why does it matter most?',
        options: [
          { t: 'Urgency, because it removes the interval in which a person would otherwise verify', correct: true, why: 'Verification is the only reliable defence a person has, and urgency exists specifically to prevent it.' },
          { t: 'Authority, because it compels compliance regardless of content', why: 'Powerful and pretext-specific; urgency is near-universal.' },
          { t: 'Social proof, because people follow group behaviour', why: 'Effective and far less common.' },
          { t: 'Reciprocity, because an obligation is hard to refuse', why: 'Used mainly in long-form pretexting.' }
        ],
        explain: 'Organisations must make verification explicitly safe, because people skip it to avoid appearing distrustful or slow.'
      },
      {
        id: 'm27q3', type: 'mcq',
        stem: 'Which attack category involves no malware and no link, and is consistently among the highest-loss?',
        options: [
          { t: 'Business email compromise', correct: true, why: 'A genuine or spoofed account requests a payment or data transfer. Technical controls barely touch it; a callback verification process defeats it entirely.' },
          { t: 'Spear phishing for credentials', why: 'Involves a link or a credential prompt.' },
          { t: 'Baiting with dropped devices', why: 'Involves malware on the device.' },
          { t: 'Smishing', why: 'Normally carries a link or a number to call.' }
        ],
        explain: 'Callback to a number already on record, never a number in the request, plus separation of duties on financial actions.'
      },
      {
        id: 'm27q4', type: 'multi',
        stem: 'What does DMARC enforcement not protect against? Select all that apply.',
        options: [
          { t: 'Look-alike domains registered by the attacker', correct: true, why: 'It only governs your own domain. Certificate transparency monitoring is the detection for look-alikes.' },
          { t: 'Mail sent from a compromised legitimate account in your organisation', correct: true, why: 'It passes every check because the mail genuinely is from that domain. The hardest phishing to detect and the most effective.' },
          { t: 'Phone-based and messaging-platform approaches', correct: true, why: 'Mail authentication has no reach into other channels at all.' },
          { t: 'Direct spoofing of your domain in the envelope and header from address', why: 'That is precisely what enforcement stops.' }
        ],
        explain: 'A domain at p=none can be impersonated to its own staff, and establishing that takes one DNS query.'
      },
      {
        id: 'm27q5', type: 'mcq',
        stem: 'Why is phishing-resistant MFA described as the single highest-value anti-phishing investment?',
        options: [
          { t: 'A real-time relay proxy that defeats TOTP and push gets nothing from an origin-bound authenticator', correct: true, why: 'It is a technical control that removes the human judgement the attack depends on, rather than a human control that asks for better judgement.' },
          { t: 'Because it prevents phishing emails from being delivered', why: 'It does nothing about delivery; it makes the credential capture worthless.' },
          { t: 'Because users cannot be tricked into approving a hardware key prompt', why: 'They can be tricked into touching it — but not into making it sign for the wrong origin.' },
          { t: 'Because it eliminates the need for account recovery procedures', why: 'Recovery becomes the residual exposure and must be hardened at the same time.' }
        ],
        explain: 'Attackers move to the recovery and enrolment paths next, which is why module 19 covers those as the same piece of work.'
      },
      {
        id: 'm27q6', type: 'mcq',
        stem: 'What should a phishing simulation programme measure as its primary metric?',
        options: [
          { t: 'Reporting rate and reporting speed, because they measure whether the detection pipeline works', correct: true, why: '20% clicked with 60% reporting in five minutes is a good outcome. 5% clicked with nobody reporting is a bad one.' },
          { t: 'Click rate, because it measures individual susceptibility', why: 'It measures one person\'s attention on one day and does not tell you whether the organisation can respond.' },
          { t: 'Credential submission rate, as the closest proxy for real impact', why: 'Narrower than click rate and equally individual-focused.' },
          { t: 'Time taken to complete the follow-up training module', why: 'Measures compliance administration, not capability.' }
        ],
        explain: 'Never punish clicks. Punishment produces concealment, which is the opposite of what you need.'
      },
      {
        id: 'm27q7', type: 'fill',
        stem: 'What is the standard post-compromise action in a mailbox takeover that is both high-signal and low-volume as a detection?',
        accept: ['(mail|inbox|forward(ing)?)\\s*rule', 'forwarding', 'auto[\\s-]*forward'],
        answerShown: 'Mail or forwarding rule creation',
        placeholder: 'two words',
        explain: 'It is how an attacker maintains visibility and hides replies, and it is rare enough in normal use to alert on.'
      },
      {
        id: 'm27q8', type: 'multi',
        stem: 'What does an authorised social engineering engagement require beyond a standard system testing scope? Select all that apply.',
        options: [
          { t: 'Authorisation from someone who can authorise testing of staff, usually involving HR', correct: true, why: 'A higher bar than system testing, with employment and privacy law considerations in many jurisdictions.' },
          { t: 'Pretexts agreed in writing in advance, including those that will not be used', correct: true, why: 'Nothing involving health, family or employment security — the cost to organisational trust outlasts the engagement.' },
          { t: 'Reporting behaviour in aggregate rather than naming individuals', correct: true, why: 'Individuals are not findings. The process that permitted the outcome is the finding.' },
          { t: 'A requirement that all staff be notified before the engagement begins', why: 'That would invalidate the test. Authorisation comes from management, not from the targets.' }
        ],
        explain: 'Anyone attempting physical entry carries a visible authorisation letter, because being detained without one is a predictable outcome.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: assess the human attack surface of an organisation',
    html: `
<p>Analytic and defensive throughout. No messages are sent to anyone, no pretexts are attempted, and no individual is contacted. Use an organisation you are part of, or one you can reason about from public information as in module 8.</p>

<h3>Part 1 — Establish the technical posture in four queries</h3>
<ol>
<li>Is DMARC present, and at what policy? One DNS query, and a finding if it is <code>p=none</code> or absent.</li>
<li>Does SPF end in a hard fail, a soft fail, or something permissive?</li>
<li>Is DKIM configured?</li>
<li>Are look-alike domains already registered? Search certificate transparency for names close to the organisation's.</li>
</ol>
<p>Four queries, a complete picture of how easy the organisation is to impersonate, and all of it passive.</p>

<h3>Part 2 — Map which categories your controls reach</h3>
<p>Take the eight forms from lesson one and, for each, write down which existing control touches it. You will find mail security covers part of three of them and nothing covers the phone, the messaging platform, or the door.</p>
<p>Those gaps are where the procedural controls from lesson two belong, and naming them explicitly is more useful than any amount of general awareness material.</p>

<h3>Part 3 — Test the procedures on paper</h3>
<p>Write out, as a sequence, what would actually happen in each of these:</p>
<ul>
<li>An email appearing to be from the finance director asks for an urgent payment to a new account. Who receives it, what do they do, and at which step does it stop?</li>
<li>Someone calls the help desk claiming to be an employee who has lost their phone and needs MFA reset. What exactly is verified, and against what?</li>
<li>A member of staff clicks a link and enters their password. How do they report it, how quickly, and what happens in the first ten minutes?</li>
</ul>
<p>Any of these that cannot be answered specifically is the finding. Any that stops only because a person noticed, rather than because a process intervened, is also the finding.</p>

<h3>Part 4 — Write the rule, not the indicator list</h3>
<p>Draft the awareness content you would actually deliver: one behavioural rule, stated in a sentence, with three role-specific applications and an explicit statement that verification is always acceptable and never requires justification.</p>
<p>Keep it under 200 words. If it is longer, it will not be remembered, and the version that is remembered is the one that works.</p>

<h3>Part 5 — The detections</h3>
<p>Write the seven detections from lesson three for the environment, naming the log source for each. Then check which log sources exist.</p>
<p>Prioritise two: certificate transparency monitoring for look-alike domains, which gives warning before a campaign starts, and mail rule creation, which catches the compromise after it succeeds. Between them they cover the beginning and the end of the most common sequence.</p>
`
  }
};
