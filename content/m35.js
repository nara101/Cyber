export default {
  id: 'm35',
  title: 'Threat intelligence',
  intro: 'Intelligence is information that changes a decision. Most of what is sold as threat intelligence is information that changes nothing, and telling the difference is the whole skill.',
  lessons: [
    {
      id: 'l1',
      title: 'The levels, and what each is for',
      html: `
<h2>The levels, and what each is for</h2>
<p>Three levels, three audiences, three decisions. Confusing them produces intelligence nobody can act on.</p>

<table>
<thead><tr><th>Level</th><th>Audience</th><th>Decision it supports</th><th>Lifespan</th></tr></thead>
<tbody>
<tr><td><b>Strategic</b></td><td>Executives, board</td><td>Where to invest, what risk to accept</td><td>Years</td></tr>
<tr><td><b>Operational</b></td><td>Security management, hunters</td><td>Which campaigns and actors to prepare for</td><td>Months</td></tr>
<tr><td><b>Tactical</b></td><td>Analysts, detection engineers</td><td>What to detect and block</td><td>Days to weeks</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>The test every intelligence product should pass</h4>
<p><b>What decision does this change?</b> If the answer is none, it is news rather than intelligence.</p>
<p>A feed of ten thousand addresses with no context changes nothing: you cannot block them all without breaking something, and you cannot investigate them all. A report saying that a group targeting your sector uses a specific technique that your telemetry cannot currently see changes something concrete — it is a detection requirement with a justification attached.</p>
<p>Apply the test to every product you receive. Most commercial threat intelligence fails it, and saying so is part of evaluating it.</p>
</div>

<h3>Indicators versus behaviour, again</h3>
<p>Module 8's Pyramid of Pain and module 32's detection priorities both say the same thing, and it applies directly to intelligence consumption:</p>
<ul>
<li><b>Indicators</b> — hashes, addresses, domains — are useful for two things: retrospective search ("have we ever seen this?") and cheap blocking. They expire quickly and do not constitute detection capability.</li>
<li><b>TTPs</b> — how an adversary operates — are what you build detections from, and they remain valid for years.</li>
</ul>
<p>So the question to ask of an intelligence source is not how many indicators it provides. It is whether it describes behaviour in enough detail to write a detection from, and whether that behaviour is relevant to you.</p>

<h3>Relevance, which is the filter that matters</h3>
<p>Intelligence about an adversary that does not target your sector, your region or your technology is a distraction with a cost: analyst attention. Filter ruthlessly by:</p>
<ul>
<li><b>Sector.</b> Who targets organisations like yours?</li>
<li><b>Geography.</b> Both yours and your suppliers'.</li>
<li><b>Technology.</b> An advisory about a product you do not run is not your advisory.</li>
<li><b>Access path.</b> Does the described initial access route exist in your environment?</li>
</ul>
<p>Module 8's threat profile is the filter. Without one, you consume whatever arrives, which means your priorities are set by whoever publishes most.</p>
`
    },
    {
      id: 'l2',
      title: 'Models, standards and sources',
      html: `
<h2>Models, standards and sources</h2>

<h3>The Diamond Model</h3>
<p>Every intrusion event has four vertices: <b>adversary</b>, <b>capability</b>, <b>infrastructure</b> and <b>victim</b>. Its value is analytic rather than taxonomic — knowing any vertex lets you pivot to find related activity.</p>
<p>Seeing a domain in one incident and searching for other victims of the same infrastructure is a pivot along infrastructure. Finding the same tooling in two unrelated incidents is a pivot along capability. In practice this is how a single alert becomes an understanding of a campaign, and it is the model worth internalising because it describes what analysts actually do.</p>

<h3>The Cyber Kill Chain</h3>
<p>Reconnaissance, weaponisation, delivery, exploitation, installation, command and control, actions on objectives. Module 8 noted its limitation: it is a sequence, and modern intrusions that begin with valid credentials skip weaponisation, delivery and exploitation entirely.</p>
<p>It remains useful for explaining an intrusion to a non-technical audience, and for the argument that interrupting any stage disrupts the whole chain. For detection coverage, use ATT&CK.</p>

<h3>STIX and TAXII</h3>
<p><b>STIX</b> is a structured format for describing threat information — indicators, attack patterns, campaigns, actors, relationships between them. <b>TAXII</b> is the protocol for exchanging it.</p>
<p>Their value is machine-to-machine sharing at scale: an ISAC distributing indicators to members, or a platform ingesting from several sources without a bespoke parser each time. Their limitation is that structure does not create relevance — a well-formed STIX bundle of irrelevant indicators is still irrelevant, and the format makes bulk low-value sharing easier than it makes high-value sharing.</p>

<div class="callout">
<h4>Sources worth the time, restated</h4>
<p>Module 8 listed these; they belong here as the practical answer to where intelligence comes from:</p>
<ul>
<li><b>CISA advisories and the KEV catalogue</b>, which is the highest-signal free feed available and should drive emergency patching directly.</li>
<li><b>National CERT advisories,</b> including BSSN for Indonesia, which carry regionally relevant detail that global sources omit.</li>
<li><b>Sector ISACs,</b> which provide the sector filter for free and are the single best source of relevant operational intelligence if one exists for your industry.</li>
<li><b>Vendor incident write-ups with technical detail,</b> read for the ATT&CK mapping and detection opportunities rather than the narrative.</li>
<li><b>Organisations' own post-incident reports,</b> rare and the most instructive material in the field.</li>
<li><b>Your own incidents,</b> which are the most relevant intelligence you will ever have and are routinely not treated as intelligence at all.</li>
</ul>
</div>

<h3>Writing intelligence that is read</h3>
<ul>
<li><b>Lead with the assessment,</b> not the evidence. Analysts want the conclusion first and the supporting detail after.</li>
<li><b>State confidence explicitly,</b> and distinguish observation from inference. "We observed X" and "we assess that Y, with moderate confidence, because of X" are different claims.</li>
<li><b>Say what it means for us,</b> specifically. An intelligence product without a "so what" section is a summary of someone else's report.</li>
<li><b>Include the detection opportunity.</b> What would we need to see this, and do we have it? That converts intelligence into a work item.</li>
<li><b>Avoid attribution language beyond what the evidence supports,</b> for the reasons in module 8 — attribution is an inference, and overstating it costs credibility that the technical content does not recover.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Running an intelligence function, at any size',
      html: `
<h2>Running an intelligence function, at any size</h2>

<h3>The cycle, applied honestly</h3>
<ol>
<li><b>Direction.</b> What questions are we trying to answer? Without this step the function consumes whatever arrives. The questions should come from the threat profile and from the detection gaps in module 32's coverage report.</li>
<li><b>Collection.</b> Sources chosen against those questions.</li>
<li><b>Processing.</b> Normalising and deduplicating — unglamorous and the reason platforms exist.</li>
<li><b>Analysis.</b> Turning information into an assessment with confidence attached.</li>
<li><b>Dissemination.</b> To the right audience, at the right level, in a form they will read.</li>
<li><b>Feedback.</b> Did it change a decision? The step that is always omitted, and the only one that tells you whether the function is working.</li>
</ol>

<div class="callout bad">
<h4>The honest advice for a small team</h4>
<p>If you have fewer than ten security staff, do not buy a threat intelligence platform or a commercial feed. You will not have the capacity to act on it, and the subscription will become a dashboard nobody opens.</p>
<p>Do this instead, in order:</p>
<ol>
<li><b>Subscribe to KEV</b> and wire it into your patching process. One feed, free, and it directly drives the most important remediation decision you make.</li>
<li><b>Join your sector ISAC</b> if one exists. Relevant intelligence, filtered by people in your industry.</li>
<li><b>Write up your own incidents</b> properly and treat them as intelligence. They are the most relevant you will ever have.</li>
<li><b>Read three or four high-quality technical write-ups a month</b> for the ATT&CK mappings, and turn each into a detection hypothesis for module 32's backlog.</li>
</ol>
<p>That is a complete threat intelligence function for a small organisation, it costs almost nothing, and it outperforms a feed subscription because every item in it passes the decision test.</p>
</div>

<h3>Using intelligence operationally</h3>
<ul>
<li><b>Retrospective search on new indicators.</b> When a credible indicator arrives, search your history for it. This is the one genuinely valuable use of indicator feeds, and it depends on the retention from module 30 — thirty days of logs makes most retrospective searches meaningless.</li>
<li><b>Convert TTPs into detection hypotheses,</b> which is the pipeline into module 32.</li>
<li><b>Prioritise patching</b> by active exploitation, per module 9.</li>
<li><b>Inform hunting,</b> which is module 36: an intelligence report about a technique is a hypothesis to hunt on.</li>
<li><b>Inform purple teaming,</b> which is module 42: emulate the techniques the groups that target you actually use.</li>
</ul>

<div class="callout warn">
<h4>Two failure modes to watch for in yourself</h4>
<p><b>Collecting instead of analysing.</b> A platform with forty feeds and no assessments is a collection function pretending to be an intelligence function. The output is measured in reports read, not in sources connected.</p>
<p><b>Chasing the interesting.</b> Novel nation-state tradecraft is more engaging to read about than credential reuse, and credential reuse is what will compromise you. Module 8 noted the same bias in reporting; it applies to your own attention as much as to vendors'.</p>
<p>The corrective for both is the direction step: write down the questions first, and judge what you read against them rather than against how interesting it is.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm35q1', type: 'mcq',
        stem: 'What test should every threat intelligence product pass?',
        options: [
          { t: 'What decision does this change? If none, it is news rather than intelligence', correct: true, why: 'A feed of ten thousand addresses with no context changes nothing. A report naming a technique your telemetry cannot see is a detection requirement with a justification.' },
          { t: 'Does it contain machine-readable indicators?', why: 'Format does not create value, and most indicators expire before they are actioned.' },
          { t: 'Does it name the threat actor responsible?', why: 'Attribution is an inference and rarely changes what you do.' },
          { t: 'Does it map to the ATT&CK framework?', why: 'Useful metadata and not sufficient to make a product actionable.' }
        ],
        explain: 'Most commercial threat intelligence fails this test, and saying so is part of evaluating it.'
      },
      {
        id: 'm35q2', type: 'mcq',
        stem: 'What is the genuinely valuable use of an indicator feed?',
        options: [
          { t: 'Retrospective search — have we ever seen this — which depends entirely on log retention', correct: true, why: 'Thirty days of logs makes most retrospective searches meaningless, which links this capability directly to module 30\'s retention argument.' },
          { t: 'Building the core of a detection library', why: 'Indicators sit at the bottom of the pyramid and expire in days. Detections are built from behaviour.' },
          { t: 'Measuring the volume of attacks against the organisation', why: 'Measures the internet\'s noise floor rather than your security position.' },
          { t: 'Attributing observed activity to a specific actor', why: 'Indicator overlap is weak evidence for attribution.' }
        ],
        explain: 'Retrospective search and cheap blocking are the two legitimate uses; neither constitutes detection capability.'
      },
      {
        id: 'm35q3', type: 'mcq',
        stem: 'What makes the Diamond Model analytically useful?',
        options: [
          { t: 'Knowing any one vertex lets you pivot to find related activity — the same infrastructure, the same capability, other victims', correct: true, why: 'It describes what analysts actually do when a single alert becomes an understanding of a campaign.' },
          { t: 'It provides a sequence of intrusion stages to work through', why: 'That is the Kill Chain. The Diamond Model is not sequential.' },
          { t: 'It assigns a confidence score to attribution claims', why: 'It structures the evidence; it does not score it.' },
          { t: 'It maps techniques to detection coverage', why: 'That is ATT&CK\'s role.' }
        ],
        explain: 'Adversary, capability, infrastructure, victim — and pivoting along any of them.'
      },
      {
        id: 'm35q4', type: 'mcq',
        stem: 'What is the limitation of STIX and TAXII?',
        options: [
          { t: 'Structure does not create relevance — a well-formed bundle of irrelevant indicators is still irrelevant', correct: true, why: 'The format makes bulk low-value sharing easier than it makes high-value sharing.' },
          { t: 'They cannot express attack patterns or relationships', why: 'STIX expresses both.' },
          { t: 'They are proprietary and require a commercial licence', why: 'Both are open standards.' },
          { t: 'They only support indicators, not behavioural descriptions', why: 'STIX supports attack patterns, campaigns and actors.' }
        ],
        explain: 'Their value is machine-to-machine sharing at scale, which is real and separate from whether the content is useful to you.'
      },
      {
        id: 'm35q5', type: 'order',
        stem: 'Put the intelligence cycle in order.',
        items: [
          'Direction — what questions are we trying to answer',
          'Collection — sources chosen against those questions',
          'Processing — normalising and deduplicating',
          'Analysis — turning information into an assessment with confidence',
          'Dissemination — to the right audience at the right level',
          'Feedback — did it change a decision'
        ],
        explain: 'Without direction the function consumes whatever arrives. Without feedback you never learn whether it works.'
      },
      {
        id: 'm35q6', type: 'multi',
        stem: 'What should a small security team do instead of buying a commercial feed? Select all that apply.',
        options: [
          { t: 'Subscribe to KEV and wire it into the patching process', correct: true, why: 'One free feed that directly drives the most important remediation decision made.' },
          { t: 'Join the sector ISAC if one exists', correct: true, why: 'Relevant intelligence, filtered by people in the same industry, usually at low or no cost.' },
          { t: 'Write up their own incidents and treat them as intelligence', correct: true, why: 'The most relevant intelligence any organisation has, and routinely not treated as intelligence at all.' },
          { t: 'Deploy a threat intelligence platform to aggregate free feeds', why: 'A platform with forty feeds and no assessments is a collection function pretending to be an intelligence function.' }
        ],
        explain: 'Reading a few high-quality technical write-ups a month for ATT&CK mappings completes it, and every item passes the decision test.'
      },
      {
        id: 'm35q7', type: 'fill',
        stem: 'Which step of the intelligence cycle is almost always omitted, and is the only one that reveals whether the function is working?',
        accept: ['feedback', 'evaluation'],
        answerShown: 'Feedback',
        placeholder: 'one word',
        explain: 'Measured in reports read and decisions changed, not in sources connected.'
      },
      {
        id: 'm35q8', type: 'mcq',
        stem: 'Which bias should an intelligence analyst guard against in their own attention?',
        options: [
          { t: 'Chasing the interesting — novel nation-state tradecraft is more engaging than credential reuse, and credential reuse is what will compromise you', correct: true, why: 'Module 8 identified the same bias in reporting; it applies to your own reading as much as to vendors\' publishing.' },
          { t: 'Over-reliance on free sources rather than commercial ones', why: 'Free sources, particularly KEV and ISACs, are frequently the most relevant available.' },
          { t: 'Insufficient attribution confidence in published assessments', why: 'The usual error runs the other way — overstating attribution.' },
          { t: 'Excessive focus on sector-specific intelligence', why: 'Sector relevance is the filter that should be applied more, not less.' }
        ],
        explain: 'The corrective is the direction step: write the questions down first and judge what you read against them.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build a small intelligence function',
    html: `
<h3>Part 1 — Write the direction</h3>
<p>Using the threat profile from module 8 and the coverage report from module 32, write five questions your intelligence consumption should answer. They should be specific: "which initial access techniques are being used against organisations running the edge device we run?" rather than "what are the current threats?"</p>
<p>These five questions are your filter. Everything you read gets judged against them.</p>

<h3>Part 2 — Set up the free stack</h3>
<p>Subscribe to KEV and build the comparison against your own asset inventory, so a new KEV entry tells you whether you are affected. Find whether a sector ISAC exists for your industry and what joining requires.</p>
<p>The KEV-to-inventory comparison is the highest-value piece of intelligence automation available and it is a short script.</p>

<h3>Part 3 — Convert a report into work</h3>
<p>Take one high-quality technical write-up and extract: the ATT&CK techniques, the detection opportunities, the indicators, and the answer to "does this apply to us".</p>
<p>Then produce two outputs: a detection hypothesis for module 32's backlog, and a retrospective search you run against your own logs. Note how far back the search can meaningfully go — that number is your retention limitation, measured.</p>

<h3>Part 4 — Write one intelligence product</h3>
<p>One page, in the lesson-two format: assessment first, confidence stated, observation distinguished from inference, a "so what for us" section, and the detection opportunity with whether you currently have the telemetry.</p>
<p>Then give it to someone and ask what decision it changed. If the answer is none, rewrite it — the failure is in the product, not the reader.</p>

<h3>Part 5 — Treat your own incident as intelligence</h3>
<p>Take any incident you have handled, or any exercise from phase 2, and write it up as an intelligence product: what the adversary did, in ATT&CK terms, what evidence it produced, what would have detected it earlier, and what you would tell a peer organisation.</p>
<p>This is the most relevant intelligence you will ever hold, and the exercise of writing it in that form is what makes it reusable rather than a closed ticket.</p>
`
  }
};
