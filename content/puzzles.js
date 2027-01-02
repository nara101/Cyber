// Multi-stage puzzle hunts. Each stage is gated by the previous stage's answer.
// Answers are stored as SHA-256 of the normalised answer (lowercase, alphanumerics
// only) — spoiler protection, not a security control. See app/puzzle.js for the
// normalisation used at check time.
//
// Every artefact here is self-contained: no external host, no real system, and
// nothing that asks the learner to touch anything they do not own.

/* ============================================================================
   p01 — Liber Silens: a layered recruitment onion, after Cicada 3301
   ========================================================================== */

const liberSilens = {
  id: 'p01',
  title: 'Liber Silens',
  kind: 'recruitment onion',
  difficulty: 'hard',
  estMinutes: 70,
  modules: ['m01', 'm04', 'm37'],
  blurb: 'An image posted to a public board carries five gates: appended data, a runic cipher, a book cipher, a number-theory gate, and finally a question about who you are actually talking to. Each gate hands you the key to the next.',
  caseRef: 'After Cicada 3301, whose first puzzle appeared on 4chan on 4 January 2012 and led solvers through steganography (the tool OutGuess), Anglo-Saxon futhorc runes, book ciphers and Tor services. The 2012 invitation announced that every genuine message would be signed with PGP key 7A35090F, and the last known signed message, in April 2017, warned that unsigned puzzles were not theirs.',
  brief: `<p>A 640×640 PNG was posted to a public image board with no caption. Within an hour somebody noticed the file was larger than the picture it contained. You are a day late to the thread and everything before you is already spoiled by rumour, so work from the artefacts and not from what people are saying.</p>
<p>Five gates. Each one's answer unlocks the next, and one of them is the key material for the gate after it. There is no clock here — this is deliberate work, not triage.</p>`,

  stages: [
    {
      id: 's1',
      title: 'Gate one — the file ends where you stop looking',
      points: 120,
      brief: `<p>A PNG is a sequence of chunks that ends at <code>IEND</code>. Decoders stop there. Disk does not.</p>`,
      artifacts: [
        {
          name: '$ file recruit.png',
          body: 'recruit.png: PNG image data, 640 x 640, 8-bit/color RGB, non-interlaced'
        },
        {
          name: '$ pngcheck -v recruit.png   (last lines)',
          body: "chunk IDAT at offset 0x00091, length 65445\nchunk IDAT at offset 0x100aa, length 65445\nchunk IDAT at offset 0x1ffc3, length 58201\nchunk IEND at offset 0x2e2f0, length 0\nadditional data after IEND chunk\nERRORS DETECTED in recruit.png"
        },
        {
          name: '$ tail -c 120 recruit.png',
          body: 'IEND\xaeB`\x82VGhlIGZpbGUgZW5kcyB3aGVyZSB0aGUgcmVhZGVyIHN0b3BzIGxvb2tpbmcuIEtleXdvcmQgZm9yIHRoZSBzZWNvbmQgZ2F0ZTogT05ZWA=='
        }
      ],
      prompt: 'The keyword the appended block names',
      placeholder: 'one word',
      answerHashes: ['1c5483264189feefd17a23c6a2da7b2b14946b09774df2779aa071eaf03c9a0d'],
      hints: [
        { cost: 25, text: 'pngcheck has already told you what happened: "additional data after IEND chunk". A PNG is defined to end at IEND, so anything after it is not part of the image and no viewer will ever render it — which is exactly why people put things there.' },
        { cost: 25, text: "Trailing == and a character set of A-Z, a-z, 0-9, + and / is base64. In a browser console: atob('VGhlIGZpbGUg…')." }
      ],
      explain: `<p>The block decodes to: <em>"The file ends where the reader stops looking. Keyword for the second gate: ONYX"</em>.</p>
<p>Appending data after <code>IEND</code> is the crudest possible container abuse and it still works, because almost nothing that handles an image checks that the file ends where the format says it ends. The same trick hides ZIP archives inside JPEGs (a polyglot), payloads after the end of a PDF's <code>%%EOF</code>, and shell scripts after the last line of a Makefile.</p>
<p>Cicada 3301's equivalent step was harder and more interesting: the image carried a message embedded with <a>OutGuess</a>, a real steganography tool, and the hint pointing at it was the words "out" and "guess" in the decoy text. Same principle either way — the reader trusts the container.</p>`
    },
    {
      id: 's2',
      title: 'Gate two — runes that are not language',
      points: 150,
      brief: `<p>The decoded block pointed at a second file on the same board: a single line of runes, and a transliteration table somebody had already posted. Transliteration is not decryption. You hold the key from gate one.</p>`,
      artifacts: [
        {
          name: 'gate2.txt',
          body: 'ᚩᛒᛋᛋᛟᚳᛒᚢᚢᛋᚦᛄᚻᚷᚾᛞᚷᚷᛏᚫᚫᛒᛗᚢᚳᚠᚦᛋᚷᚷᚳᚢᛁᚢᛋᚠᛟᚳᚾᛞᚢᚷᚦᛉᚢ'
        },
        {
          name: 'transliteration table (positional)',
          body: 'ᚠ=A  ᚢ=B  ᚦ=C  ᚩ=D  ᚱ=E  ᚳ=F  ᚷ=G  ᚹ=H  ᚻ=I  ᚾ=J  ᛁ=K\nᛄ=L  ᛇ=M  ᛈ=N  ᛉ=O  ᛋ=P  ᛏ=Q  ᛒ=R  ᛖ=S  ᛗ=T  ᛚ=U  ᛝ=V\nᛟ=W  ᛞ=X  ᚪ=Y  ᚫ=Z'
        }
      ],
      prompt: 'The word the plaintext names at the end',
      placeholder: 'one word',
      answerHashes: ['c5220b3c4266890f047190c18dc4243e0dac079d43ca8065899c4f9f3cf124ef'],
      hints: [
        { cost: 30, text: 'Transliterate first. What comes out is 45 Latin letters that are still not English, with no repeated structure a simple shift would leave. It is polyalphabetic, and gate one handed you a four-letter key.' },
        { cost: 30, text: "Vigenère, key ONYX: P = (C − K) mod 26. Console: const k='ONYX'; [...ct].map((c,i)=>String.fromCharCode((c.charCodeAt(0)-65-(k.charCodeAt(i%4)-65)+26)%26+65)).join('')" }
      ],
      explain: `<p>Transliterated: <code>DRPPWFRBBPCLIGJXGGQZZRTBFACPGGFBKBPAWFJXBGCOB</code>. Vigenère-decrypted with <code>ONYX</code>: <em>PERSISTENCE OUTLASTS CLEVERNESS THE WORD IS LANTERN</em>.</p>
<p>Two things worth keeping. First, the runes carry no cryptographic weight at all — they are a font. Stripping them is bookkeeping, and a solver who spends an hour on rune mysticism has spent an hour on nothing. Second, a polyalphabetic cipher is only as good as its key distribution, and here the key arrived in the previous gate in plaintext.</p>
<p>The table above is positional (A–Z in order) so that this gate is solvable by hand. Real Anglo-Saxon futhorc is phonetic: single runes stand for TH, NG, EO and AE, so a 29-rune inscription does not map cleanly onto 26 letters. Cicada's <em>Liber Primus</em>, which first appeared in the 2014 round, is written in that alphabet with gematria values attached, and most of it has never been deciphered.</p>`
    },
    {
      id: 's3',
      title: 'Gate three — the book is the key',
      points: 150,
      brief: `<p>The word from gate two names a page: <em>Liber Silens</em>, the lantern page, reproduced below with its lines numbered. With it came six triples.</p>`,
      artifacts: [
        {
          name: 'Liber Silens — the lantern page',
          body: ' 1  A gate is not a wall and a wall is not a secret.\n 2  The patient reader arrives before the clever one.\n 3  Every instruction here is also a test of restraint.\n 4  Nothing in this book asks you to harm a living system.\n 5  Count what is written and not what you expect.\n 6  The quiet work is the only work that lasts.\n 7  Those who rush will read the words and miss the order.\n 8  Truth repeated by strangers is still only repetition.\n 9  Look for the shape that answers itself in reverse.\n10  The next gate is numbered and it looks back at you.'
        },
        {
          name: 'gate3.txt',
          body: '4.8.4   3.2.1   4.8.3   6.3.3   8.7.1   10.5.6'
        }
      ],
      prompt: 'The six-letter word the triples spell',
      placeholder: 'one word',
      answerHashes: ['00154761637ca746c354a6d9cfbf1da1a92e79afa6bb127bb8a1c434e9c73170'],
      hints: [
        { cost: 30, text: 'Three numbers, one letter out. The page is numbered down the left, so the first number is settled. The remaining two must narrow a line down to a single character.' },
        { cost: 30, text: 'line . word . letter — strip punctuation before you count words. 4.8.4 is line 4, eighth word ("harm"), fourth letter.' }
      ],
      explain: `<p>The triples give <strong>M-I-R-R-O-R</strong>, and line 9 of the page — "the shape that answers itself in reverse" — is the gate-four clue hiding in the key material itself.</p>
<p>A book cipher has no algorithm to attack. Its entire strength is that you do not know the book; once you do, decryption is clerical. That is both its appeal and its weakness: the key-distribution problem has not been solved, only moved into the physical world. The Beale ciphers used the Declaration of Independence, Cicada used the Mabinogion and later <em>Liber Primus</em>, and intelligence services used printed one-time pads for the same reason.</p>
<p>Note also how little the cipher constrains the plaintext: any word in the book is reachable, so a wrong guess at the book produces fluent nonsense rather than obvious failure.</p>`
    },
    {
      id: 's4',
      title: 'Gate four — the number that looks back',
      points: 130,
      brief: `<p>Gate three names a shape that answers itself in reverse, and gate ten of the page says the next gate is numbered. Nine mirrors of the same page are circulating, each tagged with an id. Exactly one of them belongs to the authors.</p>`,
      artifacts: [
        {
          name: 'mirrors.txt',
          body: 'mirror-a   id 1087\nmirror-b   id 3302\nmirror-c   id 1201\nmirror-d   id 1331\nmirror-e   id 1123\nmirror-f   id 1551\nmirror-g   id 1999\nmirror-h   id 2113\nmirror-i   id 1481\n\n(the authors: "our id is prime, and so is its reflection, and they are not\nthe same number")'
        }
      ],
      prompt: 'The id of the genuine mirror',
      placeholder: 'four digits',
      answerHashes: [
        '3b47492744946d5a188be73c702fb2e3cd1b635433f841381ae8d2e0ed67b45f',
        'b85d6b51453f87fde7ca698cfe65a84fb910c5f4958952f5f093ba297c3e8e7c'
      ],
      hints: [
        { cost: 30, text: 'Three conditions, in order: the id is prime; the id read backwards is prime; the two are different numbers. The third condition is what rules out the palindromes.' },
        { cost: 30, text: 'A prime whose reversal is a different prime is called an emirp. √2113 < 46, so trial division by 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41 and 43 settles every candidate on paper.' }
      ],
      explain: `<p><strong>1201</strong> is prime; 1021 is prime; they differ. Check the rest: 3302, 1331 and 1551 are composite (even, 11³, divisible by 3). 1087, 1123, 1999, 2113 and 1481 are all prime, but reverse to 7801 (= 29 × 269), 3211 (= 13² × 19), 9991 (= 97 × 103), 3112 (even) and 1841 (= 7 × 263). Only 1201 survives all three conditions.</p>
<p>Cicada ran on this kind of numerology throughout: 3301 is prime and reverses to 1033, also prime; the 2012 round included a step using Euler's totient function; 1033 appeared again as a port number. None of it is security — an attacker is not slowed down by having to factor a four-digit number. It is a filter for a particular kind of patience, which is what a recruitment puzzle is for.</p>
<p>In operational terms the useful habit is the inverse: when an artefact's identifier satisfies a stated rule, check the rule yourself rather than trusting the label. Nine mirrors claim to be the page; the rule is the only thing that distinguishes them.</p>`
    },
    {
      id: 's5',
      title: 'Gate five — who are you actually talking to',
      points: 200,
      brief: `<p>The genuine mirror publishes a key fingerprint and one sentence about it. Two messages then appeared, both claiming to be the next gate, both signed, both verifying. Only one is from the authors. Submit the token from that one.</p>`,
      artifacts: [
        {
          name: 'mirror-c — footer',
          body: 'Every message from us is signed with this key and no other:\n\n  primary key fingerprint:  9C41 77BE 0D2A 51F8 3E64  1A09 52D7 B3C4 6E11 0A88\n\nAn unsigned message is not ours. A message signed by any other key is not\nours, however much it sounds like us.'
        },
        {
          name: 'message-A.asc  —  $ gpg --verify message-A.asc',
          body: 'gpg: Signature made Sat 09 Jan 2027 02:14:08 UTC\ngpg:                using RSA key 52D7B3C46E110A88\ngpg: Good signature from "Liber Silens" [unknown]\ngpg: WARNING: This key is not certified with a trusted signature!\ngpg:          There is no indication that the signature belongs to the owner.\nPrimary key fingerprint: 9C41 77BE 0D2A 51F8 3E64  1A09 52D7 B3C4 6E11 0A88\n\n--- message body ---\nThere is no sixth gate and there is no prize. What you were tested for was\nthe habit of checking. Keep it.\n\ntoken: FLAG{verify_the_key_not_the_story}'
        },
        {
          name: 'message-B.asc  —  $ gpg --verify message-B.asc',
          body: 'gpg: Signature made Sat 09 Jan 2027 04:51:33 UTC\ngpg:                using RSA key 52D7B3C46E110A88\ngpg: Good signature from "Liber Silens (official)" [unknown]\ngpg: WARNING: This key is not certified with a trusted signature!\ngpg:          There is no indication that the signature belongs to the owner.\nPrimary key fingerprint: 9C41 77BE 0D2A 51F8 3E64  1A09 52D7 B3C4 6E11 0A88\n\n--- message body ---\nCongratulations. You are among the few. Reply to this address within 24\nhours with your full name, your employer and a sample of your work, and the\nsixth gate will be opened to you.\n\ntoken: FLAG{you_have_been_selected_3301}'
        },
        {
          name: '$ gpg --list-keys --fingerprint   (your keyring, after importing both senders)',
          body: 'pub   rsa4096 2026-11-02 [SC]\n      9C41 77BE 0D2A 51F8 3E64  1A09 52D7 B3C4 6E11 0A88\nuid           [ unknown] Liber Silens\n\npub   rsa4096 2027-01-07 [SC]\n      9C41 77BE 0D2A 51F8 3E64  1A09 52D7 B3C4 6E11 0A88\nuid           [ unknown] Liber Silens (official)\n\ngpg: WARNING: two keys in this keyring display the same short fingerprint rendering;\n              compare the full 40-character values, not the formatted blocks'
        }
      ],
      prompt: 'The token from the genuine message',
      placeholder: 'FLAG{...}',
      answerHashes: ['6d59e59a8b43f294a0ccd5609055f83fe07f72713c4631f42a1a1f46cd946dcd'],
      hints: [
        { cost: 40, text: '"Good signature" only means the signature matches the key that produced it. It says nothing about whose key that is. Both messages verify; that is not the discriminator.' },
        { cost: 40, text: 'Look at what each message asks of you. One ends the puzzle and asks for nothing. The other creates urgency and asks for your name, your employer and your work — that is the shape of a phishing lure, and it is the reason the authors published a fingerprint in the first place.' }
      ],
      explain: `<p>The answer is <code>FLAG{verify_the_key_not_the_story}</code>, from message A.</p>
<p>This gate is deliberately unfair in the way real life is unfair. Both signatures verify. Both fingerprints render identically in gpg's grouped output, and the keyring warning tells you that the rendering is not the identity — two distinct keys, created two months apart, presented the same way. A short key id, or a fingerprint eyeballed in blocks, is not an identity check. The 40-character value compared character by character against one you obtained through a channel the attacker does not control is.</p>
<p>So when the cryptography cannot separate them, the content does: message B manufactures scarcity and a deadline, then asks for your name, your employer and a sample of your work. That is a credential-harvesting lure with a puzzle wrapped around it, and it is exactly what happened to Cicada. The 2012 invitation announced that every genuine message would be signed with key 7A35090F; by the April 2017 message the authors were explicitly warning that unsigned puzzles were not theirs, because imitators had been trading on the name for years.</p>
<p>The general principle, which outlives this puzzle: a signature proves that whoever held the private key at signing time produced the message. It does not prove who that is, it does not prove they still hold it, and it does not make the message true. Trust is established out of band or not at all.</p>`
    }
  ],

  debrief: `<h3>What this was</h3>
<p>Five layers, each one a standard technique: data appended past a format's end marker, a substitution alphabet standing in for a cipher, a polyalphabetic cipher with a key handed over in the clear, a book cipher, a number-theory filter, and a trust decision that none of the cryptography could make for you.</p>
<h3>The real case</h3>
<p>Cicada 3301 posted its first puzzle on 4chan on 4 January 2012, with further rounds in 2013 and 2014. Solvers worked through Caesar and Atbash, steganography with OutGuess, Anglo-Saxon futhorc runes, book ciphers against the Mabinogion, Tor hidden services and number theory. <em>Liber Primus</em>, the runic book from the 2014 round, is still mostly undeciphered. Nobody has ever credibly established who ran it or why, and the copycat problem became severe enough that the authors' own messages had to be authenticated by PGP signature — key 7A35090F, announced in the 2012 invitation, last used in a known signed message in April 2017.</p>
<h3>What transfers to the job</h3>
<ul>
<li><b>Containers lie.</b> Check that a file ends where its format says it ends. <code>pngcheck</code>, <code>binwalk</code> and <code>exiftool</code> exist because it usually does not.</li>
<li><b>Separate encoding from encryption.</b> Base64, hex and a rune font are transport. Treating them as secrecy is the single most common beginner error, and it cuts both ways: defenders who dismiss "it's just encoded" miss exfiltration.</li>
<li><b>Key distribution is the whole problem.</b> Every gate here fell because the key for the next one arrived in the clear.</li>
<li><b>Verify the key, not the story.</b> A good signature from the wrong key is worse than no signature, because it comes with the word "Good".</li>
</ul>
<h3>Where the line is</h3>
<p>Cicada's puzzles never required attacking anyone's systems, and neither does this one. Every artefact above was supplied to you. A puzzle that tells you to scan a host, brute-force a login or "prove yourself" against a third party is not a puzzle, whatever it is signed with.</p>`
};

