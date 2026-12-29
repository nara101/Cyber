export default {
  id: 'm31',
  title: 'SIEM fundamentals',
  intro: 'A SIEM is a search engine over security data with a scheduler attached. Understanding it as that, rather than as a product, is what makes it useful.',
  lessons: [
    {
      id: 'l1',
      title: 'What a SIEM is for, and what it is not',
      html: `
<h2>What a SIEM is for, and what it is not</h2>
<p>Security information and event management combines log aggregation, search, correlation, alerting and retention. Strip the marketing and it does three things: it stores events you can query, it runs queries on a schedule, and it raises alerts when a query returns results.</p>

<h3>The four jobs</h3>
<ol>
<li><b>Search.</b> Answering a question across sources during an investigation. This is the capability that gets used most and is specified least in procurement.</li>
<li><b>Correlation.</b> Relating events from different sources that are individually unremarkable — a failed authentication followed by a success followed by a privileged action.</li>
<li><b>Alerting.</b> Scheduled queries that interrupt a human, under module 12's five conditions.</li>
<li><b>Retention and evidence.</b> Durable, integrity-protected storage, with an audit trail of who queried what — which module 12 noted matters more than people expect.</li>
</ol>

<div class="callout warn">
<h4>What a SIEM does not do</h4>
<p><b>It does not detect anything by itself.</b> It executes detections somebody wrote. A newly deployed SIEM with default content detects what the vendor guessed your environment looks like, which is not your environment.</p>
<p><b>It does not fix data quality.</b> Module 30's point: garbage in, searchable garbage out. A SIEM fed partial telemetry produces confident answers about a fraction of reality.</p>
<p><b>It does not replace endpoint tooling.</b> It aggregates what the endpoint agent reports; it does not see what the agent does not.</p>
<p>The most common SIEM failure is organisational rather than technical: a platform is purchased, log sources are connected, default rules are enabled, and nobody owns tuning. Two years later it holds a great deal of data, produces a great deal of noise, and nobody trusts it.</p>
</div>

<h3>The economics, because they drive every decision</h3>
<p>SIEM platforms charge by ingest volume, retention, or compute — and security data grows faster than budgets. That constraint shapes architecture:</p>
<ul>
<li><b>Filter before ingest,</b> as module 30 established.</li>
<li><b>Tier retention</b>: hot searchable, cold cheap, with tested rehydration.</li>
<li><b>Consider where detection runs.</b> Detecting at the endpoint agent or at the source, and forwarding only alerts, costs a fraction of forwarding all telemetry — at the cost of losing the data an investigation needs. The usual answer is both: detect at the source, forward the compact high-value telemetry centrally.</li>
<li><b>Be honest about the data lake question.</b> Cheap object storage with a query engine over it is far less expensive per byte and far slower to query. For hunting over a year of flow logs that is an acceptable trade; for triaging an alert at 03:00 it is not.</li>
</ul>
`
    },
    {
      id: 'l2',
      title: 'Querying, and correlation that works',
      html: `
<h2>Querying, and correlation that works</h2>
<p>Every platform has its own query language, and the syntax is the least transferable part. The <i>shapes</i> of query transfer completely, and those are worth learning deliberately.</p>

<h3>The query shapes</h3>
<table>
<thead><tr><th>Shape</th><th>Answers</th><th>Example</th></tr></thead>
<tbody>
<tr><td><b>Filter</b></td><td>Which events match these conditions?</td><td>All failed authentications for this account</td></tr>
<tr><td><b>Aggregate</b></td><td>How many, grouped by what?</td><td>Failures per source address per hour</td></tr>
<tr><td><b>Threshold</b></td><td>Where does a count exceed a bound?</td><td>More than fifty failures from one source in ten minutes</td></tr>
<tr><td><b>Distinct count</b></td><td>How many unique values?</td><td>Distinct usernames per source — the spraying signal from module 19</td></tr>
<tr><td><b>Join</b></td><td>What relates across sources?</td><td>Authentications matched against process events on the same host</td></tr>
<tr><td><b>Sequence</b></td><td>What happened in this order within this window?</td><td>Failures, then a success, then a privileged action</td></tr>
<tr><td><b>Baseline comparison</b></td><td>What differs from normal for this entity?</td><td>An account authenticating to a host it has never touched</td></tr>
<tr><td><b>Absence</b></td><td>What did not happen that should have?</td><td>A source that stopped sending events</td></tr>
</tbody>
</table>

<div class="callout">
<h4>The last two are where the value is</h4>
<p>Filters and thresholds are easy and produce the noisy rules that dominate queues. <b>Baseline comparison</b> and <b>absence</b> are harder to write and produce the detections that catch real intrusions — because an attacker using valid credentials and legitimate tools generates no events that match a filter, and plenty that differ from the entity's own normal behaviour.</p>
<p>Every high-value detection named in phase 2 — an account reaching a host it has never touched, a service account calling thirty endpoints where it previously called three, a build connecting to a destination outside its baseline — is a baseline comparison. That is not a coincidence.</p>
</div>

<h3>Correlation, and its two failure modes</h3>
<p>Correlation relates events that are individually unremarkable. It fails in two directions:</p>
<ul>
<li><b>Too tight.</b> A rule requiring four specific events in a specific order within five minutes describes one observed intrusion and misses every variation. Rules written from a single incident report are frequently this.</li>
<li><b>Too loose.</b> A rule relating any authentication to any subsequent process event generates volume proportional to the environment and value proportional to nothing.</li>
</ul>
<p>The workable middle is to correlate on <b>the entity</b> rather than on the sequence: gather everything about this account or host in a window and alert when the <i>combination</i> is unusual, rather than when a specific pattern matches. This is also what makes the alert useful on arrival, because the analyst receives the context rather than a single matched event.</p>

<h3>Practical query discipline</h3>
<ul>
<li><b>Bound the time range first.</b> An unbounded query over a year of data is slow, expensive, and frequently returns too much to read.</li>
<li><b>Start broad and narrow.</b> Find the events, then add conditions. Starting with a precise query risks excluding the thing you are looking for before you have seen it.</li>
<li><b>Count before listing.</b> Aggregate to understand the shape, then retrieve the specific events.</li>
<li><b>Save the queries that worked.</b> An investigation produces queries that are the raw material for detections — module 32's input, and they are lost if not kept.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Dashboards, tuning and the platform audit',
      html: `
<h2>Dashboards, tuning and the platform audit</h2>

<h3>Dashboards that are worth building</h3>
<p>Most security dashboards are decoration: a map with arcs on it, a count of blocked attacks, a pie chart of alert severities. None of these supports a decision.</p>
<p>A dashboard earns its place if someone looks at it and does something differently. The ones that qualify:</p>
<ul>
<li><b>Pipeline health</b> — volume per source against its baseline, parse success rates, ingest latency. This is the one that matters most and is built least, because its absence means every other dashboard may be showing you a fraction of reality.</li>
<li><b>Queue state</b> — open alerts by age, not by count. An alert open for six hours is the signal; the total is not.</li>
<li><b>Rule performance</b> — volume and true positive rate per rule, which drives the tuning work.</li>
<li><b>Coverage</b> — assets reporting against assets inventoried, from module 30.</li>
<li><b>Entity views for investigation</b> — everything known about one account or host on one page. Not strictly a dashboard, and the most used screen in any SOC.</li>
</ul>

<div class="callout bad">
<h4>Tuning, which is the actual work</h4>
<p>A deployed SIEM requires continuous tuning, and the organisations that get value from theirs are the ones that resourced this rather than the deployment.</p>
<p>The loop: measure true positive rate per rule; for rules with poor precision, read the closure reasons from module 29 and find the recurring benign cause; exclude that cause <b>at the rule</b> rather than asking humans to recognise it; re-measure. Delete rules that have never produced a true positive.</p>
<p>Two cautions. An exclusion is an attack surface — "exclude this directory" and "exclude this service account" are exactly what an attacker would choose to operate within, so exclusions must be narrow and reviewed. And tuning must be recorded, because an undocumented exclusion added two years ago is indistinguishable from a detection gap.</p>
</div>

<h3>The SIEM as a target</h3>
<p>Module 10's one-box question applies. A SIEM holds a searchable index of the organisation's most sensitive activity, has read access to everything, and frequently has credentials to collect from every source.</p>
<ul>
<li>Access to it is privileged access and belongs under the controls from module 5.</li>
<li>Queries should be logged, so that use of the platform is itself auditable.</li>
<li>An attacker who reaches it can determine exactly what is detected and what is not, which is more valuable than any individual credential.</li>
<li>Its storage must be write-restricted so that the systems being logged cannot alter the records — module 12's integrity requirement.</li>
</ul>

<div class="callout warn">
<h4>The questions that assess a SIEM deployment</h4>
<ol>
<li>Which sources are connected, and what percentage of inventoried assets does that represent?</li>
<li>When was a known test event last generated and found, per source?</li>
<li>How many rules are enabled, how many have fired in the last ninety days, and how many have ever produced a true positive?</li>
<li>Who owns tuning, and when was a rule last modified?</li>
<li>What is hot retention, what is cold, and has rehydration been tested with a timer?</li>
<li>Who can query it, and is that queried logged?</li>
</ol>
<p>Question three usually produces the most uncomfortable answer, and question two the most useful one.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm31q1', type: 'mcq',
        stem: 'What does a newly deployed SIEM with default vendor content detect?',
        options: [
          { t: 'What the vendor guessed your environment looks like, which is not your environment', correct: true, why: 'A SIEM executes detections somebody wrote. Default content is a starting point requiring tuning, not a detection capability.' },
          { t: 'All known attack techniques, since vendors maintain comprehensive rule libraries', why: 'Coverage claims aside, rules tuned to no environment produce noise in every environment.' },
          { t: 'Nothing, until log sources are connected', why: 'Sources being connected is assumed here; the point is that content must be tuned.' },
          { t: 'Only compliance-relevant events', why: 'Default content is not limited to compliance use cases.' }
        ],
        explain: 'The most common SIEM failure is organisational: nobody owns tuning, and two years later nobody trusts the platform.'
      },
      {
        id: 'm31q2', type: 'multi',
        stem: 'Which query shapes produce the detections that catch real intrusions? Select all that apply.',
        options: [
          { t: 'Baseline comparison — what differs from normal for this entity', correct: true, why: 'An attacker using valid credentials and legitimate tools generates nothing matching a filter, and plenty differing from the entity\'s own normal.' },
          { t: 'Absence — what did not happen that should have', correct: true, why: 'Catches a source that stopped sending, which looks identical to a quiet environment.' },
          { t: 'Distinct count — how many unique values, grouped', correct: true, why: 'Distinct usernames per source is the spraying signal from module 19, which per-account thresholds miss entirely.' },
          { t: 'Simple filters on event type and severity', why: 'Easy to write and the source of most queue noise. Necessary and not where the value is.' }
        ],
        explain: 'Every high-value detection named in phase 2 is a baseline comparison. That is not a coincidence.'
      },
      {
        id: 'm31q3', type: 'mcq',
        stem: 'A correlation rule requires four specific events in a specific order within five minutes. What is the problem?',
        options: [
          { t: 'It is too tight — it describes one observed intrusion and misses every variation', correct: true, why: 'Rules written from a single incident report are frequently this. Correlate on the entity rather than the sequence.' },
          { t: 'It is too loose and will generate excessive volume', why: 'That is the opposite failure mode.' },
          { t: 'Five minutes is too long a window for correlation', why: 'Window length is tunable; specificity of the sequence is the structural flaw.' },
          { t: 'Correlation rules cannot span more than three event types', why: 'No such limit exists.' }
        ],
        explain: 'Gather everything about an entity in a window and alert when the combination is unusual — which also delivers context with the alert.'
      },
      {
        id: 'm31q4', type: 'mcq',
        stem: 'Which dashboard matters most and is built least often?',
        options: [
          { t: 'Pipeline health — volume per source against baseline, parse success rates, ingest latency', correct: true, why: 'Without it, every other dashboard may be showing a fraction of reality and nobody would know.' },
          { t: 'A world map showing attack origins', why: 'Decoration. It supports no decision.' },
          { t: 'A count of blocked attacks over time', why: 'Measures the noise floor of the internet, not your security position.' },
          { t: 'A pie chart of alerts by severity', why: 'Aggregates a label rather than informing an action.' }
        ],
        explain: 'A dashboard earns its place if someone looks at it and does something differently.'
      },
      {
        id: 'm31q5', type: 'mcq',
        stem: 'Why must rule exclusions be narrow and documented?',
        options: [
          { t: 'An exclusion is an attack surface, and an undocumented one is indistinguishable from a detection gap', correct: true, why: '"Exclude this directory" and "exclude this service account" are exactly what an attacker would choose to operate within.' },
          { t: 'Because exclusions degrade query performance', why: 'They generally improve it.' },
          { t: 'Because compliance frameworks prohibit exclusions', why: 'They do not; they require them to be justified.' },
          { t: 'Because exclusions must be re-approved after every platform upgrade', why: 'Not a general requirement.' }
        ],
        explain: 'Exclude the recurring benign cause at the rule rather than asking humans to recognise it daily — but review what you excluded.'
      },
      {
        id: 'm31q6', type: 'mcq',
        stem: 'Why is a SIEM a high-value target?',
        options: [
          { t: 'An attacker who reaches it learns exactly what is detected and what is not, which is more valuable than any individual credential', correct: true, why: 'It also holds a searchable index of the organisation\'s most sensitive activity and often credentials to every source.' },
          { t: 'Because it stores password hashes for all monitored systems', why: 'It stores events, not credential databases.' },
          { t: 'Because it can be used to execute commands on monitored hosts', why: 'Some response integrations can, which is a separate and narrower concern.' },
          { t: 'Because disabling it stops all security controls', why: 'It stops detection, not prevention.' }
        ],
        explain: 'Access to it is privileged access, queries should themselves be logged, and its storage must exclude write access from the systems it logs.'
      },
      {
        id: 'm31q7', type: 'fill',
        stem: 'Which SIEM assessment question usually produces the most uncomfortable answer: how many rules are enabled, how many have fired recently, and how many have ever produced what?',
        accept: ['true\\s*positive', 'a\\s*true\\s*positive', 'tp'],
        answerShown: 'A true positive',
        placeholder: 'two words',
        explain: 'Rules that have never produced one are costing attention that the working rules need.'
      },
      {
        id: 'm31q8', type: 'order',
        stem: 'Put the practical query discipline in order.',
        items: [
          'Bound the time range',
          'Start broad enough to include what you are looking for',
          'Aggregate to understand the shape of the data',
          'Narrow with conditions and retrieve the specific events',
          'Save the query, because it is the raw material for a detection'
        ],
        explain: 'Starting with a precise query risks excluding the thing you are looking for before you have seen it.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: run a SIEM and tune it',
    html: `
<h3>Part 1 — Stand one up</h3>
<p>Deploy a free SIEM or log platform in your lab — several are available at no cost for small volumes. Connect the two hosts from module 30 and confirm you can query across both.</p>

<h3>Part 2 — Write one query of each shape</h3>
<p>Against your own data, write all eight shapes from lesson two. The syntax will be unfamiliar; that is the point. Learning that these shapes exist and transfer between platforms is worth more than fluency in one query language.</p>
<p>Pay particular attention to the baseline comparison and the absence query, which are the hardest to express and the most valuable.</p>

<h3>Part 3 — Generate and detect</h3>
<p>Replay the lateral movement activity from module 24 in your lab, and write the detection for it in the SIEM. Confirm it fires.</p>
<p>Then generate benign activity that resembles it and observe whether the rule fires on that too. The precision you measure here is the number that should accompany any rule you hand to someone else.</p>

<h3>Part 4 — Tune</h3>
<p>Take whichever rule produced the most noise and apply the loop: read what it fired on, identify the recurring benign cause, exclude it at the rule, re-measure. Document the exclusion and why.</p>
<p>Then ask the attacker\'s question about your own exclusion: could activity be deliberately placed inside it? If yes, narrow it.</p>

<h3>Part 5 — The assessment</h3>
<p>Answer the six questions from lesson three about your own deployment. Then answer them about any organisation you can ask.</p>
<p>Question two — when was a known test event last generated and found, per source — is the one worth institutionalising. Make it a scheduled job rather than an occasional exercise.</p>
`
  }
};
