export default {
  id: 'm04',
  title: 'Cryptography',
  intro: 'You will never invent a cipher and you will rarely implement one. What you will do, constantly, is judge whether someone else used one correctly — and that judgement is almost always about keys and modes, not about mathematics.',
  lessons: [
    {
      id: 'l1',
      title: 'Symmetric, asymmetric, and why both exist',
      html: `
<h2>Symmetric, asymmetric, and why both exist</h2>
<p>There are two families of encryption and they solve different problems. Almost every real system uses both, in a specific arrangement, for a specific reason.</p>

<h3>Symmetric: one key, both directions</h3>
<p>The same key encrypts and decrypts. <b>AES</b> is the standard, with key sizes of 128, 192 or 256 bits. <b>ChaCha20</b> is the main alternative and is faster on hardware without AES instructions, which is why it dominates on mobile.</p>
<p>Symmetric encryption is fast. AES with hardware acceleration runs at gigabytes per second. This is why bulk data — disks, databases, the body of a TLS connection — is always symmetric.</p>
<p>It has exactly one problem, and it is a big one: <b>how do two parties agree on the key in the first place?</b> If you can already send a secret safely, you did not need encryption. This is the key distribution problem, and it is what asymmetric cryptography was invented to solve.</p>

<h3>Asymmetric: two keys, one way each</h3>
<p>A keypair: a public key you publish, and a private key you never share. What one encrypts, only the other decrypts. <b>RSA</b> (2048 bits minimum, 3072 preferred) and <b>elliptic curve</b> (P-256, Curve25519) are the two families you will meet.</p>
<p>Direction matters and it is the most commonly confused point in the whole subject:</p>
<table>
<thead><tr><th>You encrypt with</th><th>Only this can decrypt</th><th>What you achieve</th></tr></thead>
<tbody>
<tr><td>Recipient's <b>public</b> key</td><td>Recipient's private key</td><td>Confidentiality — only they can read it</td></tr>
<tr><td>Your own <b>private</b> key</td><td>Your public key — anyone</td><td>Authenticity and non-repudiation — a signature</td></tr>
</tbody>
</table>
<p>Asymmetric is slow. RSA-2048 is roughly a thousand times slower than AES for the same volume. Nobody encrypts a database with RSA.</p>

<div class="callout">
<h4>The hybrid arrangement, which is what you will actually see</h4>
<p>TLS, PGP, Signal, encrypted ZIP, S/MIME — all do the same thing. Use asymmetric cryptography <i>once</i> to agree a fresh symmetric key, then use symmetric encryption for everything that follows.</p>
<p>If a vendor tells you their product "encrypts everything with RSA-4096", either they mean the key exchange and are describing it badly, or they have built something very slow. Ask which part is asymmetric.</p>
</div>

<h3>Key exchange, and forward secrecy</h3>
<p>Modern TLS does not encrypt the session key with the server's public key. It runs <b>ephemeral Diffie-Hellman</b> (ECDHE): both sides contribute randomness, derive a shared secret, and throw away the inputs. The server's certificate is used to <i>sign</i> the exchange, proving who the server is, not to transport the key.</p>
<p>That distinction buys <b>forward secrecy</b>. If the server's private key is stolen next year, an attacker who recorded this year's traffic still cannot decrypt it, because the session keys were never derived from that private key and no longer exist anywhere. Without forward secrecy, one stolen key retroactively decrypts every recorded session. This is why RSA key transport was removed entirely in TLS 1.3.</p>

<div class="callout warn">
<h4>Encoding is not encryption</h4>
<p>Base64, hex, URL encoding and ROT13 are <b>encodings</b>. They have no key, anyone can reverse them, and they provide no confidentiality whatsoever. They exist to make binary data survive a text channel.</p>
<p>You will find base64 in a config file and someone will tell you the credential is "encrypted". It is not. It is written down in a slightly inconvenient alphabet. Treat it as plaintext in every risk assessment you write.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Modes, and the ways AES gets used wrongly',
      html: `
<h2>Modes, and the ways AES gets used wrongly</h2>
<p>AES is a block cipher: it transforms exactly 128 bits at a time. Real data is longer than 128 bits, so a <b>mode of operation</b> decides how blocks are chained. The mode is where the security actually lives, and choosing it badly breaks AES without touching the algorithm.</p>

<table>
<thead><tr><th>Mode</th><th>What it does</th><th>Verdict</th></tr></thead>
<tbody>
<tr><td>ECB</td><td>Each block encrypted independently</td><td><b>Never use.</b> Identical plaintext blocks produce identical ciphertext blocks, so structure leaks.</td></tr>
<tr><td>CBC</td><td>Each block XORed with the previous ciphertext</td><td>Legacy. Needs a random IV and a separate MAC; vulnerable to padding oracles when used alone.</td></tr>
<tr><td>CTR</td><td>Turns the block cipher into a stream cipher</td><td>Fine, but catastrophic if a nonce is ever reused with the same key.</td></tr>
<tr><td>GCM</td><td>CTR plus built-in authentication</td><td><b>The default.</b> Encrypts and detects tampering in one pass.</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>The ECB penguin</h4>
<p>The canonical demonstration: encrypt a bitmap of a penguin with AES-ECB and you can still see the penguin. Every white pixel block encrypts to the same ciphertext block, so the outline survives. The algorithm is unbroken; the arrangement leaks the picture anyway.</p>
<p>In an exam, any question describing "identical plaintext produces identical ciphertext" or "patterns remain visible" is pointing at ECB.</p>
</div>

<h3>AEAD: encryption that notices tampering</h3>
<p>Encryption alone gives you confidentiality and nothing else. An attacker who cannot read your ciphertext can still <i>flip bits in it</i>, and with CBC or CTR those flips land in predictable places in the decrypted plaintext. Confidentiality without integrity is a half-measure.</p>
<p><b>AEAD</b> — authenticated encryption with associated data — fixes this. AES-GCM and ChaCha20-Poly1305 produce a ciphertext plus an authentication tag. If one bit of either changes, decryption fails loudly rather than returning corrupted plaintext.</p>
<p>The "associated data" part lets you authenticate context that is not encrypted: a message header, a record id, a version number. The data stays readable but cannot be swapped.</p>

<h3>IVs and nonces: the quiet killer</h3>
<p>Both CBC and GCM take a per-message value that must never repeat under the same key. The rules differ and both get broken in production:</p>
<ul>
<li><b>CBC IV</b> must be unpredictable, not merely unique. A predictable IV was the root of the BEAST attack on TLS 1.0.</li>
<li><b>GCM nonce</b> must be unique. Repeating a 96-bit nonce with the same key lets an attacker recover the authentication subkey and forge messages — the integrity guarantee collapses entirely, not gradually.</li>
<li><b>CTR nonce</b> reuse XORs two plaintexts together. Given any knowledge of one, you get the other.</li>
</ul>
<p>This is why key rotation is not bureaucracy. GCM nonces are usually counters, and a counter that wraps on a long-lived key is a forgery waiting to happen.</p>

<div class="callout">
<h4>The practical review checklist</h4>
<p>When you review someone's use of encryption, you are almost never checking the cipher. You are checking five things:</p>
<ol>
<li>Is the mode authenticated? If not, where is the MAC, and is it verified <i>before</i> decryption?</li>
<li>Where does the IV or nonce come from, and can it repeat?</li>
<li>Where does the key come from, and who can read it?</li>
<li>Is the key rotated, and what happens to data encrypted under the old one?</li>
<li>Is there a path that silently falls back to no encryption?</li>
</ol>
</div>
`
    },
    {
      id: 'l3',
      title: 'Hashing, and storing passwords without regret',
      html: `
<h2>Hashing, and storing passwords without regret</h2>
<p>A hash is a one-way function: arbitrary input in, fixed-length output out, with no key and no way back. It gives you <b>integrity</b>, and nothing else. Writing that sentence on a card and reading it before every exam question about hashing will earn you marks.</p>

<h3>The state of the algorithms</h3>
<table>
<thead><tr><th>Algorithm</th><th>Output</th><th>Status</th></tr></thead>
<tbody>
<tr><td>MD5</td><td>128 bit</td><td>Broken. Collisions are trivial. Acceptable only as a non-security checksum.</td></tr>
<tr><td>SHA-1</td><td>160 bit</td><td>Broken. A practical collision was demonstrated in 2017 and chosen-prefix collisions followed in 2020.</td></tr>
<tr><td>SHA-256 / SHA-384 / SHA-512</td><td>256–512 bit</td><td>Current standard. Use these.</td></tr>
<tr><td>SHA-3</td><td>224–512 bit</td><td>Sound, structurally different from SHA-2, deployed less often. Held in reserve.</td></tr>
</tbody>
</table>

<p>Two properties matter. <b>Collision resistance</b>: it should be infeasible to find any two inputs with the same digest. <b>Preimage resistance</b>: given a digest, it should be infeasible to find an input that produces it. MD5 and SHA-1 lost collision resistance; their preimage resistance is still largely intact, which is why a stolen SHA-1 password hash is not instantly readable — but it is also no reason to keep using them.</p>

<div class="callout warn">
<h4>Why a collision matters even when nobody can reverse the hash</h4>
<p>If an attacker can produce two files with the same digest, they can get the benign one signed and then substitute the malicious one. Every signature, certificate and software update that trusted that digest now vouches for the file the signer never saw. The attack is on the <i>binding</i>, not on the secrecy.</p>
</div>

<h3>Password storage is a different problem</h3>
<p>Here is the mistake that produces most credential breaches: using a general-purpose hash for passwords. SHA-256 is designed to be <i>fast</i>. That is exactly wrong for passwords, because speed belongs to the attacker. Consumer GPUs compute billions of SHA-256 hashes per second, and most human passwords are drawn from a small space.</p>
<p>Password hashing needs functions deliberately built to be slow and memory-hungry:</p>
<ul>
<li><b>Argon2id</b> — the current first choice. Tunable on memory, time and parallelism, and resistant to both GPU and side-channel attacks.</li>
<li><b>scrypt</b> — memory-hard, a sound choice where Argon2 is unavailable.</li>
<li><b>bcrypt</b> — still acceptable with a cost factor of 10 or more. Note its 72-byte input limit, which silently truncates long passphrases.</li>
<li><b>PBKDF2</b> — weakest of the four because it is not memory-hard, but it is FIPS-approved, which is why regulated environments still use it with a high iteration count.</li>
</ul>

<h3>Salt, pepper, and what each defends</h3>
<p>A <b>salt</b> is a unique random value stored alongside each hash. It is not secret. Its job is to make every hash unique even when two users chose the same password, which destroys precomputed rainbow tables and forces the attacker to crack each entry separately rather than all of them at once.</p>
<p>A <b>pepper</b> is a secret value applied to every hash and stored somewhere other than the database — in application config or an HSM. Its job is to make a database-only compromise useless. If the attacker gets the dump but not the application secret, they have nothing to crack.</p>
<p>These defend different attacks and are not alternatives.</p>

<h3>HMAC, and why you cannot just append a key to a hash</h3>
<p><b>HMAC</b> combines a hash with a secret key to prove that a message came from someone holding that key. Note what it does not provide: both parties share the key, so either could have produced the tag, which means HMAC gives you integrity and authenticity but <b>not non-repudiation</b>. Only a signature with a private key gives you that.</p>
<p>HMAC has a nested construction for a reason. Naively computing <code>hash(key + message)</code> with SHA-256 is vulnerable to a length-extension attack: an attacker who has a valid tag can append data and compute a valid tag for the longer message without ever knowing the key. HMAC's inner and outer hashing blocks that. This is a case where the obvious construction is quietly broken and the standard one is not.</p>
`
    },
    {
      id: 'l4',
      title: 'PKI, certificates, and the post-quantum deadline',
      html: `
<h2>PKI, certificates, and the post-quantum deadline</h2>
<p>Asymmetric cryptography leaves one question unanswered: a public key proves that whoever holds the matching private key sent the message, but it says nothing about <i>who that is</i>. Public key infrastructure is the machinery that binds a key to an identity.</p>

<h3>The chain of trust</h3>
<p>A <b>certificate</b> is a public key plus an identity plus a validity period, signed by a <b>certificate authority</b>. Your browser trusts a few hundred root CAs because they ship in its trust store. Roots sign intermediates; intermediates sign end-entity certificates. The chain is validated upward until it reaches a trusted root.</p>
<p>The sequence for getting one: generate a keypair, build a <b>certificate signing request</b> containing the public key and identity, submit it to a CA, the CA validates the claim — for a domain certificate, that you control the domain — and returns a signed certificate. <b>The private key never leaves your side.</b> A CA that offers to generate your private key for you is a CA that has had your private key.</p>

<h3>Revocation, which has never quite worked</h3>
<p>Certificates are issued with an expiry, but keys get compromised before then, so revocation exists. It has been a weak point for twenty years.</p>
<ul>
<li><b>CRL</b> — a list of revoked serial numbers the client must download. They grew too large to be practical.</li>
<li><b>OCSP</b> — ask the CA about one certificate. This leaks to the CA which sites you visit, adds latency, and historically most clients failed <i>open</i> when the responder was unreachable, which makes revocation advisory rather than enforced.</li>
<li><b>OCSP stapling</b> — the server fetches its own signed status and presents it. Fixes privacy and latency, but the server chooses whether to staple.</li>
<li><b>Short-lived certificates</b> — the direction the industry actually took. A 90-day certificate that renews automatically needs little revocation, and maximum lifetimes have been shrinking steadily.</li>
</ul>
<p><b>Certificate Transparency</b> attacks the problem from the other side. Every publicly trusted certificate is logged to append-only public logs, so a mis-issued certificate for your domain can be detected after the fact. It does not prevent mis-issuance; it makes it impossible to hide. As a side effect it is also a recon goldmine, which you will use in module 14.</p>

<div class="callout">
<h4>Key management is the part that fails</h4>
<p>The lifecycle is generate, distribute, store, rotate, revoke, destroy. Attacks almost never target the algorithm. They target a key sitting in a git repository, in an environment variable visible to every process, in a container image layer, or in a backup nobody encrypted.</p>
<p><b>HSMs</b> and cloud <b>KMS</b> services exist so that a key can be used without ever being readable: the application asks the module to sign or decrypt, and the key never enters application memory. That is the whole point, and it is undone the moment someone exports the key "for testing".</p>
</div>

<h3>The quantum problem, stated precisely</h3>
<p>Quantum computing does not break cryptography uniformly, and the imprecision here is where most commentary goes wrong.</p>
<ul>
<li><b>Shor's algorithm</b> breaks the hard problems that RSA, Diffie-Hellman and elliptic curve cryptography are built on. A sufficiently large quantum computer does not weaken them — it ends them. All current asymmetric cryptography is affected.</li>
<li><b>Grover's algorithm</b> gives a quadratic speedup against symmetric ciphers and hashes. AES-128 drops to roughly 64 bits of effective security; AES-256 drops to 128, which is still comfortable. The practical answer for symmetric cryptography is to use 256-bit keys and move on.</li>
</ul>
<p>Hardware of that scale does not exist today. The reason this is a present-tense problem is <b>harvest now, decrypt later</b>: an adversary records your encrypted traffic today and decrypts it when the hardware arrives. Anything that must stay confidential for a decade — health records, state secrets, long-lived identity data — is being exposed <i>now</i>.</p>

<h3>What replaces it</h3>
<p>NIST standardised the first post-quantum algorithms in August 2024:</p>
<table>
<thead><tr><th>Standard</th><th>Algorithm</th><th>Role</th></tr></thead>
<tbody>
<tr><td>FIPS 203</td><td>ML-KEM (from CRYSTALS-Kyber)</td><td>Key encapsulation — replaces ECDH key exchange</td></tr>
<tr><td>FIPS 204</td><td>ML-DSA (from CRYSTALS-Dilithium)</td><td>Digital signatures — the general-purpose choice</td></tr>
<tr><td>FIPS 205</td><td>SLH-DSA (from SPHINCS+)</td><td>Hash-based signatures — a conservative backup resting on different assumptions</td></tr>
</tbody>
</table>
<p>Deployment is already happening in <b>hybrid</b> form: browsers and servers negotiate a key using X25519 and ML-KEM together, so the session is safe if either holds. That is the right posture for a new algorithm family — do not stake everything on cryptanalysis that is only a few years old.</p>
<p>Your practical first step is not migration. It is a <b>cryptographic inventory</b>: knowing where in your estate asymmetric cryptography is used, with what key sizes, in what protocols, with what data lifetime behind it. Most organisations cannot answer that, and you cannot sequence a migration you cannot see. Module 51 covers the sequencing.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm04q1', type: 'mcq',
        stem: 'A developer encrypts a 40 GB database backup directly with the recipient\'s RSA-4096 public key. What is the primary problem?',
        options: [
          { t: 'Asymmetric encryption is far too slow for bulk data, and RSA cannot encrypt more than its modulus size anyway', correct: true, why: 'RSA encrypts at most a few hundred bytes per operation and is orders of magnitude slower than AES. The correct design encrypts the data with AES and encrypts only the AES key with RSA.' },
          { t: 'RSA-4096 is not considered secure for data at rest', why: 'RSA-4096 is a sound key size. The problem is architectural, not a question of strength.' },
          { t: 'The recipient will be unable to decrypt it without the sender\'s private key', why: 'Decryption uses the recipient\'s own private key. That part is correct.' },
          { t: 'Backups must use a hash rather than encryption', why: 'A hash cannot be reversed, so it cannot protect a backup you intend to restore.' }
        ],
        explain: 'Hybrid encryption exists precisely to avoid this. Asymmetric for the key, symmetric for the payload.'
      },
      {
        id: 'm04q2', type: 'mcq',
        stem: 'An auditor encrypts an image file with AES and finds the shape of the original picture is still visible in the ciphertext. What is wrong?',
        options: [
          { t: 'ECB mode is in use, so identical plaintext blocks produce identical ciphertext blocks', correct: true, why: 'ECB encrypts each block independently with no chaining, so repeated plaintext leaks structure. The cipher is intact; the mode leaks.' },
          { t: 'The AES key is too short', why: 'Key length does not affect pattern leakage. AES-256 in ECB leaks exactly as much as AES-128 in ECB.' },
          { t: 'The file was base64 encoded before encryption', why: 'Encoding before encryption changes the bytes but does not cause block-level pattern leakage.' },
          { t: 'AES cannot be used on binary files', why: 'AES operates on arbitrary bytes. File type is irrelevant.' }
        ],
        explain: 'The ECB penguin. Any scenario mentioning surviving patterns or repeated ciphertext blocks is pointing at ECB.'
      },
      {
        id: 'm04q3', type: 'mcq',
        stem: 'A web application stores user passwords as unsalted SHA-256 digests. An attacker steals the database. Which statement is most accurate?',
        options: [
          { t: 'Identical passwords share a digest and the hashes can be cracked at billions of guesses per second on a GPU', correct: true, why: 'SHA-256 is designed to be fast, which favours the attacker. Without salt, one cracked digest reveals every account that chose the same password.' },
          { t: 'The passwords are safe because SHA-256 cannot be reversed', why: 'Cracking does not reverse the hash. It guesses candidates and compares digests, which is cheap when the hash is fast.' },
          { t: 'The attacker will need the application\'s private key to make use of the hashes', why: 'Hashing uses no key at all.' },
          { t: 'Only passwords shorter than eight characters are at risk', why: 'Password space, not length alone, determines crackability. Long but common passphrases fall quickly too.' }
        ],
        explain: 'Password hashing needs a deliberately slow, memory-hard function: Argon2id, scrypt or bcrypt.'
      },
      {
        id: 'm04q4', type: 'multi',
        stem: 'Which of these does a per-user salt accomplish? Select all that apply.',
        options: [
          { t: 'Makes precomputed rainbow tables useless against the database', correct: true, why: 'A table precomputed for a given hash function no longer matches once each entry has a distinct salt.' },
          { t: 'Forces the attacker to crack each hash separately instead of all at once', correct: true, why: 'Each candidate guess must be hashed again per salt, which removes the attacker\'s economy of scale.' },
          { t: 'Keeps the hashes safe if only the database is stolen', why: 'That is a pepper, which is stored outside the database. Salts are stored next to the hashes and are not secret.' },
          { t: 'Slows down each individual hash computation', why: 'That is the work factor of the algorithm, not the salt. A salted SHA-256 is still fast.' }
        ],
        explain: 'Salt defends against precomputation and bulk cracking. Slowness comes from the algorithm; secrecy from a pepper.'
      },
      {
        id: 'm04q5', type: 'mcq',
        stem: 'An engineer proposes AES-256-CTR with a nonce derived from the record id, reused whenever a record is updated. What is the consequence?',
        options: [
          { t: 'Two versions of the record are encrypted under the same keystream, so XORing the ciphertexts reveals the XOR of the plaintexts', correct: true, why: 'CTR turns the block cipher into a keystream. Reusing a nonce with the same key reuses the keystream, and any knowledge of one plaintext exposes the other.' },
          { t: 'Nothing, because the key remains secret', why: 'Nonce reuse breaks the construction without any need to recover the key.' },
          { t: 'Decryption will fail because CTR requires a random nonce every time', why: 'Decryption succeeds normally. That is what makes the flaw so easy to miss.' },
          { t: 'The ciphertext becomes malleable only if the key is shorter than 256 bits', why: 'Malleability in CTR is independent of key size.' }
        ],
        explain: 'Stream constructions fail catastrophically on nonce reuse. AES-GCM fails even worse, losing forgery resistance entirely.'
      },
      {
        id: 'm04q6', type: 'mcq',
        stem: 'Why does TLS 1.3 use ephemeral Diffie-Hellman rather than encrypting the session key with the server\'s RSA public key?',
        options: [
          { t: 'To provide forward secrecy, so recorded traffic stays unreadable even if the server key is later compromised', correct: true, why: 'Ephemeral keys are discarded after the session, so no stored private key can reconstruct them. RSA key transport ties every past session to one long-lived key.' },
          { t: 'Because RSA has been cryptographically broken', why: 'RSA at adequate key sizes remains sound against classical attack. The change is about forward secrecy.' },
          { t: 'Because Diffie-Hellman also authenticates the server', why: 'Raw DH authenticates nobody. The certificate signature authenticates the server; DH only derives the key.' },
          { t: 'To reduce the number of round trips to zero', why: 'TLS 1.3 did cut round trips, but that is a performance benefit, not the reason key transport was removed.' }
        ],
        explain: 'Forward secrecy is the whole argument. Compromise of a long-term key should not be retroactive.'
      },
      {
        id: 'm04q7', type: 'mcq',
        stem: 'Which statement about Grover\'s and Shor\'s algorithms is correct?',
        options: [
          { t: 'Shor\'s breaks RSA and elliptic curve cryptography outright; Grover\'s only halves the effective strength of symmetric ciphers', correct: true, why: 'Shor\'s solves factoring and discrete logarithms efficiently, ending current asymmetric cryptography. Grover\'s gives a quadratic speedup, so AES-256 retains about 128 bits of security.' },
          { t: 'Both algorithms break AES and RSA equally', why: 'They target different problems and have very different impact.' },
          { t: 'Grover\'s breaks hash functions completely, making SHA-256 unusable', why: 'Grover\'s reduces preimage search to roughly 2^128 for SHA-256, which remains infeasible.' },
          { t: 'Shor\'s affects only RSA, leaving elliptic curve cryptography safe', why: 'Elliptic curve cryptography rests on the discrete logarithm problem, which Shor\'s also solves. ECC is affected as badly as RSA.' }
        ],
        explain: 'The practical reading: double symmetric key sizes, and replace asymmetric algorithms entirely.'
      },
      {
        id: 'm04q8', type: 'multi',
        stem: 'Which NIST post-quantum standards were published in August 2024? Select all that apply.',
        options: [
          { t: 'FIPS 203, ML-KEM, for key encapsulation', correct: true, why: 'Derived from CRYSTALS-Kyber. It replaces the key exchange role.' },
          { t: 'FIPS 204, ML-DSA, for digital signatures', correct: true, why: 'Derived from CRYSTALS-Dilithium. The general-purpose signature standard.' },
          { t: 'FIPS 205, SLH-DSA, a hash-based signature scheme', correct: true, why: 'Derived from SPHINCS+. Larger and slower, but resting on different assumptions as a hedge.' },
          { t: 'FIPS 206, PQ-AES, a quantum-resistant block cipher', why: 'No such standard. AES needs no replacement — larger keys are sufficient against Grover\'s algorithm.' }
        ],
        explain: 'Three standards, two roles: one KEM and two signature schemes with deliberately different mathematical foundations.'
      },
      {
        id: 'm04q9', type: 'fill',
        stem: 'Name the strategy where an adversary records encrypted traffic today to decrypt it once quantum hardware exists.',
        accept: ['harvest\\s*now[,\\s-]*decrypt\\s*later', 'store\\s*now[,\\s-]*decrypt\\s*later', 'hndl'],
        answerShown: 'Harvest now, decrypt later',
        placeholder: 'four words',
        explain: 'This is why post-quantum migration is urgent for long-lived secrets despite the hardware not existing yet.'
      },
      {
        id: 'm04q10', type: 'mcq',
        stem: 'A service verifies API requests with HMAC-SHA256 using a key shared between client and server. A dispute arises over whether the client sent a particular request. What can the server prove?',
        options: [
          { t: 'That the request came from someone holding the shared key — but not specifically the client, so there is no non-repudiation', correct: true, why: 'Both parties hold the same key, so the server could have produced the tag itself. HMAC gives integrity and authenticity, never non-repudiation.' },
          { t: 'That the client definitely sent it, because only the client could compute a valid tag', why: 'The server holds the same key and could compute the tag too.' },
          { t: 'Nothing, because HMAC provides only confidentiality', why: 'HMAC provides no confidentiality at all. The message is not encrypted.' },
          { t: 'That the request was not modified, and also who sent it, because HMAC includes the sender identity', why: 'HMAC authenticates the key, not an identity, and contains no identity field.' }
        ],
        explain: 'Non-repudiation requires a signature with a private key that only one party holds.'
      },
      {
        id: 'm04q11', type: 'order',
        stem: 'Put the certificate issuance steps in order.',
        items: [
          'Generate a keypair, keeping the private key locally',
          'Create a certificate signing request containing the public key and identity',
          'Submit the CSR to a certificate authority, which validates the identity claim',
          'The CA signs the certificate with its own private key and returns it',
          'Install the certificate alongside the private key and serve the chain'
        ],
        explain: 'The private key is generated locally and never transmitted. A CA that generates it for you has held your private key.'
      },
      {
        id: 'm04q12', type: 'mcq',
        stem: 'A team cannot patch an old system that only supports TLS 1.0 with RSA key transport. Which statement best describes the residual risk?',
        options: [
          { t: 'There is no forward secrecy, so traffic recorded today can be decrypted if the server private key is ever compromised', correct: true, why: 'RSA key transport derives every session key from the long-term key, so one future compromise retroactively opens all recorded sessions.' },
          { t: 'The traffic is unencrypted and readable in transit', why: 'TLS 1.0 still encrypts. The weakness is in the key exchange and cipher suites, not an absence of encryption.' },
          { t: 'Certificates cannot be validated at all on TLS 1.0', why: 'Certificate validation works. The issue is the key exchange design.' },
          { t: 'Only the server is authenticated, so clients are anonymous', why: 'One-sided authentication is normal in nearly all TLS deployments, including current versions.' }
        ],
        explain: 'Name the specific property lost. "It is old and insecure" is not a risk statement a decision-maker can act on.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: audit the crypto in something you already have',
    html: `
<p>No new tools. Open a project you have written or have access to, and answer these questions in writing. The value is in finding that you cannot answer some of them.</p>

<h3>Part 1 — Inventory</h3>
<ol>
<li>Every place the project encrypts something. For each: which algorithm, which mode, which key length.</li>
<li>Every place it hashes something. For each: which algorithm, and is the thing being hashed a password?</li>
<li>Every place it uses TLS as a client. Does it verify certificates, or is there a <code>verify=False</code>, <code>rejectUnauthorized: false</code> or <code>InsecureSkipVerify</code> anywhere?</li>
</ol>

<h3>Part 2 — Keys</h3>
<ol start="4">
<li>Where does each key come from? Environment variable, config file, secret manager, hardcoded?</li>
<li>Who and what can read it? Count the humans and the processes honestly.</li>
<li>Has it ever been rotated? If you rotated it tomorrow, what would break?</li>
<li>Is it in git history? Run <code>git log -p -S 'KEY'</code> or equivalent and find out. A key removed in a later commit is still in the history and still compromised.</li>
</ol>

<h3>Part 3 — The three fixes</h3>
<ol start="8">
<li>If any password hashing uses a fast hash, write the migration plan. The standard approach: hash the existing digests with the new function, verify in two stages, and re-hash properly on next successful login. You cannot recover the original passwords, so you must support both formats for a period.</li>
<li>If any encryption uses CBC or CTR without a MAC, write down what an attacker gains by flipping bits in the ciphertext.</li>
<li>List every asymmetric key in the project with the lifetime of the data it protects. Anything above five years is already a post-quantum problem, and that list is the first page of the inventory module 51 builds on.</li>
</ol>

<div class="callout warn">
<h4>Verify a hash by hand, once</h4>
<p>Run <code>printf '%s' 'password' | sha256sum</code> and then the same with <code>'Password'</code>. One changed bit of input, a completely different digest — that is the avalanche property, and seeing it once is worth more than reading about it three times.</p>
</div>
`
  }
};
