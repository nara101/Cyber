export default {
  id: 'm40',
  title: 'Ransomware response',
  intro: 'The incident where every decision is bad and the clock does not stop. This module is about making the least-bad decisions in a defensible order.',
  lessons: [
    {
      id: 'l1',
      title: 'What you are actually dealing with',
      html: `
<h2>What you are actually dealing with</h2>
<p>Module 8 described the ecosystem. The response consequence of that structure is specific: by the time encryption starts, the adversary has usually been present for weeks.</p>

<h3>The sequence before the encryption</h3>
<ol>
<li><b>Initial access,</b> frequently purchased from a broker — stolen credentials, an exposed service, an unpatched edge device.</li>
<li><b>Dwell,</b> during which they establish persistence, escalate, and map the environment.</li>
<li><b>Credential access and lateral movement,</b> until they hold domain or cloud administrative control.</li>
<li><b>Backup destruction or encryption,</b> deliberately and first, because it removes your alternative to paying.</li>
<li><b>Exfiltration,</b> for the extortion leverage that survives a clean restore.</li>
<li><b>Encryption,</b> which is the noisiest step and therefore the last.</li>
</ol>

<div class="callout bad">
<h4>Three consequences that change the response</h4>
<p><b>Encryption is the end of the intrusion, not the beginning.</b> Everything in steps one to five already happened. Treating the encryption as the incident scopes it far too narrowly.</p>
<p><b>They already have administrative control.</b> By the time encryption runs at scale, they hold credentials that let them do it. So the response cannot assume any credential or any system is trustworthy.</p>
<p><b>The data is already gone.</b> Restoring from backup resolves availability and nothing else. The disclosure obligation and the extortion leverage both stand, which is why module 8 called double extortion a change in the economics rather than in the technique.</p>
</div>

<h3>The first hour</h3>
<p>Priorities, in order, and the order matters because resources are finite:</p>
<ol>
<li><b>Stop the spread.</b> Isolate affected segments. If encryption is actively running, this is the only thing that matters in the first minutes.</li>
<li><b>Protect the backups.</b> Verify they exist, verify they are reachable only by credentials the adversary does not hold, and disconnect them if you cannot verify that. A backup system reachable with compromised domain credentials is not a backup.</li>
<li><b>Preserve evidence,</b> per module 38 — do not reboot, image before rebuilding, capture memory on at least one affected host before it is wiped.</li>
<li><b>Establish scope.</b> Which systems, which credentials, what data.</li>
<li><b>Engage</b> — legal, insurer, external responders, law enforcement. The insurer in particular, because many policies require notification before you engage anyone and will decline costs incurred first.</li>
<li><b>Stand up out-of-band communications,</b> because the environment is compromised and the incident channel may be read. In a ransomware incident, email and chat are frequently unavailable anyway.</li>
</ol>

<div class="callout warn">
<h4>The question that determines everything</h4>
<p><b>Do we have backups that the adversary could not reach, and how long would a full restore take?</b></p>
<p>Module 12 posed this in advance for a reason. If the answer is yes and the restore time is tolerable, the response is technically difficult and strategically straightforward. If the answer is no, every subsequent decision — including whether payment is discussed at all — is constrained by it.</p>
<p>Organisations discover during the incident that their stated recovery objective assumed a restore rate the network cannot sustain. That number, measured in advance, is worth more than any security product.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'The payment decision',
      html: `
<h2>The payment decision</h2>
<p>This is not a technical decision and you should not make it. It is a business and legal decision informed by technical facts, and your job is to supply the facts accurately and to understand the considerations well enough to brief them.</p>

<h3>The arguments against</h3>
<ul>
<li><b>It funds the ecosystem</b> and demonstrably increases future attacks on everyone, including you.</li>
<li><b>Payment does not guarantee recovery.</b> Decryptors are frequently slow, partially functional, or corrupt data. Recovery via decryptor is often slower than restoring from backup.</li>
<li><b>Payment does not guarantee deletion.</b> There is no mechanism by which an extortionist can prove they deleted data, and organisations have been re-extorted with the same data.</li>
<li><b>Organisations that pay are attacked again,</b> at a markedly higher rate, because they have demonstrated that they pay.</li>
<li><b>Legal exposure.</b> Payments to sanctioned entities are unlawful in many jurisdictions, and attribution of the recipient is uncertain by nature. Some jurisdictions restrict or prohibit payment outright, and reporting obligations around payment are increasing.</li>
</ul>

<h3>The arguments for, stated honestly</h3>
<p>Dismissing these makes the briefing less useful, not more principled:</p>
<ul>
<li><b>The organisation may not survive the outage.</b> A business that cannot operate for three weeks may not exist in four.</li>
<li><b>Safety.</b> Where healthcare or critical services are affected, the harm from unavailability is not financial.</li>
<li><b>Recovery may genuinely be impossible</b> if backups were destroyed and no alternative exists.</li>
<li><b>Published data may harm third parties</b> — customers, patients, employees — who had no say in the organisation's security posture.</li>
</ul>

<div class="callout warn">
<h4>What the security team contributes</h4>
<p>Not the decision. These facts, accurately:</p>
<ol>
<li><b>Restore feasibility and timeline,</b> measured — what exists, from when, and how long.</li>
<li><b>What was exfiltrated,</b> or an honest statement that it cannot be established, per module 38's third confidence category.</li>
<li><b>Whether a free decryptor exists.</b> Check this before anything else: law enforcement and security vendors publish decryptors for a number of families, and some families have flawed implementations that permit recovery. It takes minutes to check and occasionally ends the discussion.</li>
<li><b>Whether the environment can be made safe to restore into.</b> Restoring into a still-compromised environment re-encrypts what you restored, and this has happened to organisations more than once.</li>
<li><b>What would have prevented it,</b> which belongs in the review rather than the decision meeting.</li>
</ol>
<p>Point four is the one that is forgotten under pressure. Eradication must precede recovery, or recovery is temporary.</p>
</div>

<h3>If a decision to pay is taken</h3>
<p>It is handled by specialists — professional negotiators, legal counsel, the insurer. Not by the security team and not directly. Sanctions screening of the recipient is a legal requirement, not a formality. And recovery planning continues in parallel regardless, because a decryptor may not work.</p>
`
    },
    {
      id: 'l3',
      title: 'Recovery sequencing, disclosure and prevention',
      html: `
<h2>Recovery sequencing, disclosure and prevention</h2>

<h3>The order of restoration</h3>
<p>Restoring in the wrong order produces a second outage, and the dependencies are rarely documented before they are needed:</p>
<ol>
<li><b>Make the environment safe first.</b> Close the access route, remove persistence, rotate credentials — including domain key material twice, per module 5 and module 26. Restoring into a compromised environment re-encrypts what you restored.</li>
<li><b>Rebuild identity and authentication,</b> because everything else depends on it. This is also where the rotation at scale happens.</li>
<li><b>Restore core infrastructure</b> — directory services, DNS, certificate services, network services.</li>
<li><b>Restore business-critical systems,</b> in dependency order, which requires knowing the dependencies.</li>
<li><b>Restore the remainder,</b> progressively.</li>
<li><b>Enhanced monitoring throughout,</b> because the most common time to discover incomplete eradication is immediately after recovery.</li>
</ol>

<div class="callout">
<h4>The dependency map nobody has</h4>
<p>Step four assumes you know what depends on what. Most organisations do not, and the discovery happens during recovery: a system is restored and does not work because something it needs is still down, and establishing the chain costs hours.</p>
<p>Module 12's inventory field "purpose — what breaks if it stops" is this information, collected in advance. It is the field most often left blank and the one that pays off here.</p>
</div>

<h3>Disclosure</h3>
<p>Module 11's obligations apply, and ransomware adds a specific difficulty: you must assess whether personal data was accessed, in an environment where the logs that would establish it may themselves have been encrypted or destroyed.</p>
<ul>
<li><b>The notification clock runs from awareness,</b> and awareness of a ransomware incident is unambiguous.</li>
<li><b>The extortion site is a disclosure channel you do not control.</b> If the adversary publishes, the organisation's own notification must not arrive after the news.</li>
<li><b>Staff need telling,</b> early and honestly, because they will otherwise learn from the press and because they are the people answering customer calls.</li>
<li><b>Customers and partners need accurate information,</b> which is constrained by what you can establish — and "we cannot yet confirm what was accessed" is an honest statement that must sometimes be made publicly.</li>
</ul>

<div class="callout bad">
<h4>Prevention, in the order that matters</h4>
<p>Everything in this curriculum converges here, and the priority order is not what organisations usually buy:</p>
<ol>
<li><b>Backups the adversary cannot reach</b> — separate authentication, immutable, tested restores with measured times. Module 12. This is the single control that determines whether a ransomware incident is a bad week or an existential event.</li>
<li><b>Phishing-resistant MFA,</b> from module 5, which closes the leading initial access route.</li>
<li><b>Patching internet-facing systems,</b> particularly edge devices, from modules 8 and 9.</li>
<li><b>Segmentation,</b> from module 10, which bounds how far encryption spreads.</li>
<li><b>Unique per-host credentials and no standing administrative privilege,</b> from modules 5 and 24, which break the lateral movement that precedes deployment.</li>
<li><b>Detection of the dwell phase,</b> from modules 24 and 32 — because the weeks between access and encryption are the window, and an organisation that detects lateral movement never reaches step six of lesson one.</li>
</ol>
<p>Note that detection is sixth. Prevention of the access route and protection of the backups outrank it, because they change the outcome rather than the timeline. An organisation with excellent detection and reachable backups still has an existential event if the detection misses once.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm40q1', type: 'mcq',
        stem: 'Why does treating the encryption event as the incident scope it far too narrowly?',
        options: [
          { t: 'Encryption is the last and noisiest step; initial access, dwell, escalation, backup destruction and exfiltration all happened first', correct: true, why: 'By the time encryption runs at scale, the adversary holds administrative control and the data is already gone.' },
          { t: 'Because encryption affects only a subset of systems', why: 'It typically affects many, and that is not why the scoping fails.' },
          { t: 'Because the encryption may be reversible', why: 'Occasionally true via a free decryptor, and unrelated to scoping.' },
          { t: 'Because encryption is usually a diversion from the real objective', why: 'It is the objective, or half of it alongside extortion.' }
        ],
        explain: 'The response cannot assume any credential or any system is trustworthy, because administrative control preceded the encryption.'
      },
      {
        id: 'm40q2', type: 'order',
        stem: 'Put the first-hour priorities in order.',
        items: [
          'Stop the spread by isolating affected segments',
          'Protect the backups, and disconnect them if their isolation cannot be verified',
          'Preserve evidence — do not reboot, image before rebuilding, capture memory',
          'Establish scope: systems, credentials, data',
          'Engage legal, insurer, external responders and law enforcement',
          'Stand up out-of-band communications'
        ],
        explain: 'A backup system reachable with compromised domain credentials is not a backup, which is why it ranks second.'
      },
      {
        id: 'm40q3', type: 'mcq',
        stem: 'Which question, answered in advance, most constrains every subsequent ransomware decision?',
        options: [
          { t: 'Do we have backups the adversary could not reach, and how long would a full restore actually take?', correct: true, why: 'If yes with a tolerable time, the response is technically hard and strategically simple. If no, every decision including payment is constrained by it.' },
          { t: 'Which ransomware family are we dealing with?', why: 'Useful for checking for a free decryptor and much less determinative.' },
          { t: 'Do we have cyber insurance?', why: 'Important for cost and process, not for whether recovery is possible.' },
          { t: 'Was personal data exfiltrated?', why: 'Critical for disclosure and does not constrain the recovery decision.' }
        ],
        explain: 'Organisations discover during the incident that their stated recovery objective assumed a restore rate the network cannot sustain.'
      },
      {
        id: 'm40q4', type: 'multi',
        stem: 'What should the security team supply to a payment decision? Select all that apply.',
        options: [
          { t: 'Measured restore feasibility and timeline', correct: true, why: 'What exists, from when, and how long — measured rather than assumed.' },
          { t: 'Whether a free decryptor exists for the family', correct: true, why: 'Law enforcement and vendors publish decryptors for a number of families. It takes minutes to check and occasionally ends the discussion.' },
          { t: 'Whether the environment can be made safe to restore into', correct: true, why: 'The point forgotten under pressure. Restoring into a compromised environment re-encrypts what you restored.' },
          { t: 'A recommendation on whether to pay', why: 'It is a business and legal decision informed by technical facts. Supplying a recommendation exceeds the role.' }
        ],
        explain: 'An honest statement that exfiltration cannot be established is also a required input, per module 38.'
      },
      {
        id: 'm40q5', type: 'mcq',
        stem: 'Why does payment not resolve the data exposure?',
        options: [
          { t: 'There is no mechanism by which an extortionist can prove deletion, and organisations have been re-extorted with the same data', correct: true, why: 'The disclosure obligation stands regardless of payment, because you cannot establish that the data is gone.' },
          { t: 'Because payment is always to a sanctioned entity', why: 'Sometimes it is, which is a separate legal exposure.' },
          { t: 'Because decryptors do not address exfiltrated copies', why: 'True and a statement about the decryptor rather than about deletion assurance.' },
          { t: 'Because regulators prohibit relying on a deletion promise', why: 'The underlying problem is that the promise is unverifiable.' }
        ],
        explain: 'Double extortion changed the economics precisely because a clean restore no longer ends the incident.'
      },
      {
        id: 'm40q6', type: 'mcq',
        stem: 'What must happen before restoring systems from backup?',
        options: [
          { t: 'The environment must be made safe — access route closed, persistence removed, credentials rotated', correct: true, why: 'Restoring into a still-compromised environment re-encrypts what you restored, and this has happened to organisations more than once.' },
          { t: 'The ransomware family must be identified', why: 'Useful and not a precondition for restoration.' },
          { t: 'The insurer must approve the restoration plan', why: 'A process requirement in some policies and not the technical precondition.' },
          { t: 'All affected systems must be imaged for evidence', why: 'Evidence from a representative sample is usually sufficient; imaging everything would delay recovery unacceptably.' }
        ],
        explain: 'Then identity and authentication, then core infrastructure, then business-critical systems in dependency order.'
      },
      {
        id: 'm40q7', type: 'fill',
        stem: 'Which inventory field, usually left blank, provides the dependency information recovery sequencing requires?',
        accept: ['purpose', 'what\\s*breaks', 'function', 'business\\s*purpose'],
        answerShown: 'Purpose — what breaks if it stops',
        placeholder: 'one word',
        explain: 'Module 12 named it as a field organisations skip. Recovery is where that choice is paid for.'
      },
      {
        id: 'm40q8', type: 'mcq',
        stem: 'In the prevention priority order for ransomware, why does detection rank below backup protection and access control?',
        options: [
          { t: 'Prevention and backup protection change the outcome; detection changes the timeline, and an organisation with reachable backups still faces an existential event if detection misses once', correct: true, why: 'Detection of the dwell phase is genuinely valuable, and it is a second line rather than the first.' },
          { t: 'Because detection is more expensive than the other controls', why: 'Cost is not the ordering principle here.' },
          { t: 'Because ransomware cannot be detected before encryption begins', why: 'The dwell phase is weeks long and highly detectable, which is why it is on the list at all.' },
          { t: 'Because detection requires telemetry most organisations lack', why: 'A real constraint and not the reason for the ordering.' }
        ],
        explain: 'Immutable, separately authenticated, restore-tested backups are the single control that decides whether this is a bad week or an existential event.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: answer the questions before you need them',
    html: `
<h3>Part 1 — The backup interrogation</h3>
<p>For an environment you know, answer precisely:</p>
<ul>
<li>What is backed up, how often, and to where?</li>
<li>Which credentials can reach the backup system? Specifically: would compromised domain or cloud administrative credentials reach it?</li>
<li>Is any copy immutable or offline, and for how long?</li>
<li>When was a complete service last restored, and how long did it take?</li>
<li>What is the measured restore rate, and how long would the whole estate take at that rate?</li>
</ul>
<p>If the second answer is yes, that is the finding, and it outranks everything else in this module.</p>

<h3>Part 2 — The dependency map</h3>
<p>List your most important systems and, for each, what it depends on and what depends on it. Then derive the restoration order.</p>
<p>Most people find they cannot complete this from memory, which is the point: it is the information module 12 asked for and it is needed exactly once, under maximum pressure.</p>

<h3>Part 3 — Decide in advance</h3>
<p>Write down, now, who would make each of these calls and how they would be reached at 03:00 on a Sunday:</p>
<ul>
<li>Isolate a production segment.</li>
<li>Take the whole estate offline.</li>
<li>Engage external incident responders.</li>
<li>Notify the insurer.</li>
<li>Open a discussion about payment.</li>
<li>Make a public statement.</li>
</ul>
<p>Check whether the insurer requires notification before engaging responders. Many policies do, and declining costs incurred beforehand is standard.</p>

<h3>Part 4 — Run the simulation</h3>
<p>Use the incident simulations in this site. The clock runs whether you act or not and there is no undo, which is the aspect no tabletop reproduces.</p>
<p>Run one, read the after-action review honestly, and note specifically whether you contained before scoping, whether you reset credentials before revoking sessions, and whether you checked the backups early or late.</p>

<h3>Part 5 — Write the one-page ransomware playbook</h3>
<p>One page. What not to do at the top — do not reboot, do not restore before eradication, do not engage anyone before notifying the insurer. Then the first-hour order, the decision owners, the notification trigger, and the contacts.</p>
<p>One page, because nobody reads more at 03:00, and the organisations that respond well are the ones whose first hour was decided in advance.</p>
`
  }
};
