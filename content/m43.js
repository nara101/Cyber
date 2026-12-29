export default {
  id: 'm43',
  title: 'Cloud security fundamentals',
  intro: 'Module 10 established the shared responsibility split. This module is about the three rows that never move — configuration, identity and data — because that is where the breaches are.',
  lessons: [
    {
      id: 'l1',
      title: 'Identity is the perimeter, concretely',
      html: `
<h2>Identity is the perimeter, concretely</h2>
<p>There is no cable to unplug. An access policy permitting an action from anywhere is an open door with no network component, and no firewall will report it.</p>

<h3>How cloud authorisation is evaluated</h3>
<p>The details differ per provider and the structure does not. A request is permitted if some policy allows it and no policy denies it, where policies attach to identities, to resources, and to organisational boundaries above both. The practical consequences:</p>
<ul>
<li><b>An explicit deny wins</b> over any allow, which makes organisation-level guardrails the strongest control available — a deny at the organisational boundary cannot be overridden by a permissive policy below it.</li>
<li><b>Effective permission is the union of every path,</b> including roles the identity can assume and permissions it can grant itself. Module 25's point: the reach is larger than the attached policy suggests.</li>
<li><b>Resource policies grant access independently of identity policies,</b> which is how a storage bucket becomes publicly readable without anyone changing a user's permissions.</li>
<li><b>Conditions are the main instrument of least privilege</b> — restricting by source, by time, by whether the request came through a particular path, by tag. This is the ABAC from module 5, and it is the difference between a workable policy and a wildcard.</li>
</ul>

<div class="callout bad">
<h4>The wildcard problem</h4>
<p>A policy granting all actions on all resources is the most common serious cloud finding, and it is almost always created for a reason: something did not work, the permission set was unclear, and a wildcard made the error go away under deadline.</p>
<p>The remedy is mechanical rather than cultural. Cloud platforms record which permissions an identity has actually used; generating a policy from observed usage produces a least-privilege policy in minutes rather than by guesswork.</p>
<p>So the finding is not "someone was careless". It is "nobody ran the access analyser", and that is a task rather than a judgement.</p>
</div>

<h3>Non-human identities, again</h3>
<p>Module 5 noted that they outnumber humans and have no lifecycle. In cloud this is more acute, because every workload has one:</p>
<ul>
<li><b>Prefer workload identity over static keys.</b> A role assumed by the workload produces short-lived credentials automatically; a long-lived access key in a configuration file is module 14's highest-impact finding waiting to be found.</li>
<li><b>Key rotation and expiry</b> where static keys are unavoidable, with an inventory of which exist and who owns each.</li>
<li><b>Minimise the role each workload holds,</b> because module 18 established that an SSRF retrieving credentials from instance metadata gets whatever that role permits.</li>
<li><b>Monitor for key creation,</b> per module 41 — especially for identities that have never had one.</li>
</ul>
`
    },
    {
      id: 'l2',
      title: 'Storage, network and the misconfiguration categories',
      html: `
<h2>Storage, network and the misconfiguration categories</h2>

<h3>Storage</h3>
<p>Object storage exposure remains among the most common and most consequential cloud findings, and the causes are consistent:</p>
<ul>
<li><b>Public access at the resource policy,</b> which is independent of identity permissions and therefore not visible in an identity review.</li>
<li><b>Overly broad identity permissions,</b> where an identity can read far more than its function requires.</li>
<li><b>Presigned or shared URLs with long lifetimes,</b> which are bearer credentials — anyone holding the link has the access, as module 18 noted of unpredictable identifiers.</li>
<li><b>Nobody knowing what is in the bucket.</b> The hardest problem: a store created for marketing assets that accumulated invoices, backups and exports over three years.</li>
</ul>
<p>Controls, in order: block public access at the organisational boundary so it cannot be enabled below; enable data plane access logging on sensitive stores, per module 41's notification argument; classify what is actually stored; and enforce encryption with customer-managed keys where the ability to revoke matters.</p>

<div class="callout">
<h4>Cloud storage is where module 12's data lifecycle bites</h4>
<p>"Create, store, use, share, archive, destroy" — in cloud, storage is cheap enough that nothing is ever destroyed. A bucket with no lifecycle policy accumulates indefinitely, and every object retained past its usefulness is an object in the next breach notification.</p>
<p>Lifecycle policies are the technical form of the retention schedule from module 11, and they are the rare control that reduces both cost and risk, which makes them an easy argument to win.</p>
</div>

<h3>Network, which still matters</h3>
<p>Identity is the primary boundary and network controls remain a genuine layer:</p>
<ul>
<li><b>Security groups and network rules</b> should be specific. A rule permitting administrative access from anywhere is the cloud form of module 10's management network finding.</li>
<li><b>Private connectivity to managed services,</b> so traffic to a database or storage service does not traverse the public internet and so the service is not reachable from it.</li>
<li><b>Egress control,</b> per module 24 and 34 — the control most often absent, and the one that bounds exfiltration and command and control.</li>
<li><b>Flow logs,</b> which provide the volume and destination evidence from module 34 that nothing else supplies.</li>
</ul>

<h3>The misconfiguration categories, as a checklist</h3>
<ol>
<li><b>Public exposure</b> — storage, databases, management interfaces, snapshots, container registries.</li>
<li><b>Excessive permission</b> — wildcards, broad roles, permissions enabling self-escalation per module 25.</li>
<li><b>Missing encryption</b> — at rest, in transit, and keys managed by the provider where you need revocation.</li>
<li><b>Logging disabled</b> — control plane, data plane, flow logs, with retention and export.</li>
<li><b>Absent guardrails</b> — no organisational policy preventing the above from being reintroduced.</li>
<li><b>Unmanaged accounts and regions</b> — resources in accounts nobody owns, in regions nobody uses.</li>
</ol>
<p>Cloud security posture management tools check all six continuously, which is the right approach: these are not one-time findings but states that recur, because each is one change away from returning.</p>
`
    },
    {
      id: 'l3',
      title: 'Guardrails, multi-account structure and monitoring',
      html: `
<h2>Guardrails, multi-account structure and monitoring</h2>

<h3>Prevent rather than detect, where you can</h3>
<p>Cloud offers something rare: the ability to make a misconfiguration <i>impossible</i> rather than merely detectable. Organisational policies that deny actions regardless of local permissions are the strongest control in the environment, and the ones worth setting first:</p>
<ul>
<li>Deny disabling audit logging, anywhere, by anyone.</li>
<li>Deny making storage public.</li>
<li>Deny use of regions the organisation does not operate in — which closes module 41's unused-region persistence route entirely.</li>
<li>Deny deletion of security configuration and log destinations.</li>
<li>Deny creation of identities without required conditions or tags.</li>
</ul>
<p>Each of these converts a recurring finding into a structural impossibility. That is module 18's design argument — make the unsafe operation impossible to express — applied at the infrastructure level, and cloud is the one place where it is straightforwardly available.</p>

<div class="callout warn">
<h4>Account structure is a security control</h4>
<p>Separate accounts or projects per environment and per workload create hard boundaries: an identity in the development account cannot reach production resources regardless of its permissions, because the boundary is above the policy.</p>
<p>This is segmentation from module 10, implemented in a form that is both stronger and easier than network segmentation — there is no shared network to misconfigure. Organisations running everything in one account have declined the strongest available containment control, usually because the structure grew rather than being designed.</p>
<p>It also bounds blast radius for the control plane: compromise of credentials in one account reaches that account, not the estate.</p>
</div>

<h3>Monitoring the control plane</h3>
<p>Module 12 ranked this as the highest-value cloud telemetry and module 41 covered the incident response use. The detections worth having, restated as a build list:</p>
<ul>
<li>Audit logging disabled or a log destination deleted — which should be impossible if the guardrail above is set, and alerting on the attempt is still worthwhile.</li>
<li>Policy or permission modification by an identity outside the expected set.</li>
<li>Access key creation, particularly for an identity that has never had one.</li>
<li>Resource creation in an unused region.</li>
<li>Storage access policy changes.</li>
<li>Root or organisation-level account use, which should be close to zero.</li>
<li>Any identity acting outside its historical pattern — module 31's baseline comparison, which is the strongest signal for a compromised workload identity.</li>
</ul>

<div class="callout">
<h4>Where to start, if nothing is in place</h4>
<p>In order, because the first three are cheap and prevent the most common serious outcomes:</p>
<ol>
<li><b>Enable audit logging everywhere, export it, and deny its disablement.</b></li>
<li><b>Block public storage access at the organisational boundary.</b></li>
<li><b>Enforce phishing-resistant MFA on every human identity,</b> and remove standing administrative privilege.</li>
<li><b>Run the access analyser</b> and replace wildcard policies with generated least-privilege ones.</li>
<li><b>Separate environments into distinct accounts.</b></li>
<li><b>Enable data plane logging on sensitive stores,</b> for module 41's notification reason.</li>
<li><b>Add the control plane detections</b> above.</li>
</ol>
<p>Note that six of the seven are configuration changes rather than products. Cloud security is unusually amenable to being fixed by reading the settings carefully, which is both the good news and the reason the findings are so persistent — nobody buys an afternoon of reading settings.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm43q1', type: 'mcq',
        stem: 'Why are organisational-level deny policies the strongest cloud control available?',
        options: [
          { t: 'An explicit deny at the organisational boundary cannot be overridden by a permissive policy below it', correct: true, why: 'It converts a recurring misconfiguration into a structural impossibility — module 18\'s design argument at the infrastructure level.' },
          { t: 'Because they are evaluated before authentication', why: 'Authorisation follows authentication; the strength comes from precedence over allows.' },
          { t: 'Because they apply to the provider\'s own staff as well', why: 'They govern the customer\'s identities.' },
          { t: 'Because they cannot be modified once set', why: 'They can be modified by sufficiently privileged identities; the strength is precedence, not immutability.' }
        ],
        explain: 'Deny disabling audit logging, deny public storage, deny unused regions, deny deletion of log destinations.'
      },
      {
        id: 'm43q2', type: 'mcq',
        stem: 'A wildcard permission policy is found in production. What is the correct framing of the finding?',
        options: [
          { t: 'Nobody ran the access analyser — the platform records which permissions were actually used, and a least-privilege policy can be generated from that', correct: true, why: 'It is a task rather than a judgement. Wildcards are almost always created because something did not work under deadline.' },
          { t: 'Someone was careless and requires security training', why: 'Produces resentment and no policy change. The remedy is mechanical.' },
          { t: 'The identity should be deleted and recreated with minimal permissions', why: 'Disruptive, and it discards the usage data that would tell you what minimal means.' },
          { t: 'Wildcards are acceptable for service identities', why: 'They are the most dangerous place for them, per module 18\'s metadata point.' }
        ],
        explain: 'Generating a policy from observed usage produces least privilege in minutes rather than by guesswork.'
      },
      {
        id: 'm43q3', type: 'mcq',
        stem: 'Why can a storage bucket become publicly readable without any change to a user\'s permissions?',
        options: [
          { t: 'Resource policies grant access independently of identity policies, so the exposure is invisible in an identity review', correct: true, why: 'Reviewing identities alone misses it entirely, which is why public access must be blocked at the organisational boundary.' },
          { t: 'Because object storage defaults to public in most providers', why: 'Modern defaults are private; the exposure comes from a deliberate resource policy.' },
          { t: 'Because bucket permissions are inherited from the account root', why: 'Not how resource policies work.' },
          { t: 'Because public access is enabled whenever static website hosting is used', why: 'A specific case rather than the general mechanism.' }
        ],
        explain: 'Presigned URLs with long lifetimes are the related case: they are bearer credentials, and anyone holding the link has the access.'
      },
      {
        id: 'm43q4', type: 'multi',
        stem: 'Which are recurring cloud misconfiguration categories that posture management should check continuously? Select all that apply.',
        options: [
          { t: 'Public exposure of storage, databases, management interfaces and snapshots', correct: true, why: 'Each is one change away from returning, which is why continuous checking is the right approach.' },
          { t: 'Logging disabled — control plane, data plane, flow logs, retention and export', correct: true, why: 'And the absence of a guardrail preventing its disablement.' },
          { t: 'Resources in accounts nobody owns, in regions nobody uses', correct: true, why: 'Module 41 noted unused regions as a standard persistence and resource abuse route.' },
          { t: 'Use of managed services rather than self-hosted equivalents', why: 'A design choice; managed services generally reduce the surface the customer must patch.' }
        ],
        explain: 'Excessive permission and missing encryption complete the six. None is a one-time finding.'
      },
      {
        id: 'm43q5', type: 'mcq',
        stem: 'Why is separating environments into distinct accounts stronger than network segmentation?',
        options: [
          { t: 'The boundary is above the policy, so an identity in one account cannot reach another regardless of its permissions, and there is no shared network to misconfigure', correct: true, why: 'It is module 10\'s segmentation in a form that is both stronger and easier, and it bounds control plane compromise to one account.' },
          { t: 'Because accounts cannot be connected to each other', why: 'They can be connected deliberately; the point is that reach is not the default.' },
          { t: 'Because network segmentation does not exist in cloud platforms', why: 'It does, and remains a useful layer.' },
          { t: 'Because separate accounts receive separate audit logs', why: 'True and a reporting convenience rather than the containment property.' }
        ],
        explain: 'Organisations running everything in one account have declined the strongest available containment control, usually because the structure grew rather than being designed.'
      },
      {
        id: 'm43q6', type: 'mcq',
        stem: 'Why should static access keys be replaced with workload identity wherever possible?',
        options: [
          { t: 'A workload role produces short-lived credentials automatically; a long-lived key in a configuration file is a repository finding waiting to be made', correct: true, why: 'Module 14 identified committed credentials as frequently the highest-impact finding in an assessment.' },
          { t: 'Because static keys cannot be scoped to specific permissions', why: 'They can be scoped; the problem is their lifetime and where they end up stored.' },
          { t: 'Because workload identity is faster at runtime', why: 'Performance is not the consideration.' },
          { t: 'Because static keys are not logged in the audit trail', why: 'Their use is logged.' }
        ],
        explain: 'Where static keys are unavoidable: rotation, expiry, an inventory with owners, and alerting on key creation per module 41.'
      },
      {
        id: 'm43q7', type: 'fill',
        stem: 'What technical control, which reduces both cost and risk, implements the retention schedule for cloud storage?',
        accept: ['lifecycle\\s*polic', 'lifecycle\\s*rule', 'lifecycle', 'object\\s*lifecycle'],
        answerShown: 'Lifecycle policies',
        placeholder: 'two words',
        explain: 'Every object retained past its usefulness is an object in the next breach notification — and storage is cheap enough that nothing is ever destroyed without one.'
      },
      {
        id: 'm43q8', type: 'order',
        stem: 'Put the cloud security starting actions in the recommended order.',
        items: [
          'Enable audit logging everywhere, export it, and deny its disablement',
          'Block public storage access at the organisational boundary',
          'Enforce phishing-resistant MFA and remove standing administrative privilege',
          'Run the access analyser and replace wildcard policies with generated ones',
          'Separate environments into distinct accounts',
          'Enable data plane logging on sensitive stores'
        ],
        explain: 'Six of the seven recommended actions are configuration changes rather than products — which is why the findings persist, since nobody buys an afternoon of reading settings.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: audit a cloud account you control',
    html: `
<p>Use a free-tier account of your own. Every step is read-only or a change to your own configuration.</p>

<h3>Part 1 — The effective permission question</h3>
<p>Pick one identity and work out its full effective reach, as in module 25: direct permissions, assumable roles, permissions it could grant itself, and resources whose own policies grant it access.</p>
<p>Write the reach as a list and compare against what you believed. The gap is almost always in the direction of more reach.</p>

<h3>Part 2 — Run the access analyser</h3>
<p>Use the platform's own tooling to generate a least-privilege policy from observed usage for one identity. Compare it against the policy currently attached.</p>
<p>Then apply it and see what breaks. Something usually does, which is the honest reason wildcards persist — and finding out in a free-tier account is considerably cheaper than finding out in production.</p>

<h3>Part 3 — The six-category sweep</h3>
<p>Check each misconfiguration category from lesson two against your account: public exposure, excessive permission, missing encryption, logging disabled, absent guardrails, unmanaged accounts and regions.</p>
<p>Record which are present. Then fix the logging one first, because everything else in this curriculum depends on it.</p>

<h3>Part 4 — Set a guardrail</h3>
<p>Set at least one organisational-level deny policy — blocking public storage access is the easiest — and then try to violate it from an identity with full permissions.</p>
<p>Observing that a fully privileged identity cannot override the guardrail is the moment the concept becomes concrete, and it is the clearest demonstration of module 18's design argument you will get.</p>

<h3>Part 5 — Build the control plane detections</h3>
<p>From lesson three, implement at least three detections against your audit log. Then trigger each deliberately and confirm it fires.</p>
<p>The root account usage detection is the easiest and most valuable: it should fire approximately never, which makes it a near-perfect rule.</p>

<h3>Part 6 — Measure the notification difference</h3>
<p>For one storage location, check whether data plane logging is enabled. If not, write down what you would have to assume in a notification — the full contents — and what enabling the logging would narrow that to.</p>
<p>That comparison is the business case, expressed as a number, and it is the rare security argument that does not require an appeal to principle.</p>
`
  }
};
