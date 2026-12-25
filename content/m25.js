export default {
  id: 'm25',
  title: 'Privilege escalation',
  intro: 'Escalation is almost never an exploit. It is a misconfiguration someone made for a good reason and never revisited — which means the defensive work is auditing, not patching.',
  lessons: [
    {
      id: 'l1',
      title: 'The conditions that permit escalation',
      html: `
<h2>The conditions that permit escalation</h2>
<p>Escalation turns limited access into privileged access on the same host or in the same domain. Across platforms it reduces to a small number of conditions, and every one of them is something an administrator can audit.</p>

<h3>The universal categories</h3>
<table>
<thead><tr><th>Condition</th><th>Why it permits escalation</th></tr></thead>
<tbody>
<tr><td><b>A privileged process reading a file a lesser user can write</b></td><td>The lesser user controls what the privileged process acts on — a script, a configuration file, a library it loads</td></tr>
<tr><td><b>A privileged process launching a program by an ambiguous path</b></td><td>The lesser user may be able to place a program earlier in the resolution order</td></tr>
<tr><td><b>A credential readable by a lesser user</b></td><td>Configuration files, environment variables, logs, command history, backups and memory of other processes</td></tr>
<tr><td><b>An over-granted delegation</b></td><td>A rule permitting a lesser user to run something as a privileged user, where that something can be made to do more</td></tr>
<tr><td><b>A group or role membership that implies more than intended</b></td><td>Membership that confers the ability to reach privileged material indirectly</td></tr>
<tr><td><b>A kernel or service vulnerability</b></td><td>The only category that is actually a software defect, and the least common in practice</td></tr>
</tbody>
</table>

<div class="callout">
<h4>The pattern worth carrying</h4>
<p>Five of the six categories are variations on one sentence: <b>something privileged depends on something a less privileged user controls.</b></p>
<p>That is the question to ask of any privileged process, service, scheduled job or automation: what does it read, what does it execute, what does it trust, and who can modify each of those? An audit that answers that question for every privileged process on a host finds escalation paths without any exploitation at all.</p>
</div>

<h3>Why this is an audit problem rather than a patch problem</h3>
<p>Each condition arises from an ordinary decision. A script was made writable so a team could update it. A service was given a convenient path. A credential was placed in a configuration file because that was the only way the tool would start. A group membership was granted for one task and never removed — module 5's privilege creep, on a host.</p>
<p>None of these is a vulnerability in any product, so none appears in a patch cycle, a CVE feed or a vulnerability scanner's output by default. They are found by configuration review, which is why module 12 placed hardening baselines and drift detection where it did: a host that still matches its baseline has far fewer of these than one that has been edited for two years.</p>
`
    },
    {
      id: 'l2',
      title: 'Directory and cloud escalation',
      html: `
<h2>Directory and cloud escalation</h2>
<p>Host-level escalation gains one machine. Directory and cloud escalation gains the estate, which is why these receive disproportionate attention from both sides.</p>

<h3>Active Directory</h3>
<p>Module 5 covered Kerberos. The escalation-relevant properties follow from its design:</p>
<ul>
<li><b>Service tickets are encrypted with the service account's key,</b> and any domain user can request one. A service account with a weak password is therefore crackable offline by anyone with a domain account — <b>Kerberoasting</b>. The control is managed service accounts with long machine-generated passwords, and the audit is to list every account with a service principal name and check how its password is managed.</li>
<li><b>Delegation</b> allows a service to act on behalf of a user. Unconstrained delegation means the service can impersonate that user anywhere, so compromising such a host yields the credentials of everyone who authenticated to it. The audit is to list every account and computer with delegation configured and justify each.</li>
<li><b>Directory permissions are themselves an escalation surface.</b> The right to reset a password, write to a group's membership, or modify an account's attributes is equivalent to controlling that account. These rights accumulate through delegation of administrative tasks and are rarely reviewed.</li>
<li><b>Replication rights</b> permit retrieval of credential material for the whole domain. Very few accounts should hold them, and enumerating which do is a short query with a clear answer.</li>
</ul>

<div class="callout warn">
<h4>Attack path analysis, which is the real answer here</h4>
<p>Individual permissions look reasonable in isolation. The risk is in the <i>chains</i> — user A can reset user B's password, B belongs to a group with write access to object C, and C controls something privileged.</p>
<p>These chains are not visible by reading permissions one at a time, which is why graph-based analysis tools exist for exactly this. Defensively, the value is enormous: running one against your own directory produces a list of the shortest paths to domain compromise, which is a prioritised remediation plan generated from your own configuration.</p>
<p>If an organisation does one piece of directory security work, this is it. It requires only read access, produces a ranked list, and most organisations have never done it.</p>
</div>

<h3>Cloud escalation</h3>
<p>The same structure with different names. The paths are permission chains rather than network paths:</p>
<ul>
<li><b>Permission to modify a policy</b> is permission to grant yourself anything.</li>
<li><b>Permission to assume a more privileged role</b>, where the trust relationship is broader than intended.</li>
<li><b>Permission to pass a role to a service</b> that the caller can then control, which grants the caller that role's authority indirectly.</li>
<li><b>Permission to update a function, task definition or pipeline</b> that runs with a privileged identity.</li>
<li><b>Access to a credential store</b> holding credentials more privileged than the accessor.</li>
</ul>
<p>Wildcards in policies are the usual root cause, and the equivalent of directory attack path analysis exists for cloud IAM too. The audit question is the same: <b>for each identity, what is the full transitive set of actions it can reach, including by modifying its own or another identity's permissions?</b> That set is almost always larger than the policy appears to grant.</p>
`
    },
    {
      id: 'l3',
      title: 'Auditing your own estate, and detecting escalation',
      html: `
<h2>Auditing your own estate, and detecting escalation</h2>

<h3>The audit, as a checklist</h3>
<p>For each host class in your environment, answer these. They are all read-only questions.</p>
<ol>
<li><b>Which processes run privileged,</b> and for each: what files does it read, what does it execute, who can write to those?</li>
<li><b>Which scheduled jobs and automations run privileged,</b> and the same questions for each.</li>
<li><b>Which files grant elevated execution,</b> and is each one still needed? Enumerating them and removing what is unnecessary is one of the highest-value hardening actions available.</li>
<li><b>Which delegation rules exist</b> — which users may run what as whom — and can any of those targets be made to do more than intended?</li>
<li><b>Where are credentials stored on disk,</b> and what are the permissions on those files?</li>
<li><b>Which accounts belong to privileged groups,</b> and does each still need to?</li>
<li><b>Is the host at its hardening baseline,</b> and if not, what drifted?</li>
</ol>
<p>Questions one, two and five find the majority. Question three is the cheapest to act on. Question six is module 5's access review, applied locally.</p>

<div class="callout">
<h4>The structural controls</h4>
<ul>
<li><b>Nothing privileged depends on anything writable by a lesser user.</b> Stated as a rule, checkable as a property.</li>
<li><b>Absolute paths and quoted paths</b> in every privileged service definition and scheduled task.</li>
<li><b>Credentials out of configuration files</b> and into a managed store, retrieved at runtime by an identity rather than read from disk.</li>
<li><b>Mandatory access control in enforcing mode</b> — SELinux or AppArmor — which constrains what a compromised privileged process can do even when it is compromised.</li>
<li><b>Immutable infrastructure,</b> from module 12, which removes drift as a category: a host rebuilt from a definition cannot accumulate two years of convenient edits.</li>
<li><b>Unique per-host credentials</b> and separate administrative identities, from module 24.</li>
</ul>
</div>

<h3>Detection</h3>
<p>Escalation is narrow in its observable behaviour, which makes it comparatively detectable once the telemetry exists:</p>
<ul>
<li><b>A process gaining elevated privilege outside the expected pattern</b> — an elevation whose parent process is not one of the handful that normally performs one.</li>
<li><b>Modification of a file that a privileged process depends on,</b> by a non-privileged account. This requires knowing which files those are, which is the output of the audit above — the audit and the detection are the same piece of work.</li>
<li><b>Group and role membership changes,</b> which are rare, high-signal, and should alert on privileged groups without exception.</li>
<li><b>Service and scheduled task creation or modification,</b> as module 24 noted.</li>
<li><b>Service ticket requests at unusual volume or for unusual services,</b> which is the direct Kerberoasting signal, and requests using weaker encryption than the domain normally issues.</li>
<li><b>Credential store access by an identity that has never accessed it,</b> and policy modification by any identity other than the small set expected to do so.</li>
<li><b>Replication activity from anything other than a domain controller,</b> which has essentially no legitimate cause and should page someone immediately.</li>
</ul>

<div class="callout warn">
<h4>The reporting discipline, from module 24</h4>
<p>Report the condition, not the technique. "The backup service runs privileged and reads a script that is writable by all authenticated users" is a finding with a one-line fix. Naming the technique used to exploit it is narrative.</p>
<p>And rank by reach: a host-local escalation on one workstation is a finding; a directory permission chain from any domain user to domain administrator is an emergency. The two frequently appear in the same report with the same severity label, and that is a failure of the report rather than of the assessment.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm25q1', type: 'mcq',
        stem: 'What single sentence covers five of the six privilege escalation categories?',
        options: [
          { t: 'Something privileged depends on something a less privileged user controls', correct: true, why: 'Writable files read by privileged processes, ambiguous execution paths, readable credentials, over-granted delegation and excessive group membership are all instances of it.' },
          { t: 'An unpatched kernel vulnerability allows a user to gain root', why: 'That is the sixth category, and the least common in practice.' },
          { t: 'A user has been granted administrative rights unnecessarily', why: 'That is already privilege, not escalation to it.' },
          { t: 'Authentication is weaker than authorisation requires', why: 'Describes an authentication failure, not escalation.' }
        ],
        explain: 'For every privileged process: what does it read, what does it execute, what does it trust, and who can modify each?'
      },
      {
        id: 'm25q2', type: 'mcq',
        stem: 'Why do most escalation paths never appear in vulnerability scanner output?',
        options: [
          { t: 'They are configuration decisions rather than product defects, so they have no CVE and no patch', correct: true, why: 'A script made writable for convenience, a credential in a config file, a group membership never removed. Found by configuration review, not by scanning.' },
          { t: 'Because scanners cannot authenticate to hosts', why: 'Authenticated scanning is standard, and it still does not evaluate these relationships.' },
          { t: 'Because escalation requires existing access, which scanners do not have', why: 'An authenticated scanner has access and still does not reason about dependency relationships.' },
          { t: 'Because scanner vendors exclude local vulnerabilities by default', why: 'Local checks are included; the issue is that these are not vulnerabilities.' }
        ],
        explain: 'This is why hardening baselines and drift detection sit where module 12 placed them.'
      },
      {
        id: 'm25q3', type: 'mcq',
        stem: 'Why is any domain account sufficient to attempt Kerberoasting?',
        options: [
          { t: 'Service tickets are encrypted with the service account\'s key and any domain user may request one, so the ticket can be attacked offline', correct: true, why: 'No privilege beyond a domain account is required. The control is managed service accounts with long machine-generated passwords.' },
          { t: 'Because the ticket-granting service does not authenticate requests', why: 'It does; requesting a service ticket is a normal authenticated operation.' },
          { t: 'Because service accounts are exempt from password policy', why: 'They are usually subject to policy, which is the problem — human-chosen passwords are crackable.' },
          { t: 'Because Kerberos transmits the service account password', why: 'It transmits no password at any point, as module 5 established.' }
        ],
        explain: 'The audit is to list every account with a service principal name and check how its password is managed.'
      },
      {
        id: 'm25q4', type: 'mcq',
        stem: 'What makes directory attack path analysis the highest-value piece of directory security work?',
        options: [
          { t: 'Individual permissions look reasonable in isolation; the risk is in chains, and graph analysis produces a ranked list of shortest paths to domain compromise from your own configuration', correct: true, why: 'It needs only read access and generates a prioritised remediation plan. Most organisations have never run it.' },
          { t: 'It detects active attacks in progress against the directory', why: 'It analyses configuration, not activity.' },
          { t: 'It replaces the need for privileged access management', why: 'It informs it rather than replacing it.' },
          { t: 'It automatically remediates excessive permissions', why: 'It identifies; remediation remains a human decision.' }
        ],
        explain: 'Chains are invisible when permissions are read one at a time, which is exactly why they persist.'
      },
      {
        id: 'm25q5', type: 'multi',
        stem: 'Which cloud permissions constitute escalation paths? Select all that apply.',
        options: [
          { t: 'Permission to modify an identity policy', correct: true, why: 'Permission to modify a policy is permission to grant yourself anything.' },
          { t: 'Permission to pass a role to a service the caller can control', correct: true, why: 'It grants the caller that role\'s authority indirectly, through the service.' },
          { t: 'Permission to update a function or task definition that runs with a privileged identity', correct: true, why: 'The caller controls code executing as that identity.' },
          { t: 'Permission to read billing and cost data', why: 'Information disclosure of commercial data, not an escalation path.' }
        ],
        explain: 'The audit question: for each identity, what is the full transitive set of actions reachable, including by modifying permissions?'
      },
      {
        id: 'm25q6', type: 'mcq',
        stem: 'Which detection requires the audit to have been done first, because the two are the same piece of work?',
        options: [
          { t: 'Modification by a non-privileged account of a file that a privileged process depends on', correct: true, why: 'You cannot write the rule without knowing which files those are, and enumerating them is the audit.' },
          { t: 'Group membership changes on privileged groups', why: 'Available directly from directory audit logs with no prior enumeration.' },
          { t: 'Service creation on a host', why: 'A generic event requiring no prior knowledge of the host\'s configuration.' },
          { t: 'Replication activity from a non-domain-controller', why: 'A single rule with no dependency on an audit.' }
        ],
        explain: 'Audit and detection converge here, which is an argument for doing the audit even if detection is the goal.'
      },
      {
        id: 'm25q7', type: 'fill',
        stem: 'Name the Linux mandatory access control mechanism that constrains what a compromised privileged process can do, when run in enforcing mode.',
        accept: ['selinux', 'apparmor', 'se\\s*linux', 'mandatory\\s*access\\s*control', 'mac'],
        answerShown: 'SELinux or AppArmor in enforcing mode',
        placeholder: 'a mechanism name',
        explain: 'Module 12 noted that these are frequently set to permissive to make an application work, which is a drift finding.'
      },
      {
        id: 'm25q8', type: 'mcq',
        stem: 'How should escalation findings be ranked in a report?',
        options: [
          { t: 'By reach — a directory permission chain from any user to domain administrator is an emergency; a host-local escalation on one workstation is a finding', correct: true, why: 'The two frequently appear with the same severity label, which is a failure of the report rather than of the assessment.' },
          { t: 'By CVSS score of the underlying technique', why: 'Most of these have no CVE, as lesson one established.' },
          { t: 'By how difficult the escalation was to perform', why: 'Difficulty for you does not predict difficulty for an attacker with more time.' },
          { t: 'By the number of hosts on which the condition was observed', why: 'Prevalence matters and reach matters more.' }
        ],
        explain: 'And report the condition rather than the technique, as module 24 established — the condition is what the client can fix.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: audit a host you own for escalation conditions',
    html: `
<p>Entirely read-only, on a machine you own — your own laptop is a legitimate and instructive target. No exploitation is required; the audit is the exercise.</p>

<h3>Part 1 — The privileged process inventory</h3>
<p>List every process running as root or SYSTEM. For each, determine what it reads and what it executes. Then check the permissions on each of those files.</p>
<p>Write the result as a table with a final column: <b>can a non-privileged account modify this?</b> Any yes is an escalation path, found without exploiting anything.</p>

<h3>Part 2 — Scheduled work and delegation</h3>
<p>List every scheduled job and automation that runs privileged, and apply the same questions. Then list the delegation rules — which users may run what as whom — and for each target, consider whether it could be made to do more than intended.</p>

<h3>Part 3 — Credentials on disk</h3>
<p>Search your own home directory and the system configuration directories for files containing credential-shaped content: configuration files, environment files, command history, cloud and container credential caches, saved connection profiles.</p>
<p>For each, check the permissions. Most people are surprised by what is world-readable, and by how many credentials are on a development machine at all. Then remove or re-permission what should not be there.</p>

<h3>Part 4 — Elevated execution surface</h3>
<p>Enumerate the files on the host that grant elevated execution. Compare the list against a freshly installed system of the same platform if you can. Anything additional was added deliberately at some point, and the question is whether it is still needed.</p>

<h3>Part 5 — The cloud version</h3>
<p>If you have a cloud account, pick one identity and work out its full transitive reach: what it can do directly, and what it can do by modifying permissions, assuming a role, or updating something that runs as another identity.</p>
<p>Write the reach as a list. Compare against what you believed the identity could do. The gap is the finding, and it is almost always in the direction of more reach than expected.</p>

<h3>Part 6 — The detections</h3>
<p>From lesson three, write the rules against the telemetry your host actually produces. Start with the one that depends on part 1: alert on modification, by a non-privileged account, of any file in your part 1 table.</p>
<p>That rule is specific to your environment, has almost no false positives, and could not have been written without the audit — which is the point of doing both.</p>
`
  }
};
