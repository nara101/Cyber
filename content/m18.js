export default {
  id: 'm18',
  title: 'Broken access control',
  intro: 'The top category, the hardest to find with tools, and the one that is entirely your application\'s responsibility. Everything here is a variation on one question the code failed to ask.',
  lessons: [
    {
      id: 'l1',
      title: 'Object-level authorisation and the identifier problem',
      html: `
<h2>Object-level authorisation and the identifier problem</h2>
<p>An endpoint receives an identifier, loads the record, and returns it. The session is valid and the user is genuine. Nothing asked whether <i>this</i> user is entitled to <i>that</i> record. Change the identifier and you read someone else's data.</p>
<p>This is <b>insecure direct object reference</b>, or in API terminology <b>broken object-level authorisation</b>. It is the most common serious web vulnerability in existence, and the reason is structural: the check cannot be supplied by any framework, because only your code knows the ownership relationship.</p>

<h3>Where identifiers appear</h3>
<p>Testers who only change numbers in URLs miss most of them. Identifiers travel in:</p>
<ul>
<li>Path segments and query parameters — the obvious case.</li>
<li>Request bodies, including nested fields in JSON.</li>
<li>Custom headers, particularly tenant and account identifiers in multi-tenant APIs.</li>
<li>Cookies, where an account identifier is sometimes stored alongside the session.</li>
<li>Hidden form fields, which are no more hidden than any other request content.</li>
<li>Batch operations, where a list of identifiers is submitted and the check is applied to the first element only.</li>
<li>Filenames and storage keys in download and export endpoints.</li>
</ul>

<div class="callout warn">
<h4>Unpredictable identifiers are not access control</h4>
<p>Replacing sequential integers with UUIDs is a frequent response and it is a mitigation, not a fix. It makes enumeration impractical and leaves the authorisation failure intact. The identifier still leaks — in a shared link, in a referrer header, in a log, in an export, in a support ticket, in a previous response the user was legitimately shown, or to a former employee who still has it written down.</p>
<p>Worse, it hides the problem from scanners and from casual testing, so the organisation believes the issue is resolved. When you find UUIDs in a codebase with no ownership checks, the finding is still broken access control; the severity rating changes and the category does not.</p>
</div>

<h3>Why per-controller checks fail</h3>
<p>The common remediation is to add an ownership check to the affected handler. It fixes that handler. Six months later a new endpoint is written, the author copies a different handler as a template, and the check is absent again — because remembering it is a human process with a predictable error rate.</p>
<p>The durable patterns, in increasing order of strength:</p>
<ol>
<li><b>Centralised middleware</b> that resolves the object and the caller's entitlement before the handler runs. Better, but can be bypassed by a route that forgets to declare the requirement.</li>
<li><b>A data access layer that requires a scope.</b> Every query function takes the owner or tenant as a mandatory argument. A developer cannot write the unsafe query because the function will not compile or run without it.</li>
<li><b>Database-enforced isolation</b> — row-level security, or a separate schema per tenant. The database refuses to return rows outside the session's scope regardless of what the application asks for.</li>
</ol>
<p>The second is the sweet spot for most applications, and it is the clearest example of secure-by-design in the whole curriculum: the fix is not a check that must be remembered, it is an API shape that makes the mistake unwriteable.</p>

<h3>Multi-tenancy, where this becomes existential</h3>
<p>In a single-tenant application an object-level failure exposes one user's data to another. In a multi-tenant SaaS platform it exposes one customer organisation's data to another, which is a different category of commercial and regulatory event.</p>
<p>The specific failure to look for: the tenant identifier taken from the request rather than from the session. An application that reads a tenant from a header, a path segment or a body field, and trusts it, has made tenant isolation an honour system. The tenant must come from the authenticated session and nowhere else, and every query must be scoped by it at the data layer.</p>
`
    },
    {
      id: 'l2',
      title: 'Function-level authorisation and forced browsing',
      html: `
<h2>Function-level authorisation and forced browsing</h2>
<p>The second family: not which object, but which <i>operation</i>. A privileged function checks that you are authenticated and fails to check that you are authorised.</p>

<h3>The pattern</h3>
<p>Administrative functionality is hidden from the user interface for non-administrators, and the hiding is mistaken for protection. The menu item is absent, the button is not rendered, the route is not in the navigation — and the endpoint is reachable by anyone who constructs the request.</p>
<p>Module 15 established why this is easy to find: the application's own JavaScript bundle generally contains the complete route table, including the administrative routes, because the same bundle ships to every user. The attacker does not guess; they read.</p>

<div class="callout">
<h4>The three variants worth testing separately</h4>
<p><b>Missing check entirely.</b> The endpoint verifies a session and nothing more.</p>
<p><b>Check on the wrong thing.</b> The endpoint verifies that a role field in the request says "admin", rather than looking up the caller's role server-side. Any client can set a request field.</p>
<p><b>Check on the read path only.</b> Viewing the administrative page requires a role; the API call behind it does not. This is extremely common in applications that added an API after the web interface, because the authorisation was implemented in the page controller rather than in the service layer.</p>
</div>

<h3>Method-based bypass</h3>
<p>Authorisation is sometimes applied per route and per method, and the configuration covers fewer methods than the handler accepts. A rule protecting POST while the handler also accepts PUT, or protection applied to a path without a trailing slash while the framework also matches one with it, are both configuration gaps rather than code gaps — which is why they survive code review and are found only by testing.</p>
<p>The related case is <b>method override</b>: frameworks that honour a header or parameter instructing them to treat a POST as a DELETE. If authorisation is evaluated on the original method and routing on the overridden one, the two disagree. Disable override support unless something genuinely needs it.</p>

<h3>Vertical and horizontal, named properly</h3>
<ul>
<li><b>Horizontal escalation</b> — accessing another user's data at the same privilege level. The object-level failure from lesson one.</li>
<li><b>Vertical escalation</b> — gaining a higher privilege level. The function-level failure here.</li>
</ul>
<p>They are tested differently and both must be tested. The access control matrix from module 16's practical exercise is the structure that ensures neither is missed: roles down the side, functions and object references across the top, every cell tested.</p>

<div class="callout warn">
<h4>Mass assignment, which belongs here</h4>
<p>A related failure that is not usually classified as access control and behaves exactly like it. An endpoint binds a request body directly onto a model, and the model has fields the user should not control — a role, a status, an account balance, a verified flag, a tenant identifier.</p>
<p>The user updates their profile and includes an extra field. The framework helpfully assigns it. The defence is explicit allowlisting of bindable fields per endpoint, and the vulnerability exists precisely because frameworks made automatic binding the convenient default.</p>
<p>Module 22 covers it again in an API context, where it is more common because API endpoints bind bodies more often than form handlers did.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'Server-side request forgery',
      html: `
<h2>Server-side request forgery</h2>
<p>The 2025 Top 10 folded SSRF into Broken Access Control, and the classification is analytically right: the application accesses a resource on the attacker's behalf, using its own position and privileges, without authorising the request.</p>

<h3>The mechanism</h3>
<p>An application takes a URL or an address from a user and fetches it. Legitimate reasons are everywhere: importing from a link, generating a preview, fetching a webhook target, retrieving a profile image, converting a document, validating a callback endpoint, rendering a PDF from a page.</p>
<p>The attacker supplies a destination the application can reach and they cannot. The server's network position becomes the attacker's, and the server's identity comes with it.</p>

<div class="callout bad">
<h4>Why it is severe in cloud environments specifically</h4>
<p>Cloud platforms expose an instance metadata service at a fixed link-local address, reachable only from the instance itself, which serves configuration and — critically — short-lived credentials for the instance's assigned role.</p>
<p>An SSRF that can reach that service retrieves those credentials, and the attacker then holds whatever the workload's role permits, which in many deployments is far more than the application itself uses. This is the path by which a seemingly minor URL-fetching feature becomes a cloud account compromise.</p>
<p>The mitigations are specific and worth knowing by name: require the newer session-oriented metadata protocol that demands a PUT request and a token, which defeats the simple GET an SSRF can usually produce; block the metadata address at the host firewall where the workload does not need it; and give every workload the minimum role it genuinely requires, so that the credentials are worth little if retrieved.</p>
</div>

<h3>Why allowlists are hard and why they are still the answer</h3>
<p>Blocking known-internal addresses is the intuitive defence and it is unreliable. The reasons are worth understanding because they recur:</p>
<ul>
<li><b>Many representations of the same address.</b> Decimal, octal, hexadecimal and shortened forms all resolve to the same place, and parsers disagree about which are valid.</li>
<li><b>DNS indirection.</b> A hostname the attacker controls can resolve to an internal address, so the denylist never sees it.</li>
<li><b>Time-of-check to time-of-use.</b> The name is resolved for validation, passes, and is resolved again for the request — returning a different address the second time. This defeats validation that checks a hostname rather than the address actually connected to.</li>
<li><b>Redirects.</b> An allowed external host responds with a redirect to an internal one, and the HTTP client follows it.</li>
</ul>
<p>So the defence is layered and none of the layers is clever:</p>
<ol>
<li><b>Allowlist destinations</b> by exact host, not by pattern, where the feature permits it. Most features do: a webhook target can be registered and verified once rather than supplied per request.</li>
<li><b>Validate after resolution</b>, and connect to the address you validated — not to the name.</li>
<li><b>Do not follow redirects</b>, or re-validate each hop.</li>
<li><b>Egress filtering</b> from the fetching workload, which is the control that holds when the application-layer validation fails.</li>
<li><b>Fetch from an isolated component</b> with no credentials and no internal network access, so that even a successful SSRF reaches nothing of value.</li>
</ol>
<p>That last one is the architectural answer, and it is the one worth proposing: a dedicated fetcher service in its own network segment, with no instance role, turns SSRF from critical into informational.</p>

<h3>Blind SSRF</h3>
<p>The response is not returned to the user, so the attacker learns nothing directly. It remains exploitable — through timing differences that reveal whether a port is open, through outbound interactions the attacker observes at their own server, and through side effects where the fetched request itself causes an action.</p>
<p>From a defensive standpoint, the blind variant is the argument for the egress and isolation controls rather than for response filtering: there is no response to filter.</p>
`
    },
    {
      id: 'l4',
      title: 'Testing, detecting and designing it out',
      html: `
<h2>Testing, detecting and designing it out</h2>

<h3>Why scanners cannot do this</h3>
<p>An automated tool can observe that an endpoint returns a 200 for one identifier and a 200 for another. It cannot know that the second identifier belongs to a different customer, because it does not know what the data means. Access control is semantic, and scanners are syntactic.</p>
<p>The consequence for assessment work: this category is tested by a human with two accounts and a methodical grid, and it is the single strongest argument for manual testing in a world of automated tooling. It is also why an organisation relying solely on automated scanning has no coverage at all of the top-ranked category.</p>

<h3>The method</h3>
<ol>
<li><b>Create two accounts at each privilege level</b>, plus note the unauthenticated case. Two at the same level is what makes horizontal testing possible.</li>
<li><b>Exercise the application fully as account A</b> and record every request. Every identifier A legitimately sees is a test case.</li>
<li><b>Replay A's requests with B's session</b>, and B's requests with A's session. Record the response for each: data returned, correctly denied, error, or something ambiguous.</li>
<li><b>Replay privileged requests with an unprivileged session</b>, and with no session.</li>
<li><b>Vary the method</b> on each protected route, and test path variants the framework may normalise differently.</li>
<li><b>Submit extra fields</b> on every write endpoint to test mass assignment — a role, a status, a tenant, an identifier belonging to someone else.</li>
</ol>
<p>Record the cells that correctly denied you as well as the ones that did not. Those are your coverage statement, and without them the report implies untested cells were tested.</p>

<div class="callout">
<h4>What a near miss looks like</h4>
<p>Pay attention to responses that are neither a clean success nor a clean denial. A 500 error where you expected a 403 often means the authorisation check is absent and the failure came from something downstream — a null reference after the object loaded. A 404 for another tenant's object, where the object certainly exists, may mean the check is implemented as a scoped lookup, which is correct. A 403 that still reveals whether the object exists is a minor information disclosure within the same category.</p>
<p>The ambiguous responses are where the interesting findings are, because they indicate the check is happening somewhere other than where it should.</p>
</div>

<h3>Detecting it in production</h3>
<p>Harder than injection, because the requests are individually well-formed and legitimate-looking. What works:</p>
<ul>
<li><b>Authorisation denial rates per account.</b> A user generating an unusual number of 403s is enumerating. This is the single best signal and it requires that denials are logged, which they frequently are not.</li>
<li><b>Sequential identifier access.</b> One session touching object identifiers in near-sequential order is not a human browsing.</li>
<li><b>Cross-tenant access attempts,</b> logged explicitly at the data layer. If tenant scoping is enforced in the data access layer, a scope violation is a loud, unambiguous event, and it should page someone.</li>
<li><b>Access breadth per session.</b> An account that reads far more distinct objects than its historical profile, or than its role implies, is exfiltrating.</li>
<li><b>Outbound requests from application servers to unusual destinations,</b> for SSRF — and specifically any request to the instance metadata address, which should be a high-severity alert with essentially no false positives.</li>
</ul>

<div class="callout warn">
<h4>The design conclusion</h4>
<p>Every lesson in this module converges on the same recommendation, and it is worth stating as the module's single takeaway: <b>make the unsafe operation impossible to express.</b></p>
<p>Not "remember to check ownership" — a data access layer that requires a scope. Not "hide the admin route" — deny by default, with authorisation declared as a property of the route that the framework refuses to serve without. Not "validate the URL" — a fetcher with no credentials and no internal reach.</p>
<p>Access control implemented as vigilance degrades, because the error rate of remembering is never zero and the number of endpoints only grows. Access control implemented as structure holds, because the next developer cannot write the bug without deliberately removing the obstacle — and that removal is visible in a diff.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm18q1', type: 'mcq',
        stem: 'A team replaces sequential integer identifiers with UUIDs and closes the broken access control finding. What is the correct assessment?',
        options: [
          { t: 'It mitigates enumeration while leaving the authorisation failure intact, and it hides the problem from scanners', correct: true, why: 'Identifiers leak through shared links, referrer headers, logs, exports, support tickets and prior legitimate responses. The category is unchanged; only the severity rating moves.' },
          { t: 'It fully resolves the issue, because the identifiers can no longer be guessed', why: 'Unguessable is not unauthorised. The check is still missing.' },
          { t: 'It makes the issue worse, because UUIDs are longer and leak more readily', why: 'Length is irrelevant. The concern is that it conceals an unfixed flaw.' },
          { t: 'It is irrelevant, since UUIDs and integers are equally predictable', why: 'UUIDs are genuinely not enumerable, which is why it counts as a mitigation.' }
        ],
        explain: 'When you find UUIDs in a codebase with no ownership checks, the finding is still broken access control.'
      },
      {
        id: 'm18q2', type: 'mcq',
        stem: 'Which remediation pattern makes the unsafe query impossible for a developer to write?',
        options: [
          { t: 'A data access layer whose query functions require the owner or tenant scope as a mandatory argument', correct: true, why: 'The function cannot be called without the scope, so the mistake is unwriteable rather than merely discouraged. This is secure by design.' },
          { t: 'An ownership check added to each affected handler', why: 'Fixes those handlers. The next endpoint, written from a different template, omits it again.' },
          { t: 'Hiding administrative routes from the user interface for non-administrators', why: 'That is not access control at all; the bundle ships the route table to everyone.' },
          { t: 'Logging every object access for later review', why: 'Detection, not prevention. The unauthorised access still succeeds.' }
        ],
        explain: 'Database row-level security is stronger still; a scoped data layer is the practical sweet spot for most applications.'
      },
      {
        id: 'm18q3', type: 'mcq',
        stem: 'In a multi-tenant application, where must the tenant identifier come from?',
        options: [
          { t: 'The authenticated session, and nowhere else', correct: true, why: 'A tenant read from a header, path segment or body field and trusted makes tenant isolation an honour system.' },
          { t: 'A custom request header, so the API remains stateless', why: 'A client-supplied header is attacker-controlled by definition.' },
          { t: 'The path segment, validated against a list of known tenants', why: 'Validating that the tenant exists does not establish that the caller belongs to it.' },
          { t: 'Either the session or the request body, provided the two are compared', why: 'Comparing them means the session value is authoritative, so the body value serves no purpose and invites a mismatch bug.' }
        ],
        explain: 'Then scope every query by it at the data layer, so a scope violation is a loud event rather than a silent success.'
      },
      {
        id: 'm18q4', type: 'multi',
        stem: 'Which are distinct variants of function-level authorisation failure worth testing separately? Select all that apply.',
        options: [
          { t: 'The endpoint verifies a valid session and nothing more', correct: true, why: 'Authentication mistaken for authorisation — the most direct form.' },
          { t: 'The endpoint trusts a role value supplied in the request rather than looking it up server-side', correct: true, why: 'Any client can set a request field. The role must be resolved from the session.' },
          { t: 'The web page enforces a role but the API endpoint behind it does not', correct: true, why: 'Extremely common where an API was added after the web interface and authorisation lived in the page controller.' },
          { t: 'The endpoint returns a 403 that reveals whether the object exists', why: 'A real but minor information disclosure, not a failure of the authorisation decision itself.' }
        ],
        explain: 'Also test method variants and framework path normalisation, which are configuration gaps that survive code review.'
      },
      {
        id: 'm18q5', type: 'mcq',
        stem: 'An endpoint binds the request body directly onto a user model that includes a role field. What is this, and what is the defence?',
        options: [
          { t: 'Mass assignment; the defence is explicit allowlisting of bindable fields per endpoint', correct: true, why: 'The vulnerability exists because frameworks made automatic binding the convenient default. Only the fields the endpoint legitimately updates may bind.' },
          { t: 'Insecure deserialisation; the defence is to avoid deserialising untrusted input', why: 'Deserialisation concerns reconstructing objects from a serialised format, which is a different mechanism.' },
          { t: 'Injection; the defence is to parameterise the update query', why: 'No interpreter confusion occurs. The value is assigned exactly as intended.' },
          { t: 'Session fixation; the defence is to regenerate the session on privilege change', why: 'Unrelated mechanism.' }
        ],
        explain: 'It is classified separately and behaves exactly like broken access control, which is why it is tested in the same pass.'
      },
      {
        id: 'm18q6', type: 'mcq',
        stem: 'Why is server-side request forgery particularly severe in cloud environments?',
        options: [
          { t: 'The instance metadata service serves credentials for the workload\'s role and is reachable only from the instance, so an SSRF retrieves them', correct: true, why: 'The attacker then holds whatever that role permits, which in many deployments is far more than the application itself uses.' },
          { t: 'Because cloud networks have no egress filtering by default', why: 'Often true and not what makes SSRF categorically worse in cloud.' },
          { t: 'Because cloud load balancers forward the original client address', why: 'Unrelated to SSRF.' },
          { t: 'Because container images frequently contain embedded credentials', why: 'A separate problem reached by other means.' }
        ],
        explain: 'Require the session-oriented metadata protocol, block the metadata address where unneeded, and minimise every workload role.'
      },
      {
        id: 'm18q7', type: 'multi',
        stem: 'Why is blocking internal addresses an unreliable SSRF defence? Select all that apply.',
        options: [
          { t: 'The same address has many textual representations that parsers disagree about', correct: true, why: 'Decimal, octal, hexadecimal and shortened forms all resolve to the same destination.' },
          { t: 'An attacker-controlled hostname can resolve to an internal address', correct: true, why: 'The denylist never sees an internal address in the input at all.' },
          { t: 'The name may resolve differently between validation and the actual request', correct: true, why: 'Time-of-check to time-of-use. Validate after resolution and connect to the address you validated.' },
          { t: 'Because HTTP clients cannot be configured to reject private addresses', why: 'They can. The listed problems are why that configuration is insufficient on its own.' }
        ],
        explain: 'Redirects to internal hosts complete the set. The architectural answer is a fetcher with no credentials and no internal reach.'
      },
      {
        id: 'm18q8', type: 'fill',
        stem: 'What term describes accessing another user\'s data at the same privilege level?',
        accept: ['horizontal\\s*(privilege\\s*)?(escalation|access)', 'horizontal'],
        answerShown: 'Horizontal privilege escalation',
        placeholder: 'two words',
        explain: 'Vertical escalation gains a higher privilege level. Both must be tested, and the access control matrix ensures neither is missed.'
      },
      {
        id: 'm18q9', type: 'mcq',
        stem: 'Why can automated scanners not reliably find broken access control?',
        options: [
          { t: 'The tool can see that two identifiers both return 200, but cannot know that the second belongs to a different customer — access control is semantic, scanners are syntactic', correct: true, why: 'This is the strongest argument for manual testing, and it means an organisation relying solely on scanning has no coverage of the top-ranked category.' },
          { t: 'Because scanners cannot authenticate to applications', why: 'Authenticated scanning is standard.' },
          { t: 'Because access control failures only manifest under concurrent load', why: 'They manifest in a single request.' },
          { t: 'Because the vulnerability exists only in the database layer, which scanners cannot reach', why: 'It exists in application logic, which scanners can reach but cannot interpret.' }
        ],
        explain: 'Two accounts at each level, a methodical grid, and every cell tested — including the ones that correctly deny you.'
      },
      {
        id: 'm18q10', type: 'mcq',
        stem: 'Which production signal is the best indicator of someone probing for object-level authorisation failures?',
        options: [
          { t: 'An elevated rate of authorisation denials from a single account, which requires that denials are logged at all', correct: true, why: 'Enumeration generates denials. The signal is strong and frequently unavailable because 403 responses are not recorded.' },
          { t: 'A rise in 500 errors across the application', why: 'Suggestive and much noisier, with many benign causes.' },
          { t: 'Increased response latency on object endpoints', why: 'Latency is not characteristic of this activity.' },
          { t: 'Requests arriving from unusual geographic locations', why: 'Weak on its own and unrelated to the specific behaviour.' }
        ],
        explain: 'Add sequential identifier access and access breadth per session against the account\'s historical profile.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: build the matrix and then design the bug out',
    html: `
<p>Against a deliberately vulnerable application in your own lab, or an application you have written. Two accounts minimum at each privilege level.</p>

<h3>Part 1 — Build and execute the access control matrix</h3>
<p>Extend the matrix from module 16. Roles down the side, including <i>unauthenticated</i>. Across the top: every privileged function, and every object reference you encountered as each account.</p>
<p>Fill in what should happen in each cell. Then test every cell and record what does happen. For each discrepancy, note the specific response — data returned, 500 rather than 403, a 404 that reveals existence.</p>
<p>This is slow. Do it anyway, in full, once. The purpose is to experience that the method rather than the insight is what finds these, and to have a template you reuse.</p>

<h3>Part 2 — The identifier sweep</h3>
<p>Go back through every request you made as account A and find every identifier, in every location from lesson one: paths, query strings, JSON bodies including nested fields, custom headers, cookies, hidden fields, batch arrays, and download or export keys.</p>
<p>For each, substitute B's equivalent. Record the result. Pay particular attention to the batch endpoints, if there are any — submit a list containing one of A's identifiers and one of B's and observe whether the check is applied to every element.</p>

<h3>Part 3 — Mass assignment</h3>
<p>For every write endpoint, resubmit a legitimate request with extra fields appended: a role, an identifier belonging to another account, a status, a verified flag, a tenant. Note which are silently accepted.</p>
<p>Then look at the model in the source and compare its full field list against what the endpoint documents. The difference is your test case list, and it is usually longer than expected.</p>

<h3>Part 4 — Design it out, in code</h3>
<p>This is the part that converts the module into a durable skill. Take an application you have written, or write a small one, and implement the scoped data access layer:</p>
<ol>
<li>Write every query function so the owner or tenant scope is a required parameter.</li>
<li>Remove the unscoped query path entirely, so it cannot be called.</li>
<li>Then deliberately try to write the vulnerable endpoint, and observe that you cannot without visibly removing the obstacle.</li>
<li>Add a test that fails if an unscoped query function is reintroduced.</li>
</ol>
<p>That final step is what makes it durable rather than a snapshot — the control from module 7's question four, implemented.</p>

<h3>Part 5 — The detections</h3>
<p>Write, in plain language, the four production detections from lesson four as rules you could implement: denial rate per account, sequential identifier access, data-layer scope violations, and access breadth against historical profile.</p>
<p>For each, name the log source it needs. Then check whether your own application produces that log source. In most applications, authorisation denials are not logged at all, which means the best available signal does not exist — and noting that is itself a finding worth raising.</p>

<div class="callout bad">
<h4>Scope</h4>
<p>Two accounts on an application you own. Creating a second account on someone else's service in order to test cross-account access is unauthorised testing, whatever the intent, unless a published bug bounty scope explicitly permits it — and many explicitly forbid testing that touches other users' data, including test accounts you created yourself.</p>
</div>
`
  }
};
