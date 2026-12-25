export default {
  id: 'm19',
  title: 'Authentication and session attacks',
  intro: 'Modern attacks against authentication rarely defeat the authentication. They attack what surrounds it: the credentials people reuse, the recovery path nobody hardened, and the token that authentication produces.',
  lessons: [
    {
      id: 'l1',
      title: 'Credential attacks and the rate limiting that fails',
      html: `
<h2>Credential attacks and the rate limiting that fails</h2>
<p>Three attacks that look similar in a log and need different defences.</p>

<table>
<thead><tr><th>Attack</th><th>Shape</th><th>Why it works</th></tr></thead>
<tbody>
<tr><td><b>Credential stuffing</b></td><td>Many username and password pairs from breach corpora, one attempt each</td><td>Password reuse. No guessing involved — these are real passwords</td></tr>
<tr><td><b>Password spraying</b></td><td>One common password against many accounts</td><td>Stays under per-account lockout thresholds entirely</td></tr>
<tr><td><b>Brute force</b></td><td>Many passwords against one account</td><td>Rarely works against any competent control. The least important of the three</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Why spraying defeats account lockout by design</h4>
<p>Lockout counts failures <i>per account</i>. Spraying generates one failure per account across thousands of accounts, so no account approaches its threshold. The control is working exactly as configured and provides no protection against the attack that matters most.</p>
<p>What detects spraying is counting failures <b>per source and per password</b> across the whole tenant, and alerting on a high ratio of distinct usernames to distinct passwords from one source. That is a different query entirely, and most organisations have the lockout and not the query.</p>
</div>

<h3>Rate limiting, and the ways it is circumvented</h3>
<p>Rate limiting is the standard answer and is frequently implemented in a way that does not bind:</p>
<ul>
<li><b>Limited per IP address.</b> Distributed attacks come from thousands of addresses, each making one request. Residential proxy networks make this cheap.</li>
<li><b>Limited on one endpoint.</b> The web login is protected and the mobile API endpoint, the legacy endpoint and the token endpoint are not. Authentication must be rate limited at the authentication service, not per route.</li>
<li><b>Limited on failures only.</b> An attacker with valid credentials from a breach corpus generates successes, not failures, and passes straight through.</li>
<li><b>Counted in a store that resets.</b> An in-memory counter per application instance, behind a load balancer, divides the effective limit by the number of instances.</li>
</ul>
<p>The controls that genuinely bind: counting per account and per source and globally; rate limiting the authentication service rather than individual endpoints; and progressive delay rather than hard lockout, because hard lockout converts a credential attack into a denial of service against legitimate users.</p>

<div class="callout warn">
<h4>User enumeration, and why it matters here</h4>
<p>Credential stuffing becomes far more efficient when the attacker can confirm which usernames exist. Enumeration leaks through differing messages, differing status codes, differing response lengths, differing redirect behaviour, and — most stubbornly — differing response <b>timing</b>, because a valid username causes a password hash computation and an invalid one does not.</p>
<p>That timing difference is the one teams miss after fixing the messages. The remedy is to perform the hash computation regardless, against a dummy value, so the work is constant whether or not the account exists.</p>
<p>Registration and password reset leak the same information and are usually forgotten. A reset form that says "we have sent you an email" for every address, and a registration form that does not say "this address is already in use", are the correct behaviours — and both are usability compromises that product teams will push back on. The argument to make is that enumeration multiplies the effectiveness of the attack the organisation is most likely to face.</p>
</div>

<h3>The defence that ends the category</h3>
<p>Phishing-resistant MFA, from module 5. Credential stuffing with a correct password fails at the second factor if that factor cannot be relayed. Everything else in this lesson is mitigation; origin-bound authenticators are the structural answer, and the remaining exposure is then the recovery path.</p>
`
    },
    {
      id: 'l2',
      title: 'Session handling failures',
      html: `
<h2>Session handling failures</h2>
<p>Module 6 covered cookie attributes. This lesson is about the lifecycle mistakes that persist even when the attributes are right.</p>

<h3>The five that recur</h3>
<ol>
<li><b>No rotation at privilege change.</b> The session identifier assigned before login remains valid after it, so an identifier planted in advance becomes an authenticated session. Rotate at login, at elevation, and at any step-up verification.</li>
<li><b>No server-side invalidation on logout.</b> Clearing the cookie affects only the honest client. The record must be destroyed server-side, and for stateless tokens there must be a revocation mechanism — which, as module 6 noted, reintroduces the lookup statelessness was meant to avoid.</li>
<li><b>No absolute lifetime.</b> Idle timeout alone means a session kept alive by background requests lasts indefinitely. Both an idle timeout and an absolute maximum are required.</li>
<li><b>Sessions surviving credential change.</b> A user changes their password because they suspect compromise, and the attacker's existing session continues. Every other session must be invalidated on password change, and the user should be told how many were ended.</li>
<li><b>Concurrent sessions with no visibility.</b> The user cannot see where they are signed in and cannot end a session they do not recognise. A session list with device, location and last activity, and a revoke control, is a genuine security feature and a rare one.</li>
</ol>

<div class="callout warn">
<h4>The compromise-recovery test</h4>
<p>A single question evaluates an application's whole session design: <b>if a user believes their account is compromised, what can they do, and does it work?</b></p>
<p>Walk the flow. Change the password — are other sessions ended? Enable MFA — does it apply to existing sessions? Revoke a device — does the token actually stop working, or does it remain valid until expiry? Revoke an application — is the refresh token invalidated?</p>
<p>In a surprising number of applications the honest answer is that nothing the user can do ends the attacker's access. That is a serious finding, it is invisible to scanners, and it is found by walking the flow as a user rather than by testing endpoints.</p>
</div>

<h3>JWT, and the failures specific to it</h3>
<p>JSON Web Tokens are three base64url-encoded parts: header, payload, signature. The payload is <b>encoded, not encrypted</b> — anyone holding the token reads its contents, which is the first thing to check when a team believes they have put something confidential in one.</p>
<p>The vulnerability classes, all of which are verification failures rather than cryptographic breaks:</p>
<ul>
<li><b>Signature not verified at all.</b> The library decodes and the application reads the claims. Common enough that it should be the first thing you check in any codebase using JWTs: look for a decode call where a verify call should be.</li>
<li><b>Algorithm accepted from the token.</b> The header names the algorithm and a naive implementation honours it, including a value meaning "no signature". The application must specify the expected algorithm rather than read it.</li>
<li><b>Algorithm confusion.</b> A token issued with an asymmetric algorithm is resubmitted claiming a symmetric one, and a library that selects its verification path from the header may verify the symmetric signature using the public key as the secret — and the public key is public. Again, pin the algorithm.</li>
<li><b>Weak symmetric secret.</b> A short or guessable signing secret can be recovered offline from a single token, after which the attacker mints their own. Secrets must be long and random.</li>
<li><b>Key reference fields treated as input.</b> Header fields pointing at a key — by identifier, URL or embedded value — are attacker-controlled. Either ignore them or restrict them to an allowlist of known keys.</li>
<li><b>Claims unvalidated.</b> As module 5 set out: issuer, audience and expiry must each be checked.</li>
</ul>

<div class="callout">
<h4>The reviewer's shortcut</h4>
<p>In any codebase using JWTs, three greps answer most of the question: find every call that decodes without verifying; find whether the verification call pins an expected algorithm; and find where the signing secret or key comes from. Those three answers cover the majority of real JWT findings, and none of them requires sending a request anywhere.</p>
</div>
`
    },
    {
      id: 'l3',
      title: 'OAuth and OIDC implementation failures',
      html: `
<h2>OAuth and OIDC implementation failures</h2>
<p>Module 5 covered what these protocols are. This lesson covers how they are implemented wrongly, which is where the vulnerabilities live — the specifications are sound and the deployments frequently are not.</p>

<h3>Redirect URI validation</h3>
<p>The authorisation server returns the code or token to a redirect URI. If that URI is not validated strictly against what was registered, the credential is delivered somewhere the attacker controls.</p>
<p>The failures are the same pattern-matching mistakes as in CORS, from module 6: prefix matching that a longer attacker-controlled path satisfies, suffix matching that a similar domain satisfies, wildcard subdomain registration where any subdomain is attacker-reachable, and permitting open redirects within an otherwise valid registered URI, which chains to the same outcome.</p>
<p>The requirement is <b>exact string matching</b> against a registered value. Not pattern matching, not normalisation, not "starts with". This is one of the few places in security where the strict answer is also the simple one.</p>

<div class="callout bad">
<h4>The state parameter is not optional</h4>
<p>The <code>state</code> parameter carries an unguessable value through the authorisation round trip, and the client verifies it on return. Without it, an attacker can initiate an authorisation flow with their own account and cause the victim's browser to complete it, binding the victim's session to the attacker's identity at the client application — so the victim's subsequent actions occur in the attacker's account, which is how data gets deposited somewhere the attacker can read.</p>
<p>It is also the CSRF defence for the callback endpoint. In OIDC, <code>nonce</code> plays the corresponding role for the ID token, binding it to the specific authentication request. Both are frequently omitted because the flow works without them, and the absence of either is a finding.</p>
</div>

<h3>Scope and consent</h3>
<ul>
<li><b>Scope upgrade.</b> The client requests one scope and the authorisation server issues a broader one, or the client does not verify what it received. Always check the granted scope rather than assuming the requested one.</li>
<li><b>Consent bypass.</b> Some servers skip the consent screen for previously authorised clients, which combined with a redirect URI flaw means the whole flow completes silently.</li>
<li><b>Overbroad scopes requested by default.</b> An application asking for full mailbox access to read one message is the structural condition that makes consent phishing effective, because users become accustomed to broad requests.</li>
</ul>

<h3>Token handling at the client</h3>
<p>The protocol can be implemented correctly and the client can then store the result carelessly:</p>
<ul>
<li><b>Tokens in browser storage</b> are readable by any script on the page, so an XSS becomes token theft. An HttpOnly cookie for the session, with the token held server-side, is the stronger pattern for browser applications.</li>
<li><b>Tokens in URLs</b> leak through referrer headers, browser history, server logs and shared links. This is why the implicit grant was removed.</li>
<li><b>Refresh tokens without rotation.</b> A rotating refresh token, where using one invalidates it and issues a replacement, makes theft detectable: if both the attacker and the legitimate client try to use the same token, the server sees a reuse and can revoke the whole chain.</li>
</ul>

<div class="callout warn">
<h4>What to check in an assessment</h4>
<p>A short, high-yield list for any OAuth or OIDC deployment:</p>
<ol>
<li>Is <code>state</code> present and verified? Is <code>nonce</code> present for OIDC?</li>
<li>Is PKCE used, including for confidential clients?</li>
<li>Is the redirect URI matched exactly? Test variations — extra path, different subdomain, open redirect within the registered host.</li>
<li>Is the ID token's signature verified, and are issuer, audience and expiry checked?</li>
<li>Where are tokens stored at the client, and what reads them?</li>
<li>Are refresh tokens rotated, and is reuse detected?</li>
<li>Does the client verify the granted scope rather than assuming the requested one?</li>
</ol>
<p>Those seven cover the great majority of real findings, and the first three are where they cluster.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Recovery flows, and detecting all of it',
      html: `
<h2>Recovery flows, and detecting all of it</h2>

<h3>The recovery path is the authentication path</h3>
<p>Module 5 stated it and it bears a full treatment: an account's security is the weakest path to a session on it, and recovery is almost always that path. It is designed by people optimising for users who have genuinely lost access, tested for usability rather than resistance, and excluded from the MFA requirement by definition — because its purpose is to work when the factor is gone.</p>

<p>What to examine in any recovery flow:</p>
<ul>
<li><b>Token properties.</b> Generated from a cryptographic source, long enough to resist guessing, single use, short lived, and invalidated when used or when a new one is issued. A reset token that remains valid after use or after a subsequent request is a real finding.</li>
<li><b>Token delivery.</b> Built from a validated hostname, not from the request's <code>Host</code> header — module 6's lesson, and it appears here most often.</li>
<li><b>What the token authorises.</b> Setting a new password should not, by itself, grant a session with the old session's privileges, and should not permit changing the email address in the same step.</li>
<li><b>Side effects.</b> Does a reset invalidate existing sessions? Does it disable MFA? If completing a reset removes the second factor, the recovery flow is an MFA bypass with extra steps.</li>
<li><b>Knowledge-based verification.</b> Security questions whose answers are discoverable, as module 14 established they generally are. These are a liability, not a control.</li>
<li><b>Help desk procedures.</b> The non-technical recovery path. If a phone call with a date of birth and a manager's name resets MFA, that is the organisation's actual authentication strength, and module 8 noted it as a documented initial access route in real intrusions.</li>
</ul>

<div class="callout">
<h4>The enrolment path, which is the mirror image</h4>
<p>Less considered than recovery and equally important: if an attacker with a stolen session can register a <i>new</i> authenticator, they obtain a durable, phishing-resistant credential of their own, and remediating the original theft does not remove it.</p>
<p>Registering a new factor should require the existing factor, and it should notify the user through a channel the attacker does not control. An application that lets a session add a new MFA method without re-verification has made its strong authentication only as strong as its session handling.</p>
</div>

<h3>Detection</h3>
<p>Authentication telemetry is the highest-value log source from module 12, and these are the detections it supports:</p>
<ul>
<li><b>Spraying</b> — a high ratio of distinct usernames to distinct passwords from one source; many accounts seeing their first failure in a short window. Count across the tenant, not per account.</li>
<li><b>Stuffing</b> — a burst of logins from many sources with an unusual success-to-failure ratio, often with a consistent client fingerprint or user agent across otherwise unrelated addresses.</li>
<li><b>Successful login after many failures</b> on the same account — the single highest-value authentication alert, and one almost every platform can produce.</li>
<li><b>Impossible travel</b> — two successful authentications from locations too far apart for the elapsed time. Useful and noisy, because VPNs produce it constantly; better as a contributing signal than as a standalone alert.</li>
<li><b>New authenticator registration</b>, especially shortly after a sign-in from an unfamiliar context. High signal, low volume, and frequently unmonitored.</li>
<li><b>Password or recovery changes</b> on privileged accounts, which should page someone.</li>
<li><b>Session anomalies</b> — the same session identifier used from two distinct addresses or two distinct client fingerprints simultaneously, which is the clearest available signal of token theft.</li>
</ul>

<div class="callout warn">
<h4>The response-order lesson, stated early</h4>
<p>When an account compromise is confirmed, the order of remediation determines whether it works:</p>
<ol>
<li><b>Revoke sessions and refresh tokens first.</b> This is what stops current access.</li>
<li><b>Then reset the credential</b>, which stops re-authentication.</li>
<li><b>Then review and remove authenticators and application grants</b> the attacker may have added, because these survive both of the above.</li>
<li><b>Then investigate</b> what was done while they had access.</li>
</ol>
<p>Doing this in the intuitive order — reset the password first — leaves the live session running while you work. Module 41 puts you in exactly that situation with a clock, and module 5 named the same trap. It is worth getting wrong in a simulation rather than in production.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm19q1', type: 'mcq',
        stem: 'Why does per-account lockout provide no protection against password spraying?',
        options: [
          { t: 'Spraying generates one failure per account across many accounts, so no account approaches its threshold', correct: true, why: 'The control works exactly as configured and is irrelevant to the attack. Detection requires counting per source and per password across the tenant.' },
          { t: 'Because spraying uses valid credentials, which generate no failures', why: 'That describes credential stuffing. Spraying guesses a common password.' },
          { t: 'Because lockout thresholds are typically set too high to matter', why: 'Even a threshold of three would not trigger on one failure per account.' },
          { t: 'Because spraying targets the API rather than the web login', why: 'It may, and that is an endpoint coverage problem rather than why lockout fails.' }
        ],
        explain: 'Alert on a high ratio of distinct usernames to distinct passwords from one source. Most organisations have the lockout and not that query.'
      },
      {
        id: 'm19q2', type: 'multi',
        stem: 'Which rate limiting implementations fail to bind in practice? Select all that apply.',
        options: [
          { t: 'Limiting per source IP address', correct: true, why: 'Distributed attacks use thousands of addresses making one request each, and residential proxy networks make that cheap.' },
          { t: 'Limiting on the web login route only', correct: true, why: 'The mobile API, legacy and token endpoints remain open. Limit at the authentication service, not per route.' },
          { t: 'Counting failures in an in-memory store per application instance', correct: true, why: 'Behind a load balancer this divides the effective limit by the number of instances.' },
          { t: 'Applying progressive delay rather than hard lockout', why: 'That is the recommended approach, because hard lockout converts a credential attack into denial of service against legitimate users.' }
        ],
        explain: 'Count per account, per source and globally, at the authentication service.'
      },
      {
        id: 'm19q3', type: 'mcq',
        stem: 'A team equalises its login error messages but user enumeration remains possible. What is the most likely remaining channel?',
        options: [
          { t: 'Response timing — a valid username triggers a password hash computation and an invalid one does not', correct: true, why: 'The remedy is to hash against a dummy value regardless, so the work is constant whether or not the account exists.' },
          { t: 'The HTTP status code, which differs between the two cases', why: 'Usually equalised at the same time as the message. Timing is the one that survives.' },
          { t: 'The session cookie, which is only set for valid usernames', why: 'Possible and far less common than the timing channel.' },
          { t: 'The TLS handshake, which differs per account', why: 'The handshake precedes any knowledge of the username.' }
        ],
        explain: 'Registration and password reset leak the same information and are usually forgotten.'
      },
      {
        id: 'm19q4', type: 'mcq',
        stem: 'What is the first thing to check in a codebase that uses JWTs?',
        options: [
          { t: 'Whether the token is verified or merely decoded', correct: true, why: 'A decode call where a verify call should be is common enough to be the first grep, and it means any attacker-authored token is accepted.' },
          { t: 'Whether the payload is encrypted', why: 'JWT payloads are encoded, not encrypted, by design. That is a data-handling consideration, not a verification flaw.' },
          { t: 'Whether the token lifetime is under one hour', why: 'Worth checking and much less severe.' },
          { t: 'Whether the token is transmitted over HTTPS', why: 'Important and not specific to JWTs.' }
        ],
        explain: 'Then check whether verification pins an expected algorithm, and where the signing secret comes from. Three greps cover most findings.'
      },
      {
        id: 'm19q5', type: 'mcq',
        stem: 'Why must an application specify the expected JWT algorithm rather than read it from the token header?',
        options: [
          { t: 'The header is attacker-controlled, so a naive implementation can be induced to accept an unsigned token or to verify a symmetric signature using a public key as the secret', correct: true, why: 'Both the "no signature" case and algorithm confusion follow from trusting the header. Pinning the algorithm closes both.' },
          { t: 'Because the header is not covered by the signature', why: 'The header is covered by the signature, which is precisely why trusting it feels safe and is not.' },
          { t: 'Because reading the header adds unnecessary parsing overhead', why: 'Performance is not the concern.' },
          { t: 'Because algorithm names are not standardised between libraries', why: 'They are standardised. The problem is who chooses.' }
        ],
        explain: 'Key reference fields in the header are attacker-controlled for the same reason, and must be ignored or allowlisted.'
      },
      {
        id: 'm19q6', type: 'mcq',
        stem: 'What does the OAuth state parameter protect against?',
        options: [
          { t: 'An attacker initiating a flow with their own account and causing the victim to complete it, binding the victim\'s session to the attacker\'s identity', correct: true, why: 'It is also the CSRF defence for the callback endpoint. Its absence is a finding because the flow works without it.' },
          { t: 'Interception of the authorisation code in transit', why: 'That is addressed by TLS and by PKCE binding the code to the requesting client.' },
          { t: 'Replay of the ID token', why: 'That is the nonce parameter\'s role in OIDC.' },
          { t: 'Scope escalation by the client application', why: 'Unrelated to state.' }
        ],
        explain: 'When the victim completes the attacker\'s flow, their subsequent actions occur in the attacker\'s account — which is how data ends up somewhere readable.'
      },
      {
        id: 'm19q7', type: 'mcq',
        stem: 'How must an OAuth redirect URI be validated?',
        options: [
          { t: 'By exact string match against a registered value', correct: true, why: 'Prefix, suffix and wildcard matching all have bypasses, exactly as in CORS. This is a rare case where the strict answer is also the simple one.' },
          { t: 'By checking that the host matches the registered domain', why: 'Permits any path and any subdomain, both of which are exploitable.' },
          { t: 'By confirming the URI uses HTTPS and belongs to a registered domain', why: 'Still allows an open redirect within that domain to forward the credential onward.' },
          { t: 'By validating it against a regular expression supplied at registration', why: 'Pattern matching is the source of the problem, not its solution.' }
        ],
        explain: 'Test variations during an assessment: extra path segments, a different subdomain, and an open redirect within the registered host.'
      },
      {
        id: 'm19q8', type: 'fill',
        stem: 'What refresh token practice makes theft detectable, by invalidating a token when it is used and issuing a replacement?',
        accept: ['(refresh\\s*token\\s*)?rotation', 'rotating\\s*refresh\\s*tokens?'],
        answerShown: 'Refresh token rotation',
        placeholder: 'one or two words',
        explain: 'If both the attacker and the legitimate client use the same token, the server sees reuse and can revoke the whole chain.'
      },
      {
        id: 'm19q9', type: 'order',
        stem: 'An account compromise is confirmed. Put the remediation steps in the order that actually works.',
        items: [
          'Revoke all sessions and refresh tokens',
          'Reset the credential',
          'Review and remove authenticators and application grants the attacker may have added',
          'Investigate what was done during the period of access'
        ],
        explain: 'Resetting the password first leaves the live session running while you work. Authenticators and OAuth grants survive both the revocation and the reset.'
      },
      {
        id: 'm19q10', type: 'mcq',
        stem: 'An application allows a logged-in session to register a new MFA authenticator without re-verifying the existing factor. Why does this matter?',
        options: [
          { t: 'An attacker with a stolen session obtains a durable phishing-resistant credential of their own, which survives remediation of the original theft', correct: true, why: 'Strong authentication becomes only as strong as session handling. Registration should require the existing factor and notify through a channel the attacker does not control.' },
          { t: 'It allows the user to accidentally lock themselves out', why: 'A usability concern, not the security impact.' },
          { t: 'It violates the FIDO2 specification', why: 'The specification does not mandate re-verification; this is an application design decision.' },
          { t: 'It prevents the original authenticator from being used', why: 'Both normally continue to work, which is part of the problem.' }
        ],
        explain: 'The enrolment path is the mirror image of the recovery path, and is considered even less often.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: walk the authentication lifecycle end to end',
    html: `
<p>Against an application you own or run locally. The core of this exercise is walking flows as a user rather than probing endpoints, because that is what finds the design failures.</p>

<h3>Part 1 — The compromise-recovery walkthrough</h3>
<p>Sign in from two browsers, so you have two live sessions. Then, from browser one:</p>
<ol>
<li>Change the password. Does browser two still work? It should not.</li>
<li>Enable or change MFA. Does browser two still work? Should it?</li>
<li>Find the session list, if there is one. Can you see browser two and end it? Does ending it take effect immediately?</li>
<li>Sign out of browser one, then replay a captured request with its session. Does the server reject it, or only the client?</li>
</ol>
<p>Write down what a genuinely compromised user could do and whether it would work. If the answer is "nothing they can do ends the attacker's access", that is the headline finding, and no scanner would have reported it.</p>

<h3>Part 2 — The recovery flow</h3>
<p>Request a password reset and examine the token: length, character set, whether it looks random. Then test:</p>
<ul>
<li>Is it single use? Use it, then try again.</li>
<li>Does requesting a second reset invalidate the first token?</li>
<li>Does it expire? Wait, or adjust your system clock, and retry.</li>
<li>Is the link built from the request host? Submit the request with a modified <code>Host</code> header against your local instance and see what the email contains.</li>
<li>Does completing a reset end other sessions? Does it disable MFA?</li>
</ul>
<p>That last pair is the one that turns a recovery flow into an MFA bypass.</p>

<h3>Part 3 — Enumeration</h3>
<p>Compare responses for a valid and an invalid username at login, registration and password reset. Compare the message, the status, the response length, the redirect behaviour and — measuring properly, over many requests — the timing.</p>
<p>Use a loop and record the distribution rather than eyeballing single requests; the timing difference is usually small and consistent, and only visible statistically.</p>

<h3>Part 4 — JWT review by reading</h3>
<p>If the application uses JWTs, run the three greps from lesson two: decode without verify, algorithm pinning, and the source of the signing secret. Then decode a token by hand and read the payload — note anything in it the developers may not have realised is readable.</p>
<p>No requests required. This part is entirely code review, and it is the fastest JWT assessment there is.</p>

<h3>Part 5 — Write the detections</h3>
<p>From lesson four, write the queries you would implement against authentication logs:</p>
<ul>
<li>Spraying: ratio of distinct usernames to distinct passwords per source, per window.</li>
<li>Successful login after many failures on the same account.</li>
<li>New authenticator registration within an hour of a sign-in from an unfamiliar context.</li>
<li>One session identifier used from two distinct addresses concurrently.</li>
</ul>
<p>For each, name the fields the log must contain. Then check your own application's authentication log against that list. Most produce fewer fields than the detections need, and identifying the missing field is more actionable than the detection itself.</p>

<div class="callout bad">
<h4>Scope</h4>
<p>All of this runs against your own application or a local instance. Testing authentication flows — including something as apparently harmless as comparing error messages for a username that is not yours — on a service you do not own is unauthorised testing. Password reset flows in particular send email to real people, and triggering them for an address you do not control is both an offence and a nuisance to that person.</p>
</div>
`
  }
};
