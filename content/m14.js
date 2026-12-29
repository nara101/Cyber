export default {
  id: 'm14',
  title: 'Reconnaissance and OSINT',
  intro: 'Recon decides the outcome of an assessment before any exploit is attempted. The attack surface you did not find is the one that is still vulnerable, and most of it is discoverable without sending the target a single packet.',
  lessons: [
    {
      id: 'l1',
      title: 'Passive recon: everything without touching the target',
      html: `
<h2>Passive recon: everything without touching the target</h2>
<p>Passive reconnaissance uses third-party sources, so the target sees nothing and there is nothing to detect. It is also, legally, the safest ground you will ever stand on — reading public records is not unauthorised access anywhere.</p>

<h3>The sources, by what they reveal</h3>
<table>
<thead><tr><th>Source</th><th>Reveals</th></tr></thead>
<tbody>
<tr><td><b>Certificate transparency logs</b></td><td>Every publicly trusted certificate ever issued for the domain, including internal and staging hostnames</td></tr>
<tr><td><b>WHOIS and RDAP</b></td><td>Registrant contacts, registration dates, name servers, registrar</td></tr>
<tr><td><b>Passive DNS</b></td><td>Historical resolution — hosts that existed before someone deleted the record</td></tr>
<tr><td><b>Internet-wide scan data</b></td><td>Open ports, service banners, certificates — collected by someone else</td></tr>
<tr><td><b>Job advertisements</b></td><td>The technology stack, named by the employer, for free</td></tr>
<tr><td><b>Code repositories</b></td><td>Source, configuration, and committed credentials</td></tr>
<tr><td><b>Breach compilations</b></td><td>Email addresses and password patterns associated with the organisation</td></tr>
<tr><td><b>Web archives</b></td><td>Pages, endpoints and files removed from the live site</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Certificate transparency is the highest-yield single source</h4>
<p>Every certificate from a publicly trusted CA is logged to append-only public logs, by design, so that mis-issuance cannot be hidden. The side effect is a complete, searchable history of hostnames.</p>
<p>Search <code>crt.sh</code> for <code>%.example.com</code> and you get every name a certificate was ever issued for. Organisations routinely issue certificates for <code>vpn-test</code>, <code>jenkins</code>, <code>staging-admin</code>, <code>backup</code>, <code>legacy-crm</code> — names that reveal both the existence and the function of internal systems. Wildcard certificates hide individual names and the wildcard itself tells you the domain is in active use.</p>
<p>There is no way to opt out and no way to detect that someone searched. For a defender, the right response is to search your own domain regularly and treat each unexpected name as an inventory finding.</p>
</div>

<h3>Job adverts, which people underestimate</h3>
<p>A posting for a systems administrator listing "experience with FortiGate, VMware vSphere, Veeam, and Microsoft 365 with hybrid Exchange" has told you the firewall, the hypervisor, the backup product and the mail architecture. A developer posting naming specific frameworks and a cloud provider tells you the application stack.</p>
<p>This costs nothing, is entirely public, and is frequently more accurate than what the client's own documentation says, because job adverts describe what the team actually runs today.</p>

<h3>Google dorking, usefully</h3>
<p>Search operators narrow public indexes to specific exposures:</p>
<ul>
<li><code>site:example.com</code> — everything indexed for the domain.</li>
<li><code>site:example.com -www</code> — subdomains other than the main site.</li>
<li><code>site:example.com filetype:pdf</code> — documents, which carry metadata naming authors, software versions and sometimes internal paths.</li>
<li><code>site:example.com inurl:admin</code> — administrative interfaces that were indexed.</li>
<li><code>site:example.com intitle:"index of"</code> — directory listings.</li>
<li><code>"example.com" site:pastebin.com</code> — leaked material referencing the domain.</li>
</ul>
<p>Note the boundary. Reading indexed results is passive. Following a result to an administrative login page and attempting credentials is active, unauthorised and an offence. The search engine's having indexed something does not make accessing it authorised.</p>

<div class="callout warn">
<h4>Code repositories: the highest-impact finding in recon</h4>
<p>Search GitHub, GitLab and similar for the organisation's domain, internal hostnames, and project names. What turns up: configuration files with credentials, API keys in commit history, internal documentation, and infrastructure-as-code describing the estate in full.</p>
<p>The critical detail is that <b>deleting a secret in a later commit does not remove it</b>. It remains in history, retrievable with <code>git log -p</code>, and on GitHub it may persist in the fork network even after a force-push. Any credential ever committed to a repository that was public at any point must be treated as compromised and rotated, not deleted.</p>
<p>In an engagement this is frequently the single highest-impact finding, and it comes from reading rather than from exploitation.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'DNS and subdomain enumeration',
      html: `
<h2>DNS and subdomain enumeration</h2>
<p>DNS is the map of an organisation's external estate, and it is more complete than the organisation's own inventory almost every time.</p>

<h3>The records that matter</h3>
<table>
<thead><tr><th>Record</th><th>Tells you</th></tr></thead>
<tbody>
<tr><td><b>A / AAAA</b></td><td>Host addresses. Grouping by address reveals shared hosting</td></tr>
<tr><td><b>MX</b></td><td>Mail provider — self-hosted, Microsoft 365, Google Workspace, a gateway product</td></tr>
<tr><td><b>TXT</b></td><td>SPF (every service authorised to send as them), DMARC policy, and domain verification tokens naming every SaaS provider they use</td></tr>
<tr><td><b>NS</b></td><td>DNS provider, and whether management is delegated</td></tr>
<tr><td><b>CNAME</b></td><td>Third-party services — and dangling records pointing at nothing</td></tr>
<tr><td><b>SOA</b></td><td>The primary name server and administrative contact</td></tr>
</tbody>
</table>

<div class="callout">
<h4>TXT records are an inventory of their SaaS estate</h4>
<p>Domain verification tokens accumulate and are never cleaned up. A TXT record set contains entries naming every service the organisation has ever verified ownership for — and the SPF record names every system authorised to send mail on their behalf, which is a list of their marketing platforms, ticketing systems, CRM and monitoring tools.</p>
<p>From a defensive standpoint this is a reason to prune them. From an assessment standpoint it is a free list of third parties whose compromise reaches the client.</p>
</div>

<h3>Finding subdomains</h3>
<p>Three approaches, used together because each misses what the others find:</p>
<ol>
<li><b>Passive aggregation</b> — certificate transparency, passive DNS, search engines, public datasets. No traffic to the target. Tools such as <code>amass</code> in passive mode, <code>subfinder</code> and <code>crt.sh</code> queries.</li>
<li><b>Brute force</b> — resolve a wordlist of candidate names. Finds hosts that never had a certificate and never appeared in a log. Noisy against the DNS resolver, invisible to the target's own servers if the names do not resolve to them.</li>
<li><b>Permutation</b> — having found <code>api.example.com</code>, test <code>api-dev</code>, <code>api-staging</code>, <code>api2</code>, <code>api-internal</code>. Naming conventions are consistent within an organisation, which is why this works.</li>
</ol>
<p><b>Zone transfer</b> (AXFR) returns the entire zone in one request and is a misconfiguration rather than an attack technique. It is rare now and costs one command to test — <code>dig AXFR example.com @ns1.example.com</code> — and when it works it ends the enumeration phase immediately.</p>

<h3>Subdomain takeover, which you will find</h3>
<p>A CNAME points at a cloud resource that no longer exists. An attacker registers that resource name on the provider and now serves arbitrary content from the organisation's subdomain, with a valid certificate and the domain's reputation — and in some configurations receives cookies scoped to the parent domain.</p>
<p>Detection: resolve every subdomain and look for a CNAME to a provider that returns a "no such bucket", "no such app" or similar provider-specific error. Those strings are documented per provider, which is why tools such as <code>subjack</code> and <code>nuclei</code> can check automatically.</p>
<p>In an engagement, <b>confirm the dangling state and stop</b>. Actually claiming the resource proves the finding and also means you now control a subdomain of your client's domain, which creates a problem for both of you. Report it as confirmed-dangling with the evidence, and let them claim it themselves.</p>

<div class="callout warn">
<h4>Where passive becomes active</h4>
<p>DNS brute-forcing queries a resolver, not usually the target — so it is quiet from the target's perspective but it is traffic, and if you use the target's own name servers as the resolver it is traffic to them. Once a name resolves and you make an HTTP request to it, you are unambiguously active and need authorisation.</p>
<p>The practical rule for an engagement: passive aggregation needs no permission and should be done before the window opens. Anything that touches the target's hosts waits for the window.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'People, email and the human surface',
      html: `
<h2>People, email and the human surface</h2>
<p>Module 8 established that credentials and phishing dominate initial access. Recon against people is how an attacker makes that work, and understanding it is how you test and defend it.</p>

<h3>Establishing the email format</h3>
<p>Most organisations use one predictable format. Determine it once and you can construct an address for anybody whose name you know.</p>
<p>Sources: the organisation's own website and press releases, document metadata from published PDFs, professional networking profiles, conference speaker listings, code repository commit metadata, and mailing list archives. One confirmed address establishes the pattern — <code>firstname.lastname</code>, <code>finitial.lastname</code>, <code>firstname</code> — and from there a staff list becomes an address list.</p>

<div class="callout">
<h4>Git commit metadata, which people forget</h4>
<p>Every commit records an author name and email. If an organisation has any public repository, <code>git log --format='%an %ae' | sort -u</code> produces a list of real names and work email addresses, instantly and from a local clone with no requests to anyone.</p>
<p>Developers also frequently commit from personal addresses, which links a work identity to a personal one — useful to an attacker building a targeting profile, and a privacy consideration worth raising in a report.</p>
</div>

<h3>Credential exposure from unrelated breaches</h3>
<p>People reuse passwords. A staff member's credentials exposed in an unrelated service breach years ago are frequently still valid, or still the base of their current password with a number changed.</p>
<p><b>Have I Been Pwned</b> offers domain search to verified domain owners, which is the legitimate defensive use: find out which of your users appear in breach corpora and force a reset. The offensive equivalent uses the same data from less reputable sources.</p>
<p>What this means operationally: <b>credential stuffing is the highest-return attack against most organisations</b>, it requires no exploit, and it is defeated almost entirely by phishing-resistant MFA. Module 26 covers the mechanics; the recon phase is where the target list is built.</p>

<h3>Mail security posture, read from DNS</h3>
<p>Three records tell you how easy the organisation is to impersonate:</p>
<ul>
<li><b>SPF</b> — which hosts may send as the domain. Ending in <code>~all</code> is a soft fail, <code>-all</code> a hard fail. Ending in <code>+all</code> authorises the entire internet and does appear in the wild.</li>
<li><b>DKIM</b> — cryptographic signing of outbound mail.</li>
<li><b>DMARC</b> — what receivers should do when SPF and DKIM fail. <code>p=none</code> means monitor only and enforces nothing; <code>p=quarantine</code> and <code>p=reject</code> enforce.</li>
</ul>
<p>A domain with <code>p=none</code> can be spoofed directly, which makes phishing its own staff trivially easy. This is a finding you can establish in one DNS query, before the engagement window opens, and it is one of the highest value-per-second checks in all of reconnaissance.</p>
<p>Also note <b>look-alike domains</b>: register-adjacent names such as <code>examp1e.com</code> or <code>example-support.com</code>. Certificate transparency monitoring finds these too, because an attacker preparing a phishing campaign usually obtains a certificate first.</p>

<div class="callout bad">
<h4>The ethical boundary here is sharper than elsewhere</h4>
<p>Recon against people means collecting information about identifiable individuals, which engages privacy law independently of computer misuse law — GDPR and Indonesia's UU 27/2022 both apply to this processing.</p>
<p>In an engagement: collect only what the scope requires, hold it encrypted, destroy it on the agreed schedule, and never publish it. Do not profile people's families, their home addresses or their personal lives, even where that information is technically public and even where it would improve a pretext. The fact that a social engineering engagement is authorised does not make unlimited profiling of named employees proportionate.</p>
<p>Outside an engagement, do not do this at all. Building a dossier on a named person you have no authorisation to test is not research.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Organising recon output so it is usable',
      html: `
<h2>Organising recon output so it is usable</h2>
<p>Recon produces volume. A medium organisation yields hundreds of subdomains, thousands of indexed URLs and dozens of third-party services. Unorganised, this is noise; organised, it is a target list.</p>

<h3>The structure worth imposing</h3>
<p>Maintain four lists from the start, and update them continuously rather than at the end:</p>
<ol>
<li><b>Hosts</b> — every name and address found, with the source that found it and whether it resolves. Resolution status matters: a name from certificate transparency that no longer resolves is history, and a name that resolves but was in no log is interesting precisely because nobody knew about it.</li>
<li><b>Services</b> — once you reach module 15, what runs where, with versions.</li>
<li><b>Identities</b> — email format, named staff, exposed credentials, and the technologies each person's role implies.</li>
<li><b>Third parties</b> — every external service in SPF, TXT verification tokens, CNAMEs and page resources. Each is a trust relationship and a potential path in.</li>
</ol>

<div class="callout">
<h4>The question that turns recon into findings</h4>
<p>For every item on the host list, ask: <b>does the organisation know this exists?</b></p>
<p>The ones where the answer is no are where the vulnerabilities are, and the reason is structural rather than coincidental. An asset nobody knows about is not patched, not monitored, not backed up and not in scope for any previous assessment. The 2019 marketing microsite, the staging environment with production data, the demo server, the abandoned subdomain — these are the findings, and recon is how you find them before the client does.</p>
</div>

<h3>Prioritising the target list</h3>
<p>Not every discovered host deserves equal attention. Rank by:</p>
<ul>
<li><b>Indicators of neglect.</b> Names containing <code>old</code>, <code>legacy</code>, <code>test</code>, <code>dev</code>, <code>staging</code>, <code>backup</code>, <code>tmp</code>, or a year in the past. These are the highest-yield targets in almost every assessment.</li>
<li><b>Function implied by the name.</b> <code>vpn</code>, <code>remote</code>, <code>citrix</code>, <code>owa</code>, <code>jenkins</code>, <code>git</code>, <code>admin</code>, <code>jira</code> — each names a system with known attack paths and, frequently, a web interface that should never have been exposed.</li>
<li><b>Technology age.</b> A banner indicating software several major versions behind is a stronger signal than any single CVE.</li>
<li><b>Isolation.</b> A host on an address range of its own, away from the main hosting, is often forgotten infrastructure.</li>
</ul>

<h3>The defensive mirror</h3>
<p>Everything in this module is something a defender should run against their own organisation on a schedule, because attackers certainly are. The defensive version of recon is <b>external attack surface management</b>, and it answers the question module 8 posed: how would we know if something new appeared?</p>
<ul>
<li>Monitor certificate transparency for your own domains and alert on unexpected names — both your own shadow IT and look-alike domains someone else is preparing.</li>
<li>Enumerate your own subdomains monthly and diff against the previous run. Investigate every addition and every removal.</li>
<li>Check for dangling DNS records continuously. This is the cheapest severe finding to prevent and the easiest to accumulate.</li>
<li>Search code hosting for your own domain names and internal hostnames.</li>
<li>Monitor breach corpora for your domain and force resets.</li>
<li>Read your own job adverts and ask whether they need to name the firewall vendor.</li>
</ul>

<div class="callout warn">
<h4>Recon is never finished</h4>
<p>It is tempting to treat recon as a phase that completes. It does not. Enumeration in module 15 reveals names in certificates and virtual host configurations; exploitation in module 17 reveals internal hostnames in error messages; post-exploitation in module 25 reveals the internal network entirely.</p>
<p>Keep the lists open for the whole engagement and add to them as you go. The most common structural mistake in an assessment is finishing recon on day one and never returning to it, which means every name discovered after day one goes unexamined.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm14q1', type: 'mcq',
        stem: 'Why are certificate transparency logs such a productive reconnaissance source?',
        options: [
          { t: 'Every publicly trusted certificate is logged to append-only public logs, producing a searchable history of hostnames including internal and staging names', correct: true, why: 'There is no opt-out and no way to detect a search. Names like staging-admin or legacy-crm reveal both existence and function.' },
          { t: 'They record every DNS query made against the domain', why: 'They record certificate issuance, not DNS resolution. Passive DNS covers that.' },
          { t: 'They list the open ports on each certificate-bearing host', why: 'Port data comes from internet-wide scan datasets, not certificate logs.' },
          { t: 'They are only available to accredited security researchers', why: 'They are entirely public, by design, so that mis-issuance cannot be hidden.' }
        ],
        explain: 'Defenders should monitor their own domains in these logs and treat unexpected names as inventory findings.'
      },
      {
        id: 'm14q2', type: 'mcq',
        stem: 'A credential was committed to a public repository and removed in a later commit. What is the correct assessment?',
        options: [
          { t: 'It must be treated as compromised and rotated, because it remains retrievable in commit history and possibly in the fork network', correct: true, why: 'Deletion in a later commit does not remove history. On GitHub it may persist in forks even after a force-push.' },
          { t: 'It is safe, because the current HEAD no longer contains it', why: 'History is the point. git log -p retrieves it in seconds.' },
          { t: 'It is safe if the repository was made private afterwards', why: 'Anything public at any point must be assumed to have been cloned.' },
          { t: 'It depends on whether the repository had any stars or forks', why: 'Automated scrapers index public commits continuously, regardless of popularity.' }
        ],
        explain: 'Rotate, do not delete. This is frequently the highest-impact finding in an entire assessment, and it comes from reading.'
      },
      {
        id: 'm14q3', type: 'multi',
        stem: 'What can be learned from a domain\'s TXT records? Select all that apply.',
        options: [
          { t: 'The SPF record names every system authorised to send mail as the domain', correct: true, why: 'Effectively an inventory of their marketing platforms, CRM, ticketing and monitoring tools.' },
          { t: 'Domain verification tokens name SaaS providers the organisation has registered with', correct: true, why: 'These accumulate and are never pruned, so they list services going back years.' },
          { t: 'The DMARC policy, which indicates how easily the domain can be spoofed', correct: true, why: 'p=none enforces nothing, making staff phishing from the real domain trivially easy.' },
          { t: 'The internal IP address ranges used by the organisation', why: 'TXT records do not carry internal addressing. That comes from other sources entirely.' }
        ],
        explain: 'Each third party in that list is a trust relationship and a potential path in.'
      },
      {
        id: 'm14q4', type: 'mcq',
        stem: 'A subdomain has a CNAME pointing at a cloud resource that returns a provider error indicating the resource does not exist. During an authorised engagement, what should you do?',
        options: [
          { t: 'Confirm the dangling state, document the evidence, and report it without claiming the resource', correct: true, why: 'Claiming it proves the finding and leaves you controlling a subdomain of your client\'s domain, which creates a problem for both parties.' },
          { t: 'Register the resource to prove exploitability conclusively', why: 'Unnecessary for proof and creates a real liability. Let the client claim it.' },
          { t: 'Ignore it, since a non-resolving subdomain has no impact', why: 'It resolves. The impact is that anyone can serve content from the client\'s domain with a valid certificate.' },
          { t: 'Register it and transfer it to the client at the end of the engagement', why: 'Well intentioned and still means you held control of their domain, which is outside almost any scope.' }
        ],
        explain: 'Minimise impact: prove the finding and stop. The principle from module 13 applies directly.'
      },
      {
        id: 'm14q5', type: 'mcq',
        stem: 'Which DNS misconfiguration returns an entire zone in a single request and ends the enumeration phase immediately when present?',
        options: [
          { t: 'An unrestricted zone transfer (AXFR)', correct: true, why: 'One command — dig AXFR example.com @ns1.example.com — returns every record. Rare now and always worth testing.' },
          { t: 'A wildcard A record', why: 'A wildcard makes every name resolve, which obscures enumeration rather than assisting it.' },
          { t: 'A missing DNSSEC signature', why: 'DNSSEC concerns record authenticity, not disclosure of the zone.' },
          { t: 'An open recursive resolver', why: 'A real misconfiguration, used for amplification attacks, which does not disclose the zone.' }
        ],
        explain: 'It is a misconfiguration rather than an attack technique, and it costs one command to check.'
      },
      {
        id: 'm14q6', type: 'mcq',
        stem: 'How does a public code repository reveal an organisation\'s staff email addresses?',
        options: [
          { t: 'Every commit records an author name and email, so git log over a clone produces a list of real names and addresses', correct: true, why: 'git log --format=\'%an %ae\' | sort -u, locally, with no requests to anyone. It also links work identities to personal addresses where developers commit from both.' },
          { t: 'Through the repository\'s contributor statistics page only', why: 'The statistics page shows usernames; the commit metadata carries the addresses.' },
          { t: 'Only if the repository contains a CONTRIBUTORS file', why: 'The metadata is present in every commit regardless.' },
          { t: 'It does not — email addresses are redacted by the hosting provider', why: 'Providers offer privacy options that many developers never enable.' }
        ],
        explain: 'One confirmed address establishes the organisation\'s email format, and from there a staff list becomes an address list.'
      },
      {
        id: 'm14q7', type: 'fill',
        stem: 'Which DMARC policy value means monitor only, enforcing nothing against failing mail?',
        accept: ['p\\s*=?\\s*none', 'none'],
        answerShown: 'p=none',
        placeholder: 'a policy value',
        explain: 'A domain with p=none can be spoofed directly, making phishing of its own staff trivially easy. One DNS query establishes it.'
      },
      {
        id: 'm14q8', type: 'mcq',
        stem: 'Among discovered subdomains, which names most reliably indicate high-yield targets?',
        options: [
          { t: 'Names containing old, legacy, test, dev, staging, backup, or a past year', correct: true, why: 'These indicate neglect, and neglected assets are not patched, monitored, backed up or in scope for previous assessments.' },
          { t: 'Names matching the main production application', why: 'Production is the most scrutinised and best maintained surface.' },
          { t: 'Names using a wildcard certificate', why: 'A wildcard indicates active use and says nothing about neglect.' },
          { t: 'Names with the longest DNS TTL values', why: 'TTL reflects caching strategy, not maintenance state.' }
        ],
        explain: 'The question that turns recon into findings: does the organisation know this exists?'
      },
      {
        id: 'm14q9', type: 'mcq',
        stem: 'You find an administrative login page through a search engine result. What is the boundary?',
        options: [
          { t: 'Reading the indexed result is passive; requesting the page or attempting credentials is active and requires authorisation', correct: true, why: 'A search engine having indexed something does not make accessing it authorised. The distinction is whether you contact the target.' },
          { t: 'Both are passive, because the information was publicly indexed', why: 'Requesting the page sends traffic to the target, which is active by definition.' },
          { t: 'Both are active, so neither may be done without authorisation', why: 'Reading a third-party search index sends nothing to the target and is lawful.' },
          { t: 'Attempting default credentials is acceptable if you report the result', why: 'Reporting afterwards does not authorise the access, as module 13 established.' }
        ],
        explain: 'Passive aggregation needs no permission and should be done before the window opens. Anything touching the target waits.'
      },
      {
        id: 'm14q10', type: 'mcq',
        stem: 'What is the most common structural mistake in the reconnaissance phase of an assessment?',
        options: [
          { t: 'Treating recon as a phase that completes on day one, so names discovered later go unexamined', correct: true, why: 'Enumeration reveals names in certificates and virtual hosts, exploitation reveals internal hostnames in errors, and post-exploitation reveals the internal network. The lists must stay open.' },
          { t: 'Using too many automated tools rather than manual techniques', why: 'Tool choice is secondary. The structural failure is stopping.' },
          { t: 'Relying on certificate transparency instead of brute force', why: 'Both are needed and neither reliance is the structural error.' },
          { t: 'Documenting findings in report language too early', why: 'Writing findings in report language from the start is good practice, per module 13.' }
        ],
        explain: 'Keep the host, service, identity and third-party lists open for the whole engagement and add to them continuously.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: full passive recon on a domain you own',
    html: `
<p>This exercise is entirely passive and uses a domain <b>you own or have written permission to assess</b>. If you own no domain, use a major open-source project's domain — many run bug bounty programmes with published scope — and stay strictly within passive sources. Do not send a single request to any host you have not been authorised to touch.</p>

<h3>Part 1 — Certificate transparency</h3>
<p>Query <code>crt.sh</code> for <code>%.yourdomain.com</code>. Export every unique name. Then:</p>
<ul>
<li>Count them. Compare against the number you would have guessed.</li>
<li>Identify every name that suggests a non-production function.</li>
<li>Resolve each one and record which still resolve and which do not.</li>
</ul>
<p>Names that no longer resolve are history. Names that resolve but that you had forgotten are the finding.</p>

<h3>Part 2 — DNS</h3>
<p>Collect A, AAAA, MX, NS, SOA, TXT and CNAME records. From the TXT records alone, write the list of every third-party service the domain has ever verified with. From the SPF record, list every system authorised to send mail as you.</p>
<p>Then check your DMARC policy. If it is <code>p=none</code> or absent, that is a real finding on your own domain, and fixing it is the most valuable thing you will do today.</p>
<p>Test for zone transfer against each name server. It will almost certainly fail, and running the command once means you know what both the success and failure output look like.</p>

<h3>Part 3 — The human surface</h3>
<p>If you have any public repository, run <code>git log --format='%an &lt;%ae&gt;' | sort -u</code> over a clone and look at what it exposes. Check whether any commits come from addresses you did not intend to publish.</p>
<p>Check your own domain against Have I Been Pwned's domain search, which requires verifying ownership — exactly as it should. Note how many addresses appear and in which breaches.</p>

<h3>Part 4 — Search and archive</h3>
<p>Run the dork list from lesson one against your domain. Then look at the Wayback Machine for pages and files that no longer exist on the live site but whose URLs are now permanently public. Old endpoints, removed documents and deprecated API paths all persist there.</p>

<h3>Part 5 — The target list</h3>
<p>Produce the four lists from lesson four: hosts, services (empty for now — module 15 fills it), identities, third parties. Then rank the hosts by the neglect indicators and write one line per host on what you would examine first if you were attacking it.</p>

<div class="callout">
<h4>Then build the monitoring</h4>
<p>The defensive version of everything above is a cron job. Set up, at minimum, a monthly certificate transparency query for your domains that diffs against the previous run, and a monthly subdomain enumeration that does the same.</p>
<p>Investigating every addition is a five-minute task that answers the question from module 8 — how would we know if something new appeared? Most organisations cannot answer it, and you now can for your own estate.</p>
</div>
`
  }
};
