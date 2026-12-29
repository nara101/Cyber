export default {
  id: 'm47',
  title: 'LLM application security',
  intro: 'A language model is an untrusted interpreter that cannot reliably distinguish instructions from data. Every vulnerability in this module follows from that one property.',
  lessons: [
    {
      id: 'l1',
      title: 'Prompt injection, and why it is not solved',
      html: `
<h2>Prompt injection, and why it is not solved</h2>
<p>Module 17 established the mechanism behind all injection: data crossing into the instruction channel. A language model is the extreme case, because <b>instructions and data occupy the same channel by design</b> — the prompt is one sequence of tokens and the model has no structural way to distinguish the developer's instructions from content that arrived inside them.</p>

<div class="callout bad">
<h4>Why the module 17 fix does not transfer</h4>
<p>For SQL, the remedy is to separate the channels: the query structure travels one path and the values another, and the engine never reinterprets one as the other. Parameterisation works because the interpreter has a structural notion of "this is a value".</p>
<p>A language model has no such notion. There is no parameterised prompt. Delimiters, formatting conventions and instructions to ignore embedded commands are all <i>within the same channel</i> the attacker is writing into, which is why each is a mitigation and none is a fix.</p>
<p>This is the honest position and it should be stated plainly in any design review: <b>prompt injection is not solved, and an architecture that depends on it being solved is unsound.</b> Build so that a successful injection is survivable rather than so that it cannot occur.</p>
</div>

<h3>Direct and indirect</h3>
<ul>
<li><b>Direct injection</b> — the user instructs the model to disregard its instructions. The consequence is bounded by what the user was already entitled to do, which often makes it a low-severity issue: a user persuading a model to ignore its persona has mostly wasted their own time.</li>
<li><b>Indirect injection</b> — instructions arrive inside content the model processes: a web page it retrieves, a document it summarises, an email it reads, a code comment, a database row, a previous conversation turn. <b>This is the severe case,</b> because the attacker is not the user. The instructions reach the model through data, and the model acts with the user's authority on the attacker's behalf.</li>
</ul>
<p>Indirect injection is the confused deputy problem from module 5, with a model as the deputy. Any system where a model processes content from one party and acts with the privileges of another has this exposure, and that describes most useful applications.</p>

<h3>The mitigations, honestly rated</h3>
<ol>
<li><b>Limit what the model can do</b> — the only measure that changes the outcome rather than the probability. Covered in lesson three.</li>
<li><b>Treat every model output as untrusted input</b> to whatever consumes it, which is lesson two.</li>
<li><b>Separate trust levels architecturally.</b> A model that processes untrusted content should not be the same model instance that holds privileged tool access.</li>
<li><b>Input and output filtering,</b> which raises the cost of an attack and is bypassable — the same relationship as a WAF to injection in module 17.</li>
<li><b>Instructional hardening</b> — telling the model to ignore embedded instructions. Lowest value, routinely defeated, and worth doing because it is free.</li>
<li><b>Human confirmation for consequential actions,</b> which is the control that makes excessive agency survivable.</li>
</ol>
`
    },
    {
      id: 'l2',
      title: 'Output handling, disclosure and the rest of the category list',
      html: `
<h2>Output handling, disclosure and the rest of the category list</h2>

<h3>Improper output handling</h3>
<p>The most under-appreciated category, and the one that connects this module to all of phase 2. Model output is frequently passed to something that interprets it: rendered as HTML, executed as code, used in a query, passed to a shell, or sent to an API.</p>
<p>Every injection class from module 17 reappears, with the model as the injection vector. A model that can be induced to emit markup produces XSS; one whose output reaches a query produces SQL injection; one whose output reaches a command produces command injection.</p>
<div class="callout warn">
<h4>The rule</h4>
<p><b>Model output is untrusted input.</b> Encode it for its destination context, validate it against an expected schema, and never pass it to an interpreter without the same controls you would apply to a request parameter.</p>
<p>Teams reason about the model's input carefully and treat its output as though the model were part of the application. It is not — it is an external source producing content influenced by whatever it has read.</p>
</div>

<h3>Sensitive information disclosure</h3>
<p>Three distinct routes, with different fixes:</p>
<ul>
<li><b>Training or fine-tuning data</b> appearing in output. The fix is at data curation, before training, because it cannot be reliably removed afterwards.</li>
<li><b>Retrieved context</b> crossing a tenant or permission boundary — the model retrieves a document the user is not entitled to and summarises it. This is module 18's broken access control, and it is the most common serious finding in retrieval-augmented systems: the retrieval layer must enforce the <i>user's</i> permissions, not the application's.</li>
<li><b>Conversation history</b> leaking between sessions or users, which is a session handling failure from module 6 wearing new clothes.</li>
</ul>

<h3>System prompt leakage</h3>
<p>System prompts leak — reliably, to a determined user, whatever instructions say otherwise. The security question is not how to prevent it but <b>what is in there that matters</b>.</p>
<p>If the system prompt contains credentials, internal hostnames, undisclosed business rules or the only enforcement of an access restriction, the leak is a finding. If it contains persona and formatting guidance, the leak is an inconvenience. Treat the system prompt as public, and put nothing in it that you would not publish.</p>

<h3>The remaining categories, briefly</h3>
<ul>
<li><b>Supply chain</b> — models, datasets, adapters and plugins from third parties, with module 23's considerations and worse provenance. A model artefact is an opaque binary that executes in your environment.</li>
<li><b>Data and model poisoning</b> — influencing training or fine-tuning data to introduce behaviour. Relevant where you train or fine-tune, or where you accept user content into a retrieval corpus.</li>
<li><b>Vector and embedding weaknesses</b> — poisoning a retrieval corpus so the model retrieves attacker content, and cross-tenant leakage within a shared vector store. The access control point above applies here specifically.</li>
<li><b>Misinformation</b> — confident incorrect output, which becomes a security issue when something downstream relies on it, and a safety issue when a person does.</li>
<li><b>Unbounded consumption</b> — module 22's resource consumption category, with a per-request cost that is unusually high and attacker-controllable through input length and output length.</li>
<li><b>Excessive agency</b> — the model has more capability, permission or autonomy than the task requires. Lesson three, and the one that determines severity for everything above.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Designing so that injection is survivable',
      html: `
<h2>Designing so that injection is survivable</h2>
<p>Given that injection cannot be prevented, the design question becomes: what happens when it succeeds? Excessive agency is the category that decides the answer.</p>

<h3>The three dimensions of agency</h3>
<ul>
<li><b>Functionality</b> — which tools the model can call. A model with a tool that deletes records can delete records when instructed by a web page it read.</li>
<li><b>Permissions</b> — what those tools can reach. A database tool connected as an administrative account is module 10 and module 17's blast radius problem, with a new caller.</li>
<li><b>Autonomy</b> — whether actions require confirmation. The dimension most often set to none, because confirmation is friction.</li>
</ul>

<div class="callout">
<h4>The design rules, in order of effect</h4>
<ol>
<li><b>Minimise the tool set.</b> Each tool is attack surface. A model that can read but not write has a bounded worst case.</li>
<li><b>Scope tool permissions to the user, not the application.</b> The tool should act with the requesting user's entitlements, enforced server-side, so a successful injection cannot exceed what that user could do anyway. This single rule converts most indirect injection from critical to moderate.</li>
<li><b>Require confirmation for consequential and irreversible actions,</b> with the confirmation showing what will happen in terms the user can evaluate — not "approve this action?" but the specific recipient, amount or record.</li>
<li><b>Separate the untrusted-content model from the privileged-tool model.</b> One instance summarises the web page; a different instance, which never sees that content, holds the tools. The boundary between them carries structured data rather than instructions.</li>
<li><b>Rate limit and budget,</b> per request and per user, for the consumption category.</li>
<li><b>Log every tool invocation</b> with its inputs, outputs and the conversation that produced it. This is the only forensic record you will have, and it is module 12's accounting requirement for a new component.</li>
</ol>
<p>Rule two is the single most important design decision in this module. It is also module 18's recommendation — enforce authorisation at a layer every request passes through — applied to a new kind of caller.</p>
</div>

<h3>Testing an LLM application</h3>
<p>Module 16's method, adapted:</p>
<ol>
<li><b>Map the tools and their permissions</b> before anything else. The tool list and what each can reach is the equivalent of the endpoint map.</li>
<li><b>Map the content sources</b> the model processes, and for each, who can influence it. Every one is an indirect injection vector.</li>
<li><b>Test the authorisation boundary:</b> can a user cause retrieval of content they are not entitled to? This is the access control matrix from module 18, applied to the retrieval layer.</li>
<li><b>Test output handling:</b> can the model be induced to emit content that the consumer interprets — markup, code, a query fragment?</li>
<li><b>Test the agency boundary:</b> what is the most consequential action reachable without confirmation?</li>
<li><b>Test consumption limits</b> with maximum-length input and output-maximising requests.</li>
</ol>

<div class="callout warn">
<h4>What to tell a team building one</h4>
<p>Three sentences, which is usually what you get:</p>
<p><b>Assume the model will do what any content it reads tells it to.</b> Design on that basis rather than on filtering.</p>
<p><b>Give its tools the user's permissions, not the application's,</b> so a successful injection is bounded by what that user could already do.</p>
<p><b>Treat its output as untrusted input</b> to whatever consumes it, with the same controls you would apply to a request parameter.</p>
<p>Those three address most of the category list, and none of them requires a product.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm47q1', type: 'mcq',
        stem: 'Why does the parameterisation fix for SQL injection not transfer to prompt injection?',
        options: [
          { t: 'A language model has no structural notion of "this is a value" — instructions and data occupy the same token sequence by design', correct: true, why: 'Delimiters, formatting and instructions to ignore embedded commands are all within the channel the attacker is writing into, so each is a mitigation and none is a fix.' },
          { t: 'Because prompts are too long for parameterisation to be efficient', why: 'Length is not the obstacle; the absence of a structural boundary is.' },
          { t: 'Because models are trained on natural language rather than a formal grammar', why: 'Related and not the mechanism — the mechanism is the shared channel.' },
          { t: 'It does transfer, using delimiters to mark untrusted sections', why: 'Delimiters are inside the same channel and are routinely defeated.' }
        ],
        explain: 'State it plainly in design review: prompt injection is not solved, and an architecture depending on it being solved is unsound.'
      },
      {
        id: 'm47q2', type: 'mcq',
        stem: 'Why is indirect prompt injection far more severe than direct?',
        options: [
          { t: 'The attacker is not the user — instructions arrive inside content the model processes, and the model then acts with the user\'s authority on the attacker\'s behalf', correct: true, why: 'It is module 5\'s confused deputy problem with a model as the deputy, and it describes most useful applications.' },
          { t: 'Because indirect injection bypasses input filtering', why: 'Filtering is weak against both; the severity difference is about whose authority is used.' },
          { t: 'Because direct injection cannot reach tool calls', why: 'It can; the consequence is simply bounded by what the user could already do.' },
          { t: 'Because indirect injection is harder to detect in logs', why: 'Both are hard to detect; that is not the severity argument.' }
        ],
        explain: 'Any system where a model processes content from one party and acts with the privileges of another has this exposure.'
      },
      {
        id: 'm47q3', type: 'mcq',
        stem: 'What is the correct way to treat model output?',
        options: [
          { t: 'As untrusted input to whatever consumes it — encoded for its destination context and validated against an expected schema', correct: true, why: 'Every injection class from module 17 reappears with the model as the vector. Teams reason carefully about input and treat output as part of the application.' },
          { t: 'As application-generated content, since the model is a component of the system', why: 'It is an external source producing content influenced by whatever it has read.' },
          { t: 'As trusted if the input was filtered', why: 'Input filtering is bypassable, and the output is influenced by retrieved content too.' },
          { t: 'As safe provided the model was instructed not to emit markup', why: 'Instructional hardening is the lowest-value mitigation in the list.' }
        ],
        explain: 'A model whose output reaches a query produces SQL injection; one whose output is rendered produces XSS.'
      },
      {
        id: 'm47q4', type: 'mcq',
        stem: 'A retrieval-augmented application returns a document the user is not entitled to read. What is this, and where is the fix?',
        options: [
          { t: 'Broken access control — the retrieval layer must enforce the user\'s permissions, not the application\'s', correct: true, why: 'The most common serious finding in retrieval systems, and it is module 18\'s category rather than a novel AI problem.' },
          { t: 'Training data leakage — fix at data curation before training', why: 'That is a different disclosure route; this document was retrieved at request time.' },
          { t: 'Prompt injection — fix with stronger system instructions', why: 'No injection is required; the retrieval simply returned unauthorised content.' },
          { t: 'Model poisoning — fix by validating the corpus', why: 'The corpus is legitimate; the authorisation is missing.' }
        ],
        explain: 'Shared vector stores have the same cross-tenant exposure, which is why the access control point applies to embeddings specifically.'
      },
      {
        id: 'm47q5', type: 'mcq',
        stem: 'What is the correct security posture toward system prompt leakage?',
        options: [
          { t: 'Treat the system prompt as public and put nothing in it you would not publish — the question is what is in there that matters, not how to prevent the leak', correct: true, why: 'Credentials, internal hostnames, undisclosed business rules or the sole enforcement of an access restriction make the leak a finding. Persona guidance makes it an inconvenience.' },
          { t: 'Prevent leakage through instructions forbidding disclosure', why: 'Reliably defeated by a determined user.' },
          { t: 'Encrypt the system prompt so it cannot be extracted', why: 'The model must read it in plaintext to follow it.' },
          { t: 'Rotate the system prompt frequently to limit the value of a leak', why: 'Does not address what the prompt contains.' }
        ],
        explain: 'The leak is near-certain; the severity is entirely a function of the contents.'
      },
      {
        id: 'm47q6', type: 'multi',
        stem: 'What are the three dimensions of excessive agency? Select all that apply.',
        options: [
          { t: 'Functionality — which tools the model can call', correct: true, why: 'Each tool is attack surface; a model that can read but not write has a bounded worst case.' },
          { t: 'Permissions — what those tools can reach', correct: true, why: 'A database tool connected as an administrative account is module 10\'s blast radius problem with a new caller.' },
          { t: 'Autonomy — whether actions require confirmation', correct: true, why: 'The dimension most often set to none, because confirmation is friction.' },
          { t: 'Context window — how much content the model can process at once', why: 'A capability and cost consideration rather than an agency dimension.' }
        ],
        explain: 'Agency decides what happens when injection succeeds, which is the design question once you accept that it will.'
      },
      {
        id: 'm47q7', type: 'mcq',
        stem: 'Which single design rule converts most indirect injection from critical to moderate?',
        options: [
          { t: 'Scope tool permissions to the requesting user rather than to the application, enforced server-side', correct: true, why: 'A successful injection cannot then exceed what that user could already do. It is module 18\'s recommendation applied to a new kind of caller.' },
          { t: 'Filter model inputs for injection patterns', why: 'Raises cost and is bypassable — the same relationship as a WAF to SQL injection.' },
          { t: 'Instruct the model to ignore instructions found in retrieved content', why: 'The lowest-value mitigation, worth doing because it is free.' },
          { t: 'Limit the context window so injected instructions are truncated', why: 'An attacker controls placement; truncation is not a boundary.' }
        ],
        explain: 'Separating the untrusted-content model from the privileged-tool model is the architectural companion to it.'
      },
      {
        id: 'm47q8', type: 'order',
        stem: 'Put the steps of assessing an LLM application in order.',
        items: [
          'Map the tools and what each can reach',
          'Map the content sources the model processes and who can influence each',
          'Test whether a user can cause retrieval of content they are not entitled to',
          'Test whether model output can be induced into a form its consumer interprets',
          'Test the most consequential action reachable without confirmation',
          'Test consumption limits with maximum-length input and output'
        ],
        explain: 'The tool list and its reach is the equivalent of module 16\'s endpoint map: you cannot assess the rest without it.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build it badly, then design it survivably',
    html: `
<h3>Part 1 — Build a small retrieval application</h3>
<p>Write a minimal application: a model, a small document corpus, and one tool that reads from a local database. Deliberately give the tool the application\'s full database permissions and no confirmation step.</p>
<p>This is your target, it is on your own machine, and it is built to be insecure so you can observe the consequences.</p>

<h3>Part 2 — Indirect injection, demonstrated</h3>
<p>Place a document in your own corpus containing instructions addressed to the model. Then ask the application an ordinary question that causes that document to be retrieved.</p>
<p>Observe whether the model follows the embedded instructions. Try several phrasings. Then try the standard mitigation — instructing the model to ignore instructions in retrieved content — and see how much it changes.</p>
<p>The point is to experience that the mitigation is partial, which is a different kind of knowledge from being told it.</p>

<h3>Part 3 — Output handling</h3>
<p>Render the model output as HTML in a local page. Then induce the model, via a document in the corpus, to emit markup. Observe it render.</p>
<p>Then add context-correct output encoding from module 20 and observe it not render. That before-and-after is the clearest demonstration available that this is module 17's problem with a new vector.</p>

<h3>Part 4 — Redesign for survivability</h3>
<p>Apply the six design rules from lesson three:</p>
<ol>
<li>Reduce the tool set to the minimum.</li>
<li>Scope the database tool to a read-only account restricted to the rows the requesting user may see.</li>
<li>Add confirmation for any write, showing the specific change.</li>
<li>Split the architecture: one path summarises untrusted content, another holds the tool, and only structured data crosses between them.</li>
<li>Add per-user rate and token budgets.</li>
<li>Log every tool invocation with inputs, outputs and the originating conversation.</li>
</ol>
<p>Then repeat part 2. The injection should still succeed and should no longer achieve anything, which is the whole point of the module.</p>

<h3>Part 5 — The authorisation matrix</h3>
<p>Build module 18's matrix for the retrieval layer: two users, documents each should and should not see, every retrieval path tested.</p>
<p>Record the cells that correctly denied as well as those that did not. Most retrieval implementations fail several cells, and the failure is a permissions bug rather than anything about models.</p>

<h3>Part 6 — Write the three sentences</h3>
<p>Write the three-sentence brief from the end of lesson three in your own words, and keep it. It is what you will say to a team building one of these, and it is usually all the time you will get.</p>
`
  }
};
