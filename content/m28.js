export default {
  id: 'm28',
  title: 'Reporting and remediation',
  intro: 'The report is the deliverable. Everything in phase 2 is worthless if the people who can fix it do not read, believe and act on what you wrote.',
  lessons: [
    {
      id: 'l1',
      title: 'Writing a finding that gets fixed',
      html: `
<h2>Writing a finding that gets fixed</h2>
<p>A finding competes for attention against features, outages and everything else on a backlog. Its job is to make action easy and inaction uncomfortable.</p>

<h3>The structure</h3>
<ol>
<li><b>Title</b> — the vulnerability class and the affected component, in one line. "Broken object-level authorisation in the invoices API", not "Security issue found".</li>
<li><b>Impact</b> — what an attacker gains, in business terms. Data, money, access, availability. Not a CVSS score; the score is metadata, not an impact statement.</li>
<li><b>Evidence</b> — enough to establish the finding is real, and no more. One request, one response, one screenshot.</li>
<li><b>Reproduction</b> — steps precise enough that a developer reproduces it first try. This section determines whether you are believed.</li>
<li><b>Remediation</b> — specific to their codebase where you can be. "Enforce the owner scope in the data access layer" beats "implement access control".</li>
<li><b>References</b> — the CWE, and a link to authoritative guidance rather than to a blog.</li>
</ol>

<div class="callout warn">
<h4>The four failures that get reports ignored</h4>
<p><b>Tool output pasted as findings.</b> A scanner's description, verbatim, with its generic remediation text. The reader recognises it immediately and discounts everything else in the document.</p>
<p><b>Unverified version findings.</b> Module 15 covered this: a banner-derived CVE reported as confirmed, against a backported build the administrator knows is patched. One of these costs you the whole report's credibility.</p>
<p><b>Everything rated the same.</b> Twenty criticals is zero criticals. If the ranking does not discriminate, the reader must do your prioritisation for them, and they will do it by guessing.</p>
<p><b>Impact stated as possibility.</b> "Could potentially allow an attacker to possibly access sensitive information" commits to nothing. Say what happens: "allows any authenticated user to read any other customer's invoices, including names, addresses and amounts."</p>
</div>

<h3>Severity, assigned honestly</h3>
<p>Module 9 established the formula: severity times likelihood times exposure times asset value. For an assessment finding:</p>
<ul>
<li><b>What does the attacker need</b> to exploit it? No account, any account, an administrative account, physical access, a specific user to click something.</li>
<li><b>What do they get</b> — and be specific about scope. One record or all records. One tenant or all tenants.</li>
<li><b>How exposed is it</b> — internet-facing, internal only, or requiring an existing foothold.</li>
<li><b>How reliable is exploitation</b> — deterministic, or dependent on a race or a specific state.</li>
</ul>
<p>Then rank the findings against each other, not against an abstract scale. A client with twelve findings needs to know which three to do first, and that ordering is the most valuable judgement in the document.</p>

<div class="callout">
<h4>Chains deserve their own finding</h4>
<p>Module 20 made this point about open redirect. Where several low-severity findings combine into a serious outcome, write the chain as a single high-severity finding that references the components, and keep the components as separate lower-severity entries.</p>
<p>Otherwise the chain is invisible: each component is dismissed on its own merits, which is a correct decision about the component and the wrong decision about the risk.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'The report as a whole, and its two audiences',
      html: `
<h2>The report as a whole, and its two audiences</h2>
<p>A report is read by two groups who want different things, and a document that serves only one fails.</p>

<h3>The executive summary</h3>
<p>One page, no jargon, written last. It answers four questions:</p>
<ol>
<li><b>What was tested, and what was not.</b> Scope and, explicitly, the limits — module 15's coverage statement.</li>
<li><b>What is the overall position</b>, in a sentence a non-technical reader can repeat accurately to someone else.</li>
<li><b>What are the three most important things to do,</b> in order.</li>
<li><b>What is the business consequence of not doing them,</b> stated without exaggeration.</li>
</ol>
<p>The constraint that makes this hard: no catastrophising. A summary claiming imminent catastrophe when the findings do not support it spends credibility you will need for the engagement where they do. Module 11 made the same point about risk communication, and it applies with more force here because the audience can check your work.</p>

<h3>The technical body</h3>
<p>Findings, ranked, each in the lesson-one structure. Then:</p>
<ul>
<li><b>Methodology</b> — what you did, so the client can judge coverage and a future tester can compare.</li>
<li><b>Coverage statement</b> — what was tested and found sound, what was excluded, what ran out of time. Module 15 established why omitting this transfers your uncertainty to the client silently.</li>
<li><b>Positive observations.</b> Genuinely — controls that worked, attacks that failed, and anything the team did well. A report with no positive findings reads as adversarial and gets resisted, and there is almost always something designed properly.</li>
<li><b>Artefacts created and removed</b>, from module 24: every account, file, service, task and tunnel, so the client can verify nothing was retained.</li>
</ul>

<div class="callout bad">
<h4>Handling the report itself</h4>
<p>The document is a prioritised list of how to compromise the client, which makes it one of the most sensitive artefacts either of you will hold.</p>
<ul>
<li>Encrypted in transit and at rest, delivered through an agreed channel — not email attachment by default.</li>
<li>Distribution list agreed in advance, and a named recipient.</li>
<li>Redact credentials and personal data from evidence; a partial value establishes the finding.</li>
<li>A retention and destruction schedule for your own copy, honoured.</li>
<li>No reuse of client findings as marketing material, including anonymised, without written permission.</li>
</ul>
<p>Every assessment firm that has leaked a client report leaked it from email or a shared drive, not from an attacker.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Remediation, retest and the relationship',
      html: `
<h2>Remediation, retest and the relationship</h2>

<h3>The delivery conversation</h3>
<p>Walk the client through the report rather than sending it. In person or on a call, with the technical team present as well as whoever commissioned it.</p>
<p>What this achieves: misunderstandings are corrected immediately, the technical team can tell you which remediations are impractical in their environment, and you learn whether your severity ranking matches their reality. A finding you rated high may affect a system being decommissioned next month, and a finding you rated medium may sit in front of their most sensitive data.</p>
<p>Expect disagreement and treat it as useful. A developer arguing that a finding is not exploitable is either correcting you — which you want to happen before the report is final — or has misunderstood it, which tells you the finding is written unclearly.</p>

<div class="callout">
<h4>When you are wrong</h4>
<p>You will occasionally report something that is not exploitable, or rate something too high. Correct it plainly, reissue, and move on. Defending an incorrect finding because retracting feels like a loss is the fastest way to lose a client's trust permanently.</p>
<p>The inverse also happens: a client insists a finding is not real and is mistaken. Then the job is to demonstrate it more clearly, not to repeat the assertion more firmly. If the reproduction steps did not convince them, the reproduction steps are the problem.</p>
</div>

<h3>Remediation advice that is actually usable</h3>
<ul>
<li><b>Name the specific change,</b> not the principle. "Add the tenant scope parameter to the three query functions in this module" is actionable; "implement proper authorisation" is not.</li>
<li><b>Distinguish the fix from the mitigation,</b> explicitly, as module 9 required. A WAF rule buys time; parameterisation fixes it. Clients will implement the mitigation and close the ticket unless the difference is stated.</li>
<li><b>Offer the structural option.</b> For a class of finding — several access control failures, several injection points — recommend the design change that prevents the class, alongside the individual fixes. Module 18's scoped data layer is the example.</li>
<li><b>Be realistic about effort.</b> A recommendation requiring a six-month re-architecture, offered as the only option, will be ignored entirely. Offer the tactical fix and the structural one, and say which you would do first.</li>
<li><b>Say what not to do.</b> Where you can predict the wrong fix — hiding error messages for injection, UUIDs for access control, frame-busting script for clickjacking — pre-empt it.</li>
</ul>

<h3>Retest, and why it is skipped</h3>
<p>Retesting verifies that fixes work and that they did not introduce something new. It is frequently dropped because the budget ran out and the report was the deliverable.</p>
<p>Where it happens, retest properly: verify the original finding is closed, verify it is closed <i>in the way described</i> rather than by a coincidental change, and check for the near-miss variants — a fix applied to one endpoint and not its three siblings is the most common partial remediation there is.</p>
<p>Report retest outcomes in three categories: fixed, partially fixed with what remains, and not fixed with the client's stated reason. That third category is the acceptance record from module 7, and it belongs in the report rather than in an email nobody keeps.</p>

<div class="callout warn">
<h4>The measure of a good assessment</h4>
<p>Not the number of findings. Not the severity of the worst one. <b>The number of findings that were fixed.</b></p>
<p>That reframing changes how you write. A report optimised for appearing thorough lists everything at equal weight and gets filed. A report optimised for things being fixed ranks ruthlessly, writes remediation the team can act on, states coverage honestly, and credits what was done well — and the team reads it, argues with it, and acts on it.</p>
<p>Which means the writing is not an administrative task after the real work. For the client, it <i>is</i> the work.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm28q1', type: 'mcq',
        stem: 'Which section of a finding determines whether the reader believes it?',
        options: [
          { t: 'The reproduction steps, if they are precise enough that a developer reproduces it first try', correct: true, why: 'Belief follows from reproducibility. A finding that cannot be reproduced on the first attempt is argued about rather than fixed.' },
          { t: 'The severity rating, which establishes priority', why: 'Priority follows belief, not the other way round.' },
          { t: 'The references to CWE and authoritative guidance', why: 'Useful context, not what convinces a sceptical developer.' },
          { t: 'The impact statement, which explains the consequence', why: 'It motivates action once the finding is believed.' }
        ],
        explain: 'If reproduction steps did not convince the reader, the steps are the problem — not the reader.'
      },
      {
        id: 'm28q2', type: 'multi',
        stem: 'Which failures cause reports to be ignored? Select all that apply.',
        options: [
          { t: 'Scanner output pasted verbatim with its generic remediation text', correct: true, why: 'The reader recognises it immediately and discounts the rest of the document.' },
          { t: 'A banner-derived version finding reported as confirmed, against a backported build', correct: true, why: 'One of these costs the whole report\'s credibility with the administrator who knows their system is patched.' },
          { t: 'Twenty findings all rated critical', correct: true, why: 'If the ranking does not discriminate, the reader must prioritise by guessing.' },
          { t: 'Including positive observations about controls that worked', why: 'That is recommended — a report with no positive findings reads as adversarial and gets resisted.' }
        ],
        explain: 'Impact stated as possibility — "could potentially allow" — is the fourth, and commits to nothing.'
      },
      {
        id: 'm28q3', type: 'mcq',
        stem: 'Several low-severity findings combine to allow account takeover. How should this be reported?',
        options: [
          { t: 'As a single high-severity chain finding that references the components, with the components retained as separate lower-severity entries', correct: true, why: 'Otherwise each component is dismissed on its own merits, which is correct about the component and wrong about the risk.' },
          { t: 'By raising the severity of each component to high', why: 'Misrepresents each component and obscures which combination matters.' },
          { t: 'By reporting only the chain and omitting the components', why: 'The components need fixing individually and may recur separately.' },
          { t: 'As informational, since no single finding is independently serious', why: 'The outcome is account takeover. Rating by component rather than by outcome understates it.' }
        ],
        explain: 'Module 20 made the same point about open redirect in an authentication flow.'
      },
      {
        id: 'm28q4', type: 'mcq',
        stem: 'What constraint makes an executive summary difficult to write well?',
        options: [
          { t: 'It must convey seriousness without catastrophising, because an audience that can check your work will discount future reports if you overstate', correct: true, why: 'Credibility spent on an engagement where the findings did not support it is unavailable for the one where they do.' },
          { t: 'It must contain every finding in condensed form', why: 'It should contain the three that matter, in order.' },
          { t: 'It must avoid naming any specific system', why: 'Naming the affected systems is appropriate and useful.' },
          { t: 'It must be approved by the client before the technical body is written', why: 'It is written last, after the findings are settled.' }
        ],
        explain: 'Four questions: what was tested and not, what is the overall position, what are the three priorities, and what follows from inaction.'
      },
      {
        id: 'm28q5', type: 'mcq',
        stem: 'Why must remediation advice distinguish explicitly between a fix and a mitigation?',
        options: [
          { t: 'Clients will implement the mitigation and close the ticket unless the difference is stated', correct: true, why: 'A WAF rule buys time; parameterisation fixes it. Module 9 made the same point about mitigations becoming permanent destinations.' },
          { t: 'Because mitigations are never acceptable in a report', why: 'They are legitimate as a bridge before a deployment lands.' },
          { t: 'Because auditors reject reports that recommend mitigations', why: 'No such rule exists.' },
          { t: 'Because mitigations cost more than fixes', why: 'They are usually cheaper, which is part of why they get chosen.' }
        ],
        explain: 'Where you can predict the wrong fix — hiding errors, UUIDs, frame-busting script — pre-empt it in the recommendation.'
      },
      {
        id: 'm28q6', type: 'mcq',
        stem: 'During a retest, what is the most common form of partial remediation?',
        options: [
          { t: 'A fix applied to the endpoint named in the report but not to its siblings with the same flaw', correct: true, why: 'This is why retest must check the near-miss variants rather than only the original reproduction path.' },
          { t: 'A fix that introduces a new vulnerability of a different class', why: 'It happens and is far less common.' },
          { t: 'A fix that works in staging but not in production', why: 'An environment issue rather than a remediation pattern.' },
          { t: 'A fix reverted by a subsequent deployment', why: 'Real, and the reason module 7 asks for a regression test.' }
        ],
        explain: 'Also verify the finding was closed in the way described, rather than by a coincidental change.'
      },
      {
        id: 'm28q7', type: 'fill',
        stem: 'What should a report state explicitly so that a list of findings is not read as implying the rest of the estate was examined and clean?',
        accept: ['coverage', 'coverage\\s*statement', 'scope\\s*(and\\s*)?coverage'],
        answerShown: 'A coverage statement',
        placeholder: 'one or two words',
        explain: 'Omitting it transfers your uncertainty to the client without telling them, as module 15 established.'
      },
      {
        id: 'm28q8', type: 'mcq',
        stem: 'What is the correct measure of a good assessment?',
        options: [
          { t: 'The number of findings that were fixed', correct: true, why: 'It changes how you write: ranked ruthlessly, remediation the team can act on, coverage stated honestly, and credit where due.' },
          { t: 'The total number of findings identified', why: 'Rewards volume over discrimination and produces reports that get filed.' },
          { t: 'The severity of the most serious finding', why: 'Depends on the client\'s starting position more than on the quality of the work.' },
          { t: 'The proportion of the scope covered within the time box', why: 'Important to report and not the measure of value delivered.' }
        ],
        explain: 'For the client, the writing is not an administrative task after the real work. It is the work.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: write the report for everything you have done',
    html: `
<p>Take the findings from modules 16 through 25 — the access control matrix, the injection work, the upload testing, the API assessment, the escalation audit — and write one complete report.</p>

<h3>Part 1 — The findings</h3>
<p>Write each in the lesson-one structure. Then apply the test: hand one to someone who did not do the testing and ask them to reproduce it from your steps alone. Where they cannot, the steps are wrong, not the reader.</p>

<h3>Part 2 — Rank them against each other</h3>
<p>Order every finding, most important first, and write one sentence per finding justifying its position relative to the one above it. Not against an abstract scale — against each other.</p>
<p>This is the exercise. If you cannot justify why finding four is above finding five, your ranking is a label rather than a judgement.</p>

<h3>Part 3 — Find the chain</h3>
<p>Look for combinations among your lower-severity findings that produce a serious outcome together. There is usually at least one. Write it as a separate high-severity finding referencing its components.</p>

<h3>Part 4 — The executive summary</h3>
<p>One page, written last, answering the four questions. Then read it aloud. If a sentence cannot be spoken naturally, rewrite it — executives repeat summaries verbally to other people, and a summary that cannot be repeated accurately will be repeated inaccurately.</p>

<h3>Part 5 — Coverage and positives</h3>
<p>Write the coverage statement honestly: what you tested, what you excluded, what you ran out of time for. Then the positive observations — find at least three things that were done well, because in a real engagement there always are, and a report without them gets resisted.</p>

<h3>Part 6 — Pre-empt the wrong fixes</h3>
<p>For each finding, write the incorrect remediation you expect someone to attempt, and address it in the recommendation. For access control it is unpredictable identifiers; for injection it is error suppression; for clickjacking it is frame-busting script. Naming them in advance saves a retest cycle.</p>

<div class="callout">
<h4>Keep this document</h4>
<p>It is your reporting template, and it was written from work you actually did rather than from a sample. Every subsequent report is an edit of this structure, which is why writing one properly once is worth more than reading about reporting repeatedly.</p>
<p>It is also the artefact that demonstrates capability to an employer more convincingly than any certificate, because it shows the judgement rather than the knowledge.</p>
</div>
`
  }
};
