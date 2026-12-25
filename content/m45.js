export default {
  id: 'm45',
  title: 'DevSecOps and pipeline security',
  intro: 'Putting security checks where developers already are, and securing the pipeline that puts code into production — which module 23 identified as the highest-value target in most organisations.',
  lessons: [
    {
      id: 'l1',
      title: 'The checks, and where each belongs',
      html: `
<h2>The checks, and where each belongs</h2>
<p>Module 9 covered what each analysis type finds and misses. This lesson is about where in the lifecycle each belongs, because placement determines whether it is used.</p>

<table>
<thead><tr><th>Check</th><th>Belongs at</th><th>Blocking?</th></tr></thead>
<tbody>
<tr><td><b>Secret scanning</b></td><td>Pre-commit hook and pipeline</td><td>Yes — the cost of a committed secret is high and the false positive rate is manageable</td></tr>
<tr><td><b>Linting and basic SAST</b></td><td>Editor and pre-commit</td><td>Advisory in the editor, blocking only for high-confidence rules</td></tr>
<tr><td><b>Full SAST</b></td><td>Pipeline, on pull request</td><td>Only for high-confidence rule subsets</td></tr>
<tr><td><b>SCA</b></td><td>Pipeline and scheduled</td><td>Blocking for reachable criticals; advisory otherwise</td></tr>
<tr><td><b>Container and IaC scanning</b></td><td>Pipeline, pre-deploy</td><td>Blocking for policy violations such as privileged containers</td></tr>
<tr><td><b>DAST</b></td><td>Against a deployed staging environment</td><td>Advisory — too slow and too noisy to block</td></tr>
<tr><td><b>Manual review</b></td><td>Changes crossing a trust boundary</td><td>Required for that subset, per module 12</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>The rule that decides whether any of this works</h4>
<p><b>A check that blocks on a finding developers do not believe will be disabled.</b> Not argued with — disabled, or bypassed, and the bypass becomes permanent.</p>
<p>So blocking requires high confidence. A SAST rule with a 60% false positive rate, set to block, produces a team that routes around the gate within a month and a security function that has spent its credibility. The same rule as advisory, with findings triaged and the good ones raised as issues, is useful indefinitely.</p>
<p>Start advisory, measure precision per rule exactly as in module 32, and promote individual rules to blocking as their precision justifies it. This is the same discipline as IDS and endpoint prevention mode in modules 33 and 34, and it fails the same way when skipped.</p>
</div>

<h3>Feedback speed matters more than coverage</h3>
<p>A finding surfaced in the editor costs seconds to fix. The same finding in a pipeline costs a context switch. In a quarterly report it costs a planning cycle and will be deprioritised.</p>
<p>So the ordering principle is: push each check as early as it can usefully run, accept narrower coverage in exchange for immediacy, and reserve the slow comprehensive checks for scheduled runs where nobody is waiting.</p>
<p>The corollary is that a pipeline taking forty minutes because of security checks will be bypassed. Run the fast high-confidence checks in the blocking path and the slow ones asynchronously, reporting results without holding the build.</p>
`
    },
    {
      id: 'l2',
      title: 'Securing the pipeline itself',
      html: `
<h2>Securing the pipeline itself</h2>
<p>Module 23 established the pipeline as the highest-value target: credentials to source, registry and production, arbitrary code execution by design, and the least monitoring in the organisation.</p>

<h3>The controls, in order of value</h3>
<ol>
<li><b>Separate untrusted builds from privileged steps.</b> A workflow that runs code from a pull request must not hold deployment credentials. This is the single most important pipeline control.</li>
<li><b>Scope every credential to one job.</b> A pipeline-wide secret is readable by every step, including one introduced in a contribution.</li>
<li><b>Prefer short-lived federated credentials</b> over stored secrets — the pipeline authenticates to the cloud provider using its own identity and receives a short-lived token, so there is no long-lived key to steal.</li>
<li><b>Pin third-party actions and images by digest,</b> per module 23. A mutable tag means running whatever it points at today.</li>
<li><b>Protect the workflow definitions,</b> so a contributor cannot modify the pipeline in a pull request and have the modified pipeline run with credentials. Module 23 noted that branch protection on code without this is irrelevant.</li>
<li><b>Require review from someone other than the author</b> for anything that reaches production, and treat a self-approved merge to a release branch as an incident.</li>
<li><b>Do not share caches across trust boundaries,</b> which is a code injection path from an untrusted job into a privileged one.</li>
<li><b>Ephemeral runners,</b> so no state persists between jobs for the next one to find.</li>
<li><b>Audit log the pipeline</b> as control plane telemetry, per module 12 — who ran what, with which credentials, against which environment.</li>
</ol>

<div class="callout bad">
<h4>The question to ask of any pipeline</h4>
<p><b>Who can cause code to execute with production credentials, and does that set include anyone who can open a pull request?</b></p>
<p>In a surprising number of repositories the honest answer to the second clause is yes, because a workflow triggered on pull request has access to secrets and runs build scripts from the submitted branch. The fix is not subtle — separate the untrusted build from the privileged step — and it requires someone to read the workflow configuration and notice.</p>
</div>

<h3>Infrastructure as code</h3>
<p>IaC is where cloud misconfiguration is now created, which makes it where it can be prevented:</p>
<ul>
<li><b>Policy as code</b> evaluated before apply — rejecting public storage, privileged containers, unencrypted resources, wildcard policies. Module 43's guardrail pattern, enforced at the point the change is proposed rather than after it exists.</li>
<li><b>Plan review,</b> because the plan shows exactly what will change, which is better evidence than any scan of the deployed state.</li>
<li><b>State file protection,</b> which contains resource details and frequently secrets. It needs the same protection as a credential store.</li>
<li><b>Drift detection,</b> because a resource changed by hand diverges from the definition — module 12's configuration drift, now detectable by comparison against a declared state.</li>
</ul>
<p>The advantage over scanning deployed infrastructure is timing: a policy violation caught in a pull request is a conversation, and the same violation caught in production is an incident with a change record.</p>
`
    },
    {
      id: 'l3',
      title: 'Secrets, provenance and making it stick',
      html: `
<h2>Secrets, provenance and making it stick</h2>

<h3>Secrets management</h3>
<p>Module 14 identified committed credentials as frequently the highest-impact finding in an assessment. The pipeline is where that is prevented:</p>
<ul>
<li><b>Scan for secrets pre-commit and in the pipeline,</b> and scan history — because a secret removed in a later commit is still there, and so the finding is "rotate this", not "delete that".</li>
<li><b>Credentials from a managed store at runtime,</b> retrieved by workload identity, never from a file or an environment variable baked into an artefact.</li>
<li><b>Short lifetimes,</b> so a leaked credential has bounded value.</li>
<li><b>Rotation that is routine,</b> because a credential that has never been rotated cannot be rotated quickly under pressure — the rotation path is untested.</li>
<li><b>An inventory of which credentials exist, where, and who owns each,</b> which is module 5's non-human identity problem and the precondition for responding to a leak.</li>
</ul>

<div class="callout">
<h4>What to do when a secret is committed</h4>
<p>In order, because the instinct is wrong:</p>
<ol>
<li><b>Rotate it.</b> Immediately, before anything else. The credential is compromised the moment it is pushed.</li>
<li><b>Then</b> remove it from history if you wish — which is cosmetic once rotation is done, and on a public repository the value may already be in a scraper's index.</li>
<li><b>Check for use,</b> in the credential's own audit log, for the period between commit and rotation.</li>
<li><b>Add the detection</b> so the next one is caught pre-commit.</li>
</ol>
<p>The common error is spending an hour rewriting history and rotating afterwards, which leaves the credential valid throughout.</p>
</div>

<h3>Provenance, verified</h3>
<p>Module 23's point bears repeating because it is where every signing initiative fails: <b>signing without verification is bookkeeping.</b></p>
<p>The pipeline work is to generate provenance — what was built, from which commit, by which workflow, signed — and the deployment work is to verify it before running anything. Admission control in module 44 is where that verification can be enforced for containers: a cluster that refuses unsigned images with no valid provenance has made the supply chain check structural.</p>

<h3>Making security work in a pipeline, organisationally</h3>
<ul>
<li><b>Own the tooling, not the findings.</b> A security team that triages every SAST finding becomes the bottleneck. Configure the tools well, make the output trustworthy, and let the owning team act on it.</li>
<li><b>Fix the noisy rule rather than asking people to ignore it.</b> Every unaddressed false positive teaches the team to discount the whole tool.</li>
<li><b>Give the fix, not just the finding.</b> A finding with a specific code change attached is acted on; one with a link to a generic description is deferred.</li>
<li><b>Measure time to fix rather than finding count,</b> per module 9 — count is a vanity metric that moves with coverage.</li>
<li><b>Make the secure path the fast path.</b> A hardened base image that is maintained, pre-approved and quick to adopt gets adopted. One that requires a ticket does not. This is module 11's policy test, applied to engineering: is the compliant path the easy path?</li>
</ul>

<div class="callout warn">
<h4>The one-sentence summary</h4>
<p>DevSecOps is not a set of tools in a pipeline. It is the discipline of making the secure option the default and the convenient one — through guardrails that prevent rather than findings that accuse, checks fast enough to be useful, and a pipeline that cannot be used against the organisation that runs it.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm45q1', type: 'mcq',
        stem: 'What happens to a security check that blocks on findings developers do not believe?',
        options: [
          { t: 'It gets disabled or bypassed, and the bypass becomes permanent', correct: true, why: 'Blocking requires high confidence. Start advisory, measure precision per rule, and promote individual rules as precision justifies.' },
          { t: 'Developers escalate it to security for triage', why: 'Occasionally, and the sustainable outcome is bypass.' },
          { t: 'It reduces finding volume by discouraging risky code', why: 'It discourages use of the pipeline, not risky code.' },
          { t: 'It becomes advisory automatically after a grace period', why: 'No tool does this; the team does it manually by removing the gate.' }
        ],
        explain: 'The same discipline as IDS blocking mode and endpoint prevention mode in modules 33 and 34, and it fails the same way when skipped.'
      },
      {
        id: 'm45q2', type: 'mcq',
        stem: 'Why does feedback speed matter more than coverage for in-pipeline checks?',
        options: [
          { t: 'A finding in the editor costs seconds, in a pipeline a context switch, and in a quarterly report a planning cycle', correct: true, why: 'Push each check as early as it can usefully run, accept narrower coverage for immediacy, and run slow comprehensive checks asynchronously.' },
          { t: 'Because comprehensive checks have higher false positive rates', why: 'Sometimes true and not the reason placement matters.' },
          { t: 'Because editors can run more rule types than pipelines', why: 'Pipelines generally run more.' },
          { t: 'Because coverage cannot be measured in a pipeline', why: 'It can be measured; the argument is about when findings arrive.' }
        ],
        explain: 'A pipeline taking forty minutes because of security checks will be bypassed. Keep the blocking path fast.'
      },
      {
        id: 'm45q3', type: 'mcq',
        stem: 'What is the single most important pipeline security control?',
        options: [
          { t: 'Separating untrusted builds from privileged steps, so a workflow running contributed code holds no deployment credentials', correct: true, why: 'Module 23\'s point: in many repositories anyone who can open a pull request can cause code to execute with production credentials.' },
          { t: 'Scanning dependencies for known vulnerabilities', why: 'Valuable and does not address who can execute code with credentials.' },
          { t: 'Requiring signed commits', why: 'Establishes authorship and not what the pipeline will run.' },
          { t: 'Encrypting the pipeline\'s secret store', why: 'Secrets are decrypted for the job that reads them; scoping is what limits exposure.' }
        ],
        explain: 'Ask of any pipeline: who can cause code to execute with production credentials, and does that set include anyone who can open a pull request?'
      },
      {
        id: 'm45q4', type: 'multi',
        stem: 'Which pipeline credential practices reduce exposure? Select all that apply.',
        options: [
          { t: 'Scoping every credential to a single job rather than the whole pipeline', correct: true, why: 'A pipeline-wide secret is readable by every step, including a newly introduced one.' },
          { t: 'Federated short-lived credentials instead of stored long-lived keys', correct: true, why: 'There is no long-lived key to steal; the pipeline authenticates as itself and receives a short-lived token.' },
          { t: 'Ephemeral runners so no state persists between jobs', correct: true, why: 'A persistent runner lets one job leave something behind for the next.' },
          { t: 'Sharing a build cache between untrusted and privileged jobs to improve speed', why: 'That is a code injection path from the untrusted job into the privileged one.' }
        ],
        explain: 'Pin third-party actions and images by digest, and protect the workflow definitions themselves.'
      },
      {
        id: 'm45q5', type: 'mcq',
        stem: 'Why is policy as code evaluated before apply better than scanning deployed infrastructure?',
        options: [
          { t: 'A violation caught in a pull request is a conversation; the same violation in production is an incident with a change record', correct: true, why: 'Timing is the advantage. The plan also shows exactly what will change, which is better evidence than a scan of deployed state.' },
          { t: 'Because deployed-state scanners cannot detect public storage', why: 'They detect it; the question is when.' },
          { t: 'Because infrastructure as code cannot be changed outside the pipeline', why: 'It can, which is why drift detection is also needed.' },
          { t: 'Because policy as code requires no maintenance', why: 'It requires the same maintenance as any rule set.' }
        ],
        explain: 'State file protection and drift detection complete the IaC control set.'
      },
      {
        id: 'm45q6', type: 'order',
        stem: 'A credential has been committed to a repository. Put the response in the correct order.',
        items: [
          'Rotate the credential immediately',
          'Remove it from history, if desired',
          'Check the credential\'s audit log for use between commit and rotation',
          'Add pre-commit detection so the next one is caught earlier'
        ],
        explain: 'The common error is spending an hour rewriting history and rotating afterwards, which leaves the credential valid throughout.'
      },
      {
        id: 'm45q7', type: 'fill',
        stem: 'Complete the principle: signing without verification is ____.',
        accept: ['bookkeeping', 'pointless', 'theatre', 'theater', 'meaningless', 'useless'],
        answerShown: 'Bookkeeping',
        placeholder: 'one word',
        explain: 'Admission control in module 44 is where verification can be enforced structurally for container images.'
      },
      {
        id: 'm45q8', type: 'multi',
        stem: 'Which organisational practices make security in a pipeline sustainable? Select all that apply.',
        options: [
          { t: 'Owning the tooling rather than triaging every finding', correct: true, why: 'A security team that triages everything becomes the bottleneck. Configure well, make output trustworthy, let owners act.' },
          { t: 'Fixing noisy rules rather than asking people to ignore them', correct: true, why: 'Every unaddressed false positive teaches the team to discount the whole tool.' },
          { t: 'Making the secure path the fast path — maintained, pre-approved base images that are quick to adopt', correct: true, why: 'Module 11\'s policy test applied to engineering: is the compliant path the easy path?' },
          { t: 'Reporting total finding count to management monthly', why: 'A vanity metric that moves with scanner coverage, per module 9. Measure time to fix.' }
        ],
        explain: 'Give the specific code change, not a link to a generic description — findings with fixes attached get acted on.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: harden a pipeline and measure the gates',
    html: `
<h3>Part 1 — Answer the pipeline question</h3>
<p>For a repository you control, read the workflow configuration and answer: who can cause code to execute with production credentials, and does that set include anyone who can open a pull request?</p>
<p>If the honest answer to the second clause is yes, restructure it: the untrusted build runs without secrets, and a separate privileged step runs only on the protected branch.</p>

<h3>Part 2 — Scope and shorten the credentials</h3>
<p>List every secret your pipeline holds and which jobs can read each. Narrow each to the jobs that need it. Then replace at least one long-lived key with a federated short-lived credential and confirm it works.</p>

<h3>Part 3 — Pin everything</h3>
<p>Convert every third-party action and base image reference from a tag to a digest. Note how many there were, and how many you had never looked at.</p>

<h3>Part 4 — Add the gates, advisory first</h3>
<p>Add secret scanning, dependency analysis and IaC policy checks to the pipeline as advisory. Run them against your history and record the findings.</p>
<p>Then measure precision per rule over a week of real changes. Promote to blocking only the rules whose precision justifies it — and record which those were, because that list is the argument for the approach.</p>

<h3>Part 5 — Policy as code</h3>
<p>Write one policy that rejects a specific misconfiguration — public storage, or a privileged container — and wire it into the plan stage. Then submit a change that violates it and observe the rejection in the pull request rather than in production.</p>

<h3>Part 6 — Provenance, end to end</h3>
<p>Generate signed provenance for one build, then add verification at deployment that refuses an artefact without it. Test the refusal by deploying something unsigned.</p>
<p>The verification step is the one that is usually missing, and building it once makes the difference between a supply chain control and a supply chain gesture.</p>
`
  }
};
