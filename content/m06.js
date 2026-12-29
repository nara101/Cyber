export default {
  id: 'm06',
  title: 'Web application fundamentals',
  intro: 'Every web vulnerability in phase 2 is a violation of something in this module. If you understand origins, cookies and where the browser draws its trust boundaries, most of the Top 10 stops being a list to memorise and starts being obvious.',
  lessons: [
    {
      id: 'l1',
      title: 'HTTP, and the fact that the client controls everything',
      html: `
<h2>HTTP, and the fact that the client controls everything</h2>
<p>HTTP is stateless, text-based and entirely under the control of whoever is on the other end. That last clause is the one that matters, and it is the single most important sentence in web security.</p>

<div class="callout bad">
<h4>Everything from the client is attacker-controlled</h4>
<p>Not just form fields. The URL, every query parameter, every path segment, every header, every cookie, the request body, the HTTP method, the <code>Content-Type</code>, the <code>Referer</code>, the <code>User-Agent</code>, the <code>Host</code>, hidden form inputs, and anything JavaScript validated before sending.</p>
<p>A browser is a convention, not a constraint. <code>curl</code> sends whatever you type. Every client-side check is a usability feature; none of them is a security control. If you internalise only one thing from this module, make it this.</p>
</div>

<h3>Methods, and the safety the specification does not enforce</h3>
<p><b>GET</b> retrieves. <b>POST</b> submits. <b>PUT</b> replaces, <b>PATCH</b> partially updates, <b>DELETE</b> removes. GET and HEAD are defined as <i>safe</i>, meaning they should not change server state, and GET, PUT and DELETE are <i>idempotent</i>, meaning repeating them changes nothing further.</p>
<p>"Should" is doing a lot of work there. An application that deletes a record on <code>GET /account/delete?id=5</code> is specification-violating and exploitable: a GET can be triggered from an <code>&lt;img&gt;</code> tag on any site in the world, with no JavaScript and no form, which is CSRF at its easiest. It also means a search engine crawler can delete your data, which has genuinely happened to real companies.</p>

<h3>Status codes that mean something in security work</h3>
<table>
<thead><tr><th>Code</th><th>Meaning</th><th>What it tells an attacker</th></tr></thead>
<tbody>
<tr><td>200 / 302</td><td>OK / redirect</td><td>Differing responses for valid and invalid usernames is user enumeration</td></tr>
<tr><td>401</td><td>Unauthenticated</td><td>You are not logged in — credentials needed</td></tr>
<tr><td>403</td><td>Unauthorised</td><td>You are logged in but not allowed. Confirms the resource exists</td></tr>
<tr><td>404</td><td>Not found</td><td>Returning 404 instead of 403 hides existence — sometimes deliberate</td></tr>
<tr><td>429</td><td>Rate limited</td><td>Which endpoints are limited, and which are not</td></tr>
<tr><td>500</td><td>Server error</td><td>Something unexpected got through input handling. Very interesting</td></tr>
</tbody>
</table>
<p>The security-relevant insight is about <b>differences</b>. A login that returns "user not found" for one input and "wrong password" for another has told the attacker which usernames exist. The same leak happens through response timing, response length, and the number of redirects — which is why a correct implementation returns an identical response, in a comparable amount of time, for both cases.</p>

<h3>The Host header, which is also input</h3>
<p>A single server hosts many sites, so the <code>Host</code> header selects which. The header comes from the client. If the application builds absolute URLs from it — a password reset link, say — an attacker can change the host and receive the victim's reset token at their own server. The fix is an allowlist of expected hostnames, applied at the web server, not trust in the header.</p>
`
    },
    {
      id: 'l2',
      title: 'Cookies, sessions, and the attributes that matter',
      html: `
<h2>Cookies, sessions, and the attributes that matter</h2>
<p>HTTP has no memory, so sessions are bolted on. The bolt is a cookie, and its attributes are the difference between a session that can be stolen and one that cannot.</p>

<h3>The attributes, and what each one stops</h3>
<table>
<thead><tr><th>Attribute</th><th>Effect</th><th>Attack it blocks</th></tr></thead>
<tbody>
<tr><td><code>Secure</code></td><td>Sent only over HTTPS</td><td>Interception on a plaintext request</td></tr>
<tr><td><code>HttpOnly</code></td><td>Unreadable from JavaScript</td><td>Cookie theft via XSS</td></tr>
<tr><td><code>SameSite=Lax</code></td><td>Not sent on cross-site subrequests; sent on top-level GET navigation</td><td>Most CSRF. The modern browser default</td></tr>
<tr><td><code>SameSite=Strict</code></td><td>Never sent cross-site at all</td><td>All CSRF, at the cost of breaking inbound links into logged-in pages</td></tr>
<tr><td><code>SameSite=None</code></td><td>Always sent — and <i>requires</i> <code>Secure</code></td><td>Nothing. Only for deliberate cross-site use</td></tr>
<tr><td><code>__Host-</code> prefix</td><td>Browser enforces Secure, no Domain, path /</td><td>Subdomain cookie injection</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>HttpOnly limits the damage; it does not fix XSS</h4>
<p>A common misreading. With <code>HttpOnly</code>, script cannot read the cookie — but script running in the page can still <i>use</i> the session, because the browser attaches the cookie to the requests that script makes. The attacker cannot export your session, but they can change your email address and add their own recovery method from inside your session.</p>
<p><code>HttpOnly</code> converts session theft into session riding. That is a worthwhile reduction and not a remedy.</p>
</div>

<h3>Domain scope, and why subdomains are a trust boundary</h3>
<p>A cookie set with <code>Domain=example.com</code> is sent to <code>example.com</code> and every subdomain. So a forgotten marketing site on <code>promo.example.com</code>, running an outdated CMS, is inside your session's blast radius. Compromise it and you read the session cookie for the main application.</p>
<p>Worse, because the same-origin policy treats cookies differently from everything else: any subdomain can <i>write</i> a cookie scoped to the parent domain. That is session fixation by a neighbour. The <code>__Host-</code> prefix exists to make it impossible, by refusing to accept the cookie unless it has no <code>Domain</code> attribute at all.</p>

<h3>Server sessions versus stateless tokens</h3>
<p>Two designs, with a trade-off that is usually resolved by fashion rather than analysis.</p>
<p><b>Server-side sessions</b>: the cookie holds an opaque random id; all state lives server-side. Revocation is instant — delete the record. Cost: every request needs a lookup, and the store must be shared across instances.</p>
<p><b>Stateless JWTs</b>: the token itself carries the claims, signed. No lookup needed. Cost: <b>you cannot revoke it.</b> A token valid for an hour remains valid for an hour after you fire the employee, and the usual answer — a server-side deny list — reintroduces the lookup the design was meant to avoid.</p>
<p>Pick stateless for short-lived access tokens in an API, and server-side sessions for a browser application where sign-out must mean something. "We use JWTs for sessions and sign-out clears localStorage" means sign-out does nothing an attacker with a copy of the token would notice.</p>

<h3>Session identifier hygiene</h3>
<ul>
<li>Generated by a cryptographically secure random source, at least 128 bits of entropy. A sequential or timestamp-derived id is guessable.</li>
<li><b>Regenerated on privilege change</b>, above all at login. Otherwise an attacker who plants a known session id before login finds it still valid, authenticated as the victim, afterwards. That is session fixation.</li>
<li>Never placed in a URL, where it leaks through <code>Referer</code> headers, browser history, server logs and shared links.</li>
<li>Expired on both idle timeout and absolute lifetime, and invalidated <i>server-side</i> on logout.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'The same-origin policy and CORS',
      html: `
<h2>The same-origin policy and CORS</h2>
<p>The same-origin policy is the reason the web is usable at all. Without it, any page you visited could read your bank account, because your browser would happily attach your cookies and hand the response to the attacker's script.</p>

<h3>What an origin is, exactly</h3>
<p>An origin is the triple <b>scheme + host + port</b>. All three must match. The path is irrelevant.</p>
<table>
<thead><tr><th>Compared with <code>https://app.example.com/a</code></th><th>Same origin?</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>https://app.example.com/b/c</code></td><td>Yes</td><td>Path is not part of the origin</td></tr>
<tr><td><code>http://app.example.com/a</code></td><td>No</td><td>Different scheme</td></tr>
<tr><td><code>https://api.example.com/a</code></td><td>No</td><td>Different host — a subdomain is a different origin</td></tr>
<tr><td><code>https://app.example.com:8443/a</code></td><td>No</td><td>Different port</td></tr>
</tbody>
</table>

<div class="callout">
<h4>The asymmetry that causes CSRF</h4>
<p>The policy restricts <b>reading</b> responses, not <b>sending</b> requests. Any site can cause your browser to send a request to your bank with your cookies attached. What it cannot do is read what comes back.</p>
<p>That single asymmetry is why CSRF exists as a vulnerability class: for a state-changing action — transfer money, change email, delete account — the attacker does not need to read the response. Sending the request was the whole objective. <code>SameSite</code> cookies and CSRF tokens exist to close the sending half.</p>
</div>

<h3>CORS relaxes the policy, and is routinely misconfigured</h3>
<p>Cross-origin resource sharing lets a server opt in to being read by specified origins. The server, not the client, grants the permission — so every CORS vulnerability is a server configuration mistake.</p>
<p><b>Simple requests</b> (GET, HEAD, and POST with a form-like content type) go straight out; the browser only withholds the response if the headers do not permit it. <b>Preflight</b>: anything else triggers an <code>OPTIONS</code> request first, and the real request is sent only if the server approves the method and headers.</p>

<div class="callout warn">
<h4>The three CORS mistakes, in order of frequency</h4>
<p><b>1. Reflecting the Origin header.</b> Reading the request's <code>Origin</code> and echoing it into <code>Access-Control-Allow-Origin</code>, with <code>Allow-Credentials: true</code>. This is equivalent to allowing every origin on the internet to read authenticated responses. It appears constantly, because it makes the error go away during development.</p>
<p><b>2. Sloppy origin matching.</b> Checking <code>origin.endsWith('example.com')</code> matches <code>evil-example.com</code>. Checking <code>origin.startsWith('https://example.com')</code> matches <code>https://example.com.evil.net</code>. Match against an exact allowlist.</p>
<p><b>3. Trusting <code>null</code>.</b> Sandboxed iframes and some redirects send <code>Origin: null</code>, and an attacker can produce it deliberately. An allowlist containing <code>null</code> is an allowlist containing the attacker.</p>
<p>The browser does protect you from one of these: <code>Access-Control-Allow-Origin: *</code> together with <code>Allow-Credentials: true</code> is rejected outright. Developers then reflect the origin instead, which is worse and is not rejected.</p>
</div>

<h3>CORS is not an access control</h3>
<p>Worth stating plainly, because it is constantly misunderstood. CORS governs what a <i>browser</i> lets <i>script</i> read. It does nothing to <code>curl</code>, to a server-side request, or to a mobile app. If your API's protection is "CORS only allows our frontend", your API has no protection. Authorisation is checked on the server, per request, every time.</p>
`
    },
    {
      id: 'l4',
      title: 'Security headers, and which ones earn their place',
      html: `
<h2>Security headers, and which ones earn their place</h2>
<p>Scanners love headers because they are easy to check, which has produced an industry of reports listing missing headers as though all are equal. They are not. Two matter enormously, several matter somewhat, and a few are cargo cult.</p>

<h3>Content-Security-Policy: the one worth the effort</h3>
<p>CSP tells the browser which sources of script, style, images and frames to permit. A policy that genuinely constrains script is the strongest mitigation available against XSS — not a fix, a mitigation. It turns a working exploit into a blocked one.</p>
<p>The catch is that most deployed policies do nothing, for one reason:</p>
<div class="callout bad">
<h4>unsafe-inline defeats the entire policy</h4>
<p><code>script-src 'self' 'unsafe-inline'</code> allows any inline script to run — which is exactly what an XSS payload is. The policy now scores well on a scanner and blocks nothing.</p>
<p>A real policy uses a <b>per-response nonce</b> or a hash: <code>script-src 'nonce-r4nd0m' 'strict-dynamic'</code>. Legitimate script tags carry the nonce; injected ones cannot, because the attacker does not know it. The nonce must be unpredictable and fresh for every response — a fixed nonce in a static template is no nonce at all.</p>
<p>Also set <code>object-src 'none'</code> and <code>base-uri 'none'</code>. Without the second, an injected <code>&lt;base&gt;</code> tag can redirect every relative script URL on the page to the attacker's host, bypassing a nonce-based policy entirely.</p>
</div>

<h3>Strict-Transport-Security: the other one that matters</h3>
<p>HSTS tells the browser to use HTTPS for this host for a stated period, and to refuse to let the user click through a certificate warning. It closes the gap where a user types a bare hostname, gets a plaintext request, and is intercepted before the redirect.</p>
<p><code>max-age=31536000; includeSubDomains; preload</code>. Note the first-visit gap: HSTS is only known after the browser has seen the header once. The <b>preload list</b>, baked into browsers, closes it — and is hard to reverse, so <code>includeSubDomains</code> plus <code>preload</code> means every subdomain you ever create must serve valid HTTPS.</p>

<h3>The rest, honestly rated</h3>
<table>
<thead><tr><th>Header</th><th>Does</th><th>Worth it?</th></tr></thead>
<tbody>
<tr><td><code>X-Content-Type-Options: nosniff</code></td><td>Stops MIME sniffing</td><td>Yes. One line, prevents an uploaded text file being executed as script</td></tr>
<tr><td><code>Referrer-Policy</code></td><td>Limits what leaks in Referer</td><td>Yes. <code>strict-origin-when-cross-origin</code> stops URL tokens leaking to third parties</td></tr>
<tr><td><code>frame-ancestors</code> in CSP</td><td>Controls who may frame you</td><td>Yes — this is the modern clickjacking defence</td></tr>
<tr><td><code>X-Frame-Options</code></td><td>Older clickjacking defence</td><td>Only for very old browsers. <code>frame-ancestors</code> supersedes it</td></tr>
<tr><td><code>Permissions-Policy</code></td><td>Disables camera, microphone, geolocation</td><td>Useful, narrow</td></tr>
<tr><td><code>X-XSS-Protection</code></td><td>Legacy browser XSS filter</td><td><b>No.</b> Removed from browsers, and the filter itself introduced vulnerabilities. Set it to 0 or omit it</td></tr>
</tbody>
</table>

<h3>Subresource Integrity</h3>
<p>Loading a library from a CDN means executing whatever that CDN serves, with full access to your page. <b>SRI</b> pins the expected hash:</p>
<pre><code>&lt;script src="https://cdn.example/lib.js"
        integrity="sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC"
        crossorigin="anonymous"&gt;&lt;/script&gt;</code></pre>
<p>If the file changes, the browser refuses to execute it. This is a genuine supply chain control, it costs one attribute, and almost nobody uses it. It is also the direct mitigation for the class of attack in module 23, where a compromised CDN or npm package serves malicious code to thousands of sites at once.</p>

<div class="callout">
<h4>Reading a headers report like a professional</h4>
<p>When a scanner hands you a list of missing headers, rank them. Missing CSP or a CSP with <code>unsafe-inline</code>: real, significant. Missing HSTS on a site handling credentials: real. Missing <code>nosniff</code>: minor but fix it, it is free. Missing <code>X-XSS-Protection</code>: not a finding, and reporting it tells the reader you ran a tool without understanding the output.</p>
<p>A report that treats all six as equal findings is a report that will be ignored, and deserves to be. Module 28 covers writing ones that are not.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm06q1', type: 'mcq',
        stem: 'A single-page application validates that an order quantity is between 1 and 10 in JavaScript before sending it. The server stores whatever arrives. What is the security impact?',
        options: [
          { t: 'None of the validation exists from a security standpoint — the attacker sends any value directly to the endpoint', correct: true, why: 'Client-side validation is a usability feature. The request can be constructed by hand with curl, bypassing the page entirely.' },
          { t: 'The validation is effective as long as the application uses HTTPS', why: 'HTTPS protects the request in transit from third parties. It does nothing about what the legitimate client chooses to send.' },
          { t: 'The validation is effective provided the endpoint requires authentication', why: 'An authenticated attacker is still an attacker. They log in and then send whatever they like.' },
          { t: 'Only negative numbers can be sent, because the input type is numeric', why: 'The HTML input type constrains the form widget, not the HTTP request.' }
        ],
        explain: 'Every input constraint must be enforced server-side. The client is not a trust boundary.'
      },
      {
        id: 'm06q2', type: 'mcq',
        stem: 'Which cookie attribute prevents the session cookie from being read by JavaScript?',
        options: [
          { t: 'HttpOnly', correct: true, why: 'It makes the cookie invisible to document.cookie, which blocks exfiltration via XSS.' },
          { t: 'Secure', why: 'Secure restricts the cookie to HTTPS. Script on an HTTPS page can still read it.' },
          { t: 'SameSite=Strict', why: 'SameSite governs cross-site sending, not script access.' },
          { t: 'Domain', why: 'Domain controls which hosts receive the cookie, not whether script can read it.' }
        ],
        explain: 'HttpOnly stops theft of the cookie. It does not stop script in the page from acting inside the session.'
      },
      {
        id: 'm06q3', type: 'multi',
        stem: 'Which of these are the same origin as https://shop.example.com/cart? Select all that apply.',
        options: [
          { t: 'https://shop.example.com/checkout/confirm', correct: true, why: 'Scheme, host and port all match. The path is not part of the origin.' },
          { t: 'https://shop.example.com/', correct: true, why: 'Same triple, different path. Same origin.' },
          { t: 'https://api.example.com/cart', why: 'Different host. A subdomain is a separate origin despite sharing a parent domain.' },
          { t: 'http://shop.example.com/cart', why: 'Different scheme. http and https are never the same origin.' }
        ],
        explain: 'Origin is scheme plus host plus port. Cookies follow different, looser rules — which is itself a source of bugs.'
      },
      {
        id: 'm06q4', type: 'mcq', mono: true,
        stem: 'An API returns these headers. What is the impact?',
        html: '<div class="artifact-box"><div class="ab-head">response headers</div><pre><code>Access-Control-Allow-Origin: https://attacker.example\nAccess-Control-Allow-Credentials: true\nVary: Origin</code></pre></div>',
        options: [
          { t: 'The server is reflecting the request Origin, so any site can read authenticated responses from this API', correct: true, why: 'Vary: Origin together with an arbitrary origin in the response is the signature of reflection. With credentials allowed, any origin reads the victim\'s data.' },
          { t: 'Nothing, because the browser blocks wildcard origins with credentials', why: 'The browser blocks the literal asterisk with credentials. A reflected specific origin passes that check, which is why reflection is the dangerous pattern.' },
          { t: 'Only GET requests are affected, because other methods require preflight', why: 'Preflight is also answered by the reflecting server, so other methods are permitted too.' },
          { t: 'The Vary header mitigates the issue by preventing cache poisoning', why: 'Vary addresses caching correctness. It does nothing about the access being granted.' }
        ],
        explain: 'Match the Origin against an exact allowlist. Never echo it back.'
      },
      {
        id: 'm06q5', type: 'mcq',
        stem: 'A site sets Content-Security-Policy: default-src \'self\'; script-src \'self\' \'unsafe-inline\'. How much protection against XSS does this provide?',
        options: [
          { t: 'Essentially none, because unsafe-inline permits exactly the inline script an XSS payload consists of', correct: true, why: 'The directive that would block injected script is disabled. The policy passes scanners and stops nothing.' },
          { t: 'Strong protection, because scripts may only load from the same origin', why: 'The origin restriction applies to external files. Inline injection does not load a file.' },
          { t: 'Partial protection — it blocks stored XSS but not reflected XSS', why: 'CSP does not distinguish by injection route. Both deliver inline script.' },
          { t: 'Full protection once combined with HttpOnly cookies', why: 'HttpOnly prevents cookie theft but not script execution or actions taken within the session.' }
        ],
        explain: 'A real policy uses a fresh per-response nonce with strict-dynamic, plus object-src none and base-uri none.'
      },
      {
        id: 'm06q6', type: 'mcq',
        stem: 'Why does CSRF exist, given that the same-origin policy is in place?',
        options: [
          { t: 'The policy restricts reading responses, not sending requests, and a state-changing action does not require reading the response', correct: true, why: 'Any site can cause a request with your cookies attached. For "transfer money" the attacker never needed the response.' },
          { t: 'The same-origin policy does not apply to POST requests', why: 'It applies to all requests. The restriction has always been on reading the reply.' },
          { t: 'CSRF only works when the same-origin policy is disabled by CORS', why: 'CSRF works against sites with no CORS configuration at all.' },
          { t: 'Because browsers do not enforce the policy for authenticated sessions', why: 'The policy is enforced regardless of authentication state.' }
        ],
        explain: 'Send versus read. That asymmetry is the whole of CSRF, and SameSite cookies close the sending half.'
      },
      {
        id: 'm06q7', type: 'fill',
        stem: 'Name the attack where a session identifier is planted before authentication and remains valid afterwards.',
        accept: ['session\\s*fixation', 'fixation'],
        answerShown: 'Session fixation',
        placeholder: 'two words',
        explain: 'The fix is regenerating the session identifier at every privilege change, above all at login.'
      },
      {
        id: 'm06q8', type: 'mcq',
        stem: 'A team replaces server-side sessions with stateless JWTs and reports that sign-out now clears the token from localStorage. What have they given up?',
        options: [
          { t: 'Revocation — a stolen token stays valid until expiry regardless of sign-out', correct: true, why: 'Nothing server-side records the session, so there is nothing to invalidate. Clearing local storage only affects the honest client.' },
          { t: 'Nothing, provided the token is signed with a strong algorithm', why: 'Signature strength does not create revocability.' },
          { t: 'Confidentiality, because JWT payloads are encrypted by default', why: 'JWT payloads are base64url encoded, not encrypted. They were never confidential.' },
          { t: 'Integrity, because localStorage is writable by script', why: 'The signature protects integrity. The problem is revocation.' }
        ],
        explain: 'The usual remedy, a server-side deny list, reintroduces the lookup that statelessness was meant to remove.'
      },
      {
        id: 'm06q9', type: 'mcq',
        stem: 'An application generates password reset links from the Host header of the incoming request. What can an attacker do?',
        options: [
          { t: 'Request a reset for the victim and set the Host to their own server, so the emailed link delivers the token to them', correct: true, why: 'The header is client-controlled. The victim receives a genuine email from the real application containing a link to the attacker\'s host.' },
          { t: 'Nothing, because the email goes to the victim\'s own address', why: 'It does — and the victim clicking it sends the token to the attacker. The delivery address is not the protection.' },
          { t: 'Nothing, because the reset token is random and unguessable', why: 'The attacker does not need to guess it. The application hands it over.' },
          { t: 'Only read the Host header, which is not sensitive', why: 'The vulnerability is in trusting it to construct URLs, not in reading it.' }
        ],
        explain: 'Host header poisoning. Validate against an allowlist of expected hostnames at the web server.'
      },
      {
        id: 'm06q10', type: 'multi',
        stem: 'Which findings in a security headers report would you rank as genuinely significant? Select all that apply.',
        options: [
          { t: 'No Content-Security-Policy on an application that renders user-supplied content', correct: true, why: 'The strongest available XSS mitigation is absent where XSS is most likely.' },
          { t: 'No Strict-Transport-Security on a site handling credentials', correct: true, why: 'Leaves the first-request downgrade window open and lets users click through certificate warnings.' },
          { t: 'Missing X-XSS-Protection', why: 'The legacy filter has been removed from browsers and itself introduced vulnerabilities. Not a finding.' },
          { t: 'X-Frame-Options absent while CSP frame-ancestors is set', why: 'frame-ancestors supersedes it. The protection is present, in the current mechanism.' }
        ],
        explain: 'Ranking findings is the difference between a report that gets acted on and one that gets filed.'
      },
      {
        id: 'm06q11', type: 'mcq',
        stem: 'An application sets its session cookie with Domain=example.com. A marketing site on promo.example.com runs an unpatched CMS. What is the consequence?',
        options: [
          { t: 'The cookie is sent to promo.example.com, so compromising the marketing site exposes main application sessions', correct: true, why: 'A Domain attribute scopes the cookie to the parent and all subdomains, placing every subdomain inside the session\'s blast radius.' },
          { t: 'No consequence, because the same-origin policy isolates subdomains', why: 'The policy isolates script access, but cookie scoping is a separate and looser mechanism.' },
          { t: 'No consequence as long as the cookie is HttpOnly', why: 'HttpOnly stops script reading it. A compromised server receiving the cookie in a request header reads it directly.' },
          { t: 'The cookie is rejected by the browser as cross-origin', why: 'It is accepted. That is exactly what the Domain attribute requests.' }
        ],
        explain: 'Omit Domain to scope a cookie to the exact host, and use the __Host- prefix to have the browser enforce it.'
      },
      {
        id: 'm06q12', type: 'mcq',
        stem: 'What does Subresource Integrity protect against?',
        options: [
          { t: 'A CDN or third-party host serving modified JavaScript to your page', correct: true, why: 'The browser compares the fetched file against the pinned hash and refuses to execute it if they differ.' },
          { t: 'Cross-site scripting through user-supplied input', why: 'SRI governs external files you reference, not content injected into your own markup.' },
          { t: 'Man-in-the-middle interception of the connection to the CDN', why: 'TLS handles transport. SRI addresses the case where the host itself serves different content.' },
          { t: 'A compromised npm package in your build pipeline', why: 'SRI applies to resources fetched at runtime by the browser. Build-time dependencies need lockfiles and provenance — see module 23.' }
        ],
        explain: 'One attribute, real supply chain protection for runtime assets, and almost nobody uses it.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: read a real site with the network tab',
    html: `
<p>Everything here is passive observation of sites you are permitted to visit, using only your browser's developer tools. No requests you would not make by browsing normally. Open DevTools with F12 and work through the parts in order.</p>

<h3>Part 1 — Cookies</h3>
<p>Sign in to a service you use. In <b>Application → Cookies</b>, find the session cookie and write down every attribute: Secure, HttpOnly, SameSite, Domain, Path, Expires.</p>
<p>Then answer: would XSS on this site steal that cookie? Would a cross-site POST carry it? Is it scoped to this host or to the parent domain? For each answer, name the specific attribute that decides it.</p>

<h3>Part 2 — Headers</h3>
<p>In the <b>Network</b> tab, click the main document request and read the response headers. Record the Content-Security-Policy and the Strict-Transport-Security values.</p>
<p>Now grade the CSP honestly. Does <code>script-src</code> contain <code>unsafe-inline</code> or <code>unsafe-eval</code>? Are <code>object-src</code> and <code>base-uri</code> set? If there is a nonce, reload the page and check whether it changed — a nonce that stays the same across reloads is decoration.</p>
<p>Compare three sites: a bank, a large social platform, and a small site you like. The differences are informative, and often not in the direction you expect.</p>

<h3>Part 3 — Session identifier entropy</h3>
<p>Sign out and back in twice, capturing the session identifier each time. Are they clearly random, or can you see structure — a timestamp, an incrementing part, a recognisable encoding? Try base64 decoding it. You will occasionally find a readable user id, and that is a finding.</p>
<p>Also check: did the identifier change when you signed in? If the pre-login and post-login values match, that is session fixation, and it is still out there.</p>

<h3>Part 4 — Write the report</h3>
<p>Pick the site with the weakest configuration and write 250 words as though for its engineering team. Lead with the single most significant issue and what an attacker gains from it. Rank everything else below it. Omit anything that is not a real finding — if you catch yourself about to mention X-XSS-Protection, delete the line.</p>
<p>Keep this. It is the first draft of the reporting skill that module 28 develops, and the habit of ranking by impact rather than by scanner output is the one that separates a useful report from a filed one.</p>

<div class="callout warn">
<h4>Stay on the observation side of the line</h4>
<p>Reading headers and cookies of sites you visit normally is passive and fine. Submitting payloads, fuzzing parameters, or probing endpoints on a site you do not own is not, regardless of intent or outcome. Phase 2 provides you with targets that are yours to attack. Until then, look, do not touch.</p>
</div>
`
  }
};