/* ============================================================================
   p02 — The Kalibaru Ledger: homophonic substitution over a transposition,
          after the Zodiac Z340
   ========================================================================== */

const kalibaruLedger = {
  id: 'p02',
  title: 'The Kalibaru Ledger',
  kind: 'cold case cryptanalysis',
  difficulty: 'hard',
  estMinutes: 80,
  modules: ['m04', 'm38'],
  blurb: 'Seventy-five symbols from a fifteen-year-old arson file. A previous analyst recovered the substitution key and got gibberish, closed the file, and was right to. There is a second layer under the first, and the last gate is not about cryptography at all.',
  caseRef: 'After the Zodiac Z340, sent in November 1969 and unsolved for 51 years until David Oranchak, Sam Blake and Jarl Van Eycke submitted a solution to the FBI on 5 December 2020. Blake searched roughly 650,000 transposition rearrangements while Van Eycke\'s AZdecrypt attacked each as a homophonic substitution. Their write-up is arXiv:2403.17350. The solved message identified nobody.',
  brief: `<p>A warehouse at Kalibaru burned in 2011 along with the ledger that would have settled an insurance dispute. Among the papers recovered from a storage unit fifteen years later was one sheet: seventy-five symbols in a grid, five columns wide.</p>
<p>The file already contains an earlier analyst's work. They recovered a symbol-to-letter key, applied it, got nothing that reads as language, and wrote "not a substitution cipher — probably meaningless" in the margin. The key is correct. Their conclusion is not.</p>
<p>Five gates. The last one will not be solved by decrypting anything.</p>`,

  stages: [
    {
      id: 's1',
      title: 'Gate one — triage: what kind of cipher is this',
      points: 120,
      brief: `<p>Before you attack anything, classify it. You have the ciphertext and a frequency count. English text of this length has a shape; compare the two.</p>`,
      artifacts: [
        {
          name: 'exhibit 14-A — ciphertext (15 rows × 5 columns, read left to right)',
          body: ' 1   6 = - ^ &\n 2   * \u03b6 3 \u03c6 5\n 3   \u03ba \u03bc 0 \u03bc \u03be\n 4   # \u03b3 2 @ +\n 5   # \u03b4 7 \u03c7 7\n 6   \u03b7 \u03bd \u03b1 8 ~\n 7   \u03c3 \u03b2 \u03c1 \u03bb \u03b6\n 8   0 \u03b1 \u03c0 4 \u03b5\n 9   \u03b9 \u03c1 \u03b8 \u03c3 \u03ba\n10   \u03c6 \u03c0 \u03b4 3 8\n11   \u03b8 9 * = ?\n12   \u03c8 1 \u03c4 6 \u03b7\n13   9 4 \u03c8 \u03c7 \u03b2\n14   % + \u03bd 2 \u03c9\n15   \u03b3 / 1 \u03c4 \u03b9'
        },
        {
          name: 'exhibit 14-B — symbol census',
          body: 'total positions                75\ndistinct symbols               44\nmost frequent symbol            2 occurrences  (2.7%)\nsymbols occurring twice        31\nsymbols occurring once         13\n\nfor comparison, English prose of 75 letters:\n  E  ~12.7%   (about 10 occurrences)\n  T   ~9.1%   (about 7)\n  A   ~8.2%   (about 6)\n  and roughly 20-22 distinct letters in total'
        }
      ],
      prompt: 'Name the cipher family',
      placeholder: 'two words',
      answerHashes: [
        '682452e448290491f41fb7e6f0d9835844d0051c48a9adce7441723b88124d07',
        '892a762f846275d2a47d2ce0520ddb82567581c626ecd1e3886afaaa76cdeb15',
        '281fdc38c87c4b472ea345631c10ff0607638815fcdc64e53f8cc783b1bd8e7c',
        '97f6d4a313f293bcba6d46c7320c28e85d660522db2fb7c39e859024601e0071'
      ],
      hints: [
        { cost: 25, text: 'Start with the count, not the symbols. How many distinct symbols are there, and how many letters are there in the alphabet the message is presumably written in?' },
        { cost: 25, text: 'Forty-four distinct symbols for twenty-six letters means more than one symbol can stand for the same letter. That is what flattens the frequency table to a maximum of 2.7% where E alone should be near 13%. The family is named for those duplicate symbols.' }
      ],
      explain: `<p><strong>Homophonic substitution.</strong> Forty-four symbols cannot be a one-to-one mapping onto a 26-letter alphabet, and the flat frequency profile is the signature: the designer assigned several symbols to each common letter and cycled through them, so that no symbol appears often enough to be identified by frequency.</p>
<p>This is the first and most useful thing classification buys you: it tells you which attacks are wasted. Single-symbol frequency analysis is dead here. Contact analysis (which symbols neighbour which), doubled-letter patterns and cribs are not.</p>
<p>The Zodiac's Z408, sent in 1969 and solved within a week by Donald and Bettye Harden, used 54 symbols for 408 characters. The Z340 used about 63 for 340 — a tighter ratio, which is part of why it held out for half a century.</p>`
    },
    {
      id: 's2',
      title: 'Gate two — read the earlier analyst\'s key',
      points: 100,
      brief: `<p>The key in the case file is correct. Before you use it, understand how it was built — the allocation tells you what the designer was defending against.</p>`,
      artifacts: [
        {
          name: 'exhibit 14-C — recovered key (letter : symbols assigned to it)',
          body: 'A : \u03c6 \u03c7\nB : + -\nC : ?\nD : \u03b9 \u03ba \u03bb\nE : 0 1 2 3 4 5\nF : &\nG : =\nH : \u03b6 \u03b7 \u03b8\nI : \u03b2 \u03b3 \u03b4 \u03b5\nK : \u03c3 \u03c4\nL : \u03c8 \u03c9\nM : %\nN : \u03c0 \u03c1\nO : * /\nR : \u03bc \u03bd \u03be\nS : ~\nT : 6 7 8 9 \u03b1\nU : #\nV : ^\nY : @'
        }
      ],
      prompt: 'How many distinct symbols carry the letter E?',
      placeholder: 'a number',
      answerHashes: [
        'e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683',
        '44778d82365e4af681c40d5f0eef5cf6f5899d3f0ac335050a7ed6779cf3f674'
      ],
      hints: [
        { cost: 20, text: "Count the entries on E's row, then compare that count with T's row and with the rows that have only one symbol. The pattern across the whole table is the point of this gate." }
      ],
      explain: `<p><strong>Six.</strong> E gets six symbols, T gets five, I and R and D and H get three or four, and the rare letters — C, F, G, M, S, U, V, Y — get one each.</p>
<p>That distribution is not arbitrary. The message contains eleven E's; spread over six symbols, no single symbol carries more than two. The designer allocated homophones in proportion to letter frequency precisely so that the resulting symbol frequencies would come out flat, which is what you measured in gate one. Z340's key was constructed on the same principle.</p>
<p>The defensive reading: a homophonic key leaks its own structure. The size of each row in a recovered key tells you the frequency rank of the letter it serves, which is why partial recoveries tend to cascade.</p>`
    },
    {
      id: 's3',
      title: 'Gate three — why the key produces nonsense',
      points: 200,
      brief: `<p>Apply the key to the grid and you get the letter grid below. Read it left to right, row by row, and it is gibberish — which is where the earlier analyst stopped.</p>
<p>One fact from elsewhere in the file: an already-solved note by the same writer, found in the same storage unit, opens with the word <code>THEY</code>. Assume this one does too. The first letter of the grid is already T.</p>`,
      artifacts: [
        {
          name: 'exhibit 14-D — key applied, read by rows',
          body: ' 1   T G B V F\n 2   O H E A E\n 3   D R E R R\n 4   U I E Y B\n 5   U I T A T\n 6   H R T T S\n 7   K I N D H\n 8   E T N E I\n 9   D N H K D\n10   A N I E T\n11   H T O G C\n12   L E K T H\n13   T E L A I\n14   M B R E L\n15   I O E K D'
        },
        {
          name: "margin note, previous analyst, 2019",
          body: 'Key verified against the census three times. Applied it. Output is not English\nin any reading I tried (rows, columns, reversed, boustrophedon). Either the key\nis wrong or the sheet is a hoax. Recommend no further work.'
        }
      ],
      prompt: 'The second word of the message',
      placeholder: 'one word',
      answerHashes: ['dc2fc19d8fce376c47641cf15f823a03ad10f2dc7da3f43230551f50706914f5'],
      hints: [
        { cost: 40, text: 'T is at row 1, column 1. If the message begins THEY, find an H, then an E, then a Y, each one step away from the last in the same direction. Try one row down and one column right.' },
        { cost: 40, text: 'Read down-and-right, wrapping from column 5 back to column 1: (1,1) (2,2) (3,3) (4,4) (5,5) (6,1) (7,2) … Fifteen cells brings you back to column 1, and that pass spells THEYTHINK. Then start a second pass from column 2.' }
      ],
      explain: `<p><strong>THINK.</strong> The substitution was never the problem. The plaintext was written into the grid along wrapping diagonals and then read off by rows, so a correct key over a transposed text produces exactly what the earlier analyst saw: letter-frequency-plausible nonsense.</p>
<p>Following the diagonal from (1,1) — down one row, right one column, wrapping at the fifth column — gives T, H, E, Y, T, H, I, N, K over fifteen cells, at which point the path returns to column 1 and the next pass starts from column 2. Five passes of fifteen cells cover all seventy-five positions exactly once.</p>
<p>This is the Z340's structure and the reason it survived 51 years of attack. Solvers had the right cipher family and, in several cases, substantially correct partial keys; the output still looked wrong, so the keys were discarded. The 2020 solution came from attacking both layers at once — Sam Blake generated on the order of 650,000 transposition rearrangements and Jarl Van Eycke's AZdecrypt ran homophonic solving against each. A diagonal scheme with period 19 had been flagged by community members, including the user "daikon", as having unusual statistical properties before the full solution landed.</p>
<p>The transferable lesson is about negative results. "I applied this key and it did not read as English" only disproves the key if you are sure about the reading order. Two wrong layers can look identical to one wrong key, and a correct partial result can be thrown away because something downstream of it is still unknown.</p>`
    },
    {
      id: 's4',
      title: 'Gate four — read the whole thing',
      points: 150,
      brief: `<p>Five passes, fifteen cells each, starting from column 1, then column 2, and so on. Write out all seventy-five letters and split them into words.</p>`,
      artifacts: [
        {
          name: 'reading order, for reference',
          body: 'pass 1:  (1,1) (2,2) (3,3) (4,4) (5,5) (6,1) (7,2) (8,3) (9,4) (10,5) (11,1) (12,2) (13,3) (14,4) (15,5)\npass 2:  (1,2) (2,3) (3,4) (4,5) (5,1) (6,2) (7,3) (8,4) (9,5) (10,1) (11,2) (12,3) (13,4) (14,5) (15,1)\npass 3:  (1,3) (2,4) (3,5) (4,1) (5,2) (6,3) (7,4) (8,5) (9,1) (10,2) (11,3) (12,4) (13,5) (14,1) (15,2)\npass 4:  (1,4) (2,5) (3,1) (4,2) (5,3) (6,4) (7,5) (8,1) (9,2) (10,3) (11,4) (12,5) (13,1) (14,2) (15,3)\npass 5:  (1,5) (2,1) (3,2) (4,3) (5,4) (6,5) (7,1) (8,2) (9,3) (10,4) (11,5) (12,1) (13,2) (14,3) (15,4)'
        }
      ],
      prompt: 'The place the writer names',
      placeholder: 'one word',
      answerHashes: ['c9c632d249095c0bed2dccc468669d4c978ec0099b482edd0c198a3434952c18'],
      hints: [
        { cost: 30, text: 'The first thirty-four letters read THEYTHINKTHELEDGERBURNEDAT… and then eight letters of a place name.' }
      ],
      explain: `<p>The full plaintext:</p>
<blockquote><p>THEY THINK THE LEDGER BURNED AT <b>KALIBARU</b> IT DID NOT I MOVED IT THE NIGHT BEFORE ASK THE CLERK</p></blockquote>
<p>Seventy-five letters, no punctuation, no spacing — which is normal for hand ciphers and is itself a small obstacle: you have to segment the output yourself, and a wrong segmentation of a correct decryption can look like a failure.</p>
<p>Notice what you now have and what you do not. You have a claim: the ledger survived and was moved the night before the fire. You do not have a ledger, a clerk's statement, or any evidence that the writer was telling the truth. A solved cipher is testimony, not proof — the writer could have been lying, boasting, or writing fiction.</p>`
    },
    {
      id: 's5',
      title: 'Gate five — what the solution does not tell you',
      points: 180,
      brief: `<p>The decryption is finished. The case is not. Two conclusions are written up below; exactly one of them is supported by what you actually have. Submit its token.</p>`,
      artifacts: [
        {
          name: 'case file — what is known about the key',
          body: 'The symbol key was not unique to one person. Statements taken in 2011 and\n2012 record that the same system was taught to, and used by, at least three\npeople at the warehouse:\n\n  - the ledger clerk (named in the message as a person to "ask")\n  - the warehouse manager\n  - a bookkeeper who left the company in 2010 and whose whereabouts are unknown\n\nThe sheet carries no postmark, no signature and no date. Paper stock and ink\nare consistent with 2009-2012 and with three suppliers used across the port.'
        },
        {
          name: 'draft conclusions',
          body: 'A:  FLAG{the_clerk_wrote_it}\n    The message names the clerk, so the clerk wrote it and therefore moved\n    the ledger. Recommend charging.\n\nB:  FLAG{the_message_is_not_the_author}\n    The message says the ledger was moved. It does not establish who wrote\n    it: the key was shared by at least three people, the sheet is unsigned\n    and undated, and the text refers to the clerk in the third person.\n    Recommend treating the message as a lead and seeking corroboration.'
        }
      ],
      prompt: 'The token of the supported conclusion',
      placeholder: 'FLAG{...}',
      answerHashes: ['e32696d9210b4fa32f50ec175b3d609b5ba9555633c7d91da9824f3bb17cd1f6'],
      hints: [
        { cost: 35, text: 'Read the message again: "ask the clerk". Does a writer normally instruct the reader to ask themselves?' }
      ],
      explain: `<p><strong>B.</strong> The message refers to the clerk in the third person, the key was shared by at least three people, and the sheet is unsigned and undated. Decryption recovered content; it recovered no author.</p>
<p>This is the part of the Zodiac story that gets told least. The Z340 was solved in December 2020 and the FBI's review supported the solution — and the message, <em>I HOPE YOU ARE HAVING LOTS OF FUN IN TRYING TO CATCH ME…</em>, identified nobody. Fifty-one years of cryptanalysis produced a taunt. The case remains open.</p>
<p>The same error has a direct analogue in incident response: attributing an intrusion to a named actor because the tooling, the infrastructure or the working hours match a known profile. Tools are shared, sold, stolen and imitated. What you recovered is what the artefact says; who produced it is a separate question requiring separate evidence, and conflating the two is how both investigations and intelligence assessments go wrong.</p>`
    }
  ],

  debrief: `<h3>What this was</h3>
<p>A homophonic substitution laid over a diagonal transposition, with the substitution key handed to you from the start. The difficulty was never the key — it was the assumption that one layer was all there was, and then the assumption that a solved message answers the question you actually care about.</p>
<h3>The real case</h3>
<p>The Zodiac Killer's 340-character cipher was sent to the <em>San Francisco Chronicle</em> in November 1969 and resisted attack for 51 years. On 5 December 2020 David Oranchak, Sam Blake and Jarl Van Eycke submitted a solution to the FBI, which reviewed and supported it. The breakthrough was treating transposition and substitution together: Blake enumerated roughly 650,000 rearrangements of the 340 symbols and Van Eycke's AZdecrypt solver attacked each one as a homophonic cipher. Their technical write-up is <span class="mono">arXiv:2403.17350</span>. The solved plaintext named no one, and the case is still open.</p>
<h3>What transfers to the job</h3>
<ul>
<li><b>Classify before you attack.</b> Symbol count against alphabet size, and measured frequency against expected frequency, told you in two minutes which attacks were wasted.</li>
<li><b>A negative result is conditional.</b> "This key gives nonsense" assumes you know the reading order. Hold your assumptions where you can see them, and record the ones you have not tested.</li>
<li><b>Cribs beat statistics on short texts.</b> Seventy-five characters is far too few for reliable frequency work; one four-letter crib in a known position broke the whole structure.</li>
<li><b>Content is not attribution.</b> Recovering what an artefact says is a different task from establishing who made it, and finishing the first does not start the second.</li>
</ul>
<h3>Where the line is</h3>
<p>Cold-case material is usually someone's real misfortune. The case here is invented, and the technique is the point. If you work on real historical ciphers — and there are good communities that do — publish the method, not speculation about living people.</p>`
};

