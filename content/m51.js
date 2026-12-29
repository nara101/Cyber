export default {
  id: 'm51',
  title: 'Post-quantum readiness',
  intro: 'Module 4 covered the algorithms. This module is the migration: an inventory problem wearing a cryptography costume, and one that cannot be deferred for data with a long confidentiality lifetime.',
  lessons: [
    {
      id: 'l1',
      title: 'Why now, stated without exaggeration',
      html: `
<h2>Why now, stated without exaggeration</h2>
<p>Module 4 established the precise position: Shor's algorithm ends RSA, Diffie-Hellman and elliptic curve cryptography; Grover's halves symmetric security, which 256-bit keys absorb comfortably. Hardware of the required scale does not exist today, and nobody credible can tell you when it will.</p>

<div class="callout warn">
<h4>The argument that is actually valid</h4>
<p><b>Harvest now, decrypt later.</b> An adversary recording encrypted traffic today decrypts it when the hardware arrives. For data whose confidentiality must outlast that arrival, the exposure is present-tense regardless of when the hardware exists.</p>
<p>So the question for any data is: <b>how long must this stay confidential, and what happens if it is readable in fifteen years?</b> For a session cookie, nothing. For health records, identity documents, state communications, source code with embedded secrets, or long-term commercial agreements, a great deal.</p>
<p>That framing is also what makes the case to a sceptical executive, because it is not a prediction about quantum computing. It is a statement about data lifetime, which they already understand.</p>
</div>

<h3>Signatures are the second, separate problem</h3>
<p>Harvest-now-decrypt-later applies to encryption. Signatures have a different timeline: a signature only needs to resist forgery while it is being relied upon.</p>
<p>But two signature cases do have long horizons, and they are the ones that matter:</p>
<ul>
<li><b>Long-lived roots of trust.</b> A root certificate authority, a firmware signing key, or a code signing root with a twenty-year validity is a long-horizon problem, because an adversary who can forge its signatures later can sign anything retrospectively trusted.</li>
<li><b>Hardware with a long replacement cycle.</b> Devices whose firmware verification key is in read-only memory, deployed for fifteen years, cannot be updated to a new algorithm. Industrial, medical and automotive systems are shipped today with cryptography that cannot be changed.</li>
</ul>
<p>So for signatures the urgency is in the <i>deployment cycle</i> rather than the data. Anything being designed now with a long replacement cycle should have crypto-agility built in, which is the subject of lesson three.</p>

<h3>What the standards are</h3>
<p>From module 4: FIPS 203 (ML-KEM) for key encapsulation, FIPS 204 (ML-DSA) for general-purpose signatures, FIPS 205 (SLH-DSA) as a hash-based signature scheme resting on different assumptions. A further backup key encapsulation mechanism has been selected for standardisation to diversify the mathematical basis.</p>
<p>The practical properties that affect migration: <b>keys and signatures are larger</b> than their classical equivalents, sometimes substantially. That affects protocol handshake sizes, certificate sizes, embedded device storage, and anything with a packet size constraint — which is where real migration difficulty tends to appear rather than in the mathematics.</p>
`
    },
    {
      id: 'l2',
      title: 'The inventory, which is the actual work',
      html: `
<h2>The inventory, which is the actual work</h2>
<p>Module 4 ended by saying the first step is not migration but a cryptographic inventory, and that most organisations cannot answer where asymmetric cryptography is used in their estate. This lesson is how to build it.</p>

<h3>What the inventory must record</h3>
<p>Per use of cryptography, and the unit is a <i>use</i> rather than a system:</p>
<ul>
<li><b>Where</b> — which system, which component, which protocol.</li>
<li><b>What</b> — algorithm, key size, mode, and whether it is key exchange, signature or bulk encryption.</li>
<li><b>Why</b> — confidentiality in transit, confidentiality at rest, authentication, integrity, non-repudiation.</li>
<li><b>Data lifetime</b> — how long what it protects must stay confidential. This is the field that sets priority and the one nobody has.</li>
<li><b>Who controls it</b> — your code, a library, a vendor product, a cloud service, a hardware module. This determines whether you can change it at all.</li>
<li><b>Agility</b> — can the algorithm be changed by configuration, by update, or not at all?</li>
<li><b>Dependencies</b> — what else must change at the same time, because both ends of a protocol must support an algorithm.</li>
</ul>

<div class="callout">
<h4>Where to find it</h4>
<p>No single source has it, which is why this takes real effort:</p>
<ul>
<li><b>Code</b> — the audit from module 4's practical, applied across the estate. Grep for cryptographic library calls and TLS configuration.</li>
<li><b>Certificates</b> — your certificate inventory tells you which algorithms and key sizes are in use for authentication, and certificate transparency from module 14 finds the ones you forgot.</li>
<li><b>TLS configuration</b> — what each service negotiates, which can be enumerated externally.</li>
<li><b>Vendor documentation and contracts</b>, for products you cannot inspect. This is module 11's third-party work: ask each vendor what their post-quantum plan is and when, and record the answer.</li>
<li><b>Cloud service documentation,</b> for managed services where the provider controls the cryptography.</li>
<li><b>Hardware modules and embedded devices,</b> which are the hardest and the least agile.</li>
</ul>
<p>The inventory will be incomplete. Record the gaps explicitly, as module 15 required of coverage, because a migration plan that implies full visibility it does not have is a plan that will miss something.</p>
</div>

<h3>Prioritising from the inventory</h3>
<p>Once the inventory exists, the priority order follows from it mechanically:</p>
<ol>
<li><b>Long-lived confidentiality over public networks.</b> Anything where harvest-now-decrypt-later applies and the data lifetime exceeds a decade.</li>
<li><b>Long-lived roots of trust,</b> per lesson one.</li>
<li><b>Systems being designed or procured now with long replacement cycles,</b> because a decision made today is locked in for fifteen years.</li>
<li><b>Everything else,</b> on the normal upgrade cycle as libraries and platforms adopt the new algorithms.</li>
</ol>
<p>That fourth category is most of the estate, and saying so is important. A great deal of cryptography protects data with a short confidentiality lifetime and will be migrated by routine library updates with no project attached. Treating the whole estate as urgent produces a programme nobody funds.</p>
`
    },
    {
      id: 'l3',
      title: 'Hybrid deployment, agility and the realistic plan',
      html: `
<h2>Hybrid deployment, agility and the realistic plan</h2>

<h3>Why hybrid</h3>
<p>Module 4 noted that deployment is happening in hybrid form: a key agreed using both a classical and a post-quantum algorithm, so the session is safe if either holds.</p>
<p>The reasoning is sound and worth being able to state: the post-quantum algorithms are new, their cryptanalysis is young, and at least one candidate in the standardisation process was broken during it. Staking everything on a young algorithm would be replacing a known future risk with an unknown present one. Hybrid removes that trade-off at the cost of larger handshakes.</p>
<p>For an organisation, this means the migration target is usually hybrid rather than pure post-quantum, and that the transition is less disruptive than it sounds — the classical algorithm remains in place and the new one is added alongside.</p>

<div class="callout warn">
<h4>Crypto-agility is the durable lesson</h4>
<p>The specific algorithms will change again. Something will be weakened, something better will be standardised, and a migration will be needed that nobody has forecast.</p>
<p>So the structural goal is not "be post-quantum". It is <b>be able to change algorithm without changing architecture</b>:</p>
<ul>
<li>Algorithms specified in configuration, not compiled into logic.</li>
<li>Protocol negotiation rather than fixed algorithm assumptions.</li>
<li>No assumptions about key or signature size baked into formats, buffers or database columns — this is the one that breaks first, because post-quantum keys are larger.</li>
<li>Key management abstracted, so a key's algorithm is a property rather than an assumption.</li>
<li>Certificate and key rotation that is routine, because a migration is a very large rotation and an untested rotation path is the real obstacle.</li>
</ul>
<p>An organisation that rotates certificates routinely and specifies algorithms in configuration will migrate without a programme. One that hardcodes and never rotates will need one, and that difference is the actual finding in most cryptographic assessments.</p>
</div>

<h3>The realistic plan</h3>
<ol>
<li><b>Build the inventory,</b> incomplete and documented as such. This is the whole of year one for most organisations and is the deliverable that makes everything else possible.</li>
<li><b>Classify by data lifetime,</b> which produces the priority order from lesson two.</li>
<li><b>Ask vendors,</b> in writing, what their plan and timeline is — and record the answers, because for products you do not control the vendor's timeline is your timeline.</li>
<li><b>Fix agility where it is absent,</b> starting with size assumptions in formats and storage, because those are the changes with the longest lead time.</li>
<li><b>Adopt hybrid key exchange</b> where your platforms support it, which for public-facing TLS is increasingly a configuration change rather than a project.</li>
<li><b>Plan signature migration separately,</b> on the deployment cycle rather than the data lifetime.</li>
<li><b>Require post-quantum readiness in procurement</b> for anything with a long replacement cycle, because a decision taken now is locked in.</li>
</ol>

<div class="callout">
<h4>How to talk about this without overstating</h4>
<p>Three things are true at once, and a credible position holds all of them:</p>
<p>The threat is real and the timeline is unknown. The standards exist and are being deployed. And for most data in most organisations, this will be handled by routine library updates with no programme attached.</p>
<p>The exception is data with a long confidentiality lifetime and systems with a long replacement cycle, and those are identifiable from an inventory. Anyone presenting this as an urgent estate-wide emergency is overstating it; anyone presenting it as a problem for later is ignoring harvest-now-decrypt-later. The defensible position is in the middle and it rests entirely on the inventory — which is why module 4 ended where this module begins.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm51q1', type: 'mcq',
        stem: 'What makes post-quantum migration a present-tense concern despite the hardware not existing?',
        options: [
          { t: 'Harvest now, decrypt later — recorded traffic is decrypted when hardware arrives, so data whose confidentiality must outlast that is exposed today', correct: true, why: 'The framing is a statement about data lifetime rather than a prediction about quantum computing, which is why it persuades.' },
          { t: 'Because quantum computers capable of breaking RSA already exist in classified settings', why: 'No credible evidence supports this, and the argument does not need it.' },
          { t: 'Because current algorithms are already weakened by advances in classical cryptanalysis', why: 'RSA and ECC at adequate sizes remain sound against classical attack.' },
          { t: 'Because regulators have mandated migration by a fixed date', why: 'Guidance and timelines are emerging; the technical argument stands independently.' }
        ],
        explain: 'The question for any data: how long must this stay confidential, and what happens if it is readable in fifteen years?'
      },
      {
        id: 'm51q2', type: 'multi',
        stem: 'Which signature cases have genuinely long horizons? Select all that apply.',
        options: [
          { t: 'Long-lived roots of trust such as certificate authority and code signing roots', correct: true, why: 'An adversary who can forge its signatures later can sign anything retrospectively trusted.' },
          { t: 'Firmware verification keys in read-only memory on devices with fifteen-year deployment cycles', correct: true, why: 'They cannot be updated to a new algorithm, and such devices are being shipped today.' },
          { t: 'TLS server certificates with ninety-day lifetimes', why: 'A signature only needs to resist forgery while relied upon, and ninety days is short.' },
          { t: 'Session authentication tokens', why: 'Lifetimes measured in minutes or hours.' }
        ],
        explain: 'For signatures the urgency is in the deployment cycle rather than the data lifetime.'
      },
      {
        id: 'm51q3', type: 'mcq',
        stem: 'Which practical property of the post-quantum algorithms creates most migration difficulty?',
        options: [
          { t: 'Keys and signatures are larger, which affects handshake sizes, certificate sizes, embedded storage and packet constraints', correct: true, why: 'Real migration difficulty appears here rather than in the mathematics — and size assumptions baked into formats and buffers are what break first.' },
          { t: 'They are substantially slower to compute', why: 'Performance is generally acceptable and is not the main obstacle.' },
          { t: 'They require specialised hardware acceleration', why: 'They run in software on ordinary hardware.' },
          { t: 'They are not available in open-source libraries', why: 'Implementations are available and increasingly integrated into mainstream libraries.' }
        ],
        explain: 'This is why fixing size assumptions in formats and storage is the agility change with the longest lead time.'
      },
      {
        id: 'm51q4', type: 'multi',
        stem: 'Which fields must a cryptographic inventory record? Select all that apply.',
        options: [
          { t: 'Data lifetime — how long what it protects must stay confidential', correct: true, why: 'The field that sets priority and the one nobody has.' },
          { t: 'Who controls it — your code, a library, a vendor product, a cloud service or hardware', correct: true, why: 'Determines whether you can change it at all; for vendor products their timeline is your timeline.' },
          { t: 'Agility — whether the algorithm can be changed by configuration, by update, or not at all', correct: true, why: 'Separates the changes you can make from the ones requiring replacement.' },
          { t: 'The cryptographic library\'s open-source licence', why: 'A compliance consideration unrelated to migration planning.' }
        ],
        explain: 'The unit of inventory is a use of cryptography rather than a system, and the inventory will be incomplete — record the gaps explicitly.'
      },
      {
        id: 'm51q5', type: 'mcq',
        stem: 'Why is hybrid key exchange the usual migration target rather than pure post-quantum?',
        options: [
          { t: 'The post-quantum algorithms are new with young cryptanalysis — at least one candidate was broken during standardisation — so hybrid means the session is safe if either holds', correct: true, why: 'Staking everything on a young algorithm replaces a known future risk with an unknown present one. The cost is larger handshakes.' },
          { t: 'Because pure post-quantum is not yet standardised', why: 'The standards exist; hybrid is a deployment choice about risk.' },
          { t: 'Because classical algorithms are faster and hybrid preserves performance', why: 'Hybrid adds cost rather than saving it.' },
          { t: 'Because regulators require classical algorithms to be retained', why: 'No such requirement drives the choice.' }
        ],
        explain: 'It also makes the transition less disruptive: the classical algorithm stays and the new one is added alongside.'
      },
      {
        id: 'm51q6', type: 'mcq',
        stem: 'What is the durable structural goal, beyond this particular migration?',
        options: [
          { t: 'Crypto-agility — the ability to change algorithm without changing architecture', correct: true, why: 'The specific algorithms will change again. An organisation that rotates routinely and specifies algorithms in configuration migrates without a programme.' },
          { t: 'Full adoption of post-quantum algorithms across the estate', why: 'Most of the estate will be migrated by routine library updates, and the next migration will come regardless.' },
          { t: 'Elimination of asymmetric cryptography in favour of symmetric', why: 'Not achievable; key distribution is why asymmetric cryptography exists.' },
          { t: 'Centralisation of all cryptography in a single hardware module', why: 'Useful for key protection and does not provide algorithm agility.' }
        ],
        explain: 'An untested rotation path is the real obstacle, because a migration is a very large rotation.'
      },
      {
        id: 'm51q7', type: 'order',
        stem: 'Put post-quantum migration priorities in order, derived from the inventory.',
        items: [
          'Long-lived confidentiality over public networks, where data lifetime exceeds a decade',
          'Long-lived roots of trust',
          'Systems being designed or procured now with long replacement cycles',
          'Everything else, on the normal upgrade cycle as libraries adopt the new algorithms'
        ],
        explain: 'The fourth category is most of the estate, and saying so is important — treating everything as urgent produces a programme nobody funds.'
      },
      {
        id: 'm51q8', type: 'mcq',
        stem: 'Which position on post-quantum migration is credible?',
        options: [
          { t: 'The threat is real with an unknown timeline, the standards exist and are deploying, and most data will be handled by routine library updates — with exceptions identifiable from an inventory', correct: true, why: 'Three things true at once. Presenting it as an estate-wide emergency overstates it; presenting it as a later problem ignores harvest-now-decrypt-later.' },
          { t: 'All cryptography must be migrated within two years as an organisational priority', why: 'Overstates it, and the resulting programme will not be funded.' },
          { t: 'Nothing need be done until quantum hardware is demonstrated', why: 'Ignores harvest-now-decrypt-later and locks in long-replacement-cycle decisions made now.' },
          { t: 'Symmetric cryptography with 256-bit keys is sufficient, so no migration is needed', why: 'True for symmetric cryptography and irrelevant to the asymmetric algorithms Shor\'s ends.' }
        ],
        explain: 'The defensible position rests entirely on the inventory, which is why module 4 ended where this module begins.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build the inventory and test the agility',
    html: `
<h3>Part 1 — Extend module 4\'s audit</h3>
<p>Take the cryptographic audit you did in module 4 and extend it into the inventory format from lesson two, adding the fields you did not record then: data lifetime, who controls it, agility, and dependencies.</p>
<p>The data lifetime column is the one that will be hardest to fill, because it requires asking what the data is and how long it matters. Fill it anyway — it is what makes the inventory a priority list rather than a catalogue.</p>

<h3>Part 2 — Enumerate from outside</h3>
<p>For services you own, enumerate what each negotiates: TLS version, key exchange, signature algorithm, certificate key type and size. This can be done externally and quickly.</p>
<p>Compare against what you expected. There is usually at least one service negotiating something older than the standard you believed you had set.</p>

<h3>Part 3 — Find the size assumptions</h3>
<p>In a codebase you can read, search for places where a key or signature size is assumed: fixed-length buffers, database column widths, protocol field sizes, format specifications, certificate storage limits.</p>
<p>Each is a change with a long lead time and is the agility work worth starting now, because post-quantum keys and signatures are larger. This is usually the most concrete and actionable output of the whole module.</p>

<h3>Part 4 — Test the rotation path</h3>
<p>Rotate one certificate or key end to end, with a timer. Note every manual step, every credential you needed and every system that had to be told.</p>
<p>A migration is a very large rotation. Whatever that one took, multiply it by your inventory count and you have the honest estimate — which is almost always larger than the one in any plan written without doing this.</p>

<h3>Part 5 — Ask a vendor</h3>
<p>Pick one vendor product in your inventory whose cryptography you cannot change, and ask them in writing what their post-quantum plan and timeline is.</p>
<p>Record the answer, including if the answer is nothing. For products you do not control, the vendor\'s timeline is your timeline, and establishing it is module 11\'s third-party work applied here.</p>

<h3>Part 6 — Write the one-page position</h3>
<p>Write the position for an executive audience holding all three truths from lesson three: the threat and its unknown timeline, the state of the standards, and the fact that most of the estate will migrate routinely — with the specific exceptions named from your inventory.</p>
<p>One page. It should be defensible against both someone claiming an emergency and someone claiming it is a problem for later, and the inventory is what makes it defensible against either.</p>
`
  }
};
