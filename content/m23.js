export default {
  id: 'm23',
  title: 'Supply chain attacks',
  intro: 'Your application runs code written by thousands of people you have never met, with your privileges. This module is about what follows from that.',
  lessons: [
    {
      id: 'l1',
      title: 'The dependency problem, stated honestly',
      html: `
<h2>The dependency problem, stated honestly</h2>
<p>Module 16 gave the arithmetic: a typical project's transitive dependency tree runs to hundreds or thousands of packages, each maintained by people with no obligation to you, any of whose account compromise affects your production system.</p>
<p>Direct dependencies you chose. Transitive ones you did not — they arrived because something you chose depends on them, and they execute with identical privilege. In most ecosystems a package can also run code at <b>install time</b>, which means a malicious release affects your build machine before it affects your application.</p>

<h3>The attack routes</h3>
<table>
<thead><tr><th>Route</th><th>Mechanism</th></tr></thead>
<tbody>
<tr><td><b>Maintainer account compromise</b></td><td>A legitimate package publishes a malicious version. Signed, from the real account, through the real registry</td></tr>
<tr><td><b>Typosquatting</b></td><td>A package named similarly to a popular one, installed by a typo or a copied command</td></tr>
<tr><td><b>Dependency confusion</b></td><td>An internal package name registered publicly; the resolver prefers the public version</td></tr>
<tr><td><b>Protestware and sabotage</b></td><td>A maintainer deliberately breaks or weaponises their own package</td></tr>
<tr><td><b>Abandoned package transfer</b></td><td>Maintainership handed to a stranger who later publishes something hostile</td></tr>
<tr><td><b>Build system compromise</b></td><td>The source is clean and the artefact is not, because the pipeline was modified</td></tr>
<tr><td><b>Update channel compromise</b></td><td>The vendor's own signed update carries the attacker's code</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>Dependency confusion deserves specific attention</h4>
<p>An organisation uses internal packages from a private registry. The resolver is configured with both the private registry and the public one. An attacker registers the internal package name publicly with a higher version number, and the resolver — preferring the highest version across all configured sources — fetches the attacker's package.</p>
<p>Nothing was compromised. No credential was stolen. The build simply resolved a name the way it was configured to, and the names were discoverable from public source, build configuration or error messages.</p>
<p>The defences: scope internal packages under an organisation namespace the attacker cannot register, configure the resolver so internal names resolve only against the private registry, and register your internal names publicly as placeholders.</p>
</div>

<h3>What a lockfile does and does not do</h3>
<p>A lockfile pins exact versions and usually integrity hashes, so the build is reproducible and a new malicious release does not arrive silently. That is real and valuable.</p>
<p>It does not help when: the malicious version is the one you pinned; the lockfile is regenerated without review, which happens routinely; an install command is run that ignores it; or the compromise is at the build system rather than in a package. A lockfile is a change-detection mechanism, and its value depends entirely on someone reviewing the changes.</p>
`
    },
    {
      id: 'l2',
      title: 'CI/CD as the highest-value target',
      html: `
<h2>CI/CD as the highest-value target</h2>
<p>The build pipeline has credentials to the source, the registry and production, runs arbitrary code by design, and is frequently the least monitored system in an organisation. Module 10's one-box question answers badly here: compromising the CI runner usually yields everything.</p>

<h3>Where pipelines are weak</h3>
<ul>
<li><b>Secrets available to every job.</b> A pipeline-wide credential is readable by any step, including one introduced in a pull request from a fork.</li>
<li><b>Builds triggered by untrusted input.</b> A workflow that runs on a pull request, with secrets, and executes code from the branch, is executing an outsider's code with your credentials. The safe pattern separates the untrusted build from the privileged steps.</li>
<li><b>Unpinned actions and images.</b> Referencing a third-party build step by a mutable tag means you run whatever that tag points at today. Pin by digest.</li>
<li><b>Caches shared across trust boundaries.</b> A cache written by an untrusted job and read by a privileged one is a code injection path.</li>
<li><b>Self-hosted runners that persist state</b> between jobs, so one job can leave something behind for the next.</li>
<li><b>Deployment credentials with no scope.</b> A single token that can deploy anything, anywhere, held by every pipeline.</li>
</ul>

<div class="callout">
<h4>The branch protection that matters</h4>
<p>Protecting the default branch is standard. Two additional controls do more:</p>
<p><b>Protect the workflow definitions themselves.</b> If a contributor can modify the pipeline configuration in a pull request and that modified pipeline runs with credentials, branch protection on the code is irrelevant.</p>
<p><b>Require review from someone other than the author</b>, and treat a self-approved merge to a release branch as an incident rather than a process gap. Most pipeline compromises reduce to someone being able to run code that nobody reviewed.</p>
</div>

<h3>Provenance and signing</h3>
<p>The question from module 16 again: what cryptographically establishes that this artefact is what we think it is?</p>
<ul>
<li><b>Artefact signing</b> binds a build output to a key. Useful only if consumers verify, which is the step usually missing.</li>
<li><b>Build provenance</b> records what was built, from which source commit, by which pipeline, and is signed. It answers "did this binary come from that commit" rather than merely "was it signed by someone".</li>
<li><b>Reproducible builds</b> allow independent parties to build the same source and get a bit-identical artefact, which detects a compromised build system — the one failure mode signing alone cannot catch.</li>
<li><b>SBOM</b>, from module 9: the inventory that lets you answer "are we affected" in an hour.</li>
</ul>
<p>Verification is where all of these fail in practice. Signing without verification is bookkeeping. If you adopt one control from this lesson, make it the verification step in the consuming pipeline, not the signing step in the producing one.</p>
`
    },
    {
      id: 'l3',
      title: 'Reducing exposure, and detecting compromise',
      html: `
<h2>Reducing exposure, and detecting compromise</h2>

<h3>The controls, in order of value per effort</h3>
<ol>
<li><b>Count your dependencies and remove what you do not need.</b> The cheapest control. A utility package providing one function you could write in four lines is pure surface.</li>
<li><b>Pin by digest, not by tag or range.</b> For packages, container images and pipeline steps alike.</li>
<li><b>Scope internal package names</b> so dependency confusion is structurally impossible.</li>
<li><b>Disable install-time scripts</b> where your ecosystem allows it, and allowlist the few packages that genuinely need them.</li>
<li><b>Review lockfile changes</b> as seriously as code changes. A pull request that changes forty transitive versions deserves a question.</li>
<li><b>Generate an SBOM per build and store it,</b> queryable by component across every deployed version.</li>
<li><b>Verify provenance in the consuming pipeline.</b></li>
<li><b>Separate untrusted builds from privileged steps,</b> and scope every pipeline credential to one task.</li>
<li><b>Use subresource integrity for runtime assets,</b> as module 6 set out — one attribute, real protection, almost never used.</li>
</ol>

<div class="callout warn">
<h4>Where vendor risk and supply chain meet</h4>
<p>Module 11 covered third-party risk. The engineering version of the same question: for every external dependency — package, SaaS integration, CDN, analytics script, monitoring agent — what does it have access to, and what happens if its publisher is compromised?</p>
<p>An analytics script in your page runs with your origin's full authority. A monitoring agent on your servers runs as root. These are not "vendors" in the procurement sense; they are code running in your trust boundary, and they are frequently acquired without any review at all because they arrive as a tag or a one-line install.</p>
</div>

<h3>Detection</h3>
<p>Supply chain compromise is hard to detect by inspecting packages, because the malicious code is designed to look like the rest. Behavioural detection is more productive:</p>
<ul>
<li><b>Build-time network egress.</b> A build that makes outbound connections to hosts other than the package registries is the single highest-signal indicator available. Most builds have a stable and short list of destinations, so deviation is loud.</li>
<li><b>New outbound destinations from application processes</b> after a deployment, correlated against the deployment time.</li>
<li><b>Install-time script execution</b>, logged and reviewed.</li>
<li><b>Lockfile changes without a corresponding code change</b>, which can be checked in the pipeline mechanically.</li>
<li><b>Published advisories matched against your SBOM</b> automatically, rather than engineers reading news.</li>
<li><b>Artefact digest mismatch</b> between what the pipeline produced and what is running — which requires that you record the former, and most organisations do not.</li>
</ul>

<div class="callout">
<h4>The response question to settle in advance</h4>
<p>A package you depend on is announced as compromised. Before you need the answer: can you determine within an hour which deployed artefacts contain it, which versions, and in which environments?</p>
<p>That capability is the SBOM plus the ability to query it. Organisations that have it make calm, scoped decisions. Organisations that do not spend three weeks grepping repositories and patch indiscriminately in the meantime, which causes its own outages.</p>
<p>Rehearse it. Pick a package you actually depend on and answer the question today, while nothing is on fire. The time it takes you is the time it will take you when it matters.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm23q1', type: 'mcq',
        stem: 'How does dependency confusion work?',
        options: [
          { t: 'An internal package name is registered publicly with a higher version, and a resolver configured with both registries prefers it', correct: true, why: 'Nothing is compromised and no credential stolen — the build resolves the name as configured, and internal names are discoverable from public source and error messages.' },
          { t: 'Two packages in the dependency tree require incompatible versions of a third', why: 'That is a version conflict, an operational problem.' },
          { t: 'A package is published under a name similar to a popular one', why: 'That is typosquatting, a distinct route.' },
          { t: 'A maintainer transfers a package to a new owner who publishes malicious code', why: 'That is abandoned package transfer.' }
        ],
        explain: 'Scope internal names under an organisation namespace, bind internal names to the private registry only, and register placeholders publicly.'
      },
      {
        id: 'm23q2', type: 'multi',
        stem: 'What does a lockfile fail to protect against? Select all that apply.',
        options: [
          { t: 'A malicious version that is the one you pinned', correct: true, why: 'Pinning guarantees you get that version, including when that version is the problem.' },
          { t: 'A lockfile regenerated without anyone reviewing the diff', correct: true, why: 'Routine, and it silently discards the protection. The value depends entirely on review.' },
          { t: 'Compromise of the build system rather than of a package', correct: true, why: 'The source and the lockfile are both clean; the artefact is not. Reproducible builds address this.' },
          { t: 'A new malicious release of a package you already depend on', why: 'This is exactly what a lockfile does prevent from arriving silently.' }
        ],
        explain: 'A lockfile is a change-detection mechanism. Treat a pull request changing forty transitive versions as something to ask about.'
      },
      {
        id: 'm23q3', type: 'mcq',
        stem: 'A CI workflow runs on pull requests, has access to deployment secrets, and executes build scripts from the submitted branch. What is the problem?',
        options: [
          { t: 'It executes an outsider\'s code with your credentials; the untrusted build must be separated from the privileged steps', correct: true, why: 'The contributor controls what runs. Most pipeline compromises reduce to someone running code nobody reviewed, with credentials.' },
          { t: 'Nothing, provided the pull request requires approval before merge', why: 'The workflow runs before merge, which is the point of the attack.' },
          { t: 'Nothing, provided the secrets are encrypted at rest', why: 'They are decrypted for the job that can read them.' },
          { t: 'Only that build times will be longer for external contributions', why: 'Not the issue.' }
        ],
        explain: 'Protect the workflow definitions too — if a contributor can modify the pipeline in a pull request, branch protection on the code is irrelevant.'
      },
      {
        id: 'm23q4', type: 'mcq',
        stem: 'What does build provenance establish that artefact signing alone does not?',
        options: [
          { t: 'That this artefact was built from a specific source commit by a specific pipeline, rather than merely signed by someone holding a key', correct: true, why: 'It answers "did this binary come from that commit". Signing answers only "was this signed".' },
          { t: 'That the artefact contains no known vulnerabilities', why: 'That is scanning against an SBOM.' },
          { t: 'That the artefact can be rebuilt bit-identically', why: 'That is reproducible builds, a further and distinct property.' },
          { t: 'That the signing key has not been revoked', why: 'A certificate status question, unrelated.' }
        ],
        explain: 'All of these fail at the same point: verification in the consuming pipeline. Signing without verification is bookkeeping.'
      },
      {
        id: 'm23q5', type: 'mcq',
        stem: 'Which detection gives the highest signal for a compromised dependency executing during a build?',
        options: [
          { t: 'Outbound network connections from the build to hosts other than the package registries', correct: true, why: 'Most builds have a short, stable destination list, so any deviation is loud and specific.' },
          { t: 'Static analysis of dependency source for obfuscated code', why: 'Malicious code is written to resemble the rest, and the volume makes review impractical.' },
          { t: 'Build duration exceeding its historical average', why: 'Noisy, with many benign causes.' },
          { t: 'An increase in the number of transitive dependencies', why: 'Worth reviewing and not a compromise indicator.' }
        ],
        explain: 'Install-time script execution and lockfile changes without code changes are the other two mechanical checks worth adding.'
      },
      {
        id: 'm23q6', type: 'fill',
        stem: 'What build property allows independent parties to build the same source and obtain a bit-identical artefact, detecting build system compromise?',
        accept: ['reproducib', 'deterministic\\s*build'],
        answerShown: 'Reproducible builds',
        placeholder: 'two words',
        explain: 'It is the one failure mode that signing alone cannot catch, because the compromised pipeline signs the malicious artefact correctly.'
      },
      {
        id: 'm23q7', type: 'mcq',
        stem: 'An analytics script is added to a web page via a vendor-supplied tag. How should this be treated?',
        options: [
          { t: 'As third-party code running with your origin\'s full authority — equivalent in risk to a dependency, but acquired with no review', correct: true, why: 'It can read the page, the DOM, form fields and any token script can reach. Subresource integrity is the minimum control.' },
          { t: 'As a low-risk addition, since analytics scripts only send telemetry', why: 'They can do anything script in your origin can do, whatever they currently do.' },
          { t: 'As a procurement matter outside engineering scope', why: 'It is code in your trust boundary. Procurement does not address that.' },
          { t: 'As safe provided the vendor is ISO 27001 certified', why: 'Certification with an unread scope statement, as module 11 noted, tells you little about this specific risk.' }
        ],
        explain: 'Monitoring agents running as root on your servers are the same category and are reviewed even less often.'
      },
      {
        id: 'm23q8', type: 'mcq',
        stem: 'A widely used package is announced as compromised. What determines whether your response is calm or chaotic?',
        options: [
          { t: 'Whether you can determine within an hour which deployed artefacts contain it, in which versions and environments', correct: true, why: 'That capability is an SBOM plus the ability to query it. Without it, organisations grep for three weeks and patch indiscriminately in the meantime.' },
          { t: 'Whether your dependency scanner was configured with the correct severity threshold', why: 'Thresholds matter less than knowing where the component is deployed.' },
          { t: 'Whether the package was a direct or a transitive dependency', why: 'Relevant to remediation effort, not to establishing scope.' },
          { t: 'Whether a patched version has been published yet', why: 'Outside your control, and your scoping work is the same either way.' }
        ],
        explain: 'Rehearse it today, on a package you actually depend on. The time it takes you now is the time it will take you when it matters.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: audit your own supply chain',
    html: `
<h3>Part 1 — The number</h3>
<p>Count your transitive dependencies. Then list the direct ones and, for each, ask whether you could remove it. Remove at least one. The arithmetic from module 16 becomes concrete when you see your own figure.</p>

<h3>Part 2 — Resolution and pinning</h3>
<p>Check how your resolver is configured: which registries, in which order, and whether internal names can resolve publicly. If you use internal packages, confirm they are scoped and that their names are not registrable by a stranger.</p>
<p>Then check pinning: are packages, container base images and pipeline steps pinned by digest or by a mutable tag? Convert one of each to a digest and observe what breaks.</p>

<h3>Part 3 — Pipeline review</h3>
<p>Read your own CI configuration and answer the one-box question: if someone compromises the runner, what do they get? List every credential available to each job and whether it is scoped to that job.</p>
<p>Then check whether any workflow runs untrusted code with access to secrets, and whether the workflow definitions themselves are protected from modification in a pull request.</p>

<h3>Part 4 — SBOM and the drill</h3>
<p>Generate an SBOM for one build and store it. Then run the drill: pick a package you depend on and answer, with a timer, which deployed artefacts contain it and in which versions. Record the time.</p>
<p>Whatever that number is, it is your real incident response time for the next supply chain advisory.</p>

<h3>Part 5 — Build egress baseline</h3>
<p>Capture the outbound destinations of one clean build. That short list is your baseline, and the detection rule is any destination outside it.</p>
<p>Write the rule and note where it would run — a network policy on the build environment, or egress logging reviewed after each build. The policy version is prevention; the logging version is detection. Prefer the first.</p>
`
  }
};
