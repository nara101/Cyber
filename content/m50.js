export default {
  id: 'm50',
  title: 'Defending AI systems',
  intro: 'The defensive side: what telemetry an AI system should produce, how to detect misuse, and how to answer "are we affected" when a model or dataset turns out to be a problem.',
  lessons: [
    {
      id: 'l1',
      title: 'Telemetry and detection for AI components',
      html: `
<h2>Telemetry and detection for AI components</h2>
<p>Module 12's accounting requirement applies to a component that reads, decides and acts. Most AI deployments log far less than this, because logging was designed around the application and the model was added to it.</p>

<h3>What must be logged</h3>
<ul>
<li><b>Every request and response,</b> with the user identity and session. Note the privacy consequence immediately: these contain whatever users typed, which may include personal or sensitive data, so retention and access control need deciding at design time rather than afterwards.</li>
<li><b>Retrieved context</b> — which documents, from which corpus, authorised against which identity. Without this you cannot investigate a disclosure.</li>
<li><b>Every tool invocation,</b> with arguments, result, and whose authority it ran under, per modules 47 and 48.</li>
<li><b>Memory writes</b> with provenance.</li>
<li><b>Guardrail decisions,</b> both blocks and passes, because the block rate is a detection signal and the pass rate is the control's measured recall.</li>
<li><b>Model and prompt version</b> per request, so a behaviour change can be attributed to a deployment.</li>
<li><b>Consumption</b> per request and per user.</li>
</ul>

<div class="callout warn">
<h4>The logging privacy trade-off, decided deliberately</h4>
<p>Full prompt and response logging is what makes investigation possible and is also a store of everything users have told the system. Module 11's obligations apply directly, and this is a genuine conflict rather than one that dissolves on inspection.</p>
<p>The defensible resolution: log fully, with short retention for raw content and longer retention for metadata — identity, tool calls, retrieval decisions, guardrail outcomes, consumption. The metadata answers most investigative questions and carries far less personal data, which is the same tiering argument as module 30's log value per byte, with privacy rather than cost as the constraint.</p>
<p>Then apply the access controls: who can read conversation logs, and is that reading itself logged? Module 31 made the point about SIEMs; it applies more sharply here, because the content is people's own words.</p>
</div>

<h3>The detections</h3>
<p>Drawing together the recommendations from modules 47 and 48:</p>
<ul>
<li><b>A tool call whose authorisation differs from the requesting user's entitlements.</b> Should be impossible; near-perfect rule.</li>
<li><b>Retrieval returning content outside the requesting user's permissions,</b> which is the same property checked at the retrieval layer.</li>
<li><b>Tool sequences outside the baseline for the task type,</b> which works well because agent tasks are repetitive — module 31's baseline comparison.</li>
<li><b>Outbound destinations outside the baseline,</b> for the read-plus-send combination.</li>
<li><b>Memory writes originating from retrieved rather than user-supplied content.</b></li>
<li><b>Guardrail block rate per user,</b> which is the AI equivalent of module 18's authorisation denial rate: a user generating many blocks is probing.</li>
<li><b>Confirmation approval latency,</b> the oversight overwhelm signal from module 48.</li>
<li><b>Consumption outliers,</b> per user and per task.</li>
<li><b>Output that would be interpreted by its consumer</b> — markup, code, query fragments — detected at the boundary rather than relying on the model not to produce it.</li>
</ul>
<p>Note how many are baseline comparisons rather than pattern matches. Module 31's observation holds here too: the valuable detections compare against normal, and AI workloads are unusually easy to baseline because their task shapes repeat.</p>
`
    },
    {
      id: 'l2',
      title: 'Model supply chain and the AI inventory',
      html: `
<h2>Model supply chain and the AI inventory</h2>

<h3>What you are actually importing</h3>
<p>Module 23's dependency arithmetic applies, with worse provenance. A model artefact is a large opaque file that your runtime loads and executes against. The specific considerations:</p>
<ul>
<li><b>Serialisation format.</b> Some model formats are general-purpose serialisation formats, which means loading a model is deserialising untrusted data — module 21's category exactly, with a gadget chain available in the loading library. Prefer formats designed to carry only tensor data rather than arbitrary objects.</li>
<li><b>Provenance.</b> Who published it, from what source, and is there anything cryptographic binding the artefact to that claim? Usually there is not, which makes this weaker than package provenance from module 23.</li>
<li><b>Fine-tuning and adapters,</b> which are smaller artefacts from more sources and receive less scrutiny than base models.</li>
<li><b>Datasets,</b> where poisoning is a genuine concern for anyone training or fine-tuning, and where provenance is weakest of all.</li>
<li><b>Inference frameworks and their dependencies,</b> which are ordinary software supply chain per module 23 and frequently large.</li>
</ul>

<div class="callout bad">
<h4>Loading a model is code execution</h4>
<p>This deserves stating plainly because it is widely not appreciated. Depending on format and framework, loading a model file can execute code from that file. An organisation that downloads models from a public hub and loads them in a privileged environment has a remote code execution exposure with no exploit required.</p>
<p>The controls: prefer tensor-only formats; load untrusted models in an isolated, unprivileged environment with no credentials and no network, per module 21's sandbox requirement; scan artefacts where tooling exists; and pin by digest, per module 23.</p>
</div>

<h3>The AI inventory</h3>
<p>Module 9 established why an SBOM matters: answering "are we affected" in an hour rather than three weeks. The same requirement applies to AI components, and almost nobody has one.</p>
<p>What it should record, per deployed AI feature:</p>
<ul>
<li>Which models, which versions, from which source, pinned how.</li>
<li>Which datasets were used for fine-tuning, from which source.</li>
<li>Which inference framework and version.</li>
<li>Which tools the system can call, and whose authority each uses.</li>
<li>Which content sources it processes, and who can influence each.</li>
<li>Which data flows into prompts, and its classification.</li>
<li>Where it is deployed, and what it can reach.</li>
<li>Who owns it.</li>
</ul>

<div class="callout">
<h4>The question this inventory answers</h4>
<p>When a model, dataset or framework turns out to be compromised, backdoored or withdrawn — and when a regulator or customer asks where AI is used in your organisation and on what data — you need the answer quickly.</p>
<p>The second question is increasingly common and most organisations cannot answer it at all, because AI features were added by individual teams without central visibility. That is the same shadow IT problem from module 8, in its most current form: the surface grew faster than anyone mapped it.</p>
<p>So the first defensive action for most organisations is not a control. It is finding out where AI is already deployed, which teams added it, on what data, with what access. That inventory frequently surprises the people who commission it.</p>
</div>

<h3>MITRE ATLAS</h3>
<p>ATLAS is the adversarial threat landscape knowledge base for AI systems, structured like ATT&CK: tactics, techniques, and documented case studies. Its uses are the same as ATT&CK's from module 8 and module 32 — a shared vocabulary, a checklist of what to consider, and a structure for mapping coverage.</p>
<p>And its limitation is the same: coverage percentages against it mislead for exactly the reasons in module 32. Use it to think with, not to score with.</p>
`
    },
    {
      id: 'l3',
      title: 'Governance, incident response and the realistic programme',
      html: `
<h2>Governance, incident response and the realistic programme</h2>

<h3>Responding to an AI incident</h3>
<p>The incident types and what each requires:</p>
<ul>
<li><b>Data disclosure through retrieval.</b> Scope from the retrieval logs: which documents were returned to which identities. Without those logs you cannot scope it, and module 41's notification argument applies — you assume the corpus.</li>
<li><b>Tool misuse via injection.</b> Scope from the tool invocation log: what was done, under whose authority. Then treat the actions as you would any unauthorised action by that identity.</li>
<li><b>Memory or corpus poisoning.</b> Identify what was written, when, by what route, and which subsequent tasks were influenced. Then remove it — and note that identifying influenced tasks requires the per-request logging from lesson one.</li>
<li><b>Model or supply chain compromise.</b> The inventory question: which deployments use the affected artefact, in which versions.</li>
<li><b>Consumption abuse.</b> Usually visible as cost before it is visible as security, which is why finance frequently reports these first.</li>
</ul>
<p>In each case the response is ordinary incident response from module 39 — scope, contain, eradicate, recover, review — and the limiting factor is whether the telemetry from lesson one exists.</p>

<div class="callout warn">
<h4>Containment options specific to AI systems</h4>
<ul>
<li><b>Disable the affected tool,</b> which is usually the fastest meaningful containment and is reversible.</li>
<li><b>Revert to a previous prompt or model version,</b> which requires versioning both — another reason to log the version per request.</li>
<li><b>Clear or quarantine memory,</b> for poisoning.</li>
<li><b>Remove the poisoned content from the corpus and reindex,</b> which is slower than it sounds and should be rehearsed.</li>
<li><b>Tighten the guardrail,</b> which is mitigation rather than fix and buys time, exactly as a WAF rule does in module 17.</li>
<li><b>Disable the feature,</b> which for a non-critical AI feature is often proportionate and is a decision worth pre-authorising.</li>
</ul>
<p>That last point is worth making to a team in advance: for most AI features, turning it off is a tolerable outcome, and agreeing who can do that at 03:00 is module 39's authority question for a new component.</p>
</div>

<h3>Governance that is proportionate</h3>
<p>AI governance frameworks exist and are mostly reasonable. The practical core for a security function:</p>
<ul>
<li><b>Know where AI is deployed,</b> which is the inventory above and the precondition for everything else.</li>
<li><b>Review before deployment,</b> for the specific things: tool authority, retrieval authorisation, output handling, data in prompts, human checkpoints. Five questions, not a committee.</li>
<li><b>Classify by consequence,</b> not by whether it uses AI. A model summarising public documents and a model with write access to customer records need very different scrutiny, and treating them the same produces either theatre or obstruction.</li>
<li><b>Decide the data question explicitly:</b> what may be sent to which provider, under what contractual terms, with what retention and training-use commitments. This is module 11's third-party risk work, and it is frequently the question legal asks first.</li>
<li><b>Require the telemetry</b> from lesson one as a deployment condition, because retrofitting it is harder and it is what makes everything else possible.</li>
</ul>

<div class="callout">
<h4>Where to start, realistically</h4>
<ol>
<li><b>Find out where AI is already deployed</b> and build the inventory.</li>
<li><b>For each deployment, answer two questions:</b> whose authority do the tools act with, and does retrieval enforce the user's permissions? These are modules 47 and 18, and they are where severity concentrates.</li>
<li><b>Require tool and retrieval logging,</b> which is the minimum telemetry for investigating anything.</li>
<li><b>Add the two near-perfect detections:</b> tool authorisation mismatch, and retrieval outside user permissions.</li>
<li><b>Then</b> consider guardrails, red teaming and the rest.</li>
</ol>
<p>Note that items two and four are application security work and item one is inventory work. Organisations typically begin with guardrails, which is item five, and then discover that their retrieval layer never checked permissions.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm50q1', type: 'multi',
        stem: 'What must an AI system log to be investigable? Select all that apply.',
        options: [
          { t: 'Retrieved context — which documents, from which corpus, authorised against which identity', correct: true, why: 'Without it you cannot scope a disclosure incident at all.' },
          { t: 'Every tool invocation with arguments, result and whose authority it ran under', correct: true, why: 'The only record of what the system actually did, per modules 47 and 48.' },
          { t: 'Model and prompt version per request', correct: true, why: 'So a behaviour change can be attributed to a deployment, and so a revert is possible.' },
          { t: 'The model\'s internal activations for each inference', why: 'Not practical at scale and not investigatively useful; the decisions and actions are what matter.' }
        ],
        explain: 'Guardrail decisions, both blocks and passes, complete the set — the block rate is a signal and the pass rate is the control\'s measured recall.'
      },
      {
        id: 'm50q2', type: 'mcq',
        stem: 'What is the defensible resolution to the conflict between full conversation logging and privacy obligations?',
        options: [
          { t: 'Short retention for raw content, longer retention for metadata — identity, tool calls, retrieval decisions, guardrail outcomes, consumption', correct: true, why: 'The metadata answers most investigative questions and carries far less personal data. Module 30\'s tiering argument with privacy as the constraint.' },
          { t: 'Do not log prompts or responses at all', why: 'Removes the ability to investigate anything, including disclosure of the very data you were protecting.' },
          { t: 'Log everything indefinitely, since security needs override privacy', why: 'Module 11\'s obligations are not overridden by security preference.' },
          { t: 'Anonymise prompts before logging', why: 'Prompts frequently cannot be meaningfully anonymised while remaining useful for investigation.' }
        ],
        explain: 'Then control who can read conversation logs, and log that reading — the content is people\'s own words.'
      },
      {
        id: 'm50q3', type: 'mcq',
        stem: 'Why is loading a model file potentially code execution?',
        options: [
          { t: 'Some model formats are general-purpose serialisation formats, so loading is deserialising untrusted data with a gadget chain available in the loading library', correct: true, why: 'Module 21\'s category exactly. Downloading models from a public hub and loading them in a privileged environment is a remote code execution exposure with no exploit required.' },
          { t: 'Because models contain compiled inference kernels', why: 'Framework code is separate from the artefact in normal use.' },
          { t: 'Because model weights can encode instructions the runtime follows', why: 'Weights are numerical parameters, not instructions to the loader.' },
          { t: 'Because loading requires network access to the model hub', why: 'A separate consideration and not the execution mechanism.' }
        ],
        explain: 'Prefer tensor-only formats, load untrusted models in an isolated unprivileged environment with no credentials or network, and pin by digest.'
      },
      {
        id: 'm50q4', type: 'mcq',
        stem: 'What is the first defensive action for most organisations regarding AI, and why?',
        options: [
          { t: 'Finding out where AI is already deployed, by which teams, on what data, with what access — because the surface grew faster than anyone mapped it', correct: true, why: 'It is module 8\'s shadow IT problem in its most current form, and the inventory frequently surprises the people who commission it.' },
          { t: 'Deploying input and output guardrails across all AI features', why: 'That is step five. Organisations typically start here and then discover their retrieval layer never checked permissions.' },
          { t: 'Running an AI red team exercise', why: 'Valuable once you know what exists and have fixed the authorisation basics.' },
          { t: 'Selecting an approved model provider and prohibiting others', why: 'A governance decision that cannot be enforced without knowing what is deployed.' }
        ],
        explain: 'It also answers the question regulators and customers increasingly ask, which most organisations cannot answer at all.'
      },
      {
        id: 'm50q5', type: 'multi',
        stem: 'Which containment options are specific to AI systems? Select all that apply.',
        options: [
          { t: 'Disabling the affected tool, which is fast and reversible', correct: true, why: 'Usually the fastest meaningful containment.' },
          { t: 'Reverting to a previous prompt or model version', correct: true, why: 'Requires versioning both, which is another reason to log the version per request.' },
          { t: 'Clearing or quarantining memory', correct: true, why: 'The containment for poisoning, and it requires memory to be inspectable.' },
          { t: 'Retraining the model to remove the injected behaviour', why: 'Not a containment action — it is slow, expensive, and does not address injection, which is not learned behaviour.' }
        ],
        explain: 'For most AI features, turning the feature off is a tolerable outcome, and agreeing who can do that at 03:00 is module 39\'s authority question.'
      },
      {
        id: 'm50q6', type: 'mcq',
        stem: 'How should AI deployments be classified for governance scrutiny?',
        options: [
          { t: 'By consequence — a model summarising public documents and one with write access to customer records need very different scrutiny', correct: true, why: 'Treating them the same produces either theatre or obstruction, and both cost the security function credibility.' },
          { t: 'By whether they use a third-party or self-hosted model', why: 'A relevant factor and not the primary classifier.' },
          { t: 'By the size of the model in parameters', why: 'Unrelated to the risk the deployment carries.' },
          { t: 'By whether the feature is customer-facing', why: 'Correlates with consequence and is not the thing itself — an internal agent with write access can be higher consequence.' }
        ],
        explain: 'Review before deployment on five specific questions: tool authority, retrieval authorisation, output handling, data in prompts, human checkpoints.'
      },
      {
        id: 'm50q7', type: 'fill',
        stem: 'Name the MITRE knowledge base of adversarial techniques against AI systems, structured like ATT&CK.',
        accept: ['atlas', 'mitre\\s*atlas'],
        answerShown: 'MITRE ATLAS',
        placeholder: 'one word',
        explain: 'Its uses and its limitations are the same as ATT&CK\'s: a shared vocabulary and a checklist to think with, not a score.'
      },
      {
        id: 'm50q8', type: 'order',
        stem: 'Put the realistic AI defence starting actions in order.',
        items: [
          'Build the inventory of where AI is already deployed',
          'Establish whose authority tools act with, and whether retrieval enforces user permissions',
          'Require tool and retrieval logging as a deployment condition',
          'Add the tool authorisation mismatch and retrieval permission detections',
          'Then consider guardrails, red teaming and the rest'
        ],
        explain: 'Items two and four are application security work; item one is inventory. Organisations typically begin at item five.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: inventory, instrument, detect',
    html: `
<h3>Part 1 — Find the AI</h3>
<p>For an organisation you know, or for your own projects, find every place a model is used. Include the obvious features and the ones added quietly: a library call in a batch job, a browser extension, a SaaS feature someone enabled, a script someone wrote.</p>
<p>Record the full inventory fields from lesson two for each. Note how many you did not know about before starting.</p>

<h3>Part 2 — Answer the two questions</h3>
<p>For each deployment: whose authority do the tools act with, and does retrieval enforce the requesting user's permissions?</p>
<p>Establish both by reading code and configuration rather than by probing. These two answers determine severity for everything else, and they take less time than any other part of this module.</p>

<h3>Part 3 — Instrument</h3>
<p>On your own application from module 47, implement the lesson-one telemetry. Then make the retention decision explicitly: how long for raw content, how long for metadata, who can read each, and is that reading logged?</p>
<p>Write the decision down with its reasoning. That document is what a privacy reviewer will ask for, and having it before they ask changes the conversation.</p>

<h3>Part 4 — Build the two near-perfect detections</h3>
<p>Implement the tool authorisation mismatch detection and the retrieval-outside-permissions detection. Then deliberately break the scoping and confirm both fire.</p>
<p>Both should never fire in normal operation, which makes them the highest-precision rules in your library.</p>

<h3>Part 5 — The supply chain check</h3>
<p>For one model you use, establish: the format, whether loading it executes code, where it came from, whether it is pinned by digest, and whether it is loaded in a privileged environment.</p>
<p>If the answer to the last is yes, move it. Loading an untrusted artefact in an unprivileged isolated environment with no credentials and no network is a short change with a disproportionate effect.</p>

<h3>Part 6 — Rehearse one incident</h3>
<p>Run a tabletop for a retrieval disclosure: a user reports seeing another customer's data. Work through scoping from your logs, containment, notification assessment and review.</p>
<p>Note every question your telemetry could not answer. Those gaps are the deployment conditions you should have required, and recording them is how they get required next time.</p>
`
  }
};
