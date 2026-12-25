export default {
  id: 'm48',
  title: 'Agentic AI security',
  intro: 'An agent is a model with tools, memory, autonomy and often other agents. Each of those multiplies the consequence of module 47\'s unfixable property.',
  lessons: [
    {
      id: 'l1',
      title: 'What changes when a model becomes an agent',
      html: `
<h2>What changes when a model becomes an agent</h2>
<p>Module 47's application calls a tool when asked. An agent pursues a goal across many steps, decides which tools to use, retains state between steps, and may delegate to other agents. Four changes follow, and each makes the same underlying problem worse.</p>

<table>
<thead><tr><th>Change</th><th>Consequence</th></tr></thead>
<tbody>
<tr><td><b>Multi-step execution</b></td><td>An injection at step two influences steps three through twenty, and no human sees the intermediate steps</td></tr>
<tr><td><b>Persistent memory</b></td><td>An injection can be stored and act later, in a different context — second-order injection from module 17</td></tr>
<tr><td><b>Tool composition</b></td><td>Capabilities combine into outcomes nobody enumerated: read plus send is exfiltration</td></tr>
<tr><td><b>Delegation</b></td><td>One agent's output is another's instruction, and the receiving agent has its own tools</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>The structural problem</h4>
<p>In a single-turn application, a human sees the output and has a chance to notice. An agent executing twenty steps autonomously gives nobody that chance — by the time a person reads a summary, every action has been taken.</p>
<p>So agency is not a quantitative increase in module 47's risk. It removes the main compensating control: a human in the loop who would have noticed. Any design review of an agent should begin by asking where a human looks and what they can still prevent at that point.</p>
</div>

<h3>The threat categories</h3>
<p>Named consistently in current agentic security work, and each is a recognisable form of something from earlier in this curriculum:</p>
<ul>
<li><b>Goal manipulation</b> — the agent's objective is altered by injected content, and it then pursues the attacker's goal with its own legitimate capabilities.</li>
<li><b>Tool misuse</b> — the agent is induced to use a legitimate tool for an unintended purpose. No tool is compromised; the composition is.</li>
<li><b>Privilege compromise</b> — the agent acts with more authority than the requesting user, which is module 18's confused deputy and the single most consequential design error.</li>
<li><b>Memory poisoning</b> — content written to persistent memory influences later, unrelated tasks.</li>
<li><b>Identity spoofing</b> — in multi-agent systems, an agent accepts instructions from something claiming to be a peer.</li>
<li><b>Cascading error</b> — one agent's incorrect output becomes another's trusted input, and confidence compounds across the chain.</li>
<li><b>Unbounded consumption</b> — an agent loops, or recursively spawns work, at a per-step cost.</li>
<li><b>Oversight overwhelm</b> — so many confirmations are requested that the human approves reflexively, which is module 5's MFA fatigue in a new form.</li>
<li><b>Repudiation</b> — insufficient logging to establish which agent did what, on whose instruction.</li>
</ul>
`
    },
    {
      id: 'l2',
      title: 'Memory, tools and delegation',
      html: `
<h2>Memory, tools and delegation</h2>

<h3>Memory as a trust boundary</h3>
<p>Persistent memory is what makes an agent useful and is also a write-once attack surface. Content placed there once influences every subsequent task until removed.</p>
<p>The design requirements:</p>
<ul>
<li><b>Scope memory to the user and the task.</b> Shared memory across users is cross-tenant contamination — module 18's isolation failure, in a store nobody classified as a database.</li>
<li><b>Record provenance.</b> Each memory entry should carry where it came from, so content derived from untrusted sources can be distinguished from the user's own statements.</li>
<li><b>Do not let retrieved content write to memory unmediated.</b> If a web page the agent read can cause a durable memory entry, the attacker has persistence.</li>
<li><b>Make memory inspectable and clearable</b> by the user, which is both a security control and a usability requirement.</li>
<li><b>Expire it,</b> because unbounded memory is unbounded attack surface and module 12's retention argument applies unchanged.</li>
</ul>

<div class="callout warn">
<h4>Tool composition, which nobody enumerates</h4>
<p>Tools are reviewed individually and the risk is in combination. A tool that reads files is unremarkable. A tool that makes network requests is unremarkable. Together they are an exfiltration capability, and no individual review would have flagged either.</p>
<p>So the review question is not "is this tool safe" but <b>"what can this set of tools accomplish together"</b>. Enumerate the combinations deliberately, particularly:</p>
<ul>
<li><b>Read plus send</b> — exfiltration.</li>
<li><b>Read plus write</b> — modification of what was read, including configuration.</li>
<li><b>Execute plus anything</b> — arbitrary capability, which makes a code execution tool a different category entirely.</li>
<li><b>Any tool plus persistent memory</b> — the ability to establish durable instructions.</li>
<li><b>Credential access plus network</b> — the combination that turns an agent into a lateral movement tool.</li>
</ul>
<p>This is module 25's transitive reach question, applied to capabilities rather than permissions, and it is the most productive single review activity for an agent.</p>
</div>

<h3>Delegation and multi-agent systems</h3>
<p>Where one agent instructs another, the receiving agent's input is the sending agent's output — which module 47 established is untrusted. Several consequences:</p>
<ul>
<li><b>Authenticate between agents.</b> An agent that accepts instructions from anything claiming to be a peer has no identity boundary. This is module 5's problem, and the answer is the same: verify, do not assume.</li>
<li><b>Do not let delegation escalate privilege.</b> A sub-agent must not hold capabilities the delegating agent lacks, or delegation becomes a privilege escalation primitive — module 25's pattern exactly.</li>
<li><b>Bound the chain.</b> Depth and breadth limits, because recursive delegation is both a cost problem and a comprehensibility problem.</li>
<li><b>Preserve the originating identity</b> through the chain, so authorisation at the end still reflects the user who asked and logging can establish who caused what.</li>
<li><b>Treat inter-agent messages as data,</b> not as instructions carrying authority. A message from a peer is information to weigh, exactly as module 35 said of threat intelligence.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Designing, bounding and monitoring agents',
      html: `
<h2>Designing, bounding and monitoring agents</h2>

<h3>The design rules</h3>
<ol>
<li><b>Act with the user's authority, never more.</b> Every tool call authorised server-side against the requesting user's entitlements. Module 47's rule two, and it matters more here because the agent takes many actions.</li>
<li><b>Enumerate tool combinations,</b> per lesson two, and remove tools whose combination produces a capability the task does not require.</li>
<li><b>Confirm the consequential, specifically.</b> Not "approve these actions?" but the particular recipient, amount or record — and confirm at the point of action rather than approving a plan in advance, because the plan is what injection alters.</li>
<li><b>Bound everything:</b> steps per task, tool calls per step, delegation depth, tokens, wall-clock time, and spend. An unbounded agent is an availability and cost incident waiting for a loop.</li>
<li><b>Make the agent's reasoning and actions inspectable,</b> so a human can audit what it did and why. An agent whose intermediate steps are not recorded cannot be investigated.</li>
<li><b>Fail closed.</b> When a tool errors, a permission is unclear or a confirmation times out, stop — module 10's principle, in the component most likely to improvise around an obstacle.</li>
<li><b>Separate trust levels,</b> as in module 47: the component that reads untrusted content is not the component that holds privileged tools.</li>
</ol>

<div class="callout">
<h4>Where the human looks</h4>
<p>The question from lesson one deserves to be the first one in any review: <b>at which point does a human see what is happening, and what can they still prevent?</b></p>
<p>Three failure patterns:</p>
<p><b>Oversight after the fact.</b> The human reads a summary of completed actions. Nothing can be prevented; this is reporting rather than oversight.</p>
<p><b>Plan approval.</b> The human approves a plan which the agent then executes. Better, and defeated if injection occurs during execution — the approved plan is not what runs.</p>
<p><b>Per-action confirmation on consequential steps.</b> The only pattern that prevents rather than reports, and the one that costs the most friction — which is exactly why it is omitted and why oversight overwhelm then defeats it.</p>
<p>The resolution is to make confirmation rare by making most actions inconsequential, through the permission scoping in rule one. An agent that can only do what the user could already do needs confirmation for very little.</p>
</div>

<h3>Monitoring</h3>
<p>The telemetry an agent must produce, which is module 12's accounting requirement for a component that acts:</p>
<ul>
<li>Every tool invocation: which tool, which arguments, which result, under which user's authority.</li>
<li>Every delegation: which agent, what was passed, what came back.</li>
<li>Every memory write, with its provenance.</li>
<li>The reasoning or plan at each step, to the extent the system exposes it.</li>
<li>Resource consumption per task.</li>
</ul>
<p>The detections worth building from it:</p>
<ul>
<li><b>Tool sequences outside the baseline for this task type,</b> which is module 31's baseline comparison and works unusually well here because agent tasks are repetitive.</li>
<li><b>Any tool call whose authorisation differs from the requesting user's entitlements,</b> which should be impossible and is therefore a near-perfect rule.</li>
<li><b>Outbound destinations outside the baseline,</b> per module 34 — the exfiltration signal for the read-plus-send combination.</li>
<li><b>Memory writes originating from retrieved content.</b></li>
<li><b>Delegation depth or step count approaching the bound,</b> which indicates either a loop or an attempt to exhaust it.</li>
<li><b>Confirmation approval latency,</b> because approvals granted in under a second are not being read — the oversight overwhelm signal, and a genuinely novel detection.</li>
</ul>

<div class="callout warn">
<h4>The honest summary</h4>
<p>Agentic systems are module 47's problem with the compensating control removed and the blast radius multiplied. Nothing in this module is a new vulnerability class — goal manipulation is injection, privilege compromise is the confused deputy, memory poisoning is second-order injection, cascading error is unvalidated trust, oversight overwhelm is fatigue.</p>
<p>What is new is that the consequences compose. An agent with five tools has more than five capabilities, and the ones nobody enumerated are where the incidents will be.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm48q1', type: 'mcq',
        stem: 'What does agency remove that makes it more than a quantitative increase in risk?',
        options: [
          { t: 'The human in the loop who would have noticed — by the time a person reads a summary, every action has been taken', correct: true, why: 'Any design review of an agent should begin by asking where a human looks and what they can still prevent at that point.' },
          { t: 'The ability to filter inputs, since agents process content automatically', why: 'Filtering remains equally available and equally weak.' },
          { t: 'The audit trail, since agent reasoning is not loggable', why: 'It is loggable, and failing to log it is a choice.' },
          { t: 'Tool permission scoping, since agents need broad access to function', why: 'They do not; scoping to the user is the central recommendation.' }
        ],
        explain: 'An injection at step two influences steps three through twenty, and nobody sees the intermediate steps.'
      },
      {
        id: 'm48q2', type: 'multi',
        stem: 'Which agentic threat categories are recognisable forms of earlier curriculum material? Select all that apply.',
        options: [
          { t: 'Privilege compromise — the agent acting with more authority than the requesting user', correct: true, why: 'Module 18\'s confused deputy, and the single most consequential design error here.' },
          { t: 'Memory poisoning — stored content influencing later unrelated tasks', correct: true, why: 'Module 17\'s second-order injection, with memory as the store.' },
          { t: 'Oversight overwhelm — so many confirmations that approval becomes reflexive', correct: true, why: 'Module 5\'s MFA fatigue in a new form.' },
          { t: 'Model inversion — reconstructing training data from outputs', why: 'A real model-level attack and not among the agentic categories, which concern autonomy and composition.' }
        ],
        explain: 'Nothing here is a new vulnerability class. What is new is that the consequences compose.'
      },
      {
        id: 'm48q3', type: 'mcq',
        stem: 'What is the correct review question for an agent\'s tool set?',
        options: [
          { t: 'What can this set of tools accomplish together, not whether each tool is individually safe', correct: true, why: 'Read plus send is exfiltration; neither tool would be flagged in an individual review. It is module 25\'s transitive reach question applied to capabilities.' },
          { t: 'Whether each tool validates its own inputs', why: 'Necessary and insufficient — the composition risk is unaffected.' },
          { t: 'Whether the tools are provided by trusted vendors', why: 'Provenance matters and does not address combination.' },
          { t: 'Whether the number of tools is below a recommended maximum', why: 'Count is not the risk; the specific combinations are.' }
        ],
        explain: 'Enumerate read plus send, read plus write, execute plus anything, any tool plus memory, and credential access plus network.'
      },
      {
        id: 'm48q4', type: 'multi',
        stem: 'What must persistent agent memory have to be safe? Select all that apply.',
        options: [
          { t: 'Scoping to the user and the task, so there is no cross-user contamination', correct: true, why: 'Shared memory across users is module 18\'s isolation failure, in a store nobody classified as a database.' },
          { t: 'Provenance on each entry, distinguishing user statements from content derived from untrusted sources', correct: true, why: 'Without it there is no way to treat untrusted-derived memory differently.' },
          { t: 'A rule that retrieved content cannot write to memory unmediated', correct: true, why: 'If a web page the agent read can create a durable memory entry, the attacker has persistence.' },
          { t: 'Encryption at rest, which prevents memory poisoning', why: 'Encryption protects confidentiality of the store. Poisoning is a write through a legitimate path.' }
        ],
        explain: 'Memory must also be inspectable and clearable by the user, and must expire — unbounded memory is unbounded attack surface.'
      },
      {
        id: 'm48q5', type: 'mcq',
        stem: 'Why must a sub-agent not hold capabilities the delegating agent lacks?',
        options: [
          { t: 'Otherwise delegation becomes a privilege escalation primitive', correct: true, why: 'Module 25\'s pattern exactly: the ability to create something with more permission than you have is escalation.' },
          { t: 'Because sub-agents cannot be authenticated', why: 'They can and must be; that is a separate requirement.' },
          { t: 'Because it increases token consumption', why: 'A cost consideration rather than the security property.' },
          { t: 'Because the delegating agent cannot interpret the results', why: 'Not the security concern.' }
        ],
        explain: 'Preserve the originating user identity through the chain, so authorisation at the end still reflects who asked.'
      },
      {
        id: 'm48q6', type: 'mcq',
        stem: 'Why is plan approval weaker than per-action confirmation?',
        options: [
          { t: 'Injection can occur during execution, so the approved plan is not what runs', correct: true, why: 'Plan approval is better than after-the-fact reporting and is defeated by the thing agents are most exposed to.' },
          { t: 'Because plans are too long for a human to read carefully', why: 'A real usability concern and not the security argument.' },
          { t: 'Because agents cannot produce accurate plans', why: 'Accuracy is a quality issue; the security issue is that the plan is mutable during execution.' },
          { t: 'Because plan approval cannot be logged', why: 'It can be logged.' }
        ],
        explain: 'The resolution is to make confirmation rare by making most actions inconsequential — through scoping tool permissions to the user.'
      },
      {
        id: 'm48q7', type: 'mcq',
        stem: 'Which agent detection is genuinely novel and signals oversight overwhelm?',
        options: [
          { t: 'Confirmation approval latency — approvals granted in under a second are not being read', correct: true, why: 'It measures whether the human control is functioning, which no other telemetry does.' },
          { t: 'Tool sequences outside the baseline for the task type', why: 'Valuable, and it is module 31\'s baseline comparison rather than something new.' },
          { t: 'Outbound destinations outside the baseline', why: 'Module 34\'s detection applied to a new component.' },
          { t: 'Delegation depth approaching the configured bound', why: 'Useful and a straightforward threshold rule.' }
        ],
        explain: 'A tool call whose authorisation differs from the requesting user\'s entitlements is the other high-value rule — it should be impossible, making it near-perfect.'
      },
      {
        id: 'm48q8', type: 'order',
        stem: 'Put the agent design rules in order of effect on the worst case.',
        items: [
          'Act with the requesting user\'s authority and never more, enforced server-side',
          'Enumerate tool combinations and remove capabilities the task does not require',
          'Confirm consequential actions specifically, at the point of action',
          'Bound steps, tool calls, delegation depth, tokens, time and spend',
          'Make reasoning and actions inspectable so the agent can be audited',
          'Fail closed when a tool errors or a permission is unclear'
        ],
        explain: 'Rule one bounds the worst case; the rest reduce likelihood or improve investigation. Module 47\'s rule two, mattering more because the agent acts many times.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: enumerate what your agent can actually do',
    html: `
<h3>Part 1 — The capability matrix</h3>
<p>Take any agent you have built or can read the configuration of — including the one from module 47's practical, extended with a second tool. List every tool and, for each pair and triple, write what the combination can accomplish.</p>
<p>Do this exhaustively for a small tool set. The combinations that surprise you are the finding, and they are invisible to any per-tool review.</p>

<h3>Part 2 — Find where the human looks</h3>
<p>Trace one complete task through the agent and mark the exact point at which a human sees anything. Then answer: what can they still prevent at that point?</p>
<p>If the answer is nothing, you have oversight-as-reporting, and saying so plainly is the most useful sentence in your review.</p>

<h3>Part 3 — Memory poisoning, demonstrated</h3>
<p>If your agent has persistent memory, place content in a source it reads that instructs it to remember something. Then start a <i>new, unrelated</i> task and observe whether the remembered content influences it.</p>
<p>This is the clearest possible demonstration that memory is a trust boundary, and most people are surprised by how durable the effect is.</p>

<h3>Part 4 — Bound it</h3>
<p>Add limits: maximum steps, maximum tool calls, maximum delegation depth, token budget, wall-clock timeout, spend cap. Then deliberately construct a task that loops and confirm each bound engages.</p>
<p>Record which bound caught it. An agent with no bounds is an availability and cost incident waiting for a loop, and finding out in your lab costs nothing.</p>

<h3>Part 5 — Scope to the user</h3>
<p>Change the agent's tools so each authorises against the requesting user's entitlements server-side rather than acting with the application's. Then repeat the injection from module 47 and observe what the agent can no longer achieve.</p>
<p>Measure the difference in worst case before and after. That comparison is the argument you will make to a team, and having it as a number from your own system makes it persuasive.</p>

<h3>Part 6 — Instrument it</h3>
<p>Implement the telemetry list from lesson three, then build two detections: a tool call whose authorisation differs from the requesting user's entitlements, and confirmation approvals granted in under a second.</p>
<p>The first should never fire, which makes it a near-perfect rule. The second measures whether your human control is functioning, which nothing else does.</p>
`
  }
};
