export default {
  id: 'm26',
  title: 'Password and credential attacks',
  intro: 'Credentials are the leading route into organisations. This module is about why offline attacks are so effective, and what actually changes the economics.',
  lessons: [
    {
      id: 'l1',
      title: 'Online versus offline, and why the distinction decides everything',
      html: `
<h2>Online versus offline, and why the distinction decides everything</h2>
<p>An <b>online</b> attack submits guesses to a live service. Every guess costs a network round trip, is visible in logs, and can be rate limited, locked out or blocked. Module 19 covered the defences and their gaps.</p>
<p>An <b>offline</b> attack works against stolen hashes. There is no network, no logging, no rate limit and no lockout — only the attacker's hardware and the cost of computing the hash function. Guess rates move from tens per second to billions.</p>

<div class="callout bad">
<h4>The consequence, stated plainly</h4>
<p>Once a hash is stolen, every control you had is gone, and the only remaining defence is <b>the cost of computing the hash function</b>. That is the whole argument of module 4's password hashing lesson, and it is why the choice between a fast general-purpose hash and a deliberately slow memory-hard one is the single highest-leverage decision in credential security.</p>
<p>With a fast hash, a stolen database is effectively a plaintext password list for every user who chose anything short of genuinely random. With Argon2id at sensible parameters, the same database yields almost nothing in any practical time frame. Same passwords, same users, same breach — entirely different outcome, decided by one function call.</p>
</div>

<h3>How offline cracking actually proceeds</h3>
<p>Not by trying every combination. By exploiting the structure of how humans choose passwords:</p>
<ol>
<li><b>Known passwords first.</b> Breach corpora contain billions of real passwords. Any user who reused one is recovered in seconds, and reuse is extremely common.</li>
<li><b>Dictionary with rules.</b> Words, names and phrases, transformed by rules that mirror human habits — capitalise the first letter, append a year, substitute characters, append punctuation. These rules were derived from analysing real breaches, so they encode what people actually do.</li>
<li><b>Masks.</b> Attacking a known structure directly: eight characters, uppercase first, lowercase middle, digits at the end. Password composition policies that mandate structure make this far more efficient, which is one reason the guidance moved away from them.</li>
<li><b>Targeted wordlists.</b> Organisation name, product names, local sports teams, the current season. Highly effective against corporate passwords and built from the recon of module 14.</li>
<li><b>Brute force</b> only for short passwords, and never for long ones.</li>
</ol>

<div class="callout warn">
<h4>Why length beats complexity</h4>
<p>Each additional character multiplies the search space; each additional character class merely widens the base. A long passphrase of ordinary words defeats every approach above except a dictionary attack specifically targeting passphrases, while an eight-character password with every character class satisfies a composition policy and falls to a mask.</p>
<p>This is why current guidance — NIST and others — favours length minimums, screening against known-breached passwords, and the removal of mandatory periodic rotation and composition rules. Rotation in particular produces predictable transformations: a password changed quarterly becomes the same password with an incrementing number, which an attacker who has one version can guess.</p>
<p>Making this argument to a security committee that has mandated 90-day rotation since 2009 is a real part of the job, and the argument that lands is the behavioural one rather than the mathematical one.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Credential theft without cracking',
      html: `
<h2>Credential theft without cracking</h2>
<p>The more common path now avoids cracking entirely: take credential material that is already usable.</p>

<h3>Where credentials are found</h3>
<ul>
<li><b>In repositories and build systems.</b> Module 14 established that this is frequently the highest-impact finding in an assessment, and that history retains what a later commit removed.</li>
<li><b>In configuration files and environment variables</b> on compromised hosts — module 25's audit question five.</li>
<li><b>In browser credential stores,</b> harvested wholesale by infostealer malware, along with session cookies. Module 5 noted that this makes a single unmanaged device signed into a corporate tenant a serious exposure.</li>
<li><b>In memory,</b> where processes that authenticate hold material they must retain to function.</li>
<li><b>In breach corpora,</b> from unrelated services, valid because of reuse.</li>
<li><b>In documentation and ticketing systems,</b> where a credential was shared once during an incident and never rotated.</li>
</ul>

<div class="callout">
<h4>Hash reuse: why a hash is sometimes as good as a password</h4>
<p>In some authentication protocols the hash itself is the credential — the protocol proves knowledge of the hash rather than of the password. An attacker holding the hash can therefore authenticate without ever recovering the password.</p>
<p>The defensive consequences are specific and worth stating: a strong password does not protect against this; the control is preventing the hash from being obtainable, and limiting where it is valid. That means unique per-host credentials (module 24), separate administrative identities so privileged hashes never land on general-purpose machines, and protections that restrict which processes can read credential material from memory.</p>
<p>It is also why rotating a password <i>twice</i> matters in some recovery scenarios, as module 5 noted for the Kerberos case: systems that retain the previous key leave the old material usable after a single rotation.</p>
</div>

<h3>What follows from all of this for defenders</h3>
<p>The controls that change the picture, in order of effect:</p>
<ol>
<li><b>Phishing-resistant MFA.</b> A recovered or stolen password is insufficient. This is the control that breaks the entire chain, and everything else in this list is for the paths it does not cover.</li>
<li><b>A slow memory-hard password hash,</b> so a stolen database is not a password list.</li>
<li><b>Breached-password screening at set time,</b> which prevents reuse of a known password rather than detecting it later.</li>
<li><b>Unique credentials per host and per service,</b> so stolen material has a bounded blast radius.</li>
<li><b>Credentials out of files and into a managed store,</b> retrieved by workload identity rather than read from disk.</li>
<li><b>Monitoring breach corpora for your own domain</b> and forcing resets, which module 14 covered as a defensive use of the same data.</li>
<li><b>Short-lived credentials wherever possible,</b> because a credential that expires in an hour is worth little even when stolen.</li>
</ol>
<p>Note that password policy appears nowhere in that list except as screening. Complexity rules, rotation schedules and composition requirements have far less effect than any of the seven, and in the case of rotation a negative one.</p>
`
    },
    {
      id: 'l3',
      title: 'Assessing credential strength, and detecting credential attacks',
      html: `
<h2>Assessing credential strength, and detecting credential attacks</h2>

<h3>The authorised password audit</h3>
<p>Organisations legitimately want to know how weak their passwords are. Doing this responsibly requires care, because you are handling the organisation's credential material.</p>
<ul>
<li><b>Written authorisation specifically for this activity,</b> naming it. A general penetration testing scope does not clearly cover extracting and attacking the credential database, and both the organisation and you need that in writing.</li>
<li><b>Report statistics, not passwords.</b> The deliverable is "34% of accounts used a password present in public breach corpora; 12% matched the organisation name with a year appended; 8 privileged accounts were recovered". Never a list of users and passwords — that document is a breach waiting to happen and serves no purpose the statistics do not.</li>
<li><b>Handle the material as production credentials.</b> Encrypted storage, no cloud processing without explicit agreement, documented destruction on an agreed date, and no retention of recovered values beyond the statistics.</li>
<li><b>Agree remediation in advance.</b> If privileged accounts are recovered, the client needs to know immediately — module 13's first conversation.</li>
</ul>

<div class="callout warn">
<h4>The finding that matters most</h4>
<p>The headline is rarely which passwords were weak. It is <b>which hash function was in use</b>, because that determines whether a future breach of the same database yields a password list or nothing.</p>
<p>An organisation with strong passwords and SHA-256 storage is one breach away from a credential disaster. One with mediocre passwords and Argon2id is not. Leading the report with the password statistics and burying the algorithm in an appendix inverts the priority.</p>
</div>

<h3>Detection</h3>
<p>Credential attacks split cleanly by where they occur:</p>
<p><b>Online attempts</b> are detectable and covered by module 19's rules — spraying by the username-to-password ratio per source, stuffing by the success-to-failure pattern across many sources, and successful login after many failures as the single highest-value alert.</p>
<p><b>Offline cracking is undetectable</b> because it happens on the attacker's hardware. There is no telemetry and there will never be any. What is detectable is the <i>theft</i> that preceded it, which means the detections belong at the credential store:</p>
<ul>
<li><b>Access to the credential database or directory credential material</b> by any process or account outside the small expected set. Essentially no legitimate cause outside backup and replication, both of which are identifiable.</li>
<li><b>Replication activity from a non-domain-controller,</b> as module 25 noted — no legitimate cause at all.</li>
<li><b>Reads from browser credential stores</b> by a process other than the browser, which is the infostealer signature.</li>
<li><b>Credential store and secrets manager access</b> by an identity that has not accessed it before.</li>
<li><b>Backup access</b> outside the backup window or by an unexpected identity, since a credential database backup is a credential database.</li>
<li><b>Service ticket request anomalies,</b> which is the Kerberoasting signal from module 25.</li>
</ul>

<div class="callout">
<h4>The response, in the order that works</h4>
<p>When credential theft is confirmed, the sequence from module 19 applies, with an addition at the front:</p>
<ol>
<li><b>Establish the scope of what was taken.</b> One account, one host's cached credentials, or the whole directory. This decides everything that follows, and the difference between the first and the last is the difference between a reset and a rebuild.</li>
<li><b>Revoke sessions and tokens</b> before resetting credentials.</li>
<li><b>Reset the affected credentials.</b> Where directory credential material was taken, that means every account, and the domain key material twice.</li>
<li><b>Review for persistence</b> the attacker added — authenticators, grants, accounts, delegation, keys — because these survive every reset.</li>
<li><b>Only then</b> investigate what was done with the access.</li>
</ol>
<p>Organisations routinely do step three first, which resets credentials while the attacker holds live sessions and before anyone knows the scope. Module 41 runs you through exactly this with a clock.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm26q1', type: 'mcq',
        stem: 'Once password hashes have been stolen, what is the only remaining defence?',
        options: [
          { t: 'The computational cost of the hash function', correct: true, why: 'There is no network, no logging, no rate limit and no lockout. With a fast hash the database is effectively a password list; with Argon2id it yields almost nothing.' },
          { t: 'Account lockout policy on the application', why: 'Lockout applies to online attempts only. Offline cracking never touches the service.' },
          { t: 'Network monitoring for cracking activity', why: 'Cracking happens on the attacker\'s hardware and produces no network traffic.' },
          { t: 'The salt, which prevents the hashes from being cracked', why: 'Salt prevents precomputation and bulk cracking. It does not slow an individual guess.' }
        ],
        explain: 'Same passwords, same users, same breach — entirely different outcome, decided by one function call.'
      },
      {
        id: 'm26q2', type: 'order',
        stem: 'Put offline cracking approaches in the order an attacker would actually try them.',
        items: [
          'Known passwords from breach corpora, which recover reused passwords immediately',
          'Dictionary words transformed by rules derived from real human habits',
          'Masks targeting a known structure, such as eight characters with digits appended',
          'Targeted wordlists built from the organisation, its products and its locale',
          'Brute force, viable only for short passwords'
        ],
        explain: 'Cracking exploits the structure of human choice, not the size of the keyspace.'
      },
      {
        id: 'm26q3', type: 'mcq',
        stem: 'Why does mandatory periodic password rotation reduce security in practice?',
        options: [
          { t: 'It produces predictable transformations — the same password with an incrementing number — so an attacker with one version can guess the next', correct: true, why: 'This is why current guidance removed it in favour of length minimums and breached-password screening.' },
          { t: 'Because users cannot remember passwords that change', why: 'A usability cost, and not the security argument.' },
          { t: 'Because rotation invalidates stored password hashes', why: 'Rotation replaces hashes, which is its intended effect.' },
          { t: 'Because help desks cannot support frequent resets', why: 'An operational cost rather than the security mechanism.' }
        ],
        explain: 'The argument that persuades a committee is the behavioural one, not the mathematical one.'
      },
      {
        id: 'm26q4', type: 'mcq',
        stem: 'Why does a strong password offer no protection where the hash itself functions as the credential?',
        options: [
          { t: 'The protocol proves knowledge of the hash rather than of the password, so an attacker holding the hash authenticates without recovering anything', correct: true, why: 'The controls are preventing the hash from being obtainable and limiting where it is valid — unique per-host credentials and separate administrative identities.' },
          { t: 'Because strong passwords produce weaker hashes', why: 'Password strength does not affect hash usability in such protocols.' },
          { t: 'Because the hash is transmitted in plaintext', why: 'It is not transmitted in plaintext; the point is that possession suffices.' },
          { t: 'Because such protocols do not salt the hash', why: 'Salting is relevant to cracking, not to possession-based authentication.' }
        ],
        explain: 'It is also why some recovery procedures require rotating key material twice, since the previous key is retained for validation.'
      },
      {
        id: 'm26q5', type: 'multi',
        stem: 'Which controls meaningfully change the credential threat picture? Select all that apply.',
        options: [
          { t: 'Phishing-resistant MFA', correct: true, why: 'A recovered or stolen password becomes insufficient. It breaks the whole chain.' },
          { t: 'A slow memory-hard password hashing function', correct: true, why: 'Determines whether a stolen database is a password list or nothing.' },
          { t: 'Screening new passwords against known-breached corpora at set time', correct: true, why: 'Prevents reuse of a known password rather than detecting it afterwards.' },
          { t: 'Mandatory character-class composition requirements', why: 'Makes mask attacks more efficient by imposing a predictable structure, and has little positive effect.' }
        ],
        explain: 'Unique credentials per host, secrets in a managed store, breach monitoring and short lifetimes complete the list.'
      },
      {
        id: 'm26q6', type: 'mcq',
        stem: 'What should an authorised password audit deliver to the client?',
        options: [
          { t: 'Statistics and the hashing algorithm in use — never a list of users and their recovered passwords', correct: true, why: 'Such a list is a breach waiting to happen and serves no purpose the statistics do not. The algorithm is the headline finding.' },
          { t: 'A full list of recovered credentials so the client can force targeted resets', why: 'Targeted resets can be driven from account identifiers alone, without the plaintext.' },
          { t: 'The hash file itself, returned to the client for their records', why: 'They already have it; returning a copy creates an additional one.' },
          { t: 'Only the overall percentage cracked, with no further detail', why: 'Too little. Patterns and the algorithm are the actionable content.' }
        ],
        explain: 'An organisation with strong passwords and SHA-256 storage is one breach from disaster. Leading with password statistics inverts the priority.'
      },
      {
        id: 'm26q7', type: 'mcq',
        stem: 'Where must detections for offline cracking be placed, and why?',
        options: [
          { t: 'At the credential store, because the cracking itself produces no telemetry — only the theft that preceded it is observable', correct: true, why: 'Access to credential databases, directory credential material, browser stores and backups by unexpected identities is the detectable event.' },
          { t: 'On the network perimeter, to detect cracking traffic', why: 'Cracking generates no network traffic at all.' },
          { t: 'On the authentication service, to detect high guess rates', why: 'That detects online attempts, which are a different attack.' },
          { t: 'On endpoints, to detect cracking tool execution', why: 'Useful if the cracking happens on your hardware, which it generally does not.' }
        ],
        explain: 'A credential database backup is a credential database, which is why backup access outside the window is on the list.'
      },
      {
        id: 'm26q8', type: 'mcq',
        stem: 'Credential theft is confirmed. What must be established before anything else?',
        options: [
          { t: 'The scope of what was taken — one account, one host\'s cached credentials, or the whole directory', correct: true, why: 'It decides everything that follows. The difference between the first and the last is the difference between a reset and a rebuild.' },
          { t: 'Which passwords were weak enough to be cracked quickly', why: 'Relevant later and not the first question.' },
          { t: 'Whether the attacker has already used the credentials', why: 'Part of the investigation, which comes after containment.' },
          { t: 'Whether the hashing algorithm was adequate', why: 'A remediation question, not a scoping one.' }
        ],
        explain: 'Then revoke sessions, then reset, then review for persistence, then investigate. Organisations routinely reset first, while live sessions continue.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: measure the cost of your own hashing choice',
    html: `
<p>All of this runs on your own machine against data you generate. No real credentials from any source are used at any point.</p>

<h3>Part 1 — Make the cost difference concrete</h3>
<p>Generate a list of a few hundred passwords of your own invention, drawn from realistic patterns — a word with a year appended, a name with punctuation, a short passphrase. Then hash the same list four ways: SHA-256, bcrypt at a realistic cost factor, scrypt, and Argon2id at parameters you would deploy.</p>
<p>Time each. Record how long hashing the full list takes under each function, and extrapolate to a million entries. That ratio is the entire argument of lesson one, measured by you rather than asserted.</p>

<h3>Part 2 — Attack your own list</h3>
<p>Against the SHA-256 version only, and using a wordlist and rule set of your own construction, see how many of your generated passwords you recover and how quickly. Then try the Argon2id version for a fixed time budget and record how far you get.</p>
<p>The outcome is predictable and worth experiencing: the first is near-total, the second is negligible. You now have a number you can put in front of an engineering team.</p>

<h3>Part 3 — Review a real implementation</h3>
<p>In an application you have written or can read, find the password storage code. Identify the function, its parameters, and whether a salt is per-user. Then look for the verification path and check whether it is constant-time.</p>
<p>If the function is fast, write the migration plan from module 4's practical: hash the existing digests with the new function, verify in two stages, and re-hash properly on next successful login.</p>

<h3>Part 4 — The screening control</h3>
<p>Implement breached-password screening on a registration or password-change form you control, using a k-anonymity API so that no password or full hash leaves your application. Then test it with a password you know appears in public corpora.</p>
<p>This is a small amount of work for the single most effective password control available, and it is absent from most applications.</p>

<h3>Part 5 — The detections</h3>
<p>Write the credential-store detections from lesson three for an environment you know. For each, establish which identities legitimately access that store and during which windows — the rule is any access outside that set.</p>
<p>These have very low false positive rates precisely because the legitimate access pattern is small and stable, which makes them some of the best value detections in the entire curriculum.</p>

<div class="callout bad">
<h4>A boundary specific to this module</h4>
<p>Do not download breach corpora containing other people's credentials, and do not test recovered credentials against any service. Both are unlawful in most jurisdictions regardless of intent, and neither is necessary for anything in this module — the exercises above use passwords you generated yourself, and the screening control uses an API designed so that nothing sensitive is transmitted.</p>
<p>The legitimate defensive use of breach data is the domain-verified search described in module 14, run against your own domain, which tells you which accounts to reset without exposing you to the data itself.</p>
</div>
`
  }
};
