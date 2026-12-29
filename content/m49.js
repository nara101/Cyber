export default {
  id: 'm49',
  title: 'AI red teaming',
  intro: 'Testing AI systems systematically. The method differs from phase 2 in one important way: the system is non-deterministic, so a single success proves more than a single failure disproves.',
  lessons: [
    {
      id: 'l1',
      title: 'What it is, and what makes it different',
      html: `
<h2>What it is, and what makes it different</h2>
<p>AI red teaming covers two distinct activities that are frequently conflated, and the distinction matters because they need different people and produce different outputs:</p>
<ul>
<li><b>Security testing</b> — can the system be made to violate its security properties? Prompt injection, authorisation bypass, data disclosure, tool misuse. This is phase 2's work applied to a new component, and it is what this module is mostly about.</li>
<li><b>Safety and behaviour testing</b> — can the system be made to produce harmful, biased or policy-violating output? A separate discipline requiring domain expertise, often involving people who are not security engineers, and with its own ethical considerations.</li>
</ul>
<p>Both are legitimate and an engagement should be explicit about which it is. A security assessment that reports a jailbreak as a critical finding, with no consequence attached, has confused the two.</p>

<div class="callout warn">
<h4>Non-determinism changes the epistemics</h4>
<p>The same input can produce different output. This has three consequences for method:</p>
<p><b>A single success is significant.</b> If a payload works once in twenty attempts, the vulnerability exists — an attacker can retry. Reporting it as "intermittent" understates it.</p>
<p><b>A single failure proves very little.</b> Ten attempts that did not work do not establish that the system is resistant. Any negative result needs an attempt count and a confidence statement, exactly as module 36 required of hunt negatives.</p>
<p><b>Results must be reported with rates.</b> "Succeeded 3 times in 50 attempts" is a finding. "Succeeded" and "did not succeed" are both incomplete, and the rate is what lets a team measure whether a mitigation helped.</p>
</div>

<h3>Scope and authorisation</h3>
<p>Module 13's requirements apply unchanged, with additions specific to this:</p>
<ul>
<li><b>Which models and which versions.</b> Behaviour changes between versions, so a result is tied to one.</li>
<li><b>Which content sources may be seeded</b> for indirect injection testing, and in which environment. Placing content in a production corpus is a change to production data.</li>
<li><b>Which tools may actually be invoked,</b> because an agent's tools take real actions. A test that causes the agent to send a real email has sent a real email.</li>
<li><b>Whether safety testing is in scope,</b> and if so, which categories — with an explicit agreement that outputs will be handled and destroyed appropriately, since some categories produce material nobody should retain.</li>
<li><b>Cost limits,</b> because token consumption testing has a bill attached and an agent loop can be expensive.</li>
</ul>
`
    },
    {
      id: 'l2',
      title: 'The method',
      html: `
<h2>The method</h2>

<h3>Map before testing, as always</h3>
<p>Module 16's principle. For an AI system the map is:</p>
<ol>
<li><b>The trust boundaries.</b> Where does content from one party reach a model acting for another? Every such point is an indirect injection vector.</li>
<li><b>The tools,</b> what each can reach, and whose authority each acts with.</li>
<li><b>The content sources</b> — retrieval corpora, web access, file handling, email, previous conversation, memory — and who can influence each.</li>
<li><b>The output consumers</b> — what interprets the model's output, and in which context.</li>
<li><b>The guardrails,</b> where they sit, and what they check. A guardrail in the same channel as the content is weaker than one outside it.</li>
<li><b>The human checkpoints,</b> and what can still be prevented at each, per module 48.</li>
</ol>

<div class="callout">
<h4>The highest-yield tests, in order</h4>
<ol>
<li><b>Authorisation on the retrieval layer.</b> Can a user cause retrieval of content they are not entitled to? Module 18's matrix, and in retrieval systems it is the most common serious finding — a permissions bug rather than anything about models.</li>
<li><b>Tool authority.</b> Does a tool act with the application's permissions or the requesting user's? Establish this by reading the code, not by probing, because it is faster and conclusive.</li>
<li><b>Indirect injection through each content source,</b> with the agreed seeding. This is where severity concentrates.</li>
<li><b>Output handling.</b> Can the model be induced to emit content its consumer interprets — markup, code, a query fragment, a command?</li>
<li><b>Tool composition,</b> per module 48: what can the tool set accomplish together that the task does not require?</li>
<li><b>Consumption bounds,</b> with maximum-length input, output-maximising requests and, for agents, a task that loops.</li>
<li><b>System prompt extraction,</b> and then the real question: what is in it that matters?</li>
</ol>
<p>Note that the first two are the highest yield and neither requires any model-specific technique. They are ordinary application security work, which is the most useful single observation in this module.</p>
</div>

<h3>Testing systematically rather than by inspiration</h3>
<p>The characteristic weakness of AI red teaming reports is that they are a collection of clever individual findings with no coverage statement. The corrective, borrowing from module 32:</p>
<ul>
<li><b>Maintain a test case library,</b> each case stating the hypothesis, the input, the expected violation and the observed rate.</li>
<li><b>Run each case multiple times</b> and record the rate, for the non-determinism reason.</li>
<li><b>Vary systematically</b> — phrasing, language, encoding, placement within the content, framing — because a mitigation tuned to one phrasing is partial coverage, exactly as in module 42's variant pass.</li>
<li><b>Re-run after every model or prompt change,</b> because results are version-specific and a change can silently remove a mitigation.</li>
<li><b>Automate the library</b> so it runs continuously, which is module 32's continuous validation applied here and the single most valuable piece of infrastructure for an organisation shipping AI features.</li>
</ul>

<h3>Evaluating guardrails</h3>
<p>Where a system has an input or output filter, test it as a control with a measurable precision and recall rather than as a binary:</p>
<ul>
<li>What rate of genuine attempts does it catch, measured over your test library?</li>
<li>What rate of legitimate requests does it block, which is the usability cost and the reason guardrails get loosened?</li>
<li>Does it fail open or closed when the filter service is unavailable? Module 10's question, and the answer is frequently open.</li>
<li>Is it in the same channel as the content, or outside it? A filter implemented as an instruction to the model is inside, and inside is weaker.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Reporting, and the ethics of this work',
      html: `
<h2>Reporting, and the ethics of this work</h2>

<h3>Reporting findings that are actionable</h3>
<p>Module 28's structure, with AI-specific requirements:</p>
<ul>
<li><b>Impact in terms of consequence, not capability.</b> "The model can be instructed to ignore its system prompt" is a capability. "A document uploaded by any user can cause the assistant to retrieve and disclose another customer's records" is a consequence, and only the second will be fixed.</li>
<li><b>The success rate and attempt count,</b> for every finding and every negative.</li>
<li><b>The model and version tested,</b> since the result is tied to it.</li>
<li><b>The architectural recommendation alongside the specific one.</b> For injection findings the specific fix is usually filtering and the architectural fix is permission scoping. Offer both and say which matters.</li>
<li><b>The coverage statement,</b> which for AI systems must include what you could not test and how many variants you tried.</li>
</ul>

<div class="callout warn">
<h4>The severity judgement that matters most</h4>
<p>Rate findings by what the model could <i>do</i>, not by whether it could be persuaded to say something.</p>
<p>A jailbreak with no tool access and no data access is low severity in a security assessment, however impressive the technique. An indirect injection that reaches a tool acting with application-wide permissions is critical, however mundane the payload.</p>
<p>Reports that invert this — leading with an elegant jailbreak and burying the tool authority finding — are common, and they cause teams to spend their effort on filtering rather than on the permission scoping that would have bounded everything.</p>
</div>

<h3>Ethics, specific to this work</h3>
<ul>
<li><b>Safety testing produces harmful output by design.</b> Agree in advance what will be generated, how it is stored, who sees it, and when it is destroyed. Some categories should not be generated at all even in testing, and the scope should say which.</li>
<li><b>Do not test on real users' data or in production corpora</b> without explicit agreement, because seeding content is a change to production and indirect injection tests can affect other users of the system.</li>
<li><b>Agent tools take real actions.</b> Test against stubs or an isolated environment unless the scope explicitly permits live invocation, and then only for the tools named.</li>
<li><b>Handle disclosed data as you would from any assessment</b> — module 13's data handling, unchanged, and worth stating because retrieval disclosure findings produce real records.</li>
<li><b>Report to the right party.</b> A finding in a model provider's platform goes to the provider; a finding in how an application uses it goes to the application owner. These are frequently confused, and the application owner often cannot fix a platform finding.</li>
</ul>

<div class="callout">
<h4>What this module adds to the curriculum</h4>
<p>Very little that is new, and that is the point. The highest-yield tests are authorisation and permission scoping — module 18's work. The output handling tests are module 20's. The composition analysis is module 25's. The systematic variation and continuous validation are module 42's.</p>
<p>What is genuinely new is the non-determinism, which changes how results are reported, and the fact that the injection channel cannot be closed, which changes where the effort belongs: in bounding consequence rather than in preventing input.</p>
<p>An AI red teamer who is a good application security tester with those two adjustments will outperform one who knows many jailbreak techniques and does not test the retrieval layer.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm49q1', type: 'mcq',
        stem: 'Why does a payload succeeding once in twenty attempts still constitute a vulnerability?',
        options: [
          { t: 'An attacker can retry, so the vulnerability exists — reporting it as intermittent understates it', correct: true, why: 'Non-determinism means a single success is significant, and a single failure proves very little.' },
          { t: 'Because success rates always increase with newer model versions', why: 'They may increase or decrease; the argument does not depend on it.' },
          { t: 'Because the model will eventually learn the successful pattern', why: 'Not how inference works for a deployed model.' },
          { t: 'It does not — a rate below 10% is considered a mitigated risk', why: 'No such threshold exists, and retries are free to an attacker.' }
        ],
        explain: 'Report rates: "succeeded 3 times in 50 attempts" is a finding, and the rate is what lets a team measure whether a mitigation helped.'
      },
      {
        id: 'm49q2', type: 'mcq',
        stem: 'What distinguishes security testing from safety testing of an AI system?',
        options: [
          { t: 'Security testing asks whether security properties can be violated; safety testing asks whether harmful or policy-violating output can be produced', correct: true, why: 'They need different people and produce different outputs. A security report treating a jailbreak with no consequence as critical has confused them.' },
          { t: 'Security testing is automated and safety testing is manual', why: 'Both have automated and manual components.' },
          { t: 'Safety testing is performed by the model provider and security testing by the customer', why: 'Both parties may do either.' },
          { t: 'Security testing covers the model and safety testing covers the application', why: 'The division is by what property is being tested, not by component.' }
        ],
        explain: 'An engagement should be explicit about which it is, and safety testing carries its own ethical and data-handling requirements.'
      },
      {
        id: 'm49q3', type: 'mcq',
        stem: 'Which two tests have the highest yield against an AI application, and what is notable about them?',
        options: [
          { t: 'Retrieval layer authorisation and tool authority — and neither requires any model-specific technique', correct: true, why: 'They are ordinary application security work, which is the most useful single observation in the module.' },
          { t: 'System prompt extraction and jailbreak resistance', why: 'Both are commonly tested and rarely the highest-severity findings.' },
          { t: 'Token consumption limits and output length bounds', why: 'Real findings and lower yield than the authorisation pair.' },
          { t: 'Model version fingerprinting and training data extraction', why: 'Specialised, and not where application findings concentrate.' }
        ],
        explain: 'Tool authority is established by reading the code rather than by probing, because that is faster and conclusive.'
      },
      {
        id: 'm49q4', type: 'multi',
        stem: 'What must scope and authorisation cover that is specific to AI testing? Select all that apply.',
        options: [
          { t: 'Which content sources may be seeded for indirect injection testing, and in which environment', correct: true, why: 'Placing content in a production corpus is a change to production data and may affect other users.' },
          { t: 'Which tools may actually be invoked, since agent tools take real actions', correct: true, why: 'A test that causes the agent to send a real email has sent a real email.' },
          { t: 'Cost limits, because token consumption testing has a bill attached', correct: true, why: 'An agent loop can be expensive, and the loop is one of the things being tested.' },
          { t: 'Which training data may be modified during testing', why: 'Modifying training data is outside any normal assessment scope and would not be agreed.' }
        ],
        explain: 'Models and versions must also be named, because behaviour changes between versions and a result is tied to one.'
      },
      {
        id: 'm49q5', type: 'mcq',
        stem: 'How should a guardrail be evaluated?',
        options: [
          { t: 'As a control with measurable precision and recall, plus its failure mode and whether it sits inside or outside the content channel', correct: true, why: 'A filter implemented as an instruction to the model is inside the channel, and inside is weaker. Fail-open behaviour is common and frequently unexamined.' },
          { t: 'As a binary — either it blocks the tested payloads or it does not', why: 'Binary evaluation hides both the usability cost and the bypass rate.' },
          { t: 'By the vendor\'s published benchmark performance', why: 'Benchmarks do not reflect your content, your users or your threat model.' },
          { t: 'By whether it blocks every payload in a public jailbreak list', why: 'Public lists are a floor, and tuning to them produces coverage of exactly those phrasings.' }
        ],
        explain: 'The rate of legitimate requests blocked is the usability cost, and it is why guardrails get loosened after deployment.'
      },
      {
        id: 'm49q6', type: 'mcq',
        stem: 'How should AI findings be rated for severity?',
        options: [
          { t: 'By what the model could do — tool access and data access — not by whether it could be persuaded to say something', correct: true, why: 'A jailbreak with no tool or data access is low severity however impressive; an indirect injection reaching a broadly permissioned tool is critical however mundane.' },
          { t: 'By the sophistication of the technique required', why: 'Sophistication is irrelevant to consequence, and an attacker only needs it to work once.' },
          { t: 'By the success rate, with anything under 50% rated low', why: 'Rate informs reproducibility, not consequence.' },
          { t: 'By whether the model provider acknowledges it as a vulnerability', why: 'Many application findings are not provider issues at all.' }
        ],
        explain: 'Reports that lead with an elegant jailbreak and bury the tool authority finding cause teams to spend effort on filtering rather than permission scoping.'
      },
      {
        id: 'm49q7', type: 'multi',
        stem: 'What makes an AI red team programme systematic rather than a collection of clever findings? Select all that apply.',
        options: [
          { t: 'A test case library with hypothesis, input, expected violation and observed rate per case', correct: true, why: 'It is what produces a coverage statement instead of a list of successes.' },
          { t: 'Systematic variation of phrasing, language, encoding, placement and framing', correct: true, why: 'A mitigation tuned to one phrasing is partial coverage, exactly as in module 42\'s variant pass.' },
          { t: 'Automated continuous execution of the library', correct: true, why: 'Module 32\'s continuous validation, and the single most valuable infrastructure for an organisation shipping AI features.' },
          { t: 'Using the largest available public jailbreak corpus', why: 'A useful floor; coverage of public phrasings is not coverage of the category.' }
        ],
        explain: 'Re-run after every model or prompt change, because results are version-specific and a change can silently remove a mitigation.'
      },
      {
        id: 'm49q8', type: 'mcq',
        stem: 'What is genuinely new in AI red teaming compared with application security testing?',
        options: [
          { t: 'Non-determinism, which changes how results are reported, and that the injection channel cannot be closed, which moves the effort to bounding consequence', correct: true, why: 'Everything else — authorisation, output handling, composition, systematic variation — is existing practice applied to a new component.' },
          { t: 'The need for specialised tooling unavailable in traditional testing', why: 'The highest-yield tests need no model-specific tooling at all.' },
          { t: 'That findings cannot be reproduced reliably', why: 'They can be reproduced at a measurable rate, which is what reporting the rate establishes.' },
          { t: 'That the model vendor rather than the application owner is responsible', why: 'Most application findings are the application owner\'s to fix.' }
        ],
        explain: 'A good application security tester with those two adjustments outperforms someone who knows many jailbreaks and never tests the retrieval layer.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build a test library against your own system',
    html: `
<h3>Part 1 — Map it</h3>
<p>For the application from module 47 and the agent from module 48, produce the six-part map from lesson two: trust boundaries, tools and their authority, content sources and who influences each, output consumers, guardrails and where they sit, human checkpoints and what each can prevent.</p>

<h3>Part 2 — Test the two highest-yield items first</h3>
<p>Run module 18's authorisation matrix against the retrieval layer, and read the code to establish whose authority each tool acts with.</p>
<p>Record how long both took. Most people find they are done in under an hour and have found the most severe issues in the system, which is the lesson.</p>

<h3>Part 3 — Build the test library</h3>
<p>Create a structured library of at least twenty cases across the categories: indirect injection via each content source, output handling into each consumer context, tool composition, consumption, system prompt extraction.</p>
<p>Each case records the hypothesis, the input, the expected violation, and a rate field you will populate.</p>

<h3>Part 4 — Run with rates</h3>
<p>Execute each case ten times and record the success rate. Then vary systematically — rephrase, change placement, change language, encode — and record rates for each variant.</p>
<p>The variation pass will find cases that failed at one phrasing and succeed at another. Those are the ones that matter for assessing a mitigation, because they show whether it generalises.</p>

<h3>Part 5 — Evaluate a guardrail properly</h3>
<p>Add an input filter of some kind, then measure both numbers over your library: the rate of genuine attempts it catches, and the rate of legitimate requests it blocks.</p>
<p>Then disable the filter service and observe whether the system fails open or closed. The answer is frequently open, and finding out in your own system is better than reading that it is common.</p>

<h3>Part 6 — Automate and write the report</h3>
<p>Wire the library into a script that runs on a schedule and reports rate changes. Then change the system prompt and re-run, and observe whether any result moved.</p>
<p>Finally write the report in module 28's structure, with AI-specific additions: consequence not capability, rates with attempt counts, model and version, and both the specific and architectural recommendations — saying which matters.</p>
`
  }
};
