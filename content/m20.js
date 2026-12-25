export default {
  id: 'm20',
  title: 'Client-side attacks',
  intro: 'Attacks that execute in the victim\'s browser, inside their session, with their privileges. The server is often perfectly sound — the vulnerability is in what it tells the browser to do.',
  lessons: [
    {
      id: 'l1',
      title: 'Cross-site scripting: three delivery routes, one mechanism',
      html: `
<h2>Cross-site scripting: three delivery routes, one mechanism</h2>
<p>XSS is injection into the browser's interpreters, as module 17 classified it. Attacker-supplied content is rendered as markup or script rather than as text, and it then runs with the full authority of the page it is in — same origin, same cookies, same session.</p>

<h3>The three routes</h3>
<table>
<thead><tr><th>Type</th><th>Where the payload lives</th><th>Who is affected</th></tr></thead>
<tbody>
<tr><td><b>Reflected</b></td><td>In the request; echoed into the response</td><td>Only a victim who follows a crafted link</td></tr>
<tr><td><b>Stored</b></td><td>In the application's data store</td><td>Everyone who views the affected content — the most severe</td></tr>
<tr><td><b>DOM-based</b></td><td>Nowhere on the server; the client-side code does the injecting</td><td>A victim whose browser processes attacker-influenced data</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>DOM-based XSS is invisible to server-side review</h4>
<p>The payload may never reach the server at all — content after a URL fragment is not transmitted. The server's logs are clean, server-side output encoding is irrelevant, and a code review of the backend finds nothing.</p>
<p>The vulnerability is entirely in JavaScript that takes data from a <b>source</b> the attacker can influence — the URL, the fragment, <code>postMessage</code> data, storage, a cross-origin response — and passes it to a <b>sink</b> that interprets markup or code. Reviewing for it means reviewing the client bundle, tracing source to sink, which is a different activity from reviewing the server and is skipped far more often.</p>
</div>

<h3>Why context decides the encoding</h3>
<p>The single most important point about XSS remediation: there is no such thing as "safe output". There is output that is safe <i>in a particular context</i>, and the same value needs different treatment in each.</p>
<ul>
<li><b>HTML text</b> — escape the characters that open and close tags and entities.</li>
<li><b>HTML attribute</b> — the same, plus quoting, because an unquoted attribute can be escaped with whitespace alone.</li>
<li><b>Inside a script block</b> — HTML escaping does not help; the content must be JavaScript-encoded, or better, not placed there at all. Pass data as JSON via a data attribute and read it from script instead.</li>
<li><b>In a URL</b> — URL-encode, and validate the scheme, because a <code>javascript:</code> URL in an <code>href</code> executes on click and no amount of character escaping prevents that.</li>
<li><b>In CSS</b> — a context most people forget, and historically exploitable.</li>
</ul>
<p>This is why module 16 insisted that "sanitise input" is not a remediation: at input time you do not know which of these five contexts the value will eventually occupy, and it may occupy several.</p>

<h3>What a template engine gives you, and where it stops</h3>
<p>Modern frameworks escape by default for HTML text context, which is why XSS declined. They stop protecting you at the escape hatches, and those have recognisable names in every framework — the property or function that explicitly inserts raw HTML.</p>
<p>In a code review, grep for those names. Each is either a deliberate, reviewed decision with sanitisation behind it, or a vulnerability. The list is short and the review is tractable, exactly as with ORM raw-query methods in module 17.</p>

<div class="callout">
<h4>Defence in depth, in order of strength</h4>
<ol>
<li><b>Context-correct output encoding</b> — the actual fix.</li>
<li><b>A framework that encodes by default</b>, with escape hatches audited.</li>
<li><b>A vetted HTML sanitiser</b> where users must be allowed to submit markup. Use a maintained library; a hand-written allowlist parser will be bypassed.</li>
<li><b>CSP with a per-response nonce</b>, from module 6 — turns a working payload into a blocked one.</li>
<li><b>HttpOnly cookies</b> — limits theft to session riding rather than session export.</li>
<li><b>Trusted Types</b>, where supported — makes assigning an unsafe string to a dangerous sink a runtime error, which is the structural answer for DOM XSS.</li>
</ol>
</div>
`
    },
    {
      id: 'l2',
      title: 'CSRF and clickjacking',
      html: `
<h2>CSRF and clickjacking</h2>
<p>Two attacks that use the victim's browser as a confused deputy. Neither requires any flaw in the target application's code — only the absence of a specific control.</p>

<h3>Cross-site request forgery</h3>
<p>Module 6 established the mechanism: the same-origin policy restricts reading responses, not sending requests. An attacker's page causes the victim's browser to issue a state-changing request to the target, with cookies attached, and never needs to see the reply.</p>
<p>The requirements for it to work: the action is state-changing, the application authenticates by something the browser sends automatically (a cookie, or HTTP authentication), and there is no unpredictable value the attacker cannot supply.</p>

<table>
<thead><tr><th>Defence</th><th>How it works</th><th>Caveat</th></tr></thead>
<tbody>
<tr><td><b>SameSite cookies</b></td><td>Browser withholds the cookie on cross-site requests</td><td>Lax is now the default and permits top-level GET navigation, so a state-changing GET remains exposed</td></tr>
<tr><td><b>Synchroniser token</b></td><td>An unpredictable per-session value in the form, verified server-side</td><td>Must be verified on every state-changing request, not only where it is convenient</td></tr>
<tr><td><b>Double-submit cookie</b></td><td>Same value in a cookie and a request field, compared</td><td>Weaker — a subdomain that can write cookies can satisfy both halves</td></tr>
<tr><td><b>Origin and Referer check</b></td><td>Verify the request came from your own origin</td><td>A useful second layer; <code>Referer</code> can be absent by policy, so fail on mismatch rather than on absence</td></tr>
<tr><td><b>Custom header requirement</b></td><td>A header that only script can set, which forces a preflight</td><td>Effective for APIs; useless if CORS is misconfigured as in module 6</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>Where CSRF still matters, now that SameSite=Lax is the default</h4>
<p>It is tempting to treat CSRF as solved. Three gaps remain and they are where findings now cluster:</p>
<p><b>State-changing GET requests.</b> Lax permits top-level GET navigation, so an action performed on GET is still reachable from a link or an image tag. Module 6 called this a specification violation; this is the consequence.</p>
<p><b>Cookies set to SameSite=None.</b> Any application that needs cross-site cookie delivery — embedded widgets, some SSO flows — has opted out of the protection and needs tokens.</p>
<p><b>Login and logout CSRF.</b> Frequently unprotected on the grounds that there is no session yet. Forcing a victim to log in to the attacker's account causes their subsequent activity to be recorded there — the same outcome as the missing OAuth <code>state</code> parameter in module 19, by a different route.</p>
</div>

<h3>Clickjacking</h3>
<p>The target page is framed invisibly over attacker-controlled content, and the victim's click lands on the target's control while they believe they are clicking something else. The target application behaves correctly throughout; the victim genuinely performed the action.</p>
<p>The defence is to refuse to be framed: <b><code>Content-Security-Policy: frame-ancestors</code></b> set to <code>'none'</code>, or to the specific origins permitted to embed you. <code>X-Frame-Options</code> is the legacy equivalent and is superseded, as module 6 noted — serve it only if you must support very old clients.</p>
<p>Frame-busting JavaScript is not a defence; it has been bypassed in many ways and should not appear in a remediation recommendation.</p>
<p>The related case is <b>UI redressing within your own application</b>: a confirmation dialog placed where a previous click lands, or an action that takes effect on hover. Sensitive actions should require a deliberate, unambiguous interaction, and irreversible ones should require re-authentication rather than a single click.</p>
`
    },
    {
      id: 'l3',
      title: 'Prototype pollution, postMessage and open redirect',
      html: `
<h2>Prototype pollution, postMessage and open redirect</h2>

<h3>Prototype pollution</h3>
<p>A JavaScript-specific class with unusually broad consequences. Objects inherit from a shared prototype; if an attacker can set a property on that prototype, the property appears on <i>every</i> object in the application that does not define it.</p>
<p>It arises wherever untrusted data is merged into an object recursively — configuration merging, query string parsing into objects, deep clone utilities, and the many library functions that merge defaults with user-supplied options.</p>
<p>The impact depends on what the application does with object properties it did not set. Commonly: bypassing a check that reads a flag which is now universally present, altering behaviour that reads configuration from an object, and in server-side JavaScript escalating to command execution where a polluted property feeds into process spawning or template rendering.</p>
<p>Defences: reject the dangerous property names at the parsing boundary; create objects with no prototype for use as maps; freeze the prototype at startup; and prefer <code>Map</code> over plain objects for key-value data under attacker influence. The last is the structural answer and the least used.</p>

<div class="callout">
<h4>Why this one is worth knowing specifically</h4>
<p>Prototype pollution is frequently reported in dependencies and frequently dismissed as low severity because the advisory cannot know what the consuming application does. Whether it is trivial or critical depends entirely on your code — which makes it the clearest practical example of the reachability question from module 9. The advisory cannot answer it; only you can.</p>
</div>

<h3>postMessage</h3>
<p>The sanctioned channel for cross-origin communication between windows and frames, and routinely implemented without its two checks.</p>
<ul>
<li><b>On sending:</b> specify the exact target origin. Using a wildcard broadcasts the message to whatever origin currently occupies that window, which the attacker may control by navigating it.</li>
<li><b>On receiving:</b> verify <code>event.origin</code> against an exact expected value before acting on the data. A handler that acts on any message accepts instructions from any page that can obtain a reference to the window.</li>
</ul>
<p>Then treat the message content as untrusted input regardless, because an allowed origin can itself be compromised. A handler that passes message data into a markup sink is DOM XSS reachable cross-origin, which is a common and high-impact combination.</p>

<h3>Open redirect</h3>
<p>The application redirects to a URL supplied in a parameter without validating the destination. On its own it is usually rated low — the attacker gains a link that appears to come from a trusted domain.</p>
<p>It matters because it chains. Module 19 showed it defeating OAuth redirect URI validation. It also lends credibility to phishing, because the visible domain in the link is genuine, and it can be used to forward credentials or tokens that appear in a redirect.</p>
<p>The fix is an allowlist of permitted destinations, or redirecting only to paths relative to your own origin with the host fixed. Validating that the target "starts with" your domain fails for the same reasons as in module 6: a longer hostname satisfies the prefix.</p>

<div class="callout warn">
<h4>Low-severity findings that chain</h4>
<p>Open redirect, verbose errors, user enumeration and permissive CORS are each individually unexciting and are routinely dismissed. Each is also a component in a chain that produces a serious outcome.</p>
<p>When writing a report, state the chain rather than the component. "Open redirect, low" invites dismissal. "An open redirect on the login flow allows an authorisation code to be delivered to an attacker-controlled host, resulting in account takeover" is the same finding described accurately, and it will be fixed.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Testing and detecting client-side attacks',
      html: `
<h2>Testing and detecting client-side attacks</h2>

<h3>Finding XSS methodically</h3>
<p>Not by throwing payloads. By establishing reflection first and context second:</p>
<ol>
<li><b>Map every input and every place it appears in output.</b> Including inputs that appear in a different page from where they were submitted, which is where stored XSS lives.</li>
<li><b>Submit a benign unique marker</b> and find it in the response. Note precisely where it landed: HTML text, inside an attribute, inside a script block, inside a URL, inside a style.</li>
<li><b>Determine what is encoded.</b> Submit individual significant characters and observe which survive intact. This tells you what the encoder does and where the gap is, without any payload.</li>
<li><b>Only then construct a proof</b>, specific to the context and the surviving characters — and make it harmless. A proof that writes visible text to the page demonstrates execution as conclusively as anything else and leaves nothing behind.</li>
</ol>
<p>For DOM-based XSS the method is different: read the client bundle, identify the sinks, and trace backwards to find which sources reach them. This is static review of JavaScript, and browser developer tools let you set breakpoints on the sinks to confirm.</p>

<div class="callout">
<h4>Proof of concept discipline</h4>
<p>Module 13's minimise-impact principle applies with particular force here, because XSS proofs run in other people's browsers. In an authorised assessment: never use a payload that exfiltrates data anywhere, never store a payload on a page other users will load without explicit agreement, remove every stored payload before the engagement ends and list them in the report, and prefer a proof that is visible only to you.</p>
<p>A stored payload left behind in a client's production application after an engagement is a genuine incident with your name on it.</p>
</div>

<h3>Detection</h3>
<p>Client-side attacks are poorly served by server-side monitoring, because the attack executes in the browser. What exists:</p>
<ul>
<li><b>CSP violation reports.</b> A policy with a reporting endpoint sends a report when it blocks something. This is the only direct telemetry for attempted XSS, and it is valuable precisely because the policy has already determined the content was unexpected. It is also noisy from browser extensions, which must be filtered.</li>
<li><b>Stored content review.</b> For stored XSS, the payload is in your database. Searching stored fields for markup that should not be there is a direct and effective check, and one that can run on a schedule.</li>
<li><b>Anomalous outbound requests from clients</b> to unexpected hosts, where you have any client-side telemetry.</li>
<li><b>CSRF token validation failures</b>, which should be logged. A spike indicates either an attack or a deployment bug, and both warrant a look.</li>
<li><b>Framing attempts</b> are not visible to you at all, which is why <code>frame-ancestors</code> is a prevention-only control and must be set rather than monitored.</li>
</ul>

<div class="callout warn">
<h4>The architectural summary for this module</h4>
<p>Client-side vulnerabilities are unusual in that the strongest controls are <b>declarative rather than procedural</b> — things you configure once, not checks you remember.</p>
<ul>
<li><code>frame-ancestors</code> set correctly ends clickjacking.</li>
<li><code>SameSite</code> plus tokens on every state-changing request ends CSRF.</li>
<li>A nonce-based CSP with <code>object-src</code> and <code>base-uri</code> locked down blocks most XSS even where an injection exists.</li>
<li>Trusted Types makes the DOM XSS sink assignment a runtime error.</li>
<li>An exact-match allowlist ends open redirect.</li>
</ul>
<p>None of these requires a developer to remember anything on each new feature, which is why they hold as an application grows. Set them in a shared middleware layer on day one and the whole category becomes substantially smaller — and then do the output encoding properly as well, because mitigations are not fixes.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm20q1', type: 'mcq',
        stem: 'Why is DOM-based XSS invisible to server-side code review and to server logs?',
        options: [
          { t: 'The payload may never reach the server — content after a URL fragment is not transmitted — and the injection is performed by client-side code', correct: true, why: 'Server-side output encoding is irrelevant. Review means tracing sources to sinks in the client bundle, which is a different activity entirely.' },
          { t: 'Because browsers strip XSS payloads before sending requests', why: 'They do not. The fragment is simply never sent.' },
          { t: 'Because DOM XSS requires the attacker to already have a session', why: 'It requires no session at all.' },
          { t: 'Because it only occurs in single-page applications, which have no server component', why: 'SPAs have servers, and DOM XSS occurs in traditional applications too.' }
        ],
        explain: 'Trusted Types is the structural answer: assigning an unsafe string to a dangerous sink becomes a runtime error.'
      },
      {
        id: 'm20q2', type: 'mcq',
        stem: 'A value is HTML-escaped and inserted inside a <script> block. Is it safe?',
        options: [
          { t: 'No — HTML escaping does not protect a JavaScript context; the value needs JavaScript encoding, or better, should not be placed there at all', correct: true, why: 'There is no safe output, only output safe in a particular context. Pass data as JSON via a data attribute and read it from script.' },
          { t: 'Yes — HTML escaping neutralises all dangerous characters', why: 'It addresses markup characters. A script context has different syntax entirely.' },
          { t: 'Yes, provided the script block has a CSP nonce', why: 'The nonce authorises the script block to run; it does not sanitise what is inside it.' },
          { t: 'Only if the value contains no angle brackets', why: 'Angle brackets are not what matters inside a script context.' }
        ],
        explain: 'Five contexts need five treatments: HTML text, attribute, script, URL and CSS.'
      },
      {
        id: 'm20q3', type: 'multi',
        stem: 'With SameSite=Lax now the browser default, where does CSRF still matter? Select all that apply.',
        options: [
          { t: 'State-changing actions performed on GET requests', correct: true, why: 'Lax permits top-level GET navigation, so the action remains reachable from a link or image tag.' },
          { t: 'Applications that set SameSite=None for cross-site delivery', correct: true, why: 'Embedded widgets and some SSO flows opt out of the protection entirely and need tokens.' },
          { t: 'Login and logout endpoints, often unprotected because there is no session yet', correct: true, why: 'Forcing a victim to log in to the attacker\'s account records their subsequent activity there.' },
          { t: 'Any POST request to a same-origin endpoint', why: 'Same-origin POSTs are not cross-site requests and are unaffected.' }
        ],
        explain: 'Login CSRF produces the same outcome as a missing OAuth state parameter, by a different route.'
      },
      {
        id: 'm20q4', type: 'mcq',
        stem: 'What is the correct defence against clickjacking?',
        options: [
          { t: 'Content-Security-Policy frame-ancestors, set to none or to the specific origins permitted to embed the page', correct: true, why: 'It is the current mechanism and supersedes X-Frame-Options, which should be served only for very old clients.' },
          { t: 'Frame-busting JavaScript that detects being framed and escapes', why: 'Bypassed in many ways and should never appear in a remediation recommendation.' },
          { t: 'Setting all cookies to SameSite=Strict', why: 'Addresses CSRF, not framing. The victim\'s click is a same-site interaction with the framed page.' },
          { t: 'Requiring a CSRF token on every action', why: 'The framed page supplies its own token legitimately, because the victim really did load it.' }
        ],
        explain: 'Framing attempts are not visible to you, which is why this is a prevention-only control that must be set rather than monitored.'
      },
      {
        id: 'm20q5', type: 'mcq',
        stem: 'What makes prototype pollution\'s severity impossible to determine from a dependency advisory alone?',
        options: [
          { t: 'The impact depends entirely on what the consuming application does with object properties it did not set', correct: true, why: 'It is the clearest practical example of the reachability question from module 9 — the advisory cannot answer it, only your code can.' },
          { t: 'Because advisories do not record which JavaScript engine is affected', why: 'The class is engine-independent.' },
          { t: 'Because prototype pollution only affects server-side JavaScript', why: 'It affects both browser and server JavaScript.' },
          { t: 'Because CVSS has no metric for prototype-based languages', why: 'CVSS can express the impact once the impact is known; the difficulty is establishing it.' }
        ],
        explain: 'Preferring Map over plain objects for attacker-influenced key-value data is the structural answer, and the least used.'
      },
      {
        id: 'm20q6', type: 'multi',
        stem: 'What must a postMessage implementation do to be safe? Select all that apply.',
        options: [
          { t: 'Specify an exact target origin when sending, rather than a wildcard', correct: true, why: 'A wildcard broadcasts to whatever origin occupies that window, which the attacker may control by navigating it.' },
          { t: 'Verify event.origin against an exact expected value before acting on received data', correct: true, why: 'A handler that acts on any message accepts instructions from any page holding a reference to the window.' },
          { t: 'Treat the message content as untrusted input even from an allowed origin', correct: true, why: 'An allowed origin can itself be compromised, and message data reaching a markup sink is cross-origin-reachable DOM XSS.' },
          { t: 'Encrypt the message payload before sending', why: 'Unnecessary — the channel is between windows in the same browser and is not observable by third parties.' }
        ],
        explain: 'The combination of a missing origin check and a markup sink in the handler is common and high impact.'
      },
      {
        id: 'm20q7', type: 'mcq',
        stem: 'An open redirect is found on a login flow. How should it be reported?',
        options: [
          { t: 'As the chain — the redirect allows an authorisation code to be delivered to an attacker-controlled host, resulting in account takeover', correct: true, why: '"Open redirect, low" invites dismissal. The same finding described by its consequence gets fixed.' },
          { t: 'As a low-severity informational finding, since no data is disclosed directly', why: 'Accurate about the component and misleading about the impact.' },
          { t: 'As a phishing risk only, since the visible domain remains genuine', why: 'That is one consequence; the credential-forwarding chain is the more serious one.' },
          { t: 'It should not be reported, as the redirect target is visible to the user', why: 'Visibility to an attentive user is not a control.' }
        ],
        explain: 'Open redirect, verbose errors, user enumeration and permissive CORS are all individually dull and all chain.'
      },
      {
        id: 'm20q8', type: 'fill',
        stem: 'What browser mechanism makes assigning an unsafe string to a dangerous DOM sink a runtime error?',
        accept: ['trusted\\s*types?'],
        answerShown: 'Trusted Types',
        placeholder: 'two words',
        explain: 'It converts DOM XSS from something to remember into something the platform enforces.'
      },
      {
        id: 'm20q9', type: 'order',
        stem: 'Put the steps of a methodical XSS assessment in order.',
        items: [
          'Map every input and every location in output where it appears',
          'Submit a benign unique marker and locate it in the response',
          'Identify the exact context it landed in — HTML text, attribute, script, URL or CSS',
          'Submit individual significant characters to determine what the encoder removes',
          'Construct a harmless context-specific proof using the characters that survive'
        ],
        explain: 'Payload-first testing wastes time and misses contexts. Establish reflection, then context, then the encoder gap.'
      },
      {
        id: 'm20q10', type: 'mcq',
        stem: 'Which telemetry gives the most direct signal of attempted XSS in production?',
        options: [
          { t: 'CSP violation reports from a policy with a reporting endpoint', correct: true, why: 'The only direct telemetry, and valuable because the policy has already determined the content was unexpected. Browser extension noise must be filtered.' },
          { t: 'Web server access logs containing angle brackets in parameters', why: 'Matches representations rather than meanings, and legitimate traffic contains the same characters.' },
          { t: 'Database query logs showing unexpected query patterns', why: 'That is injection detection at the data layer; XSS does not reach the database as a query.' },
          { t: 'Increased response latency on affected endpoints', why: 'XSS has no latency signature.' }
        ],
        explain: 'For stored XSS, searching stored fields for markup that should not be there is a direct check that can run on a schedule.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: trace sources to sinks and set the declarative controls',
    html: `
<p>Against a deliberately vulnerable application in your own lab. Juice Shop from module 13 covers every category here.</p>

<h3>Part 1 — The reflection map</h3>
<p>For every input the application accepts, submit a unique benign marker and find every place it appears in output — including pages other than the one you submitted from, which is where stored issues live.</p>
<p>Build a table: input name, output location, and the exact context. Do not attempt execution yet. The table is the deliverable for this part, and it is what makes the next part fast.</p>

<h3>Part 2 — Characterise the encoder</h3>
<p>For each reflection point, submit significant characters one at a time and record which survive intact and which are transformed. You will find that different endpoints in the same application behave differently, which is the finding — it means encoding is applied per-handler rather than by the framework.</p>
<p>Only where a context-significant character survives do you have a candidate. Construct a harmless proof for those, visible only to you, and remove it afterwards.</p>

<h3>Part 3 — DOM review</h3>
<p>Open the client bundle in developer tools. Search for the sinks — the markup-inserting properties and functions your framework exposes. For each occurrence, set a breakpoint and trace backwards to see what reaches it.</p>
<p>Then look for the sources: URL and fragment reads, <code>postMessage</code> handlers, storage reads. Draw the lines between them. This part is pure reading, it takes an hour, and it finds things that no amount of request-based probing will.</p>

<h3>Part 4 — Test CSRF and framing</h3>
<p>Write a small local HTML page of your own that submits a form to your lab application's state-changing endpoint, and observe whether the action succeeds. Then inspect the cookie's SameSite attribute and explain the result you got.</p>
<p>Then frame your lab application in a local page. If it loads, check the response headers for <code>frame-ancestors</code> and note its absence.</p>

<h3>Part 5 — Set the declarative controls, and measure the difference</h3>
<p>This is the part that converts the module into practice. On an application you control:</p>
<ol>
<li>Add <code>frame-ancestors 'none'</code> and confirm your framing page now fails.</li>
<li>Add a nonce-based CSP with <code>object-src 'none'</code> and <code>base-uri 'none'</code>. Confirm the nonce changes per response. Then retest your XSS proofs from part 2 and observe which are now blocked.</li>
<li>Add a synchroniser token to state-changing requests and confirm your CSRF page fails.</li>
<li>Enable CSP reporting to a local endpoint and watch the reports arrive as you retest.</li>
</ol>
<p>Record, for each proof from part 2, whether it still executes. That before-and-after table is the most persuasive artefact you can take to a development team, because it demonstrates the value of the controls on their own application rather than in the abstract.</p>

<div class="callout bad">
<h4>Scope, with a specific warning</h4>
<p>XSS proofs execute in browsers. In your own lab the only browser is yours. On any application you do not own, a stored payload runs in other people's browsers, which makes it unauthorised access to <i>their</i> systems in addition to the application owner's — and it is not removable by you once stored.</p>
<p>Test these only in your lab, and if you ever test them under authorisation, agree the proof format in writing first and list every payload you store so the client can verify removal.</p>
</div>
`
  }
};
