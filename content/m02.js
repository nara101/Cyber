export default {
  id: 'm02',
  title: 'Networking for security',
  intro: 'You do not need to be a network engineer. You need to know which protocols trust by default, because those are the ones attackers use.',
  lessons: [
    {
      id: 'l1',
      title: 'The layers, and what an attacker sees at each',
      html: `
<h2>The layers, and what an attacker sees at each</h2>
<p>The OSI model has seven layers and the TCP/IP model has four. Learn both names, but the useful question is: at each layer, what can an attacker on the path do?</p>

<table>
<thead><tr><th>Layer</th><th>Carries</th><th>Attacks that live here</th></tr></thead>
<tbody>
<tr><td>2 — Data link</td><td>MAC addresses, frames</td><td>ARP spoofing, MAC flooding, rogue DHCP, VLAN hopping</td></tr>
<tr><td>3 — Network</td><td>IP addresses, routing</td><td>IP spoofing, route manipulation, ICMP tunnelling</td></tr>
<tr><td>4 — Transport</td><td>TCP/UDP ports, sessions</td><td>Port scanning, SYN flood, session hijacking</td></tr>
<tr><td>7 — Application</td><td>HTTP, DNS, SMTP, SMB</td><td>Injection, request smuggling, DNS poisoning, protocol abuse</td></tr>
</tbody>
</table>

<p>Layers 5 and 6 (session and presentation) are real but rarely load-bearing in exam questions; TLS is usually placed at 6 or 5 depending on who is asking, which is itself a hint that the boundary is fuzzy.</p>

<div class="callout">
<h4>The practical version</h4>
<p>Layer 2 attacks need the attacker on your local segment. Layer 3 and 4 attacks need them on a path. Layer 7 attacks need nothing but the ability to send a request, which is why almost all of your exposure as a web developer is layer 7.</p>
<p>This also explains network segmentation as a control: it reduces how many systems a layer 2 attacker can reach after they get a foothold.</p>
</div>

<h3>Ports worth memorising</h3>
<p>Exams test these and so does real triage, because a connection to an unexpected port is often the first signal.</p>
<table>
<thead><tr><th>Port</th><th>Service</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td>22</td><td>SSH</td><td>Remote admin. Brute force target; also a tunnelling tool for attackers</td></tr>
<tr><td>53</td><td>DNS</td><td>Allowed outbound almost everywhere, so a favourite exfiltration channel</td></tr>
<tr><td>80 / 443</td><td>HTTP / HTTPS</td><td>Your attack surface, and the C2 channel that blends in</td></tr>
<tr><td>445</td><td>SMB</td><td>Windows file sharing. Lateral movement, ransomware spread</td></tr>
<tr><td>389 / 636</td><td>LDAP / LDAPS</td><td>Directory queries — enumeration of users and groups</td></tr>
<tr><td>3389</td><td>RDP</td><td>Exposed RDP remains a leading ransomware entry point</td></tr>
<tr><td>3306 / 5432</td><td>MySQL / PostgreSQL</td><td>Should never face the internet, frequently does</td></tr>
</tbody>
</table>
`
    },
    {
      id: 'l2',
      title: 'The handshake, and what a scan actually does',
      html: `
<h2>The handshake, and what a scan actually does</h2>
<p>TCP opens a connection in three steps: the client sends <code>SYN</code>, the server replies <code>SYN-ACK</code>, the client sends <code>ACK</code>. Connection established. It closes with <code>FIN</code> exchanges, or is torn down abruptly with <code>RST</code>.</p>
<p>Every port scanning technique is a variation on manipulating that exchange, and knowing which one leaves which trace is the difference between an attacker who is noticed and one who is not.</p>

<table>
<thead><tr><th>Scan</th><th>What it sends</th><th>Open port replies</th><th>Trace left</th></tr></thead>
<tbody>
<tr><td>TCP connect</td><td>Full three-way handshake</td><td>SYN-ACK, then completes</td><td>Logged by the application. Loud</td></tr>
<tr><td>SYN (half-open)</td><td>SYN, then RST instead of ACK</td><td>SYN-ACK</td><td>Often not logged by the app. Quieter</td></tr>
<tr><td>UDP</td><td>UDP datagram</td><td>Usually silence; closed replies ICMP port unreachable</td><td>Slow and ambiguous</td></tr>
<tr><td>FIN / Xmas / Null</td><td>Odd flag combinations</td><td>Silence if open, RST if closed</td><td>Evades some simple filters; fails on Windows</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>Scanning is not harmless and is not always legal</h4>
<p>Scanning a host you do not own or have written permission to test is, in many jurisdictions, an offence regardless of whether anything broke. Everything in this curriculum is practised against targets this site supplies or machines you own. This is not a formality — it is the line between the job and the charge.</p>
</div>

<h3>Reading a scan result like a defender</h3>
<p>When an analyst sees a scan in the logs, the useful questions are: one source or many, one port across many hosts or many ports on one host, and how fast?</p>
<ul>
<li><b>One port, many hosts</b> — the attacker is hunting for a specific vulnerable service. Expect exploitation attempts to follow within minutes.</li>
<li><b>Many ports, one host</b> — targeted enumeration. Someone has decided that host is interesting.</li>
<li><b>Slow and spread over days</b> — deliberate evasion of rate-based detection, which means a patient adversary rather than a commodity bot.</li>
</ul>

<h3>Three terms that get confused</h3>
<p><b>SYN flood</b> is a denial of service: half-open connections are left to exhaust the server's connection table. <b>SYN scan</b> is reconnaissance using the same half-open trick. <b>Session hijacking</b> is taking over an established connection, which at layer 4 requires predicting sequence numbers and at layer 7 usually just means stealing a cookie.</p>
`
    },
    {
      id: 'l3',
      title: 'The protocols that trust by default',
      html: `
<h2>The protocols that trust by default</h2>
<p>ARP, DHCP and DNS were designed for cooperative networks. None of them authenticates anything by default. That single fact generates a whole family of attacks.</p>

<h3>ARP: whoever answers first, wins</h3>
<p>A host that wants to reach an IP on its local segment broadcasts "who has 192.168.1.1?" and believes the first reply. An attacker on the same segment replies with their own MAC address and now receives traffic meant for the gateway. That is <b>ARP spoofing</b>, and it is how most on-path (man-in-the-middle) attacks on a local network begin.</p>
<p>What saves you is not ARP — nothing fixes ARP. It is TLS above it. An attacker on the path sees encrypted traffic they cannot read or alter, provided certificate validation is working.</p>

<h3>DHCP: an unauthenticated offer of your entire configuration</h3>
<p>A rogue DHCP server can hand clients its own address as the default gateway and its own DNS server. The client has no way to tell a legitimate offer from a hostile one. Controls are switch-level: DHCP snooping, which only trusts offers from designated ports.</p>

<h3>DNS: the one you will see in every investigation</h3>
<p>DNS turns names into addresses, and it is involved in almost every intrusion somewhere.</p>
<ul>
<li><b>DNS as a C2 channel.</b> Outbound DNS is permitted nearly everywhere, so malware encodes data into subdomain labels and the attacker's authoritative server reads it. Looks like <code>a7f3b2c9d1.exfil.example.com</code>, in volume.</li>
<li><b>DNS tunnelling for exfiltration.</b> The same mechanism, used to move data out slowly.</li>
<li><b>Cache poisoning.</b> Injecting false records so clients go to an attacker's address.</li>
<li><b>Domain fronting and fast flux.</b> Hiding the real destination or rotating it rapidly.</li>
</ul>

<div class="callout">
<h4>What to look for in DNS logs</h4>
<p>Unusually long subdomain labels. High query volume to a single domain from a single host. Many unique subdomains under one parent. Queries to domains registered in the last few days. Requests at a regular interval, which is beaconing — automation does not get bored, and humans are never that punctual.</p>
</div>

<h3>Protections worth knowing by name</h3>
<p><b>DNSSEC</b> signs records so a resolver can verify they were not tampered with. It provides integrity and authenticity, <i>not</i> confidentiality — a classic exam trap. <b>DoH</b> and <b>DoT</b> encrypt DNS queries in transit, giving confidentiality, and in doing so take DNS visibility away from your own defenders. Both facts are true at once, which is the point.</p>
`
    },
    {
      id: 'l4',
      title: 'TLS, and where it is actually attacked',
      html: `
<h2>TLS, and where it is actually attacked</h2>
<p>TLS gives you confidentiality, integrity and authenticity of a connection. It does not make an application secure. A site with a perfect TLS configuration and an SQL injection flaw is a securely encrypted route to a compromised database.</p>

<h3>The handshake, briefly</h3>
<ol>
<li>Client sends a hello: supported versions, cipher suites, and the server name it wants (SNI).</li>
<li>Server picks a version and suite, and sends its certificate chain.</li>
<li>Client validates the chain: signature, validity dates, hostname match, revocation, and a trusted root.</li>
<li>Both derive session keys. In TLS 1.3 this is a key exchange with forward secrecy, in one round trip.</li>
<li>Everything after is encrypted with symmetric keys.</li>
</ol>
<p>Asymmetric cryptography is used to agree the keys; symmetric cryptography carries the data, because it is far faster. That division is worth remembering — it is the answer to a lot of exam questions.</p>

<h3>Forward secrecy, in one sentence</h3>
<p>With ephemeral key exchange, session keys are not recoverable from the server's long-term private key, so an attacker who records traffic today and steals the key later still cannot read it. Without it, one stolen key decrypts years of recorded sessions.</p>

<div class="callout warn">
<h4>Harvest now, decrypt later</h4>
<p>Forward secrecy protects against a stolen key, not against a future cryptographic break. Adversaries are recording encrypted traffic now on the assumption that quantum computers will eventually break today's key exchange. For data that must stay confidential past 2030, that is a present-tense risk, not a future one. This is why post-quantum migration has binding deadlines, covered in module 51.</p>
</div>

<h3>Where it actually goes wrong</h3>
<ul>
<li><b>Certificate validation disabled.</b> The single most common real failure, usually added during development to make an error go away and never removed. In code: <code>verify=False</code>, <code>rejectUnauthorized: false</code>, a trust-all manager. This turns TLS into encryption with no authentication, which an on-path attacker defeats completely.</li>
<li><b>Hostname not checked.</b> A valid certificate for a different domain is still a valid certificate. If you do not check the name, any certificate works.</li>
<li><b>Mixed content and downgrade.</b> An HTTPS page loading HTTP resources, or a stripped redirect. HSTS exists for this.</li>
<li><b>Expired or weak chains.</b> Operationally the most common outage cause in this list, which is why certificate lifecycle management is a real discipline.</li>
</ul>

<h3>What certificate transparency gives an attacker</h3>
<p>Every publicly trusted certificate is logged in public CT logs. Defenders use this to spot look-alike domains being prepared for phishing. Attackers use the same logs to enumerate your subdomains, including internal-sounding ones you did not mean to publicise. Issuing a certificate for <code>staging-admin.yourcompany.com</code> announces that host to the world. You will use this in a challenge later.</p>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm02q1', type: 'mcq',
        stem: 'An attacker on the same LAN replies to broadcast address-resolution requests with their own MAC address, placing themselves between a host and its gateway. Which attack is this, and at which layer?',
        options: [
          { t: 'ARP spoofing, layer 2', correct: true, why: 'ARP maps IP to MAC, operates at the data link layer, and authenticates nothing.' },
          { t: 'DNS poisoning, layer 7', why: 'DNS resolves names to addresses, not addresses to hardware, and the scenario describes MAC replies.' },
          { t: 'IP spoofing, layer 3', why: 'IP spoofing forges source addresses in packets; this describes forged hardware address replies.' },
          { t: 'Session hijacking, layer 4', why: 'That means taking over an established session, not positioning yourself on the path.' }
        ],
        explain: 'ARP has no authentication. The practical defence is TLS above it, plus switch features such as dynamic ARP inspection.'
      },
      {
        id: 'm02q2', type: 'order',
        stem: 'Put the TCP three-way handshake in order, then the usual next step for a half-open scan.',
        items: ['Client sends SYN', 'Server replies SYN-ACK', 'Scanner sends RST instead of completing', 'Port recorded as open without a full connection'],
        explain: 'A SYN scan never completes the handshake, so many applications never log the connection attempt.'
      },
      {
        id: 'm02q3', type: 'mcq', mono: true,
        options: [
          { t: 'query: 8a3f1c9e2b7d4a6f.data.update-cdn.net TXT', correct: true, why: 'A long random-looking label under a single parent, with TXT records, is the classic shape of DNS tunnelling or C2.' },
          { t: 'query: www.google.com A', why: 'Ordinary lookup of a common host.' },
          { t: 'query: api.stripe.com A', why: 'Expected for an application taking payments.' },
          { t: 'query: mail.company.local SRV', why: 'Internal service lookup, normal on a corporate network.' }
        ],
        stem: 'One of these DNS queries should be investigated first. Which, and why?',
        explain: 'Long encoded labels, one parent domain, and TXT records together suggest data moving over DNS.'
      },
      {
        id: 'm02q4', type: 'mcq',
        stem: 'Which statement about DNSSEC is correct?',
        options: [
          { t: 'It provides integrity and authenticity of DNS records, but not confidentiality', correct: true, why: 'DNSSEC signs records. Anyone can still read the queries and answers.' },
          { t: 'It encrypts DNS queries so they cannot be observed', why: 'That is DoH or DoT. DNSSEC signs, it does not encrypt.' },
          { t: 'It prevents DNS-based data exfiltration', why: 'Signing records does nothing about a host sending data to an attacker-controlled authoritative server.' },
          { t: 'It replaces the need for TLS certificate validation', why: 'Different layers, different problems.' }
        ],
        explain: 'Signing is integrity and authenticity. Encryption is confidentiality. Keep the two separate.'
      },
      {
        id: 'm02q5', type: 'mcq',
        stem: 'A developer adds rejectUnauthorized: false to make a TLS error disappear in staging, and the setting reaches production. What is the practical effect?',
        options: [
          { t: 'Traffic is still encrypted, but an on-path attacker can present any certificate and intercept it', correct: true, why: 'Without validation there is no authentication, so encryption is to whoever is in the middle.' },
          { t: 'TLS is disabled entirely and traffic is plaintext', why: 'Encryption still happens; the identity check is what is skipped.' },
          { t: 'Only certificate expiry is ignored, which is low risk', why: 'It disables the whole validation path, not just dates.' },
          { t: 'Nothing, because the server still proves its identity', why: 'Proving identity is exactly what was switched off.' }
        ],
        explain: 'Encryption without authentication protects you from a passive eavesdropper and from nobody else.'
      },
      {
        id: 'm02q6', type: 'multi',
        stem: 'Which observations in DNS logs are reasonable indicators of beaconing or tunnelling? Select all that apply.',
        options: [
          { t: 'Queries from one host at a near-constant interval over hours', correct: true, why: 'Regularity is machine behaviour. Human-driven traffic is bursty.' },
          { t: 'Hundreds of unique subdomains under a single parent domain', correct: true, why: 'Each label is carrying data. This is the signature of tunnelling.' },
          { t: 'A spike in queries to a popular CDN during business hours', why: 'Expected behaviour on any corporate network.' },
          { t: 'Unusually long subdomain labels of apparently random characters', correct: true, why: 'Encoded payloads in labels look exactly like this.' }
        ],
        explain: 'Volume alone is weak evidence. Regularity, uniqueness and label length together are strong.'
      },
      {
        id: 'm02q7', type: 'mcq',
        stem: 'Why is outbound port 53 a favoured exfiltration channel even in well-defended networks?',
        options: [
          { t: 'DNS is almost always permitted outbound, so the traffic does not stand out as blocked', correct: true, why: 'Egress filtering rarely blocks DNS because doing so breaks name resolution for everything.' },
          { t: 'DNS traffic is encrypted by default and cannot be inspected', why: 'Classic DNS is plaintext. DoH changes this, but that is not the reason for the preference.' },
          { t: 'DNS packets are too small to carry data', why: 'They are small, which makes exfiltration slow, not impossible.' },
          { t: 'Firewalls cannot log UDP traffic', why: 'They can, and do.' }
        ],
        explain: 'Attackers prefer channels you cannot switch off. That is also why HTTPS is the other favourite.'
      },
      {
        id: 'm02q8', type: 'fill',
        stem: 'Which TCP flag does a closed port send in response to a FIN scan probe?',
        accept: ['^rst$', 'rst', 'reset'],
        answerShown: 'RST',
        placeholder: 'three letters',
        explain: 'Open ports stay silent to a bare FIN; closed ports reply RST. Windows replies RST either way, which is why the scan is unreliable there.'
      },
      {
        id: 'm02q9', type: 'mcq',
        stem: 'An analyst sees a single source address probing TCP 445 across 4,000 internal hosts in ninety seconds. The most useful immediate reading is:',
        options: [
          { t: 'Lateral movement reconnaissance looking for SMB, likely a compromised internal host', correct: true, why: 'One port across many internal hosts is a hunt for a specific service; 445 is the ransomware spread path.' },
          { t: 'A misconfigured backup agent', why: 'Possible, but 445 across the whole estate at that speed is the known pattern for SMB enumeration.' },
          { t: 'An external port scan that penetrated the firewall', why: 'The source is internal, which is the significant detail.' },
          { t: 'Normal Windows name resolution traffic', why: 'Name resolution does not sweep every host on one port in sequence.' }
        ],
        explain: 'The shape of a scan tells you the intent. One port, many hosts means they already know what they are looking for.'
      },
      {
        id: 'm02q10', type: 'mcq',
        stem: 'Which pair correctly matches mechanism to property?',
        options: [
          { t: 'Ephemeral key exchange provides forward secrecy; HSTS prevents protocol downgrade', correct: true, why: 'Both statements hold. Ephemeral keys are not recoverable from the long-term key; HSTS forces HTTPS.' },
          { t: 'HSTS provides forward secrecy; DNSSEC encrypts queries', why: 'Neither half is true.' },
          { t: 'Certificate pinning provides confidentiality; SNI hides the destination', why: 'Pinning is an authenticity control, and SNI historically reveals the destination name.' },
          { t: 'TLS 1.3 removes the need for certificate validation', why: 'It still validates certificates; it removes weak cipher suites and a round trip.' }
        ],
        explain: 'Match mechanism to the property it actually delivers. Exams reward precision here.'
      },
      {
        id: 'm02q11', type: 'mcq',
        stem: 'Certificate transparency logs help defenders spot look-alike domains. What do they give attackers?',
        options: [
          { t: 'A list of subdomains an organisation has issued certificates for, including internal-sounding hosts', correct: true, why: 'Every publicly trusted certificate is logged, so issuing one publishes the name.' },
          { t: 'The private keys associated with those certificates', why: 'Private keys are never in the logs.' },
          { t: 'The ability to revoke the organisation\'s certificates', why: 'Only the CA or subscriber can request revocation.' },
          { t: 'Plaintext of past TLS sessions', why: 'Logs contain certificates, not traffic.' }
        ],
        explain: 'The same transparency that protects you also enumerates you. You will use this in the Certificate challenge.'
      },
      {
        id: 'm02q12', type: 'multi',
        stem: 'Which controls meaningfully reduce the impact of an attacker who has gained a foothold on one internal host? Select all that apply.',
        options: [
          { t: 'Network segmentation between user and production networks', correct: true, why: 'It bounds what the foothold can reach at layer 2 and 3.' },
          { t: 'Egress filtering with an allowlist of permitted outbound destinations', correct: true, why: 'It constrains command and control and exfiltration paths.' },
          { t: 'A stronger password policy for the external VPN', why: 'Useful generally, but the attacker is already inside in this scenario.' },
          { t: 'Internal TLS between services', correct: true, why: 'It denies an on-path attacker readable traffic after the foothold.' }
        ],
        explain: 'Assume breach means asking what each control does after the attacker is already inside.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: read the capture',
    html: `
<p>Below is a simplified connection log from one workstation over four minutes. Work out what happened, in order, and write a two-sentence summary an analyst could hand to a colleague.</p>
<div class="artifact-box">
<div class="ab-head">conn.log — workstation WS-4471 (10.14.3.22)</div>
<pre><code>09:14:02  10.14.3.22:51204 -> 10.14.0.1:53     udp  query  update-cdn.net          A
09:14:02  10.14.3.22:51205 -> 10.14.0.1:53     udp  query  update-cdn.net          A
09:14:03  10.14.3.22:49881 -> 203.0.113.47:443 tcp  SYN-ACK-ACK  bytes_out=412 bytes_in=1204
09:14:33  10.14.3.22:49882 -> 203.0.113.47:443 tcp  SYN-ACK-ACK  bytes_out=406 bytes_in=1198
09:15:03  10.14.3.22:49883 -> 203.0.113.47:443 tcp  SYN-ACK-ACK  bytes_out=414 bytes_in=1211
09:15:33  10.14.3.22:49884 -> 203.0.113.47:443 tcp  SYN-ACK-ACK  bytes_out=409 bytes_in=1205
09:16:03  10.14.3.22:49885 -> 203.0.113.47:443 tcp  SYN-ACK-ACK  bytes_out=411 bytes_in=1199
09:16:41  10.14.3.22:52003 -> 10.14.3.0/24:445 tcp  SYN   254 hosts, 11 SYN-ACK
09:17:12  10.14.3.22:52440 -> 10.14.3.88:445   tcp  SYN-ACK-ACK  bytes_out=1840221 bytes_in=3022
09:18:30  10.14.3.22:51290 -> 10.14.0.1:53     udp  query  4f2a9c81b3.d.update-cdn.net  TXT
09:18:31  10.14.3.22:51291 -> 10.14.0.1:53     udp  query  9b7e2d04a1.d.update-cdn.net  TXT
09:18:31  10.14.3.22:51292 -> 10.14.0.1:53     udp  query  c3f81a92e7.d.update-cdn.net  TXT</code></pre>
</div>
<p>Questions to answer before you read on:</p>
<ol>
<li>What is happening between 09:14:03 and 09:16:03, and what single feature of those rows gives it away?</li>
<li>What does the 09:16:41 row represent, and what is the attacker looking for?</li>
<li>What is the significance of <code>bytes_out=1840221</code> at 09:17:12?</li>
<li>What changed at 09:18:30, and which of the three CIA properties is now under attack?</li>
<li>Which single network control, applied before any of this, would have had the largest effect?</li>
</ol>
<details style="margin-top:1.5rem">
<summary style="cursor:pointer;color:var(--accent);font-weight:600">Show the reading</summary>
<div style="margin-top:1rem">
<p><b>1.</b> Beaconing. Five connections at exactly 30-second intervals with near-identical byte counts. Humans and normal applications do not produce that regularity. This is command and control over HTTPS.</p>
<p><b>2.</b> An SMB sweep of the local /24. Eleven hosts answered on 445. The attacker is enumerating file shares and lateral movement targets.</p>
<p><b>3.</b> 1.8 MB sent <i>to</i> an internal host over SMB. Data is moving inward, which usually means staging — collecting files on one host before taking them out.</p>
<p><b>4.</b> DNS tunnelling has started: unique random labels under one parent, TXT records, in rapid succession. Confidentiality is now under attack, and the earlier phases were reconnaissance and staging for exactly this.</p>
<p><b>5.</b> Egress filtering. Both the C2 channel and the DNS exfiltration depend on reaching an attacker-controlled destination. Segmentation would have limited step 2, but egress control cuts steps 1 and 4, which are the ones that cause the loss.</p>
</div>
</details>
`
  }
};
