export default {
  id: 'm22',
  title: 'API security',
  intro: 'APIs fail differently from web pages: no user interface to hide behind, no framework defaults doing authorisation for you, and an attack surface defined by whatever the documentation forgot to mention.',
  lessons: [
    {
      id: 'l1',
      title: 'Why APIs fail differently',
      html: `
<h2>Why APIs fail differently</h2>
<p>A web application has a user interface that shapes what users do. An API has none, which removes three protections that web applications got for free.</p>
<ul>
<li><b>No interface to constrain input.</b> Every field is reachable, in any combination, in any order, at any rate.</li>
<li><b>No page controller to hold the authorisation check.</b> Module 18 noted that applications which added an API after a web interface frequently left authorisation in the page controller. The API endpoints behind those pages inherit nothing.</li>
<li><b>No rendering layer to encode output.</b> An API returns data; what the consumer does with it is the consumer's problem, which means injection into a client is now a shared responsibility that neither side owns.</li>
</ul>

<h3>The OWASP API Security Top 10, condensed</h3>
<p>A separate list from the main Top 10, and the differences are instructive. The categories that matter most in practice:</p>
<table>
<thead><tr><th>Category</th><th>Is</th></tr></thead>
<tbody>
<tr><td><b>Broken object level authorisation</b></td><td>Module 18's object-level failure. Consistently ranked first</td></tr>
<tr><td><b>Broken authentication</b></td><td>Module 19's material, with tokens rather than sessions</td></tr>
<tr><td><b>Broken object property level authorisation</b></td><td>Excessive data exposure plus mass assignment, combined</td></tr>
<tr><td><b>Unrestricted resource consumption</b></td><td>No rate limit, no pagination cap, no complexity limit</td></tr>
<tr><td><b>Broken function level authorisation</b></td><td>Administrative endpoints reachable by ordinary users</td></tr>
<tr><td><b>Unrestricted access to sensitive business flows</b></td><td>Automation of a flow that assumed a human — bulk purchase, bulk signup</td></tr>
<tr><td><b>Server side request forgery</b></td><td>Module 18's SSRF</td></tr>
<tr><td><b>Improper inventory management</b></td><td>Undocumented, deprecated and staging API versions still live</td></tr>
</tbody>
</table>

<div class="callout warn">
<h4>Excessive data exposure, the API-specific failure</h4>
<p>An endpoint returns the full object and the client displays a subset. The hidden fields are not hidden — they are in the response, readable by anyone who looks at the raw body rather than the rendered page.</p>
<p>This is how internal identifiers, password hashes, email addresses of other users, moderation flags, internal notes and tenant identifiers leak. The cause is serialising a database model directly rather than defining a response shape per endpoint and per role.</p>
<p>It is also trivially found: read the raw JSON. No tooling, no payloads, one request. In an assessment it is usually the first finding, and it is frequently the most sensitive.</p>
</div>

<h3>Inventory, which is the precondition for everything else</h3>
<p>You cannot secure endpoints you do not know about. API estates accumulate: version one remains live for a client that never migrated, staging is reachable from the internet, an internal endpoint was exposed for a partner integration and never withdrawn, and a mobile application calls endpoints that the web documentation does not list.</p>
<p>Each of those is likely to lack the controls that were added to the current version, because the controls were added to the current version. The deprecated endpoint with no rate limit and the old authorisation model is the most reliable API finding there is — which is why module 14's subdomain work and module 15's client-bundle reading feed directly into API assessment.</p>
`
    },
    {
      id: 'l2',
      title: 'REST and GraphQL, and what changes',
      html: `
<h2>REST and GraphQL, and what changes</h2>

<h3>REST</h3>
<p>Predictable structure is REST's security advantage and its weakness. Resources map to paths and operations to methods, which makes the surface enumerable — both for you and for an attacker.</p>
<p>The specific things to examine:</p>
<ul>
<li><b>Every object identifier, as every role.</b> The access control matrix from module 18, applied to the API rather than the pages.</li>
<li><b>Every method on every path.</b> Authorisation configured per method frequently covers fewer methods than the handler accepts.</li>
<li><b>Write endpoints with extra fields.</b> Mass assignment, which is more common in APIs because APIs bind request bodies as a matter of course.</li>
<li><b>Pagination parameters.</b> A limit parameter with no server-side cap turns a paginated endpoint into a bulk export.</li>
<li><b>Filter and sort parameters.</b> These reach the data layer and are the most common injection point in an otherwise parameterised application, because they name columns rather than carry values.</li>
<li><b>Batch and bulk endpoints.</b> Where the authorisation check is applied to the first element of a list and not the rest.</li>
</ul>

<h3>GraphQL</h3>
<p>A single endpoint through which the client specifies what it wants. That inverts several assumptions.</p>
<ul>
<li><b>Introspection</b> returns the complete schema — every type, field, query and mutation. In production it should be disabled, and disabling it is concealment rather than protection: the schema is also discoverable by other means, so authorisation must not depend on it being hidden.</li>
<li><b>Authorisation must be per field, not per endpoint.</b> There is one endpoint. A query can traverse from an object the caller may read to a related object they may not, and a check at the entry point sees only one request. The check belongs at the resolver for each field.</li>
<li><b>Query complexity is attacker-controlled.</b> Nested and recursive queries can produce enormous server-side work from a small request, and aliasing allows the same expensive field to be requested many times in one query. Depth limits, complexity scoring and a cost budget per request are required — rate limiting by request count does not bind when one request can be arbitrarily expensive.</li>
<li><b>Batching defeats per-request rate limits.</b> Many operations in a single HTTP request means a credential-guessing attempt counts as one request. Limit operations per request and count attempts at the operation level.</li>
<li><b>Error messages are verbose by default</b>, and frequently disclose schema detail, internal field names and backend errors.</li>
</ul>

<div class="callout">
<h4>The structural difference worth internalising</h4>
<p>In REST, the server decides what each endpoint returns and the surface is a list of endpoints. In GraphQL, the <i>client</i> decides what is returned and the surface is the schema graph.</p>
<p>So REST authorisation can be organised around routes, and GraphQL authorisation cannot be organised around anything except the data itself. That makes a scoped data access layer — module 18's recommendation — not merely preferable in GraphQL but close to mandatory, because there is no other layer where the check can correctly live.</p>
</div>

<h3>Authentication for APIs</h3>
<ul>
<li><b>API keys</b> identify a client, not a user, and are frequently long-lived and committed to repositories, as module 14 established. They need rotation, scoping and an expiry.</li>
<li><b>Bearer tokens</b> are whoever holds them. Short lifetimes and rotation are the controls, plus the revocation question from module 6.</li>
<li><b>Mutual TLS</b> authenticates the client by certificate and is strong, operationally heavy, and appropriate between services rather than for end users.</li>
<li><b>Request signing</b> binds a request to a key and protects against replay when it covers a timestamp and a nonce. Note that a signature over the body only, with the URL unsigned, does not bind the request to its destination.</li>
</ul>
`
    },
    {
      id: 'l3',
      title: 'Business flows, rate limits and detection',
      html: `
<h2>Business flows, rate limits and detection</h2>

<h3>Flows that assumed a human</h3>
<p>The category with no technical vulnerability in it at all. An API exposes a flow that was designed on the assumption that a person would perform it, at human speed, a reasonable number of times.</p>
<p>Automated, the same flow becomes something else: bulk account creation to exhaust a promotional offer, inventory reservation that denies legitimate purchases, scraping that reconstructs a database the organisation sells access to, or a referral programme drained at scale.</p>
<p>Each of these is the API working exactly as specified. The controls are therefore not about correctness:</p>
<ul>
<li><b>Rate limits per account and per flow</b>, not only per endpoint.</li>
<li><b>Behavioural limits</b> — total accounts per device or payment instrument, total reservations held concurrently, total records retrieved per period.</li>
<li><b>Cost asymmetry</b> — require something the attacker must spend to scale, such as verification or a deposit, for flows with a cost to the operator.</li>
<li><b>Detection on aggregate behaviour</b> rather than on individual requests, because every individual request is legitimate.</li>
</ul>

<div class="callout warn">
<h4>Rate limiting that binds, for APIs</h4>
<p>Module 19 covered why rate limiting fails for authentication. The API-specific additions:</p>
<ul>
<li><b>Limit by authenticated principal,</b> not only by address. An attacker with a valid key rotates addresses freely.</li>
<li><b>Limit by cost, not by count,</b> wherever request cost varies — which is always in GraphQL and often in REST endpoints with expensive filters.</li>
<li><b>Apply limits at a shared layer,</b> so a new endpoint inherits them rather than needing them added.</li>
<li><b>Return clear limit headers and a 429,</b> because a limit implemented as a silent failure or a timeout is indistinguishable from an outage to legitimate clients.</li>
<li><b>Cap pagination server-side.</b> A client requesting a million records should receive the maximum, not the million.</li>
</ul>
</div>

<h3>Documentation as an assessment artefact</h3>
<p>An OpenAPI or GraphQL schema definition is simultaneously the best testing aid available and a disclosure consideration. It names every endpoint, parameter, type and constraint.</p>
<p>In an assessment, obtain it first — it converts enumeration into verification. Then compare it against reality: endpoints that exist but are not documented are the ones nobody reviewed, and endpoints documented but absent tell you a version is missing from your view.</p>
<p>In production, whether to publish it is a genuine trade-off. It helps legitimate consumers and it is not a security control either way, because the surface is discoverable regardless. Make the decision on consumer need, and never let authorisation depend on the specification being private.</p>

<h3>Detection for APIs</h3>
<ul>
<li><b>Authorisation denial rate per principal</b> — module 18's best signal, and more available in APIs because API gateways log denials by default more often than applications do.</li>
<li><b>Response size distribution per endpoint.</b> An endpoint whose typical response is two kilobytes returning two megabytes is an exfiltration, and this is a cheap and specific detection.</li>
<li><b>Enumeration patterns</b> — sequential or exhaustive identifier access within one principal.</li>
<li><b>New or deprecated endpoint usage.</b> Traffic to a version nobody should be calling is either an unmigrated client or an attacker who found it. Both warrant an answer.</li>
<li><b>Query cost outliers</b> in GraphQL, which is the direct detection for the complexity problem.</li>
<li><b>Principal behaviour against its own baseline</b> — breadth of objects accessed, endpoints used, time of day. A service account that has called three endpoints for a year and now calls thirty is the clearest available signal.</li>
</ul>

<div class="callout">
<h4>The two questions that frame API security</h4>
<p><b>"What does this endpoint return that the client does not display?"</b> — finds excessive data exposure, which is usually the first and most sensitive finding.</p>
<p><b>"What happens if this is called ten thousand times by a valid user?"</b> — finds the resource consumption and business flow categories, which no scanner reports and which cause real commercial damage.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm22q1', type: 'mcq',
        stem: 'An API endpoint returns a full user object and the client displays only the name and avatar. Why is this a finding?',
        options: [
          { t: 'The remaining fields are in the response body and readable by anyone who inspects it — the client is not hiding anything', correct: true, why: 'This is excessive data exposure, caused by serialising a database model rather than defining a response shape per endpoint and role.' },
          { t: 'It is not a finding, because the client controls what is rendered', why: 'Rendering is not a security boundary, as module 6 established.' },
          { t: 'It is only a finding if the extra fields include a password hash', why: 'Internal identifiers, other users\' addresses, moderation flags and tenant identifiers are all serious.' },
          { t: 'It is a performance issue rather than a security issue', why: 'It is both, and the disclosure is the more serious half.' }
        ],
        explain: 'Trivially found by reading the raw JSON. One request, no tooling, and usually the first finding in an API assessment.'
      },
      {
        id: 'm22q2', type: 'mcq',
        stem: 'Why is a deprecated API version still serving traffic such a reliable finding?',
        options: [
          { t: 'Controls added over time were added to the current version, so the old one retains the original authorisation model and lacks later protections', correct: true, why: 'Improper inventory management is a category precisely because this pattern is near-universal in API estates.' },
          { t: 'Because deprecated versions run on unpatched infrastructure', why: 'They often share infrastructure with the current version.' },
          { t: 'Because deprecated endpoints are always unauthenticated', why: 'They usually authenticate; the authorisation model is what lags.' },
          { t: 'Because old versions log less', why: 'Possible and not the primary reason.' }
        ],
        explain: 'Module 14\'s subdomain work and module 15\'s client-bundle reading feed directly into finding these.'
      },
      {
        id: 'm22q3', type: 'multi',
        stem: 'What does GraphQL change about where authorisation must be implemented? Select all that apply.',
        options: [
          { t: 'Checks must be at the resolver for each field, because there is a single endpoint', correct: true, why: 'A query can traverse from a readable object to a related unreadable one, and an entry-point check sees only one request.' },
          { t: 'Rate limiting by request count no longer binds, because one request can be arbitrarily expensive', correct: true, why: 'Depth limits, complexity scoring and a per-request cost budget are required instead.' },
          { t: 'Operation batching means many attempts can arrive in one HTTP request', correct: true, why: 'Limit operations per request and count attempts at the operation level rather than the request level.' },
          { t: 'Disabling introspection removes the need for field-level authorisation', why: 'Introspection is concealment, not protection. The schema is discoverable by other means.' }
        ],
        explain: 'In REST the server decides what is returned; in GraphQL the client does. That is why a scoped data layer is close to mandatory.'
      },
      {
        id: 'm22q4', type: 'mcq',
        stem: 'In an otherwise fully parameterised application, which API parameters are the most common injection point?',
        options: [
          { t: 'Filter and sort parameters, because they name columns rather than carry values', correct: true, why: 'Parameters cannot bind identifiers, so these reach the data layer as structure and must be mapped against an allowlist.' },
          { t: 'Pagination offset and limit parameters', why: 'These are values and bind normally. Their risk is unbounded retrieval, not injection.' },
          { t: 'Authentication tokens in headers', why: 'Verified cryptographically rather than interpolated into queries.' },
          { t: 'Content-Type negotiation headers', why: 'Rarely reach a query at all.' }
        ],
        explain: 'Module 17 made the same point: parameters bind values, allowlists map structure.'
      },
      {
        id: 'm22q5', type: 'mcq',
        stem: 'An API allows bulk account creation that drains a promotional offer. Where is the vulnerability?',
        options: [
          { t: 'There is no technical vulnerability — the flow assumed a human performing it at human speed, and automation breaks that assumption', correct: true, why: 'The API works exactly as specified. The controls are behavioural limits and cost asymmetry, not correctness fixes.' },
          { t: 'Broken function level authorisation on the registration endpoint', why: 'Registration is intended to be callable by anyone.' },
          { t: 'Mass assignment on the account creation body', why: 'A different category, not what this describes.' },
          { t: 'Excessive data exposure in the account response', why: 'Unrelated to the flow abuse.' }
        ],
        explain: 'Detection must be on aggregate behaviour, because every individual request is legitimate.'
      },
      {
        id: 'm22q6', type: 'multi',
        stem: 'Which rate limiting practices bind for APIs? Select all that apply.',
        options: [
          { t: 'Limiting by authenticated principal rather than only by source address', correct: true, why: 'An attacker with a valid key rotates addresses freely.' },
          { t: 'Limiting by request cost wherever cost varies', correct: true, why: 'Always necessary in GraphQL and often in REST endpoints with expensive filters.' },
          { t: 'Capping pagination server-side regardless of the requested limit', correct: true, why: 'A client requesting a million records should receive the maximum, not the million.' },
          { t: 'Implementing the limit as a silent timeout so attackers learn nothing', why: 'Indistinguishable from an outage to legitimate clients. Return a 429 with clear headers.' }
        ],
        explain: 'Apply limits at a shared layer so new endpoints inherit them rather than needing them added.'
      },
      {
        id: 'm22q7', type: 'fill',
        stem: 'Which detection compares an endpoint\'s typical response size against an unusually large one, catching bulk retrieval cheaply?',
        accept: ['response\\s*size', 'size\\s*distribution', 'response\\s*length', 'payload\\s*size'],
        answerShown: 'Response size distribution per endpoint',
        placeholder: 'two words',
        explain: 'An endpoint whose typical response is two kilobytes returning two megabytes is an exfiltration.'
      },
      {
        id: 'm22q8', type: 'mcq',
        stem: 'Should an OpenAPI specification be published in production?',
        options: [
          { t: 'It is a consumer-need decision, not a security control — the surface is discoverable either way, and authorisation must never depend on the specification being private', correct: true, why: 'In an assessment it converts enumeration into verification; in production it helps legitimate clients. Neither changes the security posture.' },
          { t: 'Never, because it discloses the complete attack surface', why: 'Concealment of a discoverable surface is not protection, and treating it as such invites authorisation that depends on secrecy.' },
          { t: 'Always, because transparency is a security property', why: 'Publication is neutral; the argument from open design concerns not depending on secrecy, not mandatory disclosure.' },
          { t: 'Only to authenticated consumers, which makes it a meaningful control', why: 'It restricts convenience, not discoverability.' }
        ],
        explain: 'Comparing the specification against reality is where the value is: undocumented live endpoints are the ones nobody reviewed.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: assess an API you run',
    html: `
<h3>Part 1 — Inventory before testing</h3>
<p>For a local API you run, assemble the endpoint list three ways: from the specification if one exists, from the client bundle as in module 15, and from the routing configuration in the source. Compare the three lists.</p>
<p>The differences are the finding. Endpoints present in the code and absent from the specification are the ones that were never reviewed.</p>

<h3>Part 2 — Read every raw response</h3>
<p>Call every read endpoint and read the raw body rather than the rendered output. For each, list the fields returned and mark which the client actually uses.</p>
<p>Then compare the field list against the database model. Anything in the response that the client does not display is excessive data exposure, and this part alone typically produces the assessment's most sensitive finding.</p>

<h3>Part 3 — The API access control matrix</h3>
<p>Apply module 18's matrix to the API: two accounts per role, every object identifier, every method on every path, every batch endpoint tested with a mixed list of identifiers.</p>
<p>Add the API-specific columns: extra fields on every write endpoint, pagination limit with an absurd value, and filter and sort parameters with a column name that should not be permitted.</p>

<h3>Part 4 — Cost and flow</h3>
<p>For each endpoint, answer the second framing question: what happens if a valid user calls this ten thousand times? Measure the server-side cost of the most expensive request you can construct legitimately.</p>
<p>If the API is GraphQL, construct a deeply nested query and a query that aliases one expensive field many times, and measure both. Then implement a depth limit and a complexity budget and measure again.</p>

<h3>Part 5 — The detections</h3>
<p>Write the six detections from lesson three against your API's access logs. For each, check whether the log contains the fields the rule needs — authenticated principal, response size, endpoint version, authorisation outcome.</p>
<p>Most API access logs contain fewer than half of these. Adding the missing fields is a smaller piece of work than the detections themselves and is a prerequisite for all of them.</p>

<div class="callout bad">
<h4>Scope</h4>
<p>Your own API, or one running locally. Public APIs with published bug bounty scope are the only exception, and such programmes commonly prohibit automated testing and any activity touching other users' data — read the scope page before, not after.</p>
</div>
`
  }
};
