export default {
  id: 'm11',
  title: 'Governance, risk and compliance',
  intro: 'The part of security that engineers skip and then spend their careers being blocked by. GRC is how security decisions get authority, budget and consequences — and compliance is a floor, never a ceiling.',
  lessons: [
    {
      id: 'l1',
      title: 'Risk, expressed in terms a business can act on',
      html: `
<h2>Risk, expressed in terms a business can act on</h2>
<p>Risk is the intersection of a threat, a vulnerability and an impact. Remove any one and there is no risk: a threat with no corresponding weakness is noise, a weakness nobody can reach is a defect, and a compromise with no consequence is an inconvenience.</p>

<h3>The vocabulary, used precisely</h3>
<table>
<thead><tr><th>Term</th><th>Means</th></tr></thead>
<tbody>
<tr><td><b>Inherent risk</b></td><td>Risk before any controls are applied</td></tr>
<tr><td><b>Residual risk</b></td><td>Risk remaining after controls — what you actually carry</td></tr>
<tr><td><b>Risk appetite</b></td><td>How much risk the organisation is willing to take to pursue its objectives</td></tr>
<tr><td><b>Risk tolerance</b></td><td>Acceptable variation around that appetite for a specific risk</td></tr>
<tr><td><b>Risk register</b></td><td>The record: each risk, its owner, its rating, its treatment, its review date</td></tr>
</tbody>
</table>
<p>The distinction that matters in practice is inherent versus residual. A risk report showing only inherent risk makes the organisation look reckless; one showing only residual makes the controls invisible. Show both and the value of the control programme becomes legible to people holding budgets.</p>

<h3>Qualitative and quantitative, and when each is honest</h3>
<p><b>Qualitative</b> rates likelihood and impact on a scale — low, medium, high, or 1 to 5 — and plots them on a matrix. Fast, intuitive, and dependent on judgement. It is the right tool when you have no data, which is most of the time.</p>
<p><b>Quantitative</b> puts money on it:</p>
<ul>
<li><b>AV</b> — asset value. What the asset is worth.</li>
<li><b>EF</b> — exposure factor. The proportion of that value lost in one incident.</li>
<li><b>SLE</b> — single loss expectancy = AV × EF.</li>
<li><b>ARO</b> — annualised rate of occurrence. How many times per year.</li>
<li><b>ALE</b> — annualised loss expectancy = SLE × ARO.</li>
</ul>
<p>Worked: a customer database valued at 2,000,000, an incident destroying 40% of that value, expected once in five years. SLE = 800,000. ARO = 0.2. ALE = 160,000 per year. A control costing 50,000 a year that halves the rate saves 80,000 — it pays. One costing 200,000 does not, and saying so out loud is part of the job.</p>

<div class="callout warn">
<h4>Where quantitative analysis misleads</h4>
<p>The arithmetic is trivial and the inputs are guesses. ARO for a rare event is the weakest number in the model: nobody knows whether a major breach is a one-in-five or one-in-twenty-year event for a specific organisation, and the answer moves ALE by a factor of four.</p>
<p>Expressing a guess in currency makes it look researched. Use quantitative analysis where you have real frequency data — fraud, device loss, routine outages — and qualitative analysis with a written rationale where you do not. The rationale is the part that survives scrutiny, as in module 7.</p>
</div>

<h3>Making the case without catastrophising</h3>
<p>Security teams lose arguments by overstating. If every finding is critical and every year is the year of the catastrophic breach, the credibility is spent before the one genuinely urgent request arrives.</p>
<p>What works with executives is comparative and concrete: this specific control costs X, reduces this specific exposure by this much, and here is a comparable organisation where the absence of it cost Y. Three ranked options with costs and residual risks beats one demand. And when the answer is that the organisation will accept the risk, record it properly and move on — being overruled with documentation is a professional outcome, not a defeat.</p>
`
    },
    {
      id: 'l2',
      title: 'Frameworks: CSF 2.0, ISO 27001 and what each is for',
      html: `
<h2>Frameworks: CSF 2.0, ISO 27001 and what each is for</h2>
<p>Frameworks are not interchangeable, and the practical question is always which problem you are solving: organising a programme, obtaining a certificate, or satisfying a specific regulator.</p>

<h3>NIST Cybersecurity Framework 2.0</h3>
<p>Voluntary, free, widely used as a structure for a security programme. Version 2.0 added a sixth function, and the addition is the interesting part:</p>
<table>
<thead><tr><th>Function</th><th>Concerns</th></tr></thead>
<tbody>
<tr><td><b>GOVERN</b></td><td>Strategy, roles, policy, risk appetite, supply chain oversight — <i>new in 2.0</i></td></tr>
<tr><td><b>IDENTIFY</b></td><td>Assets, risks, business context</td></tr>
<tr><td><b>PROTECT</b></td><td>Safeguards: access control, training, data security, maintenance</td></tr>
<tr><td><b>DETECT</b></td><td>Finding events — monitoring and analysis</td></tr>
<tr><td><b>RESPOND</b></td><td>Acting on incidents — containment, communication, mitigation</td></tr>
<tr><td><b>RECOVER</b></td><td>Restoring capability and improving from what happened</td></tr>
</tbody>
</table>
<p>GOVERN was added because the first version was used, repeatedly, by organisations that implemented technical controls with no accountable owner, no stated risk appetite and no board involvement. It also broadened the framework's scope beyond critical infrastructure to organisations of any size.</p>
<p>CSF is a structure, not a control list. Its value is as a way to organise, communicate and measure a programme across functions, and to show a board a coherent picture.</p>

<h3>ISO/IEC 27001:2022</h3>
<p>Certifiable, which is its defining property. It specifies an <b>information security management system</b>: a managed cycle of scope, risk assessment, treatment, monitoring and improvement, audited by an accredited body.</p>
<p>The 2022 revision restructured Annex A into <b>93 controls across four themes</b> — organisational, people, physical and technological — consolidating the previous 114 and adding controls for threat intelligence, cloud services, data leakage prevention, secure coding and configuration management.</p>

<div class="callout">
<h4>What a certificate does and does not tell you</h4>
<p>ISO 27001 certification says an organisation operates a management system that meets the standard <i>within a declared scope</i>. The scope statement is the most important line on the certificate, and it is routinely narrower than people assume — sometimes one product, one office, one data centre.</p>
<p>When you assess a vendor, read the scope and the <b>Statement of Applicability</b>, which records which Annex A controls they applied and which they excluded with justification. "We are ISO 27001 certified" without a scope is marketing. Ask for the certificate and the SoA.</p>
</div>

<h3>The others, in one line each</h3>
<ul>
<li><b>SOC 2</b> — a US attestation report against trust services criteria. <b>Type I</b> assesses design at a point in time; <b>Type II</b> assesses operating effectiveness over a period, usually 6 to 12 months. Type II is the one worth reading, and reading it means reading the exceptions section, not the opinion.</li>
<li><b>PCI DSS</b> — mandatory for handling payment card data, prescriptive and technical. Version 4.0 added customised approaches allowing alternative means of meeting an objective, which is more flexible and harder to audit.</li>
<li><b>CIS Controls</b> — 18 prioritised controls in implementation groups, the most practical starting point for a small organisation with no programme.</li>
<li><b>NIST SP 800-53</b> — a large control catalogue used by US federal systems; <b>800-171</b> is the subset for contractors handling controlled unclassified information.</li>
<li><b>NIS2</b> and <b>DORA</b> — EU directives imposing security and incident reporting duties on essential entities and on financial services respectively, both with personal management accountability provisions.</li>
</ul>

<div class="callout warn">
<h4>Compliance is a floor</h4>
<p>Every framework describes a minimum that a committee could agree on, lagging practice by years. Organisations have been fully compliant and comprehensively breached, which is not a paradox: the controls were present, documented and ineffective.</p>
<p>The failure mode is treating the audit as the objective. A control implemented to pass an audit is implemented to the standard of the evidence the auditor requests, which is why an organisation can hold a clean report and an unmonitored log pipeline. Use frameworks for structure and completeness, and judge effectiveness separately.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Privacy law: GDPR and Indonesia\'s PDP Law',
      html: `
<h2>Privacy law: GDPR and Indonesia's PDP Law</h2>
<p>Privacy regulation is now the most common reason a security decision becomes a legal obligation, and the two regimes below cover a large share of what you will encounter.</p>

<h3>GDPR, the parts that change engineering</h3>
<p>The EU General Data Protection Regulation applies to processing personal data of people in the EU regardless of where the processor sits, which is why it affects organisations with no European presence.</p>
<ul>
<li><b>Lawful basis.</b> Every processing activity needs one of six: consent, contract, legal obligation, vital interests, public task, or legitimate interests. Consent is the one engineers assume and the hardest to rely on — it must be freely given, specific, informed, unambiguous and as easy to withdraw as to give.</li>
<li><b>Data subject rights.</b> Access, rectification, erasure, restriction, portability and objection. Each is an engineering requirement: you cannot honour an erasure request if you cannot find every copy, including backups, logs and analytics pipelines.</li>
<li><b>Breach notification.</b> To the supervisory authority <b>within 72 hours</b> of becoming aware, where there is risk to individuals. To the individuals themselves without undue delay where the risk is high. Note that the clock starts at awareness, not at confirmation, and "we were still investigating" is not an extension.</li>
<li><b>Data protection by design and by default.</b> Privacy considered at design time, with the most protective settings as standard.</li>
<li><b>DPIA.</b> A data protection impact assessment for high-risk processing — large-scale profiling, systematic monitoring, special category data.</li>
<li><b>Penalties.</b> Up to 20 million euros or 4% of global annual turnover, whichever is higher, for the most serious categories.</li>
</ul>

<div class="callout">
<h4>Controller and processor, because the distinction allocates liability</h4>
<p>The <b>controller</b> decides why and how data is processed. The <b>processor</b> processes on the controller's instructions. If you run a SaaS product, you are typically a processor for your customers' data and a controller for your own employee and prospect data — simultaneously, with different obligations for each.</p>
<p>The relationship requires a written data processing agreement, and processors have direct obligations of their own, including security measures and notifying the controller of breaches without undue delay. "We are only the processor" limits some duties and eliminates none.</p>
</div>

<h3>Indonesia: UU No. 27 of 2022 on Personal Data Protection</h3>
<p>Indonesia's PDP Law was enacted in October 2022 with a two-year transition period for compliance. It is structurally close to GDPR — deliberately so — and the vocabulary maps directly: <i>pengendali data pribadi</i> is the controller, <i>prosesor data pribadi</i> the processor.</p>
<ul>
<li><b>Scope.</b> Applies to processing within Indonesia and to processing outside Indonesia that has legal effect in Indonesia or affects Indonesian data subjects.</li>
<li><b>Legal bases.</b> Six, closely parallel to GDPR's.</li>
<li><b>Specific personal data.</b> A special category covering health, biometrics, genetics, sexual orientation, political views, criminal records and children's data, with stricter requirements.</li>
<li><b>Breach notification.</b> Within <b>3×24 hours</b> to the data subject and the supervisory authority — a tighter and more prescriptive window than GDPR's, and it includes the individual, not only the regulator.</li>
<li><b>Data protection officer.</b> Required where processing is for public services, where core activities require regular systematic large-scale monitoring, or where large-scale specific personal data is processed.</li>
<li><b>Sanctions.</b> Administrative sanctions including fines of up to 2% of annual revenue, alongside criminal provisions for unlawful obtaining, disclosure or falsification of personal data.</li>
</ul>

<div class="callout warn">
<h4>Verify the implementation status before relying on detail</h4>
<p>At the time of writing, the implementing regulations and the independent supervisory authority contemplated by the law have been slower to arrive than the statute's own timetable anticipated, and the enforcement picture has been evolving. The obligations in the law apply regardless; what has been less settled is the machinery through which they are enforced.</p>
<p>Treat the specifics above as the shape of the regime rather than as current operational guidance, and check the present position with the regulator or with Indonesian counsel before making a compliance decision. This is sound practice for any jurisdiction, and particularly so for a regime still being built out.</p>
</div>

<h3>Data localisation and transfer</h3>
<p>Both regimes restrict sending personal data abroad. GDPR permits transfers to countries with an adequacy decision, or under standard contractual clauses with a transfer impact assessment. Indonesia's law permits transfer where the destination has an equivalent or higher level of protection, or with adequate safeguards, or with the data subject's consent.</p>
<p>The engineering consequence is that your choice of cloud region is a legal decision. Sector-specific Indonesian rules — notably in financial services — have additionally imposed localisation and local-processing requirements that go beyond the general law, so the applicable rule may not be the one in the PDP Law at all.</p>
`
    },
    {
      id: 'l4',
      title: 'Audits, third-party risk and policy that gets followed',
      html: `
<h2>Audits, third-party risk and policy that gets followed</h2>

<h3>Working with auditors</h3>
<p>Auditors verify that stated controls exist and operate. They are not adversaries, and treating them as such produces a worse outcome than cooperating, because an auditor who cannot get answers writes findings about the absence of answers.</p>
<ul>
<li><b>Internal audit</b> reports to the board or audit committee rather than to management, which is what gives it the independence to be useful.</li>
<li><b>External audit</b> provides the assurance third parties will accept.</li>
<li><b>Evidence</b> is the currency. A control that works but cannot be evidenced will be recorded as a finding, which is frustrating and correct — an auditor cannot attest to what they cannot see.</li>
<li><b>Sampling</b> is how they work. Twenty-five of your access reviews, not all of them. One failing sample implies a population failure, which is why consistency matters more than any individual instance.</li>
</ul>
<p>The practical advice: never claim a control you cannot demonstrate, never let a finding be about documentation when the control genuinely exists, and when a control genuinely does not exist, say so and show the plan. An auditor who catches an overstatement will test everything else harder.</p>

<h3>Third-party risk, where most programmes are theatre</h3>
<p>You inherit the security of everyone you grant access to, and the standard process — a 200-question spreadsheet answered by the vendor's sales engineer — produces almost no information.</p>
<p>What actually tells you something:</p>
<ol>
<li><b>The SOC 2 Type II exceptions section</b>, not the opinion. Every report has exceptions; what matters is what they were and how they were addressed.</li>
<li><b>The ISO 27001 scope statement and Statement of Applicability</b>, for the reasons in lesson two.</li>
<li><b>Penetration test summaries</b>, with dates. A test from three years ago on a product rewritten since is not evidence.</li>
<li><b>Their incident history</b>, and specifically how they communicated during one. Public post-incident write-ups are unusual and the best signal available.</li>
<li><b>The contract.</b> Breach notification timeframe, right to audit, subprocessor disclosure and change notification, data deletion on termination, liability caps. The security questionnaire is advisory; the contract is the only part that binds.</li>
</ol>

<div class="callout warn">
<h4>Proportionality, and the fourth party</h4>
<p>A vendor with read access to your marketing site does not warrant the same diligence as one holding your customer database or holding administrative access to your estate. Grade by what access and data they hold, not by contract value — the cheap monitoring tool with domain administrator rights is the high-risk vendor.</p>
<p>Then ask who <i>their</i> suppliers are. Several large incidents reached their victims through a supplier's supplier, and almost no questionnaire asks. Subprocessor disclosure in the contract is how you get an answer.</p>
</div>

<h3>Policy that is actually followed</h3>
<p>A hierarchy that people confuse constantly:</p>
<table>
<thead><tr><th>Document</th><th>Is</th><th>Example</th></tr></thead>
<tbody>
<tr><td><b>Policy</b></td><td>What and why. Mandatory. Approved at board level</td><td>"All access to production requires MFA"</td></tr>
<tr><td><b>Standard</b></td><td>Specific mandatory requirements</td><td>"MFA must be phishing-resistant for privileged accounts"</td></tr>
<tr><td><b>Procedure</b></td><td>Step by step how</td><td>"To enrol a security key: ..."</td></tr>
<tr><td><b>Guideline</b></td><td>Recommended, not mandatory</td><td>"Consider a hardware key for personal accounts too"</td></tr>
</tbody>
</table>
<p>The common failure is writing procedures in a policy, which makes the policy need board re-approval whenever a tool changes, so it is never updated and quietly becomes fiction.</p>

<div class="callout">
<h4>The test of a policy</h4>
<p>Can someone follow it without asking a question? Does anyone check whether it is followed? Is there a consequence when it is not? And — the one that decides everything — is the compliant path the easy path?</p>
<p>A policy that makes the secure route harder than the insecure route will be routed around by competent people trying to do their jobs, and the routing will be invisible to you. That is strictly worse than having no policy, because you now believe something that is not true. If you find a policy being widely ignored, the first hypothesis should be that the policy is wrong, not that the staff are.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm11q1', type: 'mcq',
        stem: 'An asset worth 500,000 would lose 60% of its value in an incident expected once every four years. What is the annualised loss expectancy?',
        options: [
          { t: '75,000', correct: true, why: 'SLE = 500,000 × 0.6 = 300,000. ARO = 0.25. ALE = 300,000 × 0.25 = 75,000.' },
          { t: '300,000', why: 'That is the single loss expectancy, before annualising by frequency.' },
          { t: '120,000', why: 'This applies the exposure factor to the annualised figure in the wrong order.' },
          { t: '1,200,000', why: 'This multiplies by four rather than by 0.25.' }
        ],
        explain: 'SLE = AV × EF. ALE = SLE × ARO. The arithmetic is trivial; the ARO is the guess that dominates the result.'
      },
      {
        id: 'm11q2', type: 'mcq',
        stem: 'Which function was added in NIST Cybersecurity Framework 2.0, and why?',
        options: [
          { t: 'GOVERN, because organisations implemented technical controls with no accountable owner, stated risk appetite or board involvement', correct: true, why: 'Version 2.0 added governance as a function in its own right and broadened scope beyond critical infrastructure.' },
          { t: 'RECOVER, because version 1.1 ended at RESPOND', why: 'RECOVER was present in version 1.0.' },
          { t: 'DETECT, because the original framework was prevention-focused', why: 'DETECT was one of the original five functions.' },
          { t: 'COMPLY, to align the framework with ISO 27001', why: 'No such function exists, and CSF does not aim to align with ISO in that way.' }
        ],
        explain: 'CSF is a structure for organising and communicating a programme, not a control list.'
      },
      {
        id: 'm11q3', type: 'mcq',
        stem: 'A vendor states that it is ISO 27001 certified. What is the single most important thing to read?',
        options: [
          { t: 'The scope statement on the certificate, and the Statement of Applicability', correct: true, why: 'Scope is routinely narrower than assumed — one product, one office, one data centre. The SoA records which Annex A controls were applied and which were excluded.' },
          { t: 'The name of the certification body', why: 'Accreditation matters, but it does not tell you what was certified.' },
          { t: 'The expiry date of the certificate', why: 'Worth checking and far less informative than the scope.' },
          { t: 'The number of Annex A controls implemented', why: 'A count without the exclusions and their justifications says little.' }
        ],
        explain: '"We are ISO 27001 certified" without a scope is marketing.'
      },
      {
        id: 'm11q4', type: 'mcq',
        stem: 'Under GDPR, when does the 72-hour breach notification clock begin?',
        options: [
          { t: 'When the organisation becomes aware of the breach, not when the investigation is complete', correct: true, why: 'Awareness starts the clock. An incomplete picture must be notified and supplemented, not withheld pending certainty.' },
          { t: 'When the breach is confirmed by a forensic investigation', why: 'Waiting for confirmation is the most common reason organisations miss the deadline.' },
          { t: 'When the data subjects are first notified', why: 'Notification to individuals is a separate obligation with a different trigger.' },
          { t: 'When the supervisory authority first makes contact', why: 'The duty to notify is proactive.' }
        ],
        explain: 'Partial notification within 72 hours with follow-up detail is the expected behaviour.'
      },
      {
        id: 'm11q5', type: 'mcq',
        stem: 'What breach notification window does Indonesia\'s PDP Law (UU No. 27/2022) specify?',
        options: [
          { t: '3×24 hours, to both the data subject and the supervisory authority', correct: true, why: 'Tighter and more prescriptive than GDPR, and notably it includes the individual rather than only the regulator.' },
          { t: '72 hours to the supervisory authority only', why: 'That is the GDPR structure. The Indonesian law also requires notifying the data subject.' },
          { t: '30 days to the data subject', why: 'No such period appears in the law.' },
          { t: 'There is no statutory notification requirement', why: 'There is, and it is among the stricter elements of the regime.' }
        ],
        explain: 'Verify current implementing regulations and the enforcement machinery before making a compliance decision — that part of the regime has been slower to settle than the statute itself.'
      },
      {
        id: 'm11q6', type: 'multi',
        stem: 'A SaaS company processes customer data on behalf of its clients and also holds its own staff HR records. Which statements are correct? Select all that apply.',
        options: [
          { t: 'It is a processor in respect of customer data', correct: true, why: 'It processes that data on the customers\' instructions, and they decide the purposes.' },
          { t: 'It is a controller in respect of its own employee records', correct: true, why: 'It decides why and how employee data is processed, which makes it the controller for that processing.' },
          { t: 'Processors have direct obligations of their own, including security measures and breach notification to the controller', correct: true, why: 'Being a processor limits some duties and eliminates none.' },
          { t: 'As a processor it bears no liability for a breach of customer data', why: 'Processors can be directly liable, and the data processing agreement allocates further responsibility contractually.' }
        ],
        explain: 'Most organisations are both roles simultaneously, for different processing activities.'
      },
      {
        id: 'm11q7', type: 'mcq',
        stem: 'What is the difference between a SOC 2 Type I and a Type II report?',
        options: [
          { t: 'Type I assesses control design at a point in time; Type II assesses operating effectiveness over a period, typically 6 to 12 months', correct: true, why: 'Type II is the one worth reading, because it tests whether the controls actually ran.' },
          { t: 'Type I covers security and Type II adds availability and confidentiality', why: 'Trust services criteria selection is independent of report type.' },
          { t: 'Type I is performed internally and Type II by an external auditor', why: 'Both are performed by an external auditor.' },
          { t: 'Type II is required for public companies and Type I for private ones', why: 'Neither is mandated by company status.' }
        ],
        explain: 'When you read a Type II, read the exceptions section. The opinion tells you much less.'
      },
      {
        id: 'm11q8', type: 'fill',
        stem: 'What term describes the risk that remains after controls have been applied?',
        accept: ['residual\\s*risk', 'residual'],
        answerShown: 'Residual risk',
        placeholder: 'two words',
        explain: 'Inherent risk is before controls. Showing both makes the value of the control programme legible to budget holders.'
      },
      {
        id: 'm11q9', type: 'mcq',
        stem: 'Which document in the policy hierarchy states mandatory specific requirements, sitting between policy and procedure?',
        options: [
          { t: 'Standard', correct: true, why: 'Policy states what and why; a standard states the specific mandatory requirement; a procedure states the steps.' },
          { t: 'Guideline', why: 'Guidelines are recommended rather than mandatory.' },
          { t: 'Baseline', why: 'A baseline is a configuration reference, not a tier of the policy hierarchy.' },
          { t: 'Charter', why: 'A charter establishes a function\'s authority and remit.' }
        ],
        explain: 'Writing procedures into a policy means the policy needs board re-approval when a tool changes, so it is never updated and becomes fiction.'
      },
      {
        id: 'm11q10', type: 'mcq',
        stem: 'A security policy is widely ignored across the organisation. What should your first hypothesis be?',
        options: [
          { t: 'The policy makes the secure path harder than the insecure path and should be redesigned', correct: true, why: 'Competent people route around obstacles to doing their jobs, and the routing is invisible to you — which is worse than no policy, because you believe something untrue.' },
          { t: 'Staff require additional security awareness training', why: 'Usually the first response and rarely the cause. Training does not fix an unusable process.' },
          { t: 'Disciplinary enforcement needs to be stricter', why: 'Enforcement against a policy that obstructs the work produces resentment and concealment.' },
          { t: 'The policy needs board re-approval to carry authority', why: 'Authority is not the issue when the problem is usability.' }
        ],
        explain: 'The test of a policy: is the compliant path the easy path?'
      },
      {
        id: 'm11q11', type: 'multi',
        stem: 'Which sources give genuine information when assessing a vendor\'s security? Select all that apply.',
        options: [
          { t: 'The exceptions section of a SOC 2 Type II report', correct: true, why: 'Every report has exceptions. What they were and how they were handled is the signal.' },
          { t: 'The contract terms on breach notification, subprocessors and data deletion', correct: true, why: 'The questionnaire is advisory. The contract is the only part that binds.' },
          { t: 'Public post-incident write-ups the vendor has published about itself', correct: true, why: 'Rare, and the best available signal about how an organisation behaves under pressure.' },
          { t: 'A completed 200-question security questionnaire', why: 'Usually answered by a sales engineer and almost never verified. It produces documentation, not information.' }
        ],
        explain: 'Grade diligence by the access and data the vendor holds. The cheap tool with domain admin rights is the high-risk vendor.'
      },
      {
        id: 'm11q12', type: 'mcq',
        stem: 'An organisation holds a clean ISO 27001 certificate and a clean SOC 2 Type II, and is then comprehensively breached. How should this be understood?',
        options: [
          { t: 'Compliance establishes a minimum that a committee agreed on; controls can be present, documented and ineffective', correct: true, why: 'Frameworks lag practice by years. A control implemented to pass an audit is implemented to the standard of the evidence the auditor requested.' },
          { t: 'The certification bodies must have been negligent', why: 'Possible but not the general explanation. Audits sample against a standard; they do not simulate an adversary.' },
          { t: 'It indicates the frameworks are worthless and should be abandoned', why: 'An overcorrection. They provide structure and completeness, which is real value.' },
          { t: 'The breach must have involved a zero-day no framework could address', why: 'Most such breaches involve known weaknesses that were nominally covered.' }
        ],
        explain: 'Use frameworks for structure. Judge effectiveness separately, by testing — which is what phases 2 and 3 are for.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build a risk register and read a real policy',
    html: `
<h3>Part 1 — A risk register with five entries</h3>
<p>Take the threat profile you built in module 8 and convert its top five threats into risk register entries. Each entry needs, at minimum:</p>
<ul>
<li><b>Risk statement</b> in the form: <i>event</i> → <i>cause</i> → <i>consequence</i>. "Customer database exfiltrated, through a dormant integration credential, resulting in regulatory notification and loss of two major accounts." Not "data breach".</li>
<li><b>Inherent rating</b> — likelihood and impact before controls.</li>
<li><b>Existing controls</b>, named specifically.</li>
<li><b>Residual rating</b> — after those controls.</li>
<li><b>Treatment</b> — mitigate, transfer, avoid, accept — with the next action and owner.</li>
<li><b>Review date.</b></li>
</ul>
<p>The discipline is in the risk statement. If it does not contain a cause and a consequence, it is not actionable, and most real registers are full of entries that are not.</p>

<h3>Part 2 — Quantify one of them</h3>
<p>Pick the entry where you have the best information and work out AV, EF, SLE, ARO and ALE. Then write down, honestly, how confident you are in the ARO and what would change it.</p>
<p>Now price a control that would halve the frequency. Does it pay? If it does not pay and you still think it should be implemented, write the argument that is not financial — there usually is one, involving regulatory exposure or reputational consequence, and being able to make it explicitly is the skill.</p>

<h3>Part 3 — Read a policy you are subject to</h3>
<p>Find the acceptable use or information security policy at your employer or institution. Actually read it, which most people never have.</p>
<p>Then answer: Which clauses are you currently in breach of? How would anyone know? Is the compliant path the easy path? Are there procedures embedded where standards should be, so that the document is out of date? Is there anything in it that is simply no longer true about how the organisation works?</p>
<p>Write 200 words on how you would improve it. This is a real deliverable in a GRC role and the exercise of reading one critically is the whole skill.</p>

<h3>Part 4 — Apply a privacy regime to a real flow</h3>
<p>Take one data flow you understand — a signup form, an analytics pipeline, a support ticket system — and answer:</p>
<ol>
<li>What personal data does it collect, field by field?</li>
<li>What is the lawful basis for each field, and is consent being relied on where contract or legitimate interests would be sounder?</li>
<li>Where does the data end up, including every third party and every region?</li>
<li>If a deletion request arrived today, could you find every copy — including backups, logs, analytics and any caches?</li>
<li>If this flow were breached, who must be notified, within what window, and who would make that call at 02:00 on a Saturday?</li>
</ol>
<p>Question four is where most organisations fail, and question five is where they fail expensively.</p>

<div class="callout">
<h4>The habit worth building</h4>
<p>Whenever you read that an organisation was fined under a privacy regime, find the regulator's decision rather than the news article. The decisions describe exactly which control was absent and exactly how the regulator reasoned about it, and reading five of them teaches more about applied privacy engineering than any summary.</p>
</div>
`
  }
};
