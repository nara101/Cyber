export default {
  id: 'm15',
  title: 'Scanning and enumeration',
  intro: 'Enumeration is where assessments are won. This module is about what scanning actually observes, how to read its output critically, and why the same activity looks very different from the defender\'s side.',
  lessons: [
    {
      id: 'l1',
      title: 'What a port scan observes, and what it infers',
      html: `
<h2>What a port scan observes, and what it infers</h2>
<p>Module 2 covered the TCP handshake. A port scan is an application of it: send something, observe the reply, infer a state. Understanding the inference is what lets you read scan output critically rather than trusting a label.</p>

<h3>The three states, and the ambiguity in the third</h3>
<table>
<thead><tr><th>Reported state</th><th>What was observed</th><th>Inference</th></tr></thead>
<tbody>
<tr><td><b>Open</b></td><td>A SYN-ACK came back</td><td>Something is listening. Reliable</td></tr>
<tr><td><b>Closed</b></td><td>A RST came back</td><td>The host is up, nothing listening on that port. Reliable</td></tr>
<tr><td><b>Filtered</b></td><td>Nothing came back, or an ICMP unreachable</td><td>Ambiguous — a firewall dropped it, or the packet was lost, or the host is down</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Closed is informative, and people miss this</h4>
<p>A <i>closed</i> port tells you the host exists and is reachable, which is a positive finding even though nothing is listening. A <i>filtered</i> port tells you almost nothing — and a host reporting every port as filtered may be heavily firewalled, may be offline, or may be blocking you specifically after noticing your earlier traffic.</p>
<p>When an entire range reports filtered after an hour of scanning, the likeliest explanation is not that the whole range is firewalled. It is that you have been blocked, which is itself the answer to a question the assessment was asking.</p>
</div>

<h3>Why default scans are narrow</h3>
<p>Most scanners default to a small subset of ports — commonly the thousand most frequently seen — because scanning all 65,535 takes much longer. That default is where assessments go wrong.</p>
<p>Administrative interfaces, forgotten services and deliberately relocated daemons live on high ports precisely because somebody wanted them out of the way. A full-range scan on a small number of high-value hosts finds more than a default scan across a wide range, and the discipline is to do the wide scan to find live hosts and then the deep scan on what matters.</p>
<p>UDP deserves its own mention: it is slow to scan reliably because the absence of a reply is ambiguous, so it is routinely skipped. DNS, SNMP, NTP and several database discovery protocols live there, and SNMP with a default community string has been a reliable source of complete network inventory for thirty years.</p>

<h3>Version detection and its reliability</h3>
<p>Service and version identification works by comparing responses against a fingerprint database. It is often right and must never be taken as fact without corroboration:</p>
<ul>
<li><b>Banners can be changed.</b> A deliberately altered banner is a cheap deception, and some products ship with misleading defaults.</li>
<li><b>Backported patches break version logic.</b> Long-term support distributions apply security fixes while keeping the version string, so a banner reporting a version with a known CVE may be fully patched. Reporting that as a vulnerability without verification is the most common false positive in the whole field, and it damages your credibility with the engineering team who know their system is patched.</li>
<li><b>Reverse proxies lie structurally.</b> You are fingerprinting the proxy, not the application behind it.</li>
</ul>

<div class="callout warn">
<h4>The habit that separates a good report from a tool dump</h4>
<p>For every version-based finding, state how you confirmed it beyond the banner — a behavioural check, a documented response difference, or an explicit note that the finding is banner-derived and requires client verification.</p>
<p>A report that says "Apache 2.4.29 is vulnerable to CVE-XXXX, confirmed by banner" will be dismissed by any competent administrator running a backported build. One that says "banner indicates 2.4.29; client to confirm patch level, as distribution backports may apply" is honest and useful. The second version is also the one that gets read.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'Service enumeration, and what each protocol gives away',
      html: `
<h2>Service enumeration, and what each protocol gives away</h2>
<p>Finding an open port is the beginning. Enumeration is establishing what the service is, what it will tell you without credentials, and what it exposes once you have them.</p>

<h3>The protocols that answer questions they should not</h3>
<table>
<thead><tr><th>Service</th><th>Commonly discloses</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td><b>SMB</b></td><td>Share names, OS version, domain membership, sometimes user lists</td><td>Anonymous enumeration is still found in real estates</td></tr>
<tr><td><b>LDAP</b></td><td>Full directory structure, users, groups, computers</td><td>Anonymous bind on a directory server is a complete organisational map</td></tr>
<tr><td><b>SNMP</b></td><td>Interfaces, routes, ARP tables, running processes, installed software</td><td>A default community string yields network inventory</td></tr>
<tr><td><b>NFS</b></td><td>Exported paths and which hosts may mount them</td><td>World-exportable shares are common on forgotten systems</td></tr>
<tr><td><b>SMTP</b></td><td>Whether an address exists, through response differences</td><td>Confirms the user list built in module 14</td></tr>
<tr><td><b>Databases</b></td><td>Version, sometimes schema, sometimes data</td><td>Databases exposed with no authentication remain a recurring finding</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Anonymous access is a configuration decision, not an exploit</h4>
<p>Every item above is a service answering a question it was configured to answer. No vulnerability is exploited, no software bug is involved, and the information flows because somebody left a default in place.</p>
<p>This is why enumeration findings are so valuable in a report: the remediation is a configuration change rather than a patch, it is usually free, and the client can act on it immediately. It is also why these findings are the most satisfying to write — you are telling someone something true about their estate that they did not know, and giving them a fix they can apply this afternoon.</p>
</div>

<h3>Web enumeration</h3>
<p>For web services, the enumeration question is what exists beyond what is linked. Three sources:</p>
<ol>
<li><b>Content discovery</b> — requesting candidate paths from a wordlist and observing which return something other than the standard not-found response. The quality of the wordlist matters far more than the speed of the tool.</li>
<li><b>Passive sources</b> — the archive and index data from module 14 contain URLs that existed and may still function even though nothing links to them.</li>
<li><b>The application itself</b> — JavaScript bundles, source maps, API schemas and client-side routing tables frequently enumerate the entire API surface for you, including endpoints intended for internal use.</li>
</ol>
<p>That third source is the most productive and the least used. A single-page application ships a routing table and often an API client to every visitor, and reading it is passive, fast and complete.</p>

<h3>Virtual hosts</h3>
<p>One address can serve many sites, selected by the <code>Host</code> header. A scan of the address shows the default site; the others are invisible unless you know their names. This is why the subdomain list from module 14 feeds directly into this phase, and why a name that resolves to a shared address still needs testing by name rather than by address.</p>

<div class="callout warn">
<h4>Reading output critically</h4>
<p>Two habits that improve enumeration more than any tool choice:</p>
<p><b>Establish the baseline response first.</b> Request something that certainly does not exist and record exactly what comes back — status, length, timing, body. Without that baseline you cannot distinguish a real result from the application's standard behaviour, and most content discovery false positives come from skipping it.</p>
<p><b>Investigate the anomalies, not the volume.</b> One response that differs in an unexpected way is worth more than three hundred that match the baseline. Sort by difference, not by status code.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'The defender\'s view of your scan',
      html: `
<h2>The defender's view of your scan</h2>
<p>This lesson exists because understanding how scanning looks from the other side makes you better at both halves of the job. In phase 3 you will be the one reading these logs.</p>

<h3>What a scan looks like in telemetry</h3>
<p>Scanning is one of the most detectable activities there is, because it is statistically unusual in ways that are easy to express as a rule:</p>
<ul>
<li><b>Fan-out.</b> One source contacting many destinations, or many ports on one destination, in a short window. Normal clients do not do this.</li>
<li><b>Connection failure ratio.</b> A legitimate client mostly connects successfully. A scanner mostly does not, and the ratio of resets to completed sessions is a strong signal on its own.</li>
<li><b>Timing regularity.</b> Automated traffic has machine-like intervals. Human-driven traffic is bursty and irregular.</li>
<li><b>Absent application behaviour.</b> A connection that completes the handshake and then does nothing recognisable at the application layer is a port check.</li>
<li><b>Ordering.</b> Sequential addresses or sequential ports are unmistakable.</li>
</ul>
<p>Each of these is a detection you will write in module 32, and each is cheap to implement and difficult to evade without slowing down enormously.</p>

<div class="callout">
<h4>Why "stealth" scanning is mostly a historical term</h4>
<p>Older scanning techniques were described as stealthy because they avoided completing a connection, and therefore avoided the application's own connection log. That mattered when the only telemetry was application logs on the host.</p>
<p>Against modern network monitoring and endpoint telemetry, it does not. The flow record exists regardless of whether the handshake completed, the fan-out pattern is identical, and the firewall logs the attempt. Describing such a scan as undetectable in a report would be inaccurate.</p>
<p>What genuinely reduces detectability is going slowly and narrowly — fewer targets, fewer ports, longer intervals, from fewer sources. That is a real trade-off against coverage, and in an authorised assessment the usual correct choice is to be loud and fast, because coverage is the objective and the client knows you are there.</p>
</div>

<h3>Rate limiting, blocking and the feedback you get</h3>
<p>Many environments will throttle or block you, and the way they do it is information:</p>
<ul>
<li><b>Sudden complete silence</b> after a period of normal responses usually means a block, not a firewall policy. Verify by testing a known-good host from the same source.</li>
<li><b>Gradual slowing</b> suggests rate limiting, which you can work within.</li>
<li><b>Responses that change character</b> — everything suddenly returning the same status, or a captcha appearing — indicates a protective appliance has engaged.</li>
</ul>
<p>Record when this happens and from which source. In the report, the fact that a defensive control engaged after a given volume is a positive finding worth stating explicitly. Clients rarely know what their own thresholds are, and telling them is useful.</p>

<h3>Coordinating with the client</h3>
<p>From module 13: agree in advance whether the security team knows. Then, in practice:</p>
<ul>
<li>Tell the technical contact your source addresses before you start, so they can distinguish you from genuine activity.</li>
<li>Keep the timestamped log, so that "was the 14:32 activity you?" has an immediate answer.</li>
<li>Expect to be the loudest thing in their environment that week, and treat an alert raised about your activity as evidence their monitoring works.</li>
<li>If they do <i>not</i> notice a full-range scan across their estate, that is a finding, and it belongs in the report with the same weight as a technical vulnerability.</li>
</ul>

<div class="callout warn">
<h4>The fragility problem, again</h4>
<p>Module 13 warned that scans break things. The categories that break most reliably: printers, VoIP handsets, industrial and medical controllers, legacy applications with small connection pools, and anything embedded running a minimal network stack.</p>
<p>Scan these not at all, or passively, or by explicit agreement with the owner present. A controller that stops because of a port scan is a safety incident, and no coverage benefit justifies it.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Turning enumeration into a plan',
      html: `
<h2>Turning enumeration into a plan</h2>
<p>Enumeration produces a large amount of structured data. The skill is converting it into a short, ordered list of things to examine, and defending that ordering.</p>

<h3>Building the service picture</h3>
<p>For every live host, record: addresses, hostnames resolving to it, open ports, identified services and versions, anything the service disclosed without credentials, and your confidence in each conclusion. That last column matters — a version from a banner and a version confirmed behaviourally are different claims and should not be presented identically.</p>
<p>Then look across hosts rather than at each one. Patterns are where the findings are:</p>
<ul>
<li>The same service on many hosts, with one running an older version. That one was missed by whatever process patched the others, which means it is probably missed by other processes too.</li>
<li>A host with a service none of its peers run. Either it has a special function nobody documented, or it is a leftover.</li>
<li>An address range with a different configuration profile from the rest. Usually a different team, a different era, or an acquisition.</li>
</ul>

<div class="callout">
<h4>Prioritisation, in the order that actually works</h4>
<ol>
<li><b>Services that should not be reachable at all.</b> Management interfaces, databases, directory services, backup consoles, anything named admin. These are findings regardless of whether they are vulnerable, because the exposure itself is the defect.</li>
<li><b>Authentication surfaces.</b> Every login is a place where weak or reused credentials can be tried, and module 8 established that credentials dominate initial access.</li>
<li><b>Anything disclosing information without authentication.</b> Free, high-signal, and immediately actionable for the client.</li>
<li><b>Demonstrably outdated software on exposed hosts.</b> Confirmed, not banner-assumed.</li>
<li><b>Everything else</b>, in whatever time remains.</li>
</ol>
<p>Notice that known vulnerabilities in specific software versions come fourth. That ordering surprises people who expect the list to begin with CVEs, and it reflects where findings actually come from.</p>
</div>

<h3>Negative results are results</h3>
<p>Record what you tested and found nothing on. A report that lists eight findings without stating coverage implies the rest of the estate was examined and was clean, and if that is not true the client has been given a false assurance they will act on.</p>
<p>Write it explicitly: which ranges were scanned, which ports, which services were examined in depth, what was excluded and why, and what you ran out of time for. This protects you and tells the client where their remaining uncertainty is — which is information they can use to plan the next assessment.</p>

<h3>The defensive mirror</h3>
<p>Everything here is something a defender should know about their own estate before anyone else does:</p>
<ul>
<li>Scan your own external range on a schedule and diff the results. A newly open port is either a change you made or one you did not, and both need an answer.</li>
<li>Scan the full range, not the default thousand. The forgotten service is on a high port by definition.</li>
<li>Reconcile the scan against the asset inventory from module 12. Hosts in one and not the other are the finding.</li>
<li>Check what your own services disclose anonymously. Connect to your own SMB, LDAP and SNMP as an unauthenticated client and read what comes back.</li>
<li>Verify that scanning activity generates an alert, and that someone receives it. An organisation that cannot detect a scan of its own perimeter cannot detect the enumeration that precedes an intrusion.</li>
</ul>

<div class="callout warn">
<h4>The discipline from module 13, restated</h4>
<p>Enumerate until you are bored, then continue for another twenty minutes. The service on an unusual port, the share with a careless permission, the endpoint absent from the documentation — these are found by persistence rather than by insight, and they are where the majority of real findings come from.</p>
<p>The corollary is that enumeration is the phase to spend your time on. If an assessment runs short, cutting enumeration to preserve exploitation time is exactly the wrong trade, because you will exploit thoroughly the small surface you happened to find early.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm15q1', type: 'mcq',
        stem: 'A scan reports a port as "filtered". What has actually been observed?',
        options: [
          { t: 'No response, or an ICMP unreachable — which is ambiguous between a firewall drop, packet loss and a host being down', correct: true, why: 'Filtered is the absence of information. It is the one state that supports no reliable inference.' },
          { t: 'A SYN-ACK, confirming a service is listening behind a firewall', why: 'That would be reported as open.' },
          { t: 'A RST, confirming the host is up with nothing listening', why: 'That is closed, and it is informative because it confirms reachability.' },
          { t: 'A successful connection that was then terminated by an intrusion prevention system', why: 'That would usually appear as open followed by a reset mid-session.' }
        ],
        explain: 'If an entire range turns filtered after an hour of scanning, the likeliest explanation is that you have been blocked.'
      },
      {
        id: 'm15q2', type: 'mcq',
        stem: 'Why is a banner-derived version finding the most common false positive in assessment reporting?',
        options: [
          { t: 'Long-term support distributions backport security fixes while leaving the version string unchanged', correct: true, why: 'The banner reports a version with a known CVE while the build is fully patched. Reporting it unverified damages your credibility with administrators who know their system is patched.' },
          { t: 'Because scanners frequently misread banners entirely', why: 'Banner parsing is generally accurate. The problem is what the version string means.' },
          { t: 'Because banners are encrypted in modern services', why: 'They are not encrypted in a way that prevents reading.' },
          { t: 'Because CVE databases contain incorrect version ranges', why: 'Occasionally true and not the systematic cause.' }
        ],
        explain: 'State how you confirmed beyond the banner, or state explicitly that the finding is banner-derived and needs client verification.'
      },
      {
        id: 'm15q3', type: 'multi',
        stem: 'Which services commonly disclose significant information to an unauthenticated client through configuration alone? Select all that apply.',
        options: [
          { t: 'LDAP, where an anonymous bind can return the full directory structure', correct: true, why: 'Users, groups and computers — effectively a complete organisational map, with no exploit involved.' },
          { t: 'SNMP, where a default community string returns interfaces, routes and installed software', correct: true, why: 'A reliable source of complete network inventory for three decades.' },
          { t: 'SMB, where anonymous enumeration can return share names and OS details', correct: true, why: 'Still found in real estates despite being a long-standing hardening item.' },
          { t: 'HTTPS, where the TLS handshake discloses the server\'s private key', why: 'It does not, and could not. The handshake discloses the certificate, which is public by design.' }
        ],
        explain: 'Each of these is a service answering a question it was configured to answer. The remediation is a configuration change, usually free.'
      },
      {
        id: 'm15q4', type: 'mcq',
        stem: 'Which source most completely enumerates a single-page application\'s API surface, and is routinely overlooked?',
        options: [
          { t: 'The application\'s own JavaScript bundle, routing table and any published source maps', correct: true, why: 'The application ships its routing table and often an API client to every visitor. Reading it is passive, fast and complete.' },
          { t: 'Brute-forcing paths from a large wordlist', why: 'Productive and slower, noisier and less complete than reading what the application already told you.' },
          { t: 'The server\'s HTTP response headers', why: 'Headers reveal server technology, not the endpoint surface.' },
          { t: 'DNS enumeration of the API subdomain', why: 'Finds the hostname, not the endpoints beneath it.' }
        ],
        explain: 'Read the client before you brute force the server. It is the highest-yield, lowest-noise step available.'
      },
      {
        id: 'm15q5', type: 'mcq',
        stem: 'Before running content discovery against a web application, what must you establish first?',
        options: [
          { t: 'The baseline response for a path that certainly does not exist — status, length, timing and body', correct: true, why: 'Without the baseline you cannot distinguish a real result from standard behaviour, and most false positives come from skipping this.' },
          { t: 'The complete list of valid paths from the client', why: 'If you had that you would not need discovery.' },
          { t: 'Whether the application uses a reverse proxy', why: 'Useful context, not a prerequisite.' },
          { t: 'The server\'s exact software version', why: 'Not required, and unreliable anyway.' }
        ],
        explain: 'Then sort results by how they differ from the baseline, not by status code.'
      },
      {
        id: 'm15q6', type: 'multi',
        stem: 'Which characteristics make scanning activity straightforward to detect? Select all that apply.',
        options: [
          { t: 'One source contacting many destinations or many ports in a short window', correct: true, why: 'Fan-out is statistically unusual and trivially expressible as a detection rule.' },
          { t: 'A high ratio of connection failures to completed sessions', correct: true, why: 'Legitimate clients mostly connect successfully. Scanners mostly do not.' },
          { t: 'Machine-regular timing intervals between connections', correct: true, why: 'Human-driven traffic is bursty and irregular; automated traffic is not.' },
          { t: 'Use of encrypted transport for the scan traffic', why: 'Encryption does not affect the flow-level patterns that make scanning visible.' }
        ],
        explain: 'Each of these is a detection you will write in module 32, and each is cheap and hard to evade without slowing down enormously.'
      },
      {
        id: 'm15q7', type: 'mcq',
        stem: 'Why is the term "stealth scanning" largely historical?',
        options: [
          { t: 'Avoiding a completed connection evades only the application\'s own log; flow records, firewall logs and fan-out patterns remain identical', correct: true, why: 'It mattered when host application logs were the only telemetry. Against network monitoring and endpoint telemetry it does not.' },
          { t: 'Because modern operating systems no longer respond to incomplete handshakes', why: 'They do respond; that is how the technique works at all.' },
          { t: 'Because the technique was removed from current scanning tools', why: 'It remains available in standard tooling.' },
          { t: 'Because TLS prevents observation of the handshake', why: 'The TCP handshake precedes TLS entirely.' }
        ],
        explain: 'What genuinely reduces detectability is going slowly and narrowly — a real trade-off against coverage that an authorised assessment rarely wants to make.'
      },
      {
        id: 'm15q8', type: 'fill',
        stem: 'What mechanism allows one IP address to serve many different websites, selected by a request header?',
        accept: ['virtual\\s*host', 'vhost', 'name[\\s-]*based\\s*virtual\\s*host'],
        answerShown: 'Virtual hosting (vhosts)',
        placeholder: 'two words',
        explain: 'This is why subdomain names from module 14 must be tested by name, not only by address.'
      },
      {
        id: 'm15q9', type: 'mcq',
        stem: 'In what order should enumeration findings be prioritised for further examination?',
        options: [
          { t: 'Services that should not be reachable at all, then authentication surfaces, then anonymous information disclosure, then confirmed outdated software', correct: true, why: 'Exposure of a management interface or database is a defect regardless of whether it is vulnerable. Known CVEs in software versions come fourth.' },
          { t: 'Highest CVSS score first, regardless of service type', why: 'This is the CVSS trap from module 9, reproduced at the enumeration stage.' },
          { t: 'Whatever the scanner flagged as critical, in the order reported', why: 'Tool ordering reflects signature confidence, not your assessment priorities.' },
          { t: 'Alphabetically by hostname, to ensure complete coverage', why: 'Complete coverage is good; this ordering wastes the time-boxed portion of it.' }
        ],
        explain: 'That ordering surprises people expecting the list to begin with CVEs, and it reflects where findings actually come from.'
      },
      {
        id: 'm15q10', type: 'mcq',
        stem: 'Why should an assessment report state explicitly what was tested and found clean?',
        options: [
          { t: 'Because a list of findings without stated coverage implies the rest was examined and clean, which is a false assurance the client will act on', correct: true, why: 'Stating ranges, ports, depth, exclusions and what ran out of time tells the client where their remaining uncertainty is.' },
          { t: 'Because frameworks require a coverage statement in all reports', why: 'Good practice rather than a universal requirement, and not the reason.' },
          { t: 'To justify the time billed for the engagement', why: 'A side benefit, not the purpose.' },
          { t: 'Because clean results can be reused as evidence in the next assessment', why: 'Results age quickly and should not be reused that way.' }
        ],
        explain: 'Negative results are results. Omitting them transfers your uncertainty to the client without telling them.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: enumerate your own lab thoroughly',
    html: `
<p>Targets for this exercise are the virtual machines and containers you built in module 13, on your isolated lab network, and nothing else. Every command here is run against a system you own.</p>

<h3>Part 1 — Establish the ground truth first</h3>
<p>Before scanning anything, go to the target itself and list what is actually listening: <code>ss -tulpn</code> on Linux, <code>netstat -ano</code> on Windows. Write that list down.</p>
<p>This is the step almost nobody takes, and it is the most instructive part of the exercise. You now have the correct answer, and everything that follows can be graded against it.</p>

<h3>Part 2 — Scan and compare</h3>
<ol>
<li>Run a default scan. Compare against ground truth: what did it miss?</li>
<li>Run a full-range TCP scan. Compare again. Note how much longer it took and what it found that the default did not.</li>
<li>Run a UDP scan of the common UDP ports. Note how much slower it is and how much less certain the results feel.</li>
<li>Run service and version detection. For each result, compare the reported version against what the target actually has — <code>dpkg -l</code> or equivalent on the target itself.</li>
</ol>
<p>Write down every discrepancy between what the scan inferred and what is true. That table is the most valuable artefact in this module, because it calibrates how much to trust scan output for the rest of your career.</p>

<h3>Part 3 — Enumerate what the services disclose</h3>
<p>For each service you found, connect as an unauthenticated client and record what it tells you without credentials. Metasploitable will be generous; your hardened hosts should not be.</p>
<p>Then do the same against a system you have hardened yourself and compare. The difference between the two is the practical value of the hardening work from module 12, measured rather than assumed.</p>

<h3>Part 4 — Web content discovery</h3>
<p>Against your Juice Shop container:</p>
<ul>
<li>Establish the baseline response for a non-existent path. Record status, length and timing.</li>
<li>Run content discovery with a modest wordlist, then with a larger one. Compare what the larger list added against the extra time it cost.</li>
<li>Read the application's JavaScript bundle and extract every API path you can find in it. Compare that list against what discovery found.</li>
</ul>
<p>The comparison in that last step is the lesson: reading the client is faster and more complete than brute-forcing the server.</p>

<h3>Part 5 — See yourself from the defensive side</h3>
<p>While scanning, capture traffic on the target with <code>tcpdump</code> and watch your own activity arrive. Then read the target's own logs — auth, service and firewall — and find your scan in them.</p>
<p>Write down the five characteristics of your traffic that would let you detect it. You will implement exactly these as detection rules in module 32, and having watched your own scan from the defender's chair makes writing them straightforward rather than theoretical.</p>

<div class="callout">
<h4>Record the coverage statement</h4>
<p>Finish by writing the coverage paragraph as though for a report: which hosts, which port ranges, which protocols, what you examined in depth, what you excluded and why. Two or three sentences.</p>
<p>Writing it now, while the detail is fresh, is how it gets written accurately. Writing it at the end of an engagement from memory is how it gets written optimistically.</p>
</div>
`
  }
};
