export default {
  id: 'm38',
  title: 'Digital forensics',
  intro: 'Forensics is reconstructing what happened from what is left, in a way that holds up. The discipline is mostly about order of operations and about knowing what each artefact can and cannot prove.',
  lessons: [
    {
      id: 'l1',
      title: 'Order of volatility and evidence handling',
      html: `
<h2>Order of volatility and evidence handling</h2>
<p>Evidence disappears at different rates, and the order you collect in determines what you still have. This is the single most consequential piece of forensic knowledge, because the mistakes are irreversible.</p>

<h3>The order, most volatile first</h3>
<ol>
<li><b>CPU registers and cache</b> — gone immediately, and almost never collected.</li>
<li><b>Memory</b> — gone on power loss or reboot. Contains running processes, network connections, decrypted data, injected code, and credentials. The most valuable volatile source by a wide margin.</li>
<li><b>Network state</b> — active connections and routing, gone on disconnect.</li>
<li><b>Running processes and open files</b> — gone on shutdown.</li>
<li><b>Temporary filesystem data</b> — may be cleared on reboot.</li>
<li><b>Disk</b> — persists, though the attacker may delete and free space is overwritten over time.</li>
<li><b>Remote logs</b> — persist as long as retention allows, which is module 30's argument.</li>
<li><b>Archives and backups</b> — the most durable, and frequently the only record of a past state.</li>
</ol>

<div class="callout bad">
<h4>The two irreversible mistakes</h4>
<p><b>Rebooting.</b> It destroys memory, active connections and running process state in one action. If a responder's instinct is to reboot a suspicious machine, memory evidence is gone before anyone decides whether it mattered. Module 12 put this at the top of the runbook for exactly this reason.</p>
<p><b>Working on the original.</b> Every action on a live system changes it: files are accessed, timestamps update, logs are written, memory shifts. Analysis happens on a copy; the original is preserved.</p>
<p>Both mistakes are made under pressure by competent people, which is why they belong in a procedure rather than in judgement.</p>
</div>

<h3>Handling that holds up</h3>
<ul>
<li><b>Write blocking</b> when imaging a disk, so the acquisition cannot modify the source.</li>
<li><b>Hash before and after</b> acquisition, and record both. Matching hashes establish that the image is a faithful copy and has not changed since.</li>
<li><b>Chain of custody</b> — who had the evidence, when, and what they did with it, recorded contemporaneously. A gap in the record is a gap in the evidence's weight.</li>
<li><b>Contemporaneous notes.</b> What you did, when, why, and what you observed — written as you go, not reconstructed afterwards. This is also simply good analysis: a reconstruction is a memory, and memories reorder themselves.</li>
<li><b>Document the deviation.</b> Where operational necessity forced a shortcut — a host rebooted before you arrived, a copy taken without a write blocker — record it rather than concealing it. Evidence with a documented limitation is usable; evidence with a concealed one is not.</li>
</ul>
<p>How rigorous to be is a judgement about where the output goes. An internal incident review needs sound method and good notes. Anything that may reach a court, an insurer, a regulator or an employment tribunal needs full chain of custody from the first action — and you rarely know at the outset which you are in, which argues for the stricter default.</p>
`
    },
    {
      id: 'l2',
      title: 'Memory and disk, and what each answers',
      html: `
<h2>Memory and disk, and what each answers</h2>

<h3>Memory analysis</h3>
<p>Memory answers questions disk cannot, because it holds the state of a running system:</p>
<ul>
<li><b>Processes that exist in memory and not on disk</b> — the entire category of in-memory execution from module 33.</li>
<li><b>Injected code</b> in otherwise legitimate processes.</li>
<li><b>Network connections</b> as they were, including to destinations no log recorded.</li>
<li><b>Decrypted content,</b> because data a process is using is plaintext in memory regardless of how it is stored.</li>
<li><b>Credentials and keys,</b> which processes that authenticate must hold.</li>
<li><b>Command history and console buffers,</b> which frequently contain exactly what the operator typed.</li>
<li><b>Unpacked code,</b> which is why memory is where a packed sample becomes readable.</li>
</ul>
<p>Acquisition must happen before the machine is powered off or rebooted, and the act of acquiring changes memory slightly — which is unavoidable and should be noted rather than worried about.</p>

<div class="callout">
<h4>Memory is where hands-on-keyboard activity is visible</h4>
<p>If an operator was interactively working on a host, the console buffers and command history in memory are frequently the clearest record of what they did — clearer than any log, because the log records what the system executed and memory records what was typed, including the typos, the failed attempts and the commands that errored.</p>
<p>That texture is also how you distinguish an interactive human from automated tooling, which changes your assessment of what kind of intrusion you are dealing with.</p>
</div>

<h3>Disk artefacts</h3>
<p>Disk answers what happened over time, and the valuable artefacts are mostly side effects of normal operation rather than things anyone intended as evidence:</p>
<ul>
<li><b>Filesystem timestamps</b> — creation, modification, access and metadata-change times. Note that these can be manipulated, and that inconsistency <i>between</i> the sets is itself an indicator.</li>
<li><b>Deleted file remnants,</b> recoverable until the space is reused.</li>
<li><b>Execution artefacts</b> — the operating system records what has been run, for performance reasons, in several places. These frequently survive deletion of the program itself.</li>
<li><b>Shell and command history files.</b></li>
<li><b>Browser history, cache and downloads,</b> which establish what was retrieved and when.</li>
<li><b>Scheduled tasks, services and autostart configuration</b> — module 36's persistence hunt, applied to one host.</li>
<li><b>Event logs,</b> if they were not cleared and were not only local.</li>
<li><b>Shadow copies and snapshots,</b> which may contain a previous state the attacker did not consider.</li>
</ul>

<div class="callout warn">
<h4>Anti-forensics, and what it leaves</h4>
<p>Attackers delete logs, wipe files, alter timestamps and clear history. Each of these is itself an artefact:</p>
<ul>
<li>A cleared event log leaves an event recording that it was cleared.</li>
<li>Timestamp manipulation produces inconsistencies between timestamp sets and between filesystem and application records.</li>
<li>Securely deleted files leave structural traces in filesystem metadata.</li>
<li>A gap in otherwise continuous logging is a finding in its own right.</li>
</ul>
<p>The general principle: <b>absence where there should be presence is evidence.</b> A host with no shell history, no execution artefacts and a recently cleared log is not a clean host; it is a host where someone tidied up, and the tidiness is the finding.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Timeline analysis and the investigative question',
      html: `
<h2>Timeline analysis and the investigative question</h2>

<h3>The timeline is the output</h3>
<p>Individual artefacts are fragments. The timeline — every event from every source in chronological order — is what turns them into a narrative, and building one is the central forensic activity.</p>
<p>A combined timeline draws from filesystem metadata, event logs, application logs, browser history, execution artefacts, network records and memory artefacts, normalised to one timezone. Module 30's time discipline exists for this moment: an investigation across sources with unreconciled clocks produces a sequence that is confidently wrong.</p>

<div class="callout">
<h4>Pivoting, which is how an investigation actually proceeds</h4>
<p>You rarely start with a timeline. You start with one fact — an alert, a file, a login — and pivot:</p>
<ol>
<li>From a <b>file</b>: when was it created, what created it, what did it execute, what else arrived at the same time?</li>
<li>From a <b>time</b>: what else happened in that window, across every source?</li>
<li>From an <b>account</b>: where else did it authenticate, and when did its behaviour change?</li>
<li>From a <b>host</b>: what did it connect to, and what connected to it?</li>
<li>From a <b>network destination</b>: which other hosts contacted it?</li>
</ol>
<p>Each pivot produces new facts to pivot from. This is the Diamond Model from module 35 applied at the host level, and it is why the four lists from module 14 — hosts, services, identities, third parties — have a defensive analogue: an investigation maintains the same lists and adds to them as it goes.</p>
</div>

<h3>Establishing the two things that matter</h3>
<p>Every investigation eventually has to answer two questions, and both are harder than they sound:</p>
<p><b>Patient zero and the initial access route.</b> How did they get in? Without this, remediation closes the symptoms and leaves the route open, and reinfection follows. This is also the question most often left unanswered, because the earliest evidence is the most likely to have aged out of retention.</p>
<p><b>Scope.</b> Which systems, which accounts, which data. This drives every decision that follows — containment, notification, recovery sequencing. Module 1 established why: without reliable evidence you cannot bound the incident, so disclosure must assume the worst case.</p>

<div class="callout warn">
<h4>Writing findings with appropriate confidence</h4>
<p>Forensic conclusions carry consequences — for notification, for insurance, sometimes for individuals' employment. State them with the confidence the evidence supports and no more:</p>
<ul>
<li><b>Observed:</b> "The file was created at 02:14 on 3 November." A fact from an artefact.</li>
<li><b>Assessed:</b> "We assess the account was used by an unauthorised party, with high confidence, because of the authentication source and the subsequent activity." An inference with its basis stated.</li>
<li><b>Unknown:</b> "We could not establish whether the data was exfiltrated, because egress logging was not retained for that period." Saying this plainly is the professional answer.</li>
</ul>
<p>The third category is the one people are reluctant to write, and it is the most important. An investigation that converts an unknown into an implied certainty, in either direction, will mislead the decision it feeds — and the decision may be whether to notify several hundred thousand people.</p>
</div>

<h3>Cloud and the limits of this module</h3>
<p>Much of the above assumes a host you can image. In cloud environments:</p>
<ul>
<li>Instances are ephemeral, so the evidence may be gone before anyone looks — snapshot before terminating, and make that a procedural requirement.</li>
<li>Memory acquisition from a managed service is frequently impossible.</li>
<li>The control plane audit log replaces much of what host forensics provided, which is why module 12 ranked it as it did.</li>
<li>Identity provider logs become the primary source for establishing scope, since movement is API calls rather than host activity.</li>
</ul>
<p>Module 41 covers cloud and identity incident response as its own subject for exactly this reason: the artefacts, the acquisition methods and the containment actions are all different.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm38q1', type: 'order',
        stem: 'Put these evidence sources in order of volatility, most volatile first.',
        items: [
          'Memory — running processes, connections, decrypted data, credentials',
          'Network state — active connections and routing',
          'Running processes and open files',
          'Disk contents',
          'Remote logs, within their retention period',
          'Archives and backups'
        ],
        explain: 'Collection order follows volatility. Rebooting destroys the top three in one action.'
      },
      {
        id: 'm38q2', type: 'mcq',
        stem: 'Why is rebooting a suspicious machine an irreversible mistake?',
        options: [
          { t: 'It destroys memory, active connections and running process state before anyone decides whether they mattered', correct: true, why: 'Module 12 put this at the top of the runbook because the instinct to reboot is strongest under pressure.' },
          { t: 'It alerts the attacker that they have been detected', why: 'Possible and secondary to the evidence loss.' },
          { t: 'It may trigger malware persistence that only activates at boot', why: 'A real consideration and not the primary reason.' },
          { t: 'It invalidates the disk image hash', why: 'Disk hashing is unaffected by a reboot.' }
        ],
        explain: 'Working on the original rather than a copy is the second irreversible mistake, for the same reason: every action changes the system.'
      },
      {
        id: 'm38q3', type: 'multi',
        stem: 'What does memory analysis reveal that disk analysis cannot? Select all that apply.',
        options: [
          { t: 'Processes that exist in memory and never touched disk', correct: true, why: 'The entire in-memory execution category from module 33.' },
          { t: 'Decrypted content, because data in use is plaintext regardless of how it is stored', correct: true, why: 'Also credentials and keys, which authenticating processes must hold.' },
          { t: 'Console buffers and command history showing what an operator actually typed', correct: true, why: 'Including typos and failed attempts, which is how interactive humans are distinguished from automated tooling.' },
          { t: 'The complete history of file modifications over the preceding months', why: 'That is filesystem metadata on disk. Memory holds current state.' }
        ],
        explain: 'Memory is also where a packed sample becomes readable, because it must unpack itself to run.'
      },
      {
        id: 'm38q4', type: 'mcq',
        stem: 'A host has no shell history, no execution artefacts and a recently cleared event log. What is the correct interpretation?',
        options: [
          { t: 'Someone tidied up, and the tidiness is itself the finding — absence where there should be presence is evidence', correct: true, why: 'A cleared log leaves an event recording the clearing; a gap in continuous logging is a finding in its own right.' },
          { t: 'The host is clean and can be returned to service', why: 'The opposite inference. A normally-used host accumulates these artefacts.' },
          { t: 'The forensic tooling failed to parse the artefacts', why: 'Worth checking and not the first hypothesis given all three are absent together.' },
          { t: 'The host was recently rebuilt, so no history exists', why: 'A legitimate explanation that must be verified against the build record rather than assumed.' }
        ],
        explain: 'Anti-forensic activity leaves its own traces: timestamp inconsistencies, structural remnants of secure deletion, and log-clearing events.'
      },
      {
        id: 'm38q5', type: 'mcq',
        stem: 'Why does timeline analysis depend on module 30\'s time discipline?',
        options: [
          { t: 'An investigation combining sources with unreconciled clocks produces a sequence that is confidently wrong', correct: true, why: 'The timeline is the forensic output; a wrong ordering produces a wrong narrative that nobody can see is wrong.' },
          { t: 'Because timeline tools require timestamps in a specific format', why: 'A tooling detail rather than the analytic risk.' },
          { t: 'Because clock drift prevents hash verification of the image', why: 'Hashing is independent of time.' },
          { t: 'Because log retention is calculated from timestamps', why: 'True and not the reason a timeline needs reconciled clocks.' }
        ],
        explain: 'Normalise to one timezone, preserve the original, and record clock skew where observed — skew is itself a finding.'
      },
      {
        id: 'm38q6', type: 'mcq',
        stem: 'Which investigative question is most often left unanswered, and what follows if it is?',
        options: [
          { t: 'The initial access route — and without it, remediation closes the symptoms while leaving the route open, so reinfection follows', correct: true, why: 'It is most often unanswered because the earliest evidence is the most likely to have aged out of retention.' },
          { t: 'The identity of the threat actor — without which attribution is impossible', why: 'Attribution rarely changes remediation.' },
          { t: 'The exact financial loss — without which insurance cannot be claimed', why: 'A commercial question downstream of the technical investigation.' },
          { t: 'The malware family — without which detection cannot be written', why: 'Behavioural detections can be written without naming a family.' }
        ],
        explain: 'Scope is the other question that matters, because it drives containment, notification and recovery sequencing.'
      },
      {
        id: 'm38q7', type: 'fill',
        stem: 'What device prevents an acquisition from modifying the source disk?',
        accept: ['write\\s*block', 'write[\\s-]*blocker', 'hardware\\s*write'],
        answerShown: 'A write blocker',
        placeholder: 'two words',
        explain: 'Hash before and after acquisition, and record both, so the image is demonstrably faithful and unchanged.'
      },
      {
        id: 'm38q8', type: 'mcq',
        stem: 'Which category of forensic finding are analysts most reluctant to write, and why does it matter most?',
        options: [
          { t: 'Unknown — "we could not establish whether the data was exfiltrated, because egress logging was not retained" ', correct: true, why: 'Converting an unknown into an implied certainty in either direction misleads the decision it feeds, which may be whether to notify hundreds of thousands of people.' },
          { t: 'Observed — direct facts from artefacts', why: 'The easiest category to write and the least contested.' },
          { t: 'Assessed — inferences with confidence stated', why: 'Routine in forensic reporting when the basis is given.' },
          { t: 'Attribution to a named threat group', why: 'Frequently overstated rather than avoided.' }
        ],
        explain: 'State observations as observations, assessments with their basis and confidence, and unknowns plainly as unknowns.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: acquire, timeline and report on your own machine',
    html: `
<p>All of this is performed on a lab virtual machine you own, with a snapshot taken first. Forensic activity on a machine you do not own is unauthorised access regardless of intent.</p>

<h3>Part 1 — Create the ground truth</h3>
<p>On a lab VM, perform a sequence of actions and write down exactly what you did and when: download a file, run it, create a scheduled task, authenticate to another host, delete the file, clear a log.</p>
<p>That written record is your ground truth. Everything the investigation produces can be graded against it, which is the only way to know whether your method works.</p>

<h3>Part 2 — Acquire in the right order</h3>
<p>Without rebooting: capture memory first, then the running process and network state, then image the disk. Hash each acquisition and record the hashes.</p>
<p>Note how long each step took and what you had to look up. That is the procedure you would write for a runbook, measured rather than imagined.</p>

<h3>Part 3 — Analyse memory</h3>
<p>From the memory capture, enumerate the processes, their command lines, their network connections, and any console or command history present.</p>
<p>Then compare against your ground truth. What did memory reveal that you would not have found on disk? What did it miss?</p>

<h3>Part 4 — Build the timeline</h3>
<p>Combine filesystem timestamps, event logs, execution artefacts, shell history and browser data into one chronological timeline, normalised to UTC.</p>
<p>Then reconstruct what happened from the timeline alone, without consulting your ground truth. Compare afterwards and note every step you got wrong, missed, or ordered incorrectly.</p>
<p>The mistakes are the lesson. Most people find they can reconstruct the sequence and not the intent, and that the deleted file is harder to account for than expected.</p>

<h3>Part 5 — Find the anti-forensics</h3>
<p>You cleared a log in part 1. Find the evidence that it was cleared. Then look for traces of the file you deleted, in execution artefacts and filesystem metadata.</p>
<p>This is the practical form of "absence where there should be presence is evidence", and finding it once makes it a habit.</p>

<h3>Part 6 — Write the report with three confidence levels</h3>
<p>Produce findings separated into observed, assessed with confidence and basis, and unknown with the reason.</p>
<p>Force yourself to populate the unknown category honestly — there will be things your evidence genuinely does not establish. Writing them as unknowns, rather than quietly omitting them, is the professional habit this module exists to build.</p>
`
  }
};