/* ============================================================================
   p03 — Dead Drop: three covert channels and one assembly step
   ========================================================================== */

const deadDrop = {
  id: 'p03',
  title: 'Dead Drop',
  kind: 'covert channel forensics',
  difficulty: 'medium',
  estMinutes: 60,
  modules: ['m34', 'm37', 'm38'],
  blurb: 'One insider, one day, three channels that all look like ordinary traffic: a picture on a public board, a stream of DNS lookups that never resolve, and a beacon whose silences carry the message. Recover all three fragments, then work out what order they go in.',
  caseRef: 'Each channel is drawn from a real one. Image steganography on public websites is described in the FBI complaints in the 2010 Illegals Program arrests. DNS-subdomain exfiltration is the SUNBURST backdoor, which encoded victim domain names into queries under avsvmcloud.com using a custom base32 alphabet with reversed byte order, and is also how iodine and dnscat2 work. Timing channels are older than either and still the hardest of the three to detect.',
  brief: `<p>An employee under notice spent their last Thursday moving information out. Nothing they used was malware, nothing triggered a signature, and every byte left over a protocol the organisation needs and allows.</p>
<p>You have the day's telemetry. Three fragments are in there. The fifth gate is the one that actually needs you: the fragments mean nothing until you know the order, and the order is in the evidence, not in the words.</p>`,

  stages: [
    {
      id: 's1',
      title: 'Gate one — find the channel',
      points: 110,
      brief: `<p>Start where the volume is. Below is the day's outbound DNS summarised by registered domain for one workstation. One row is not a workstation resolving names.</p>`,
      artifacts: [
        {
          name: 'DNS summary — host WS-4417, 00:00-23:59',
          body: 'registered domain                  queries  unique labels  avg label  NXDOMAIN\n--------------------------------------------------------------------------------\nwindowsupdate.example                  412              9         11      0.2%\nocsp.digicert.example                  204             12          8      0.0%\nteams.example                          188              6          9      0.0%\ncdn-telemetry-sync.example             186            186         23     99.5%\nfonts.gstatic.example                   96              4         10      0.0%\ngithub.example                          74             11          7      1.4%\nslack.example                           61              8          9      0.0%'
        },
        {
          name: 'note from the network team',
          body: 'cdn-telemetry-sync.example was registered 11 days ago. It is not in our\nvendor inventory. The recursive resolver answered every query it could and\nforwarded the rest; nothing was blocked, because nothing about a DNS query\nfor a name that does not exist is an error.'
        }
      ],
      prompt: 'The registered domain carrying the channel',
      placeholder: 'a domain name',
      answerHashes: [
        '06da24be17717e24d5d1c68463518736567d81c134b6547fa39f51e4bf7d338a',
        'b554322699395340e52eb25214c9334a625893683bcced1d4c80cfb1fd14825f'
      ],
      hints: [
        { cost: 25, text: 'Compare the queries column with the unique labels column. A workstation resolving real names asks for the same few names repeatedly, so unique labels stay far below total queries. One row has exactly as many unique labels as queries.' },
        { cost: 25, text: 'Every query a different name, labels twice as long as anything else, and 99.5% of answers NXDOMAIN. The answers were never the point — the query itself is the payload, and the resolver is the carrier.' }
      ],
      explain: `<p><strong>cdn-telemetry-sync.example.</strong> Three signals, each weak alone and conclusive together: one unique label per query (186/186), labels roughly twice the length of normal hostnames, and essentially every answer NXDOMAIN.</p>
<p>The mechanism is that the query itself carries the data. The client encodes bytes into the subdomain, the recursive resolver dutifully forwards it to the authoritative server for that zone — which the attacker controls — and whether an answer comes back is irrelevant. This is why DNS is the exfiltration path of choice in segmented networks: the workstation never talks to the internet directly, and the egress control that stops everything else has an exception for the resolver.</p>
<p>SUNBURST did this at scale. The SolarWinds backdoor encoded the victim's internal domain name into subdomains of avsvmcloud.com, using a custom base32 alphabet (<span class="mono">ph2eifo3n5utg1j8d94qrvbmk0sal76c</span>) with a reversed byte order, and Netresec later built a decoder that recovered victims' internal domain names from published query logs. Detection for this family is statistical, not signature-based: label length, label entropy, unique-label ratio, NXDOMAIN rate and query volume per domain per host.</p>`
    },
    {
      id: 's2',
      title: 'Gate two — decode the labels',
      points: 140,
      brief: `<p>Four consecutive queries from the 11:02 burst. The sequence prefix is the sender's, not part of the payload.</p>`,
      artifacts: [
        {
          name: 'DNS queries, 11:02:14 - 11:03:36 (host WS-4417)',
          body: '11:02:14  A  s014241472054574f204953.cdn-telemetry-sync.example   NXDOMAIN\n11:02:41  A  s0220524541445920544845.cdn-telemetry-sync.example   NXDOMAIN\n11:03:09  A  s03204e4557204b45592049.cdn-telemetry-sync.example   NXDOMAIN\n11:03:36  A  s0453204d4552494449414e.cdn-telemetry-sync.example   NXDOMAIN'
        }
      ],
      prompt: 'The key word the reassembled message names',
      placeholder: 'one word',
      answerHashes: ['b6c4ac412ac8822355239dd717c11ca5b07373e4db550d0423c1b6aeceef8493'],
      hints: [
        { cost: 30, text: 'Strip s01, s02, s03, s04 — that is the reassembly order, and it is there because UDP gives no ordering guarantee. Concatenate the remainder in sequence. The characters are only 0-9 and a-f.' },
        { cost: 30, text: "Hex, two characters per byte. Console: s.match(/../g).map(h=>String.fromCharCode(parseInt(h,16))).join('')" }
      ],
      explain: `<p>Concatenated and hex-decoded: <em>"BAG TWO IS READY THE NEW KEY IS MERIDIAN"</em>. The answer is <strong>MERIDIAN</strong>.</p>
<p>Two practical notes. The sequence prefix exists because DNS runs over UDP and queries can arrive out of order or not at all, so any tunnel that carries more than one packet's worth of data has to number its fragments — which is itself a detection opportunity, since ordinary hostnames do not come in numbered series.</p>
<p>Hex is used here because it is readable by hand. Real tunnels usually prefer base32: DNS labels are limited to 63 characters and are case-insensitive, so base32's 32-character alphabet survives the normalisation that would destroy base64's mixed case. The cost is density — base32 carries 5 bits per character against hex's 4 and base64's 6 — which is why a domain under a tunnel shows high query volume as well as long labels.</p>`
    },
    {
      id: 's3',
      title: 'Gate three — the picture on the public board',
      points: 150,
      brief: `<p>The same workstation uploaded one PNG to a public photo board at 08:51. Nothing in the image looks unusual and its size is consistent with its dimensions. The first sixteen pixels of the top row are below.</p>`,
      artifacts: [
        {
          name: 'pixel dump — sunset.png, row 0, pixels 0-15',
          body: '(0,0)   R=46  G=177  B=228\n(1,0)   R=204  G=118  B=194\n(2,0)   R=206  G=173  B=62\n(3,0)   R=139  G=88  B=49\n(4,0)   R=134  G=66  B=231\n(5,0)   R=144  G=74  B=95\n(6,0)   R=90  G=80  B=86\n(7,0)   R=114  G=171  B=66\n(8,0)   R=190  G=191  B=226\n(9,0)   R=130  G=119  B=233\n(10,0)  R=71  G=97  B=182\n(11,0)  R=231  G=172  B=87\n(12,0)  R=112  G=61  B=122\n(13,0)  R=157  G=108  B=83\n(14,0)  R=120  G=151  B=162\n(15,0)  R=116  G=89  B=184'
        },
        {
          name: 'note from the analyst who pulled it',
          body: 'PNG, lossless. No EXIF comment, no appended data after IEND, no odd chunks.\nThe histogram is unremarkable. Whatever is in here is in the pixel values\nthemselves, and changing a pixel value by one is not visible to anyone.'
        }
      ],
      prompt: 'The six-letter word in the pixel data',
      placeholder: 'one word',
      answerHashes: ['5978e3fdcd5c9aaa3bb5eab7e7f010d25200c25efcb526944e155cf87eedfc9c'],
      hints: [
        { cost: 30, text: 'Take the lowest bit of every channel value in order — R, G, B, then the next pixel. Odd is 1, even is 0. Sixteen pixels give you 48 bits.' },
        { cost: 30, text: "Eight bits per character, most significant bit first. 01000001 is 65, which is A. Console: vals.map(v=>v&1).join('').match(/.{8}/g).map(b=>String.fromCharCode(parseInt(b,2))).join('')" }
      ],
      explain: `<p>The low bits read <code>01000001 01010010 01000010 01001111 01010101 01010010</code> — 65, 82, 66, 79, 85, 82 — <strong>ARBOUR</strong>.</p>
<p>Least-significant-bit steganography changes each channel by at most one step out of 256. It is invisible, it costs nothing, and in a lossless format it survives intact. Its weaknesses are that it is fragile (any JPEG re-encode, resize or palette change destroys it, which is why the carrier here is a PNG) and that it is statistically detectable in quantity: a clean photograph's low bits are correlated with their neighbours, while payload bits are not, so chi-square and RS analysis pick up large payloads. Six characters in sixteen pixels would not trip any of that — which is the real lesson about small, patient channels.</p>
<p>This is close to what the FBI complaints in the June 2010 Illegals Program arrests described: agents were supplied with steganography software by Moscow Centre and used it to embed text in images posted to publicly available websites, so that neither party ever contacted the other directly. A dead drop with no drop site.</p>`
    },
    {
      id: 's4',
      title: 'Gate four — the message in the silences',
      points: 180,
      brief: `<p>From 13:45 the workstation checked in to an allowed analytics endpoint. Every request was legitimate, correctly authenticated, and carried nothing unusual. Twenty-six check-ins, twenty-five gaps.</p>`,
      artifacts: [
        {
          name: 'check-in times — WS-4417 to metrics.example (allowed), 13:45-14:08',
          body: '13:45:00   (first)\n13:46:33   +93s\n13:47:03   +30s\n13:47:46   +43s\n13:48:20   +34s\n13:49:49   +89s\n13:50:28   +39s\n13:50:57   +29s\n13:51:37   +40s\n13:52:23   +46s\n13:52:52   +29s\n13:54:20   +88s\n13:54:55   +35s\n13:56:27   +92s\n13:57:11   +44s\n13:58:35   +84s\n13:59:07   +32s\n13:59:37   +30s\n14:01:07   +90s\n14:01:51   +44s\n14:02:37   +46s\n14:03:10   +33s\n14:04:38   +88s\n14:06:09   +91s\n14:06:42   +33s\n14:08:06   +84s'
        },
        {
          name: 'what the requests contained',
          body: 'All 26 requests: POST /v1/metrics, 412 bytes, HTTP 200, valid session cookie,\nbody is a well-formed metrics document with plausible values. Payload\ninspection finds nothing. The endpoint is on the allow-list and is used by\nevery workstation in the estate.'
        }
      ],
      prompt: 'The five-letter word the gaps carry',
      placeholder: 'one word',
      answerHashes: ['092cda390b47416151199357c71b71d07dbc1fc70a57399d2c91fe246691112c'],
      hints: [
        { cost: 35, text: 'Sort the twenty-five gaps. They do not spread out — they cluster in two groups, one from 29 to 46 seconds and one from 84 to 93. Two clusters, two symbols.' },
        { cost: 35, text: 'Long gap = 1, short gap = 0, in order. Twenty-five bits, five bits per letter, A=00000 up to Z=11001. The first five bits are 10001.' }
      ],
      explain: `<p>Mapping long (≥60s) to 1 and short to 0 gives <code>10001 00000 10101 00100 01101</code> = 17, 0, 21, 4, 13 = <strong>RAVEN</strong>.</p>
<p>Nothing left this channel except time. The requests are genuine, the payloads are genuine, the destination is approved, and a proxy that inspects every byte of every request sees nothing — because the information is not in the bytes, it is in when they arrive.</p>
<p>The cost is bandwidth: twenty-five bits in twenty-three minutes is about 0.018 bits per second. You would not exfiltrate a database this way. You would move a key, a one-time code, or a go/no-go signal — which is exactly the kind of thing worth moving.</p>
<p>Detection has to be statistical and it has to look at the right thing. Ordinary beaconing jitter is unimodal: a 60-second interval with ±20% jitter produces gaps spread smoothly around 60. These gaps are bimodal, with nothing at all between 46 and 84 seconds, and that bimodality is the artefact — not the interval, not the payload, not the destination. The same reasoning applies to packet sizes, to which of two endpoints is chosen per request, and to whether an optional header is present.</p>`
    },
    {
      id: 's5',
      title: 'Gate five — assemble it',
      points: 170,
      brief: `<p>You have three fragments and a passphrase made of them. The order is not alphabetical and it is not the order you solved them in. It is in the timeline.</p>`,
      artifacts: [
        {
          name: 'timeline — first appearance of each channel',
          body: '08:47   EXIF DateTimeOriginal on sunset.png\n08:51   sunset.png uploaded to the public photo board\n11:02   first query to cdn-telemetry-sync.example\n13:45   first check-in in the 26-request series to metrics.example\n17:22   workstation WS-4417 powered off; employee badge-out 17:29'
        },
        {
          name: 'format',
          body: 'FLAG{word_word_word}   — lowercase, underscores between the three fragments,\nin the order their channels first appear in the timeline.'
        }
      ],
      prompt: 'The assembled flag',
      placeholder: 'FLAG{...}',
      answerHashes: ['9efd90c98c4328ab8aae3cee20e3dab5561989e9b88926f9f05549b90c3d6564'],
      hints: [
        { cost: 25, text: 'Upload at 08:51, DNS at 11:02, beacon at 13:45. Match each time to the fragment you recovered from that channel.' }
      ],
      explain: `<p><code>FLAG{arbour_meridian_raven}</code> — the image channel first (08:51), then DNS (11:02), then the timing channel (13:45).</p>
<p>The assembly step is the part people skip. Each fragment was recoverable by a different specialist — a forensics analyst on the image, a network analyst on DNS, a detection engineer on the beacon — and in most organisations those three findings land in three different queues, on three different days, each one individually too small to escalate. Nothing in any single channel is conclusive. The timeline is what makes them one incident rather than three curiosities.</p>
<p>It is also worth being honest about detection. Of the three, only the DNS channel would reliably be caught by ordinary tooling. The image needs someone to suspect the upload in the first place; the timing channel needs inter-arrival analysis that most estates do not run. The control that would have mattered most is not a detection at all — it is that a user under notice kept the ability to upload to an arbitrary public site on the day they left.</p>`
    }
  ],

  debrief: `<h3>What this was</h3>
<p>Three covert channels — content hidden in a lossless image, data hidden in DNS query names, and information hidden in the timing of otherwise legitimate requests — plus the correlation step that turns three unremarkable observations into one incident.</p>
<h3>The real cases</h3>
<ul>
<li><b>Image steganography on public sites.</b> The June 2010 Illegals Program arrests: FBI complaints describe SVR-supplied steganography software used to embed text in images posted to publicly available websites, so that handler and agent never communicated directly.</li>
<li><b>DNS as a carrier.</b> SUNBURST encoded victim domain names into subdomains of avsvmcloud.com with a custom base32 alphabet and reversed byte order; Netresec's decoder recovered victims' internal domains from those queries. The same transport is what iodine and dnscat2 implement openly.</li>
<li><b>Timing channels.</b> Studied since the 1970s in the covert-channel literature and still the hardest class to instrument, because the carrier is traffic you have already decided to allow.</li>
</ul>
<h3>What transfers to the job</h3>
<ul>
<li><b>Look at metadata about the traffic, not just the traffic.</b> Unique-label ratio, label length, NXDOMAIN rate and inter-arrival distribution all found things that payload inspection could not.</li>
<li><b>Bimodal is the tell.</b> Real jitter is smooth. Two tight clusters with a gap between them is a decision, and a decision carries information.</li>
<li><b>Low bandwidth is not low risk.</b> A channel carrying 0.018 bits per second is useless for a database and entirely sufficient for a key.</li>
<li><b>Correlate on time.</b> Three weak signals on one host in one day is a stronger finding than any of them alone, and nothing but a timeline will tell you that.</li>
</ul>
<h3>Where the line is</h3>
<p>All three techniques are trivially implementable and all three are illegal to deploy against systems you do not own. Build them in your own lab against your own endpoints if you want to understand the detections; the detections are the part worth learning.</p>`
};

export const puzzles = [liberSilens, kalibaruLedger, deadDrop];
export function puzzleById(id) { return puzzles.find(p => p.id === id); }
