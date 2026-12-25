export default {
  id: 'm42',
  title: 'Purple teaming',
  intro: 'Generating adversary behaviour deliberately, with both teams in the room, to find out what you would actually have detected. It is the only way to measure recall.',
  lessons: [
    {
      id: 'l1',
      title: 'Why purple teaming exists',
      html: `
<h2>Why purple teaming exists</h2>
<p>Module 32 established the problem: precision is measurable from the alerts a rule produced, and <b>recall is not measurable at all</b>, because you cannot know how many instances of a behaviour occurred undetected.</p>
<p>Purple teaming is the answer. Generate the behaviour deliberately, under controlled conditions, and observe whether the detection fires. The denominator becomes known, so recall becomes measurable — for that behaviour, in that environment, on that date.</p>

<h3>How it differs from a red team</h3>
<table>
<thead><tr><th></th><th>Red team</th><th>Purple team</th></tr></thead>
<tbody>
<tr><td>Objective</td><td>Reach a goal without being caught</td><td>Find out what is detected</td></tr>
<tr><td>Knowledge</td><td>Defenders do not know</td><td>Both teams know, and collaborate</td></tr>
<tr><td>Output</td><td>A path, and whether it was noticed</td><td>A per-technique detection result and a fix list</td></tr>
<tr><td>Efficiency</td><td>Low coverage per day</td><td>High — dozens of techniques in a day</td></tr>
<tr><td>Realism</td><td>High</td><td>Lower — no stealth, no full chain</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Why purple teaming usually delivers more</h4>
<p>A red team engagement tests one path. If the team gets in through phishing and reaches the objective, you learn that path was undetected and nothing about the forty techniques they did not use.</p>
<p>A purple team exercise tests many techniques in a day, each with a clear pass or fail, and produces a specific list of detection gaps with the telemetry each needs. Module 13 made the related point: a red team against an organisation with no detection capability produces a report stating that nobody noticed, which was knowable in advance.</p>
<p>The honest sequencing: purple team until your detection library is mature, then red team to test whether it works against an adversary trying to avoid it. Organisations frequently buy them in the opposite order.</p>
</div>

<h3>What a result actually means</h3>
<p>Four outcomes per technique, and the distinction matters:</p>
<ul>
<li><b>Prevented</b> — the action was blocked. Good, and note that prevention also means you learn nothing about detection for that technique.</li>
<li><b>Detected and alerted</b> — telemetry captured it and a rule fired. The target state.</li>
<li><b>Logged but not alerted</b> — the evidence exists and nothing fired. The most common result, and the easiest to fix: the detection is a query away.</li>
<li><b>Not logged</b> — no evidence at all. A telemetry gap, which is a larger and slower fix, and must be recorded as such rather than as a detection gap.</li>
</ul>
<p>That third category is where the value concentrates. Most organisations discover that a substantial share of the techniques they cannot detect are already in their data, which converts a perceived tooling problem into a rule-writing problem.</p>
`
    },
    {
      id: 'l2',
      title: 'Running an exercise',
      html: `
<h2>Running an exercise</h2>

<h3>Preparation</h3>
<ol>
<li><b>Choose the techniques</b> from the threat profile in module 8 and the coverage gaps in module 32 — the techniques used against your sector, and the chokepoints. Not a generic list.</li>
<li><b>Agree scope and authorisation,</b> per module 13. Even an internal exercise needs written scope, a window, named systems and an agreed stop condition.</li>
<li><b>Define the expected evidence</b> for each technique before executing. What should appear, in which log, with which fields? Writing this down first is what makes the result assessable.</li>
<li><b>Prepare the environment.</b> A test host or segment, clearly identified, with the monitoring you are evaluating.</li>
<li><b>Tell the SOC.</b> Purple teaming is not a detection test of the humans; it is a test of the telemetry and the rules. An analyst investigating the exercise as a real incident wastes everyone's time — and if they do raise it, that is a positive result worth recording.</li>
</ol>

<div class="callout warn">
<h4>Safety constraints</h4>
<ul>
<li><b>Never run destructive techniques in production.</b> Encryption, deletion, log clearing and service disruption are tested in a lab or simulated — a technique that encrypts files to test ransomware detection is not a test, it is an incident.</li>
<li><b>Use benign stand-ins where possible.</b> The detection usually fires on the behaviour, not the payload: writing a harmless file to a persistence location tests the persistence detection exactly as well as a malicious one.</li>
<li><b>Clean up and record it,</b> per module 24 — every artefact created, listed and removed.</li>
<li><b>Have a stop condition</b> and someone who can invoke it.</li>
<li><b>Do not test on systems that matter</b> without the owner's involvement.</li>
</ul>
</div>

<h3>Execution</h3>
<p>Both teams in the room, or on the same call. For each technique:</p>
<ol>
<li>State what is about to be run and when.</li>
<li>Execute it.</li>
<li>The defensive side looks for the evidence — first the alert, then the log, then the raw telemetry.</li>
<li>Record the outcome in the four categories, and the <b>time to detect</b> where it was detected.</li>
<li>If logged but not alerted, write the detection immediately. This is the single most productive moment in the exercise, because the data is in front of you and the behaviour just happened.</li>
<li>Where a variant would evade the rule, try the variant. One technique has many implementations and a rule that catches one is partial coverage, per module 32.</li>
</ol>

<div class="callout">
<h4>The variant step is what distinguishes a good exercise</h4>
<p>Running one implementation of a technique and marking it detected overstates coverage — it is exactly the error module 32 identified in ATT&CK heat maps, reproduced in a live exercise.</p>
<p>So for each detected technique, ask the offensive side: what is the smallest change that would evade this? Then make that change and run it again. The answer is usually one of renaming, encoding, a different parent process, a different location, or a different protocol — and the result tells you whether your rule is anchored on behaviour or on an artefact.</p>
</div>

<h3>Tooling</h3>
<p>Open frameworks exist for generating technique behaviour — Atomic Red Team provides small per-technique tests mapped to ATT&CK, and Caldera automates longer chains. They are useful as a starting library and a consistency mechanism.</p>
<p>Their limitation is that they provide one implementation of each technique, which is precisely the partial-coverage problem above. Use them to establish a baseline quickly, then write variants of your own for the techniques that matter to you.</p>
`
    },
    {
      id: 'l3',
      title: 'Output, cadence and the honest report',
      html: `
<h2>Output, cadence and the honest report</h2>

<h3>What the exercise produces</h3>
<ul>
<li><b>A per-technique result table</b>: technique, implementation tested, outcome in the four categories, time to detect, and the rule that fired or the gap identified.</li>
<li><b>New detections,</b> written during the exercise for the logged-but-not-alerted cases, and taken through module 32's lifecycle afterwards.</li>
<li><b>Telemetry requirements,</b> for the not-logged cases, each tied to the technique it blocked — which is how telemetry gaps get funded, per module 32.</li>
<li><b>Tuning work,</b> for rules that fired with poor precision or fired late.</li>
<li><b>Validated coverage,</b> which is the honest version of the coverage report: techniques tested, with implementations and dates, rather than a percentage.</li>
</ul>

<div class="callout warn">
<h4>Reporting it without overstating</h4>
<p>A purple team result is valid for one implementation, in one environment, on one date. Three qualifications that must survive into the report:</p>
<p><b>Implementation.</b> "Detected" means the tested implementation was detected. Name it.</p>
<p><b>Environment.</b> A technique detected on a server may be undetected on a workstation with different telemetry — module 33's host class point.</p>
<p><b>Date.</b> Detection decays silently, per module 32's four failure modes. A result from six months ago is a historical fact, not a current statement.</p>
<p>A report claiming "we detect 80% of ATT&CK" on the basis of a purple team exercise has committed all three errors at once, and it is a claim executives will repeat.</p>
</div>

<h3>Cadence, and automation</h3>
<p>A purple team exercise is a point-in-time measurement, and detection decays. The resolution is to make it continuous:</p>
<ul>
<li><b>Automate the core set.</b> A scheduled job that runs benign technique tests and asserts the corresponding detections fired — module 32's continuous validation, which is the highest-value detection infrastructure available.</li>
<li><b>Run a manual exercise periodically</b> for the techniques that cannot be safely automated, and for the variant work that requires judgement.</li>
<li><b>Re-run after change.</b> A platform migration, a new log source, a tuning campaign, an upgrade — each is a reason to revalidate, because each is one of module 32's silent failure modes.</li>
</ul>

<h3>The cultural requirement</h3>
<p>Purple teaming fails in organisations where the offensive and defensive sides are measured against each other. If the red side is rewarded for not being caught and the blue side is penalised for missing something, neither will collaborate and the exercise becomes a contest in which nobody shares information.</p>
<p>The reframing that works: <b>the exercise succeeds when it finds gaps.</b> An exercise where everything was detected found nothing and was a poor use of a day; one where half the techniques were missed produced a specific fix list and was valuable. Measure the exercise by gaps found and closed, not by detection rate — and say so before it starts, because otherwise the defensive side will reasonably experience it as an examination.</p>

<div class="callout">
<h4>Where this module sits in the curriculum</h4>
<p>Phase 2 taught you what adversaries do. Phase 3 taught you to detect it. This module is where those two meet and produce a number.</p>
<p>Every detection you wrote from a phase 2 module ends here: generated deliberately, tested, and either confirmed or found wanting. Module 36's hunting asked "did we miss it?"; this asks "would we miss it?" — and together they are the only honest answer to "what do we detect?"</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm42q1', type: 'mcq',
        stem: 'What problem does purple teaming solve that no other activity does?',
        options: [
          { t: 'It makes recall measurable, by generating the behaviour so the denominator is known', correct: true, why: 'Precision is measurable from alerts produced. Recall requires knowing how many instances occurred, which only controlled generation provides.' },
          { t: 'It tests whether an adversary can reach a goal undetected', why: 'That is a red team engagement.' },
          { t: 'It identifies whether behaviour is already present in the environment', why: 'That is hunting, which asks the retrospective question.' },
          { t: 'It measures the precision of existing detection rules', why: 'Precision is measured from production alert outcomes.' }
        ],
        explain: 'Module 32 named the problem; this is the answer to it.'
      },
      {
        id: 'm42q2', type: 'mcq',
        stem: 'Why does purple teaming usually deliver more than a red team engagement for an organisation building detection?',
        options: [
          { t: 'It tests many techniques in a day with clear pass or fail results and produces a specific gap list, where a red team tests one path', correct: true, why: 'If the red team gets in by phishing and reaches the objective, you learn about that path and nothing about the techniques they did not use.' },
          { t: 'Because it is more realistic than a red team engagement', why: 'It is less realistic — no stealth and no full chain. That is the trade-off it accepts.' },
          { t: 'Because it does not require authorisation', why: 'It requires written scope and authorisation exactly as any other exercise does.' },
          { t: 'Because it can be performed without informing the defensive team', why: 'The defensive team must be informed; collaboration is the point.' }
        ],
        explain: 'Purple team until the detection library is mature, then red team. Organisations frequently buy them in the opposite order.'
      },
      {
        id: 'm42q3', type: 'multi',
        stem: 'Which outcome categories must a purple team exercise distinguish? Select all that apply.',
        options: [
          { t: 'Logged but not alerted — the evidence exists and nothing fired', correct: true, why: 'The most common result and the easiest to fix: the detection is a query away. This is where the value concentrates.' },
          { t: 'Not logged — no evidence at all, which is a telemetry gap', correct: true, why: 'A larger and slower fix, and it must be recorded as a telemetry requirement rather than a detection gap.' },
          { t: 'Prevented — the action was blocked', correct: true, why: 'Good, and note that prevention means you learn nothing about detection for that technique.' },
          { t: 'Attributed — the detection correctly identified the threat actor', why: 'Not a purple team outcome. Attribution is not what detections establish.' }
        ],
        explain: 'Detected and alerted completes the four. Most organisations find a substantial share of their gaps are already in their data.'
      },
      {
        id: 'm42q4', type: 'mcq',
        stem: 'Why must the expected evidence for each technique be written down before executing it?',
        options: [
          { t: 'It is what makes the result assessable — what should appear, in which log, with which fields', correct: true, why: 'Without it, "we looked and did not see anything" cannot distinguish a telemetry gap from looking in the wrong place.' },
          { t: 'Because it is required for the authorisation document', why: 'Scope is required; the expected evidence is an analytic requirement.' },
          { t: 'To prevent the defensive team from preparing specific detections in advance', why: 'The defensive team is meant to collaborate, not to be surprised.' },
          { t: 'Because the log format may change during the exercise', why: 'Not a general concern during a single exercise.' }
        ],
        explain: 'The first three steps of preparation — technique selection, scope, expected evidence — determine whether the day produces results or impressions.'
      },
      {
        id: 'm42q5', type: 'mcq',
        stem: 'A technique is detected on the first attempt. What should happen next?',
        options: [
          { t: 'Ask what the smallest change would be that evades the rule, make that change, and run it again', correct: true, why: 'One technique has many implementations. Marking it detected after one overstates coverage — the ATT&CK heat map error, reproduced live.' },
          { t: 'Record it as covered and move to the next technique', why: 'That is precisely the overstatement the variant step exists to prevent.' },
          { t: 'Increase the rule\'s severity, since it is confirmed working', why: 'Severity is set by consequence, not by test success.' },
          { t: 'Remove the technique from future exercises', why: 'Detection decays, so it must be revalidated.' }
        ],
        explain: 'The usual evasive change is renaming, encoding, a different parent process, a different location or a different protocol — and the result tells you what your rule is anchored on.'
      },
      {
        id: 'm42q6', type: 'multi',
        stem: 'Which safety constraints apply to purple team exercises? Select all that apply.',
        options: [
          { t: 'Destructive techniques are tested in a lab or simulated, never run in production', correct: true, why: 'A technique that encrypts files to test ransomware detection is not a test, it is an incident.' },
          { t: 'Benign stand-ins are used where the detection fires on behaviour rather than payload', correct: true, why: 'Writing a harmless file to a persistence location tests the persistence detection exactly as well.' },
          { t: 'Every artefact created is listed and removed', correct: true, why: 'Module 24\'s rule, applied here. The removal list is a deliverable.' },
          { t: 'The security operations team is not informed, to preserve realism', why: 'They must be informed. This tests telemetry and rules, not the humans — and an analyst investigating the exercise as real wastes everyone\'s time.' }
        ],
        explain: 'If an analyst does raise the exercise activity as suspicious, that is a positive result worth recording.'
      },
      {
        id: 'm42q7', type: 'multi',
        stem: 'Which qualifications must survive into a purple team report? Select all that apply.',
        options: [
          { t: 'The specific implementation tested', correct: true, why: '"Detected" means the tested implementation was detected. Name it.' },
          { t: 'The environment, since a technique detected on a server may be undetected on a workstation', correct: true, why: 'Host classes have different telemetry, per module 33.' },
          { t: 'The date, because detection decays silently', correct: true, why: 'A result from six months ago is a historical fact, not a current statement.' },
          { t: 'The identity of the analyst who found the evidence', why: 'Administratively useful and not a qualification on the result\'s validity.' }
        ],
        explain: 'A report claiming "we detect 80% of ATT&CK" from a purple team exercise commits all three errors at once, and executives will repeat it.'
      },
      {
        id: 'm42q8', type: 'mcq',
        stem: 'How should a purple team exercise be measured, and why does the framing matter?',
        options: [
          { t: 'By gaps found and closed — because if the red side is rewarded for not being caught and the blue side penalised for missing, neither will collaborate', correct: true, why: 'An exercise where everything was detected found nothing. Say this before it starts, or the defensive side will reasonably experience it as an examination.' },
          { t: 'By detection rate, since that is what the exercise measures', why: 'Measuring by detection rate penalises the outcome the exercise exists to produce.' },
          { t: 'By the number of techniques executed', why: 'Measures effort rather than value.' },
          { t: 'By whether the offensive side reached a defined objective', why: 'That is a red team measure and not what this exercise is for.' }
        ],
        explain: 'The exercise succeeds when it finds gaps. An exercise that found half the techniques missed produced a fix list and was valuable.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: run a purple team day against your own lab',
    html: `
<h3>Part 1 — Select from your own work</h3>
<p>Take the detections you built in module 32 and the techniques you performed in phase 2 — the lateral movement from module 24, the execution routes from module 21, the persistence from module 25, the credential store access from module 26.</p>
<p>Choose eight to twelve techniques. These are chosen from your own environment and your own gaps, which is what the lesson asked for.</p>

<h3>Part 2 — Write the expected evidence first</h3>
<p>For each technique, write before you run it: which log source should contain the evidence, which fields, what the event should look like, and which of your rules should fire.</p>
<p>This document is what makes the day assessable. Without it, a negative result cannot distinguish a telemetry gap from looking in the wrong place.</p>

<h3>Part 3 — Execute and record</h3>
<p>Run each technique in your lab. For each, record the outcome in the four categories and the time to detect. Where the result is logged but not alerted, write the detection immediately — the data is in front of you and the behaviour just happened, which is the most productive moment available.</p>

<h3>Part 4 — The variant pass</h3>
<p>For every technique you detected, find the smallest change that evades the rule. Rename something, change the parent process, change the location, encode an argument, use a different protocol.</p>
<p>Record which of your rules survived the variant and which did not. That column tells you which rules are anchored on behaviour and which on an artefact — which is module 32's durability question, answered empirically.</p>

<h3>Part 5 — Automate the core set</h3>
<p>Take the three or four techniques that are safe to run repeatedly and write the continuous validation: a scheduled job that generates the behaviour and asserts the detection fired within a time budget.</p>
<p>Verify it works by deliberately breaking one rule and confirming the validation reports the failure. That is the capability that converts module 32's four silent failure modes into detected failures, and it is the single most valuable thing you will build in phase 3.</p>

<h3>Part 6 — Write the honest coverage statement</h3>
<p>Produce the result table with all three qualifications: implementation tested, environment, date. Then write one paragraph that states what you detect, what you do not, and which gaps are telemetry rather than rules.</p>
<p>Compare it against what a percentage would have said. Then keep it, because it is the artefact that demonstrates defensive capability to an employer far more convincingly than any certificate — in the same way module 28's report does for the offensive side.</p>
`
  }
};
