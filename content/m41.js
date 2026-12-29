export default {
  id: 'm41',
  title: 'Cloud and identity incident response',
  intro: 'The incident with no host to image, no network to monitor, and an attacker who never ran a single executable. Different artefacts, different containment, different order.',
  lessons: [
    {
      id: 'l1',
      title: 'What changes when there is no endpoint',
      html: `
<h2>What changes when there is no endpoint</h2>
<p>Module 24 established that cloud movement is a sequence of API calls. Module 33 established that EDR sees nothing in a control plane. Put together, a cloud identity incident has no host-based evidence at all, and the response skills from modules 38 and 39 need adjusting rather than applying directly.</p>

<h3>The evidence, and where it lives</h3>
<table>
<thead><tr><th>Question</th><th>Source</th></tr></thead>
<tbody>
<tr><td>Who authenticated, from where, how</td><td>Identity provider sign-in logs</td></tr>
<tr><td>What administrative actions were taken</td><td>Control plane audit log</td></tr>
<tr><td>What data was read</td><td>Data plane access logs, if enabled</td></tr>
<tr><td>What permissions changed</td><td>Control plane audit log</td></tr>
<tr><td>Which applications hold access</td><td>OAuth grant and consent records</td></tr>
<tr><td>What mail rules exist</td><td>Mailbox audit logs</td></tr>
<tr><td>Which sessions are live</td><td>Identity provider session records</td></tr>
</tbody>
</table>

<div class="callout bad">
<h4>The gap that defines most of these incidents</h4>
<p>Control plane logging is usually on. <b>Data plane logging usually is not,</b> because it is charged by volume and nobody enabled it. Module 30 named this; here is its consequence.</p>
<p>You can establish that an identity had access to a storage bucket and cannot establish what was read from it. The notification decision then rests on assumption rather than evidence, which means assuming everything in the bucket was accessed — and that is the difference between notifying a thousand people and notifying four hundred thousand.</p>
<p>Enabling data plane logging on sensitive stores is one of the few security decisions whose value can be stated in advance as a precise number: the difference in notification scope.</p>
</div>

<h3>Retention, which is shorter than you think</h3>
<p>Cloud platforms frequently retain audit logs for a default period measured in weeks, with longer retention requiring export to your own storage and an additional charge. Module 30's dwell-time argument applies directly, and the default is usually shorter than typical dwell time.</p>
<p>Check the actual retention for each log type before an incident, not during. The answer is often different per log type within the same platform, and the one you need is frequently the one with the shortest default.</p>
`
    },
    {
      id: 'l2',
      title: 'Containment in the right order',
      html: `
<h2>Containment in the right order</h2>
<p>Modules 5, 19, 26 and 39 all established this order. This lesson is where it is applied, because this is the incident type in which getting it wrong is most visible.</p>

<div class="callout bad">
<h4>The error, named precisely</h4>
<p><b>Disabling the account does not stop the session.</b> Disabling prevents future authentication. An access token issued before the disablement remains valid until it expires, and the activity continues at the same rate while you watch.</p>
<p>This is the single most common containment error in token-based intrusions, and it feels decisive, which is why it is made. Module 5 named it; the incident simulation in this site lets you make it with a clock running, which is a better way to learn it than reading this paragraph.</p>
</div>

<h3>The order</h3>
<ol>
<li><b>Revoke sessions and refresh tokens.</b> This is what ends current access. Every major identity platform has this action and it is distinct from disabling the account.</li>
<li><b>Disable or reset the credential,</b> which prevents re-authentication.</li>
<li><b>Review and remove what the adversary added:</b>
<ul>
<li><b>Authenticators</b> — a registered MFA method is a durable credential that survives a password reset, per module 19.</li>
<li><b>OAuth grants</b> — a consented application holds a refresh token that survives everything else, per module 5.</li>
<li><b>Mail and forwarding rules,</b> per module 27.</li>
<li><b>Delegated permissions and mailbox delegation.</b></li>
<li><b>Access keys, service principals, and any identity they created.</b></li>
<li><b>Federation and trust configuration,</b> which is the most severe and least checked: an added identity provider or modified trust relationship allows authentication as anyone, permanently, and survives every credential action above.</li>
</ul>
</li>
<li><b>Then investigate</b> what was done during the access period.</li>
</ol>

<div class="callout warn">
<h4>Federation trust deserves its own check</h4>
<p>If an adversary with sufficient privilege adds a trusted identity provider or alters token-signing configuration, they can mint authentication assertions for any user. Resetting every password in the tenant does not address it, because authentication no longer depends on passwords.</p>
<p>It is rare, severe, and checked almost never. In any incident involving administrative compromise of an identity tenant, enumerate the federation and trust configuration and compare it against what it should be. This belongs in the playbook as an explicit step, because nobody thinks of it unprompted.</p>
</div>

<h3>Cloud-specific containment</h3>
<ul>
<li><b>Revoke access keys,</b> and check for keys created during the incident.</li>
<li><b>Snapshot before terminating</b> any compute resource — ephemeral instances take the evidence with them, per module 38.</li>
<li><b>Restrict rather than delete</b> where possible: applying a restrictive policy preserves the resource and the evidence, where deletion destroys both.</li>
<li><b>Check for resources created in regions you do not use,</b> which is a standard technique for both persistence and resource abuse, and which nobody is monitoring because nobody looks there.</li>
<li><b>Review every permission change</b> in the audit log for the incident period, because an adversary with policy-modification rights grants themselves durable access as a matter of course.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Scoping, detection and the preparation that pays',
      html: `
<h2>Scoping, detection and the preparation that pays</h2>

<h3>Scoping a cloud identity incident</h3>
<p>The questions, in order, and each depends on evidence that may or may not exist:</p>
<ol>
<li><b>Which identities were compromised?</b> Start from the known one and look for others authenticating from the same source, client or session characteristics.</li>
<li><b>What did each identity have access to?</b> Not what it used — what it <i>could</i> reach, including through role assumption and permission chains, per module 25.</li>
<li><b>What was actually accessed?</b> Data plane logs if they exist; assumption if they do not.</li>
<li><b>What was changed?</b> Every create, modify and delete in the audit log for the period.</li>
<li><b>What persistence was established?</b> The list from lesson two, checked item by item.</li>
<li><b>Did it extend beyond the cloud?</b> Federated identity means a cloud compromise can reach on-premises systems and the reverse, and the trust direction determines which.</li>
</ol>
<p>Question two is the one that is answered too narrowly. An identity's effective reach, including what it can grant itself, is almost always larger than what it used — and the scope is the reach, not the usage.</p>

<div class="callout">
<h4>Detections that would have caught it earlier</h4>
<p>These are the highest-value identity and cloud detections, and most organisations have few of them:</p>
<ul>
<li><b>Sign-in from an unfamiliar context followed by a new authenticator registration,</b> which is the clearest account-takeover sequence there is.</li>
<li><b>OAuth consent granted to an application with broad scopes,</b> particularly by a non-administrative user.</li>
<li><b>Mail or forwarding rule creation,</b> low volume and high signal.</li>
<li><b>Permission or policy modification,</b> by any identity outside the small expected set.</li>
<li><b>Federation or trust configuration change,</b> which should page someone immediately and has essentially no legitimate unplanned cause.</li>
<li><b>Access key creation,</b> especially for an identity that has never had one.</li>
<li><b>Resource creation in an unused region.</b></li>
<li><b>A service identity acting outside its historical pattern,</b> which is module 31's baseline comparison and the strongest available signal for a compromised non-human identity.</li>
<li><b>Any request to the instance metadata service from an unexpected source,</b> per module 18 — near-zero false positives.</li>
</ul>
</div>

<h3>Preparation specific to cloud</h3>
<ul>
<li><b>Enable and export audit logs,</b> both control plane and data plane on sensitive stores, to storage with retention you control and that the compromised credentials cannot delete.</li>
<li><b>Know the session revocation procedure</b> for each platform, and have someone who has performed it.</li>
<li><b>Maintain break-glass accounts</b> per module 5, excluded from conditional access, with split credentials and monitored use — because a tenant compromise may lock out the normal administrative path.</li>
<li><b>Record the expected federation and trust configuration,</b> so a change is detectable by comparison.</li>
<li><b>Know who at the provider to contact,</b> and what they will and will not do. Provider support is slower and more limited than organisations expect, and discovering the limits during an incident is costly.</li>
<li><b>Inventory non-human identities,</b> per module 5, with an owner and an expiry — because they are the most likely compromised identity and the hardest to scope.</li>
</ul>

<div class="callout warn">
<h4>The summary worth carrying out of this module</h4>
<p>Three sentences, each the inverse of an instinct:</p>
<p><b>Revoke sessions before resetting credentials,</b> because disabling an account does nothing to a live token.</p>
<p><b>Check what the adversary added before investigating what they did,</b> because authenticators, grants and trust configuration survive every credential action and will restore their access while you investigate.</p>
<p><b>Scope by what the identity could reach, not by what it used,</b> because the logs that would establish usage frequently do not exist.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm41q1', type: 'mcq',
        stem: 'An account is confirmed compromised. The team disables it and observes that the data export continues unchanged. Why?',
        options: [
          { t: 'Disabling prevents future authentication; the access token issued earlier remains valid until it expires', correct: true, why: 'Session and token revocation is a distinct action. This is the most common containment error in token-based intrusions, and it feels decisive, which is why it is made.' },
          { t: 'The disablement had not yet replicated across the tenant', why: 'Replication delay is usually seconds and is not the mechanism here.' },
          { t: 'The export is being performed by a different account', why: 'Possible and not the explanation the scenario describes.' },
          { t: 'Disabling an account does not apply to service principals', why: 'It applies; the issue is the existing token regardless of identity type.' }
        ],
        explain: 'Revoke sessions and refresh tokens first. Then disable or reset. Then remove what was added.'
      },
      {
        id: 'm41q2', type: 'order',
        stem: 'Put cloud identity containment in the order that actually ends access.',
        items: [
          'Revoke sessions and refresh tokens',
          'Disable or reset the credential',
          'Remove added authenticators, OAuth grants, mail rules, keys and trust configuration',
          'Investigate what was done during the access period'
        ],
        explain: 'Items in step three survive every credential action, and will restore the adversary\'s access while you investigate.'
      },
      {
        id: 'm41q3', type: 'mcq',
        stem: 'Why does resetting every password in a tenant fail to address a malicious federation trust?',
        options: [
          { t: 'The adversary can mint authentication assertions for any user, so authentication no longer depends on passwords', correct: true, why: 'Rare, severe, and checked almost never. It belongs in the playbook as an explicit step because nobody thinks of it unprompted.' },
          { t: 'Because federated accounts are excluded from password policy', why: 'Not the mechanism; assertion minting bypasses authentication entirely.' },
          { t: 'Because password resets do not apply to administrative accounts', why: 'They do apply.' },
          { t: 'Because federation configuration is stored outside the tenant', why: 'It is in the tenant; the issue is what it permits.' }
        ],
        explain: 'In any incident involving administrative compromise of an identity tenant, enumerate federation and trust configuration and compare against the expected state.'
      },
      {
        id: 'm41q4', type: 'mcq',
        stem: 'Control plane logging is enabled and data plane logging is not. What is the consequence for notification?',
        options: [
          { t: 'You can establish that access existed but not what was read, so notification scope rests on assumption — typically everything in the store', correct: true, why: 'That is the difference between notifying a thousand people and four hundred thousand, which makes the logging decision quantifiable in advance.' },
          { t: 'Notification is not required where access cannot be confirmed', why: 'Inability to establish scope generally means assuming the worst case, not declining to notify.' },
          { t: 'Control plane logs are sufficient to establish data access', why: 'They record administrative actions, not object reads.' },
          { t: 'The provider can supply the missing data plane logs on request', why: 'If logging was not enabled, the records do not exist to supply.' }
        ],
        explain: 'Enabling data plane logging on sensitive stores is one of the few security decisions whose value can be stated as a precise number.'
      },
      {
        id: 'm41q5', type: 'mcq',
        stem: 'When scoping a cloud identity incident, what does "what did the identity have access to" mean?',
        options: [
          { t: 'The full effective reach including role assumption and permission chains — not what it was observed using', correct: true, why: 'An identity\'s reach, including what it can grant itself, is almost always larger than its usage. The scope is the reach.' },
          { t: 'The resources it accessed during the incident window', why: 'That is usage, and the logs establishing it frequently do not exist.' },
          { t: 'The permissions explicitly attached to the identity', why: 'Omits assumed roles and chains, which module 25 established are where the reach actually is.' },
          { t: 'The resources within the same project or subscription', why: 'An arbitrary boundary that permission chains cross routinely.' }
        ],
        explain: 'Question two is the one answered too narrowly, and it determines the whole scope.'
      },
      {
        id: 'm41q6', type: 'multi',
        stem: 'Which identity and cloud detections have very high signal and low volume? Select all that apply.',
        options: [
          { t: 'Federation or trust configuration change', correct: true, why: 'Essentially no legitimate unplanned cause. Should page someone immediately.' },
          { t: 'Sign-in from an unfamiliar context followed by a new authenticator registration', correct: true, why: 'The clearest account-takeover sequence there is.' },
          { t: 'Any request to the instance metadata service from an unexpected source', correct: true, why: 'Near-zero false positives, per module 18, and directly indicates SSRF or local compromise.' },
          { t: 'Successful authentication from a new country', why: 'Valuable and noisy — VPNs and travel generate it constantly. Better as a contributing signal.' }
        ],
        explain: 'Mail rule creation, policy modification, access key creation and resource creation in unused regions complete the set.'
      },
      {
        id: 'm41q7', type: 'fill',
        stem: 'Which accounts, excluded from conditional access with split credentials, must exist because a tenant compromise may lock out the normal administrative path?',
        accept: ['break[\\s-]*glass', 'emergency\\s*access'],
        answerShown: 'Break-glass accounts',
        placeholder: 'two words',
        explain: 'Module 5 noted that treating their conditional access exclusion as a finding and removing it is how organisations lock themselves out of their own tenant.'
      },
      {
        id: 'm41q8', type: 'mcq',
        stem: 'Why should a compromised cloud resource be restricted with a policy rather than deleted?',
        options: [
          { t: 'Restriction preserves both the resource and the evidence, where deletion destroys both', correct: true, why: 'Ephemeral instances take the evidence with them, so snapshot before terminating and prefer restriction where it achieves containment.' },
          { t: 'Because deletion is irreversible in most cloud platforms', why: 'True and secondary to the evidence consideration.' },
          { t: 'Because deletion requires higher privileges than restriction', why: 'Not generally the case, and not the reason.' },
          { t: 'Because restriction is faster to apply', why: 'Often true and not the principle.' }
        ],
        explain: 'Also check for resources created in regions you do not use — standard for persistence and resource abuse, and unmonitored because nobody looks.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: find out what you could actually do',
    html: `
<h3>Part 1 — Locate the revocation action</h3>
<p>In whatever identity platform you have access to — a personal account counts — find the session revocation action and distinguish it from account disablement. Perform a revocation on your own account from another device and observe the effect.</p>
<p>Knowing where that button is, and having pressed it once, is worth more during an incident than any amount of documentation.</p>

<h3>Part 2 — Enumerate what an adversary could add</h3>
<p>On your own account, list every item from lesson two's step three: registered authenticators, OAuth grants, mail and forwarding rules, delegated permissions, access keys. Find where each is enumerated and where each is removed.</p>
<p>Count the OAuth grants, as in module 5. Then consider that in an incident you would need to review this list for every affected identity, under time pressure, and that most organisations have never looked at it for any identity.</p>

<h3>Part 3 — Check the logging reality</h3>
<p>For a cloud account you control, establish for each log type: is it enabled, what is the retention, and is it exported anywhere the account's own credentials cannot delete?</p>
<p>Pay particular attention to data plane logging on storage. If it is off, calculate what you would have to assume in a notification — the full contents of the store — and note that number.</p>

<h3>Part 4 — Record the expected trust configuration</h3>
<p>Enumerate the federation and trust configuration of any tenant you administer, and save it. A change is detectable only by comparison against a known-good record, and the record must exist beforehand.</p>

<h3>Part 5 — Run the simulation and make the error deliberately</h3>
<p>The dormant credential simulation in this site contains exactly the trap in lesson two. Run it once making the intuitive choice — disable the account first — and watch the consequence meter continue climbing.</p>
<p>Then run it again in the correct order. The difference in the score is the lesson, and experiencing it once under a clock is why the simulation exists rather than a paragraph telling you the answer.</p>

<h3>Part 6 — Write the three sentences</h3>
<p>From the end of lesson three, write the three inversions in your own words and put them at the top of your identity incident playbook. They are each the opposite of an instinct, which is exactly why they need to be written down where someone will read them at 03:00.</p>
`
  }
};
