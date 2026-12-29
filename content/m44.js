export default {
  id: 'm44',
  title: 'Container and Kubernetes security',
  intro: 'Containers are a process isolation mechanism, not a security boundary — and treating them as the latter is the root of most findings in this module.',
  lessons: [
    {
      id: 'l1',
      title: 'What a container actually is',
      html: `
<h2>What a container actually is</h2>
<p>A container is a process on the host kernel with a restricted view of the filesystem, network and process table, plus limits on what it may use. That is the whole of it. There is no hypervisor between the container and the kernel.</p>

<div class="callout bad">
<h4>The isolation statement, precisely</h4>
<p>A virtual machine has a hypervisor boundary: compromising the guest kernel does not yield the host. A container shares the host kernel: a kernel vulnerability reachable from inside the container is a path to the host and therefore to every other container on it.</p>
<p>This is why module 13 said containers for web targets and virtual machines for anything that runs code you did not write. It is also why multi-tenant platforms that run untrusted code use virtual machines, or a sandboxed runtime that adds a boundary, rather than relying on container isolation alone.</p>
<p>For running your own code, container isolation is adequate and appropriate. For running someone else's, it is not, and the distinction should be stated explicitly in any architecture that does the latter.</p>
</div>

<h3>Where the isolation is weakened</h3>
<p>Most container escapes are not kernel exploits. They are configurations that hand the container what it needs to leave:</p>
<ul>
<li><b>Running as root inside the container,</b> which is the default in many images and means a filesystem or kernel issue is exploited with privilege.</li>
<li><b>Privileged mode,</b> which disables most isolation mechanisms at once. There is almost never a legitimate reason, and where one is claimed, the specific capability should be granted instead.</li>
<li><b>Excessive capabilities,</b> granted because something did not work — the wildcard problem from module 43 in a different form.</li>
<li><b>Host filesystem mounts,</b> particularly the root filesystem or anything that influences the host's configuration.</li>
<li><b>The container runtime socket mounted into a container,</b> which is equivalent to root on the host: anything that can instruct the runtime can start a privileged container.</li>
<li><b>Host network or host process namespace,</b> which removes the isolation those namespaces provided.</li>
</ul>
<p>Each of these is visible in a manifest. A review that reads the deployment configuration finds them all without running anything, which makes this one of the few areas where static review is close to complete.</p>

<h3>Images</h3>
<ul>
<li><b>Minimal base images</b> reduce the surface. A distroless or minimal image has no shell, no package manager and few libraries, which removes most of what living-off-the-land depends on.</li>
<li><b>Pin by digest,</b> not by tag — module 23's point. A tag is mutable.</li>
<li><b>Scan, and act on reachability rather than count,</b> per module 9. A base image with 200 reported vulnerabilities in packages your application never invokes is a different thing from one reachable vulnerability.</li>
<li><b>Never build secrets into images.</b> A layer containing a credential retains it even if a later layer removes it — exactly module 14's git history problem, in a different format.</li>
<li><b>Verify provenance</b> for images you did not build, per module 23.</li>
</ul>
`
    },
    {
      id: 'l2',
      title: 'Kubernetes: the control plane and RBAC',
      html: `
<h2>Kubernetes: the control plane and RBAC</h2>
<p>Kubernetes is a control plane that schedules containers. Module 10's observation applies directly: compromise of the control plane is compromise of everything it schedules, which makes the API server the equivalent of a domain controller.</p>

<h3>The components worth knowing</h3>
<ul>
<li><b>API server</b> — every operation passes through it, so it is the authorisation point and the audit point.</li>
<li><b>etcd</b> — the cluster's state store, which contains every secret. Unencrypted and unrestricted etcd access is total cluster compromise, and it is a frequent finding.</li>
<li><b>kubelet</b> — the per-node agent, which can start containers. Its API being reachable without authentication is a direct path to running workloads.</li>
<li><b>Service accounts</b> — the identity a pod runs as, automatically mounted by default, which means the token is available to any process in the pod.</li>
</ul>

<div class="callout warn">
<h4>RBAC, and the permissions that are equivalent to cluster admin</h4>
<p>Kubernetes RBAC is capable and several innocuous-looking permissions are escalation paths, in the sense of module 25:</p>
<ul>
<li><b>Creating pods</b> — a pod can mount a host path, run privileged, or use another service account. Pod creation in a namespace is close to full control of that namespace.</li>
<li><b>Reading secrets</b> — which includes the credentials to everything the namespace's workloads use.</li>
<li><b>Exec into pods</b> — code execution in any workload.</li>
<li><b>Creating or modifying role bindings</b> — the right to grant yourself anything, exactly as in module 43.</li>
<li><b>Modifying webhook configurations</b> — which can intercept or alter every request to the API server.</li>
</ul>
<p>So an RBAC review that checks only for the cluster-admin role misses most of the escalation paths. The question, as in module 25, is the full transitive reach: what can this identity do, including by creating something that has more permission than it does?</p>
</div>

<h3>Controls worth setting</h3>
<ul>
<li><b>Admission control</b> that rejects non-conforming workloads — no privileged containers, no host mounts, no root user, required resource limits. This is the guardrail pattern from module 43: prevention rather than detection, enforced at the point of creation.</li>
<li><b>Namespace-scoped RBAC,</b> with cluster-wide permissions exceptional and reviewed.</li>
<li><b>Disable automatic service account token mounting</b> where the workload does not call the API, which is most workloads.</li>
<li><b>Encrypt etcd at rest</b> and restrict access to it.</li>
<li><b>Network policies,</b> because pod-to-pod traffic is unrestricted by default — the flat network problem from module 10, inside the cluster.</li>
<li><b>Secrets from an external manager</b> rather than Kubernetes secrets, which are base64-encoded rather than encrypted in their default configuration — module 4's encoding-is-not-encryption point, with real consequences.</li>
<li><b>Audit logging on the API server,</b> which is the control plane telemetry from module 12.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Runtime security and detection',
      html: `
<h2>Runtime security and detection</h2>

<h3>Why runtime matters despite good configuration</h3>
<p>Admission control prevents non-conforming workloads. It does not prevent a conforming workload from being compromised through its application — which is every vulnerability in phase 2.</p>
<p>So runtime detection answers a different question: given that this container is running what it should, is it <i>doing</i> what it should?</p>

<div class="callout">
<h4>Containers are unusually easy to baseline</h4>
<p>This is the one genuine security advantage of the container model, and it is underused. A container built from a fixed image runs a small, known set of processes. Unlike a general-purpose host, its normal behaviour is narrow and stable.</p>
<p>So the detection "a process executed that is not in this image's expected set" has a very low false positive rate, where the equivalent on a workstation would be unusable. Module 33's host-class baselining is trivial here, because the image <i>is</i> the host class.</p>
<p>The same applies to network behaviour: a container that normally talks to one database and one queue, suddenly resolving an external domain, is a strong signal with almost no noise.</p>
</div>

<h3>The detections worth building</h3>
<ul>
<li><b>Process execution outside the image's expected set</b> — the highest-value container detection, for the reason above.</li>
<li><b>A shell starting in a container,</b> which in a production workload with a minimal image should be approximately never.</li>
<li><b>Outbound connections to destinations outside the workload's baseline,</b> per module 34.</li>
<li><b>Writes to unexpected filesystem locations,</b> particularly where the container should have a read-only root filesystem — which is itself a control worth setting.</li>
<li><b>Mount or capability changes,</b> and any attempt to access the runtime socket.</li>
<li><b>API server calls from a service account that does not normally make them.</b></li>
<li><b>Pod creation with non-conforming specifications,</b> which should be blocked by admission control and is worth alerting on as an attempt.</li>
</ul>

<h3>Immutability as a control</h3>
<p>Module 12 noted that immutable infrastructure removes configuration drift as a category. Containers make this practical:</p>
<ul>
<li><b>Read-only root filesystem,</b> with writable volumes only where genuinely needed. This blocks a large share of post-exploitation activity, because the attacker cannot write their tooling anywhere.</li>
<li><b>No package installation at runtime,</b> which a minimal image enforces by having no package manager.</li>
<li><b>Replace rather than patch.</b> A new image is deployed and the old container is destroyed, which means persistence inside a container is short-lived by construction.</li>
</ul>
<p>That last property is genuinely valuable and frequently undersold: in a properly operated container environment, an attacker's foothold inside a pod lasts until the next deployment. Persistence therefore has to move to the image, the registry, the pipeline, or the control plane — which narrows where you must look, and all four are places you can monitor well.</p>

<div class="callout warn">
<h4>The honest summary</h4>
<p>Containers do not provide security isolation; they provide a narrow, declarative, replaceable unit of deployment. The security benefit comes from that narrowness — easy baselining, immutability, short-lived footholds, configuration visible in a manifest — and not from isolation.</p>
<p>An organisation that adopts containers and keeps running privileged, root, mutable containers from large base images with unrestricted pod networking has taken the operational change and declined every one of the security benefits.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm44q1', type: 'mcq',
        stem: 'What is the precise difference between container and virtual machine isolation?',
        options: [
          { t: 'A container shares the host kernel, so a kernel vulnerability reachable from inside is a path to the host and to every other container on it', correct: true, why: 'A VM has a hypervisor boundary: compromising the guest kernel does not yield the host. This is why untrusted code needs a VM or a sandboxed runtime.' },
          { t: 'Containers have no filesystem isolation', why: 'They have a restricted filesystem view; the kernel is what is shared.' },
          { t: 'Virtual machines cannot be escaped', why: 'Escapes exist and are far rarer and harder.' },
          { t: 'Containers cannot restrict network access', why: 'They can; network namespaces provide it.' }
        ],
        explain: 'For running your own code, container isolation is adequate. For running someone else\'s, it is not, and that should be stated explicitly in the architecture.'
      },
      {
        id: 'm44q2', type: 'multi',
        stem: 'Which configurations weaken container isolation and are visible in a manifest? Select all that apply.',
        options: [
          { t: 'Privileged mode', correct: true, why: 'Disables most isolation mechanisms at once. Where a legitimate need is claimed, grant the specific capability instead.' },
          { t: 'Mounting the container runtime socket into the container', correct: true, why: 'Equivalent to root on the host — anything that can instruct the runtime can start a privileged container.' },
          { t: 'Mounting the host root filesystem', correct: true, why: 'Gives direct access to host configuration and data.' },
          { t: 'Setting CPU and memory limits', why: 'A resource control that improves stability and does not weaken isolation.' }
        ],
        explain: 'Running as root, excessive capabilities and host namespaces complete the set. A manifest review finds all of them without running anything.'
      },
      {
        id: 'm44q3', type: 'mcq',
        stem: 'Why is building a secret into a container image unsafe even if a later layer removes it?',
        options: [
          { t: 'The layer containing it is retained in the image, so the credential remains retrievable', correct: true, why: 'Exactly module 14\'s git history problem in a different format: deletion in a later step does not remove history.' },
          { t: 'Because image layers are transmitted unencrypted', why: 'Registry transport is encrypted; the issue is retention of the layer.' },
          { t: 'Because the registry logs the contents of each layer', why: 'It stores rather than logs them, and either way the layer persists.' },
          { t: 'Because scanners will flag the removal as suspicious', why: 'Not the security problem.' }
        ],
        explain: 'Any credential ever built into a published image must be rotated, not deleted.'
      },
      {
        id: 'm44q4', type: 'multi',
        stem: 'Which Kubernetes RBAC permissions are effectively escalation paths? Select all that apply.',
        options: [
          { t: 'Creating pods in a namespace', correct: true, why: 'A pod can mount a host path, run privileged, or use a more privileged service account. It is close to full control of the namespace.' },
          { t: 'Reading secrets', correct: true, why: 'Includes the credentials to everything the namespace\'s workloads use.' },
          { t: 'Creating or modifying role bindings', correct: true, why: 'The right to grant yourself anything, exactly as with cloud policy modification in module 43.' },
          { t: 'Listing nodes', why: 'Information disclosure about cluster topology rather than an escalation path.' }
        ],
        explain: 'An RBAC review checking only for the cluster-admin role misses most escalation paths. Ask for the full transitive reach.'
      },
      {
        id: 'm44q5', type: 'mcq',
        stem: 'Why are Kubernetes secrets, in their default configuration, not a secure secret store?',
        options: [
          { t: 'They are base64-encoded rather than encrypted, and etcd must be separately configured to encrypt at rest', correct: true, why: 'Module 4\'s encoding-is-not-encryption point, with real consequences: anyone who can read the secret object or etcd reads the value.' },
          { t: 'Because they are stored in plaintext in the pod filesystem', why: 'Mounted secrets are in a memory-backed filesystem; the storage problem is in etcd.' },
          { t: 'Because they cannot be scoped to a namespace', why: 'They are namespace-scoped.' },
          { t: 'Because they are transmitted to nodes unencrypted', why: 'Node communication is encrypted.' }
        ],
        explain: 'Use an external secret manager, and encrypt etcd at rest regardless.'
      },
      {
        id: 'm44q6', type: 'mcq',
        stem: 'Why does "a process executed that is not in this image\'s expected set" have a very low false positive rate?',
        options: [
          { t: 'A container from a fixed image runs a small, known, stable set of processes — the image is the host class', correct: true, why: 'Module 33\'s baselining is trivial here, where the equivalent detection on a workstation would be unusable.' },
          { t: 'Because containers cannot start new processes', why: 'They can, which is why the detection is needed.' },
          { t: 'Because container runtimes enforce an executable allowlist by default', why: 'They do not; this detection is what approximates one.' },
          { t: 'Because minimal images contain no executables at all', why: 'They contain the application and its dependencies.' }
        ],
        explain: 'This is the one genuine security advantage of the container model, and it is underused.'
      },
      {
        id: 'm44q7', type: 'fill',
        stem: 'Which Kubernetes mechanism rejects non-conforming workloads at creation — no privileged containers, no host mounts, no root user?',
        accept: ['admission\\s*control', 'admission\\s*webhook', 'admission'],
        answerShown: 'Admission control',
        placeholder: 'two words',
        explain: 'It is module 43\'s guardrail pattern: prevention at the point of creation rather than detection afterwards.'
      },
      {
        id: 'm44q8', type: 'mcq',
        stem: 'What does a properly operated container environment do to an attacker\'s foothold inside a pod?',
        options: [
          { t: 'It lasts until the next deployment, so persistence must move to the image, registry, pipeline or control plane', correct: true, why: 'That narrowing is genuinely valuable and undersold: all four of those are places you can monitor well.' },
          { t: 'It prevents the foothold entirely, through namespace isolation', why: 'Application vulnerabilities from phase 2 still apply inside a conforming container.' },
          { t: 'It confines the attacker to the container permanently', why: 'Confinement depends on configuration, and misconfiguration is how escapes happen.' },
          { t: 'It makes the activity undetectable, since containers have no telemetry', why: 'Containers are unusually easy to baseline, which is the opposite.' }
        ],
        explain: 'Read-only root filesystems and minimal images with no package manager are what make this property real.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: review manifests and baseline a container',
    html: `
<h3>Part 1 — Manifest review</h3>
<p>Take any public Kubernetes manifests — a Helm chart or a project's deployment files — and review them against lesson one's list: privileged mode, root user, host mounts, capabilities, host namespaces, runtime socket, resource limits, read-only root filesystem.</p>
<p>Write the findings as you would in a report. This is static review and it finds nearly everything, which makes it one of the highest-value hours available in this phase.</p>

<h3>Part 2 — Build a minimal image</h3>
<p>Take an application you have containerised and reduce it: minimal base image, non-root user, no package manager, read-only root filesystem, digest-pinned base.</p>
<p>Then try to do something post-exploitation-shaped inside it — install a tool, write to a path, start a shell. Note which of your changes blocked which action.</p>

<h3>Part 3 — The expected process set</h3>
<p>Run your container normally and record every process it starts. That list is short — usually one or two entries — and it is your baseline.</p>
<p>Then write the detection: any process outside that set. Trigger it by starting a shell and confirm it fires. Note the false positive rate over an hour of normal operation, which should be zero.</p>

<h3>Part 4 — RBAC reach</h3>
<p>In a local cluster, create a service account with what looks like a modest permission set — the ability to create pods in one namespace — and then work out what it can actually reach by creating a pod with a host mount.</p>
<p>This demonstrates module 25's transitive reach argument in the clearest available form, and doing it once makes RBAC reviews much faster afterwards.</p>

<h3>Part 5 — Set admission control</h3>
<p>Apply a policy that rejects privileged containers, host mounts and root users. Then attempt to deploy the workload from part 4 and observe the rejection.</p>
<p>As in module 43, watching a fully permissioned identity be refused by a guardrail is the moment the prevention-over-detection argument becomes concrete.</p>

<h3>Part 6 — Network policy</h3>
<p>Confirm that pod-to-pod traffic is unrestricted by default in your cluster, then apply a default-deny policy and allow only what each workload needs.</p>
<p>That is module 10's segmentation inside the cluster, and the default-deny result is the same shape of finding you would write about a flat network.</p>
`
  }
};
