export default {
  id: 'm05',
  title: 'Identity and access management',
  intro: 'Identity is the perimeter now. The majority of significant intrusions in recent years did not exploit a memory bug — they signed in. This module is about the protocols that let them, and the ones that do not.',
  lessons: [
    {
      id: 'l1',
      title: 'Access control models, and choosing between them',
      html: `
<h2>Access control models, and choosing between them</h2>
<p>Authorisation needs a model: a rule for deciding whether a subject may perform an action on an object. There are four you must be able to tell apart, and exams distinguish them by <i>who decides</i>.</p>

<table>
<thead><tr><th>Model</th><th>Who decides</th><th>Where you meet it</th></tr></thead>
<tbody>
<tr><td><b>DAC</b> — discretionary</td><td>The owner of the resource</td><td>Unix file permissions, Google Drive sharing, S3 object ACLs</td></tr>
<tr><td><b>MAC</b> — mandatory</td><td>The system, from labels; owners cannot override</td><td>SELinux, AppArmor, military classification systems</td></tr>
<tr><td><b>RBAC</b> — role-based</td><td>Permissions attach to roles, users get roles</td><td>Almost every enterprise application, Kubernetes, AD groups</td></tr>
<tr><td><b>ABAC</b> — attribute-based</td><td>A policy evaluating attributes of subject, object, action and context</td><td>AWS IAM conditions, Azure RBAC with conditions, modern policy engines</td></tr>
</tbody>
</table>

<div class="callout">
<h4>The distinction that gets tested</h4>
<p>Under <b>DAC</b> the owner can share. Under <b>MAC</b> they cannot — a user cleared to Secret cannot grant access to a Top Secret file even if they want to, because the system enforces the label. "The data owner may not change permissions" in a question is always pointing at MAC.</p>
<p><b>RBAC</b> is about <i>who you are</i>; <b>ABAC</b> adds <i>under what circumstances</i>. "Finance staff may approve payments, but only during business hours, from a managed device, and under 50,000" is ABAC. RBAC alone cannot express the conditions.</p>
</div>

<h3>Where RBAC decays in practice</h3>
<p>RBAC is the right default and it rots in a predictable way. <b>Role explosion</b>: every exception becomes a new role, and an organisation of 500 people ends up with 900 roles nobody can audit. <b>Privilege creep</b>: a person who moves between three teams in five years accumulates the permissions of all three, because joining a group is a ticket and leaving one is nobody's job.</p>
<p>That second one is the single most reliable finding in any access review you will ever run. Look at someone who has changed roles twice and compare their entitlements against their current job. The gap is the finding.</p>

<h3>The joiner-mover-leaver lifecycle</h3>
<p>Provisioning gets attention because somebody is waiting for access. Deprovisioning gets none, because nobody complains. That asymmetry is the vulnerability.</p>
<ul>
<li><b>Joiner</b> — access granted from a defined role template, not copied from a colleague. "Give them the same as Budi" is how privilege creep spreads laterally.</li>
<li><b>Mover</b> — old access <i>removed</i>, not merely supplemented. This is the step that is almost universally skipped.</li>
<li><b>Leaver</b> — accounts disabled on the last day, tokens revoked, shared credentials rotated. A departing administrator who knew a shared password means that password is now outside the organisation.</li>
</ul>
<p><b>SCIM</b> is the protocol that automates this between an identity provider and applications, which matters because manual deprovisioning across forty SaaS tools does not happen reliably.</p>

<div class="callout warn">
<h4>Non-human identities outnumber humans, and nobody owns them</h4>
<p>Service accounts, API keys, CI tokens, integration credentials, workload identities. In a typical cloud estate they outnumber staff accounts by a wide margin. They have no manager, no leaving date, no MFA, and often no expiry.</p>
<p>They are the most common foothold in current breaches, and the control that catches them is not clever detection. It is an inventory with an owner and an expiry date against every entry. Boring, unglamorous, and the thing most organisations have not done.</p>
</div>
`
    },
    {
      id: 'l2',
      title: 'SAML, OIDC and OAuth — which one is which',
      html: `
<h2>SAML, OIDC and OAuth — which one is which</h2>
<p>These three are confused constantly, including by people who have deployed them. The confusion is not pedantic: using OAuth for authentication is a real and recurring vulnerability class.</p>

<div class="callout">
<h4>The one-line version</h4>
<p><b>SAML</b> authenticates, using XML. <b>OIDC</b> authenticates, using JSON and JWTs. <b>OAuth 2.0</b> is an <i>authorisation</i> framework for delegated access and does not authenticate anyone.</p>
</div>

<h3>OAuth 2.0: delegated access, not login</h3>
<p>OAuth answers: "how do I let this application act on my behalf at that service, without giving it my password?" You consent, the service issues the application an <b>access token</b> with a limited scope, and the application presents that token.</p>
<p>What an access token proves is that <i>some</i> consent happened somewhere. It does not prove who is holding it. If your application accepts an access token as proof of identity — the historical "log in with..." anti-pattern — an attacker with a token issued to a different application can present it to yours and be accepted as the user. This is the confused deputy problem, and it is exactly why OIDC was created.</p>

<h3>OIDC: the identity layer OAuth lacked</h3>
<p>OpenID Connect sits on top of OAuth 2.0 and adds an <b>ID token</b>: a signed JWT, intended for your application specifically, containing who the user is, who issued it, who it is for and when it expires. The critical claims:</p>
<table>
<thead><tr><th>Claim</th><th>Meaning</th><th>What happens if you skip validating it</th></tr></thead>
<tbody>
<tr><td><code>iss</code></td><td>Issuer</td><td>A token from any provider is accepted</td></tr>
<tr><td><code>aud</code></td><td>Audience — your client id</td><td>A token issued to another application is accepted: token replay across tenants</td></tr>
<tr><td><code>exp</code></td><td>Expiry</td><td>A token from last year still works</td></tr>
<tr><td><code>nonce</code></td><td>Binds the token to your request</td><td>Replay of a captured token</td></tr>
<tr><td><code>sub</code></td><td>Stable user identifier</td><td>Keying accounts on email instead lets an email change hijack an account</td></tr>
</tbody>
</table>
<p>Validate the signature against the provider's published keys, and validate every claim above. A JWT library that decodes without verifying is doing exactly half the job, and the half it skips is the security half.</p>

<h3>Grant types, and which one is correct</h3>
<ul>
<li><b>Authorization code with PKCE</b> — the correct choice for web, mobile and single-page applications alike. PKCE binds the code to the client that requested it, so an intercepted code is useless.</li>
<li><b>Client credentials</b> — machine to machine, no user involved. Correct for service integrations.</li>
<li><b>Device authorization</b> — for input-constrained devices such as TVs and CLIs. Note that it is also a phishing vector: an attacker starts a device flow and sends the victim the real, legitimate verification URL and code. Everything the victim sees is genuine, and at the end the attacker holds the tokens.</li>
<li><b>Implicit</b> and <b>resource owner password credentials</b> — removed in OAuth 2.1. Implicit returned tokens in the URL fragment where they leaked into history and logs. ROPC required the application to handle the user's actual password, defeating the point of the framework.</li>
</ul>

<h3>SAML, and the attack that defines it</h3>
<p>SAML 2.0 is older, XML-based, and still runs a large share of enterprise SSO. The identity provider issues a signed <b>assertion</b>; the service provider validates the signature and the conditions.</p>
<p><b>XML signature wrapping</b> is its signature vulnerability class. The signature covers a specific element, so an attacker restructures the document to place an unsigned forged assertion where the parser will read it, while the original signed assertion remains present and technically valid somewhere else in the tree. The library verifies a signature, successfully, over an element the application never looks at. Correct validation requires checking that the element you consumed is the element that was signed — which is not what a naive implementation does.</p>
<p>Also check <code>NotBefore</code> and <code>NotOnOrAfter</code> conditions, the audience restriction, and that assertion ids are not replayed. Omitting replay protection means a captured assertion works repeatedly within its validity window.</p>
`
    },
    {
      id: 'l3',
      title: 'Kerberos, and the authentication you cannot phish',
      html: `
<h2>Kerberos, and the authentication you cannot phish</h2>
<p>Two topics in one lesson because they sit at opposite ends: the protocol that runs every Windows domain on earth, and the only widely deployed authentication method that resists phishing outright.</p>

<h3>Kerberos in five steps</h3>
<p>Kerberos solves a hard problem: authenticate to many services without sending your password to any of them, over a network you do not trust.</p>
<ol>
<li>The client asks the <b>authentication service</b> on the KDC for a ticket-granting ticket, proving knowledge of its password by encrypting a timestamp with a key derived from it.</li>
<li>The KDC returns a <b>TGT</b> encrypted with the <code>krbtgt</code> account's key — which the client cannot read and does not need to.</li>
<li>To reach a service, the client presents the TGT to the <b>ticket-granting service</b> and names the service by its <b>service principal name</b>.</li>
<li>The TGS returns a <b>service ticket</b> encrypted with the service account's key.</li>
<li>The client presents the service ticket. The service decrypts it with its own key, which proves the KDC issued it. <b>The password crossed the network at no point.</b></li>
</ol>
<p>Two consequences worth holding on to. Kerberos depends on <b>time synchronisation</b> — the default tolerance is five minutes, and a clock that drifts past it breaks authentication domain-wide, which is why a Kerberos outage is so often an NTP outage. And because service tickets are encrypted with the service account's key, anyone in the domain can request one and attempt to crack it offline. That is <b>Kerberoasting</b>, it needs no privilege beyond a domain account, and it is why service accounts need long random passwords or a managed service account. Module 25 covers the attack properly.</p>

<div class="callout warn">
<h4>Golden and silver tickets</h4>
<p>If an attacker steals the <code>krbtgt</code> hash, they can forge TGTs for any user with any group membership, valid for as long as they choose. That is a <b>golden ticket</b>, and it is why recovering from domain compromise requires rotating <code>krbtgt</code> <i>twice</i> — the account keeps the previous key for validation, so a single rotation leaves the forged tickets working.</p>
<p>A <b>silver ticket</b> forges a service ticket using a stolen service account key. Narrower, but it never contacts the KDC, so it leaves far less evidence.</p>
</div>

<h3>MFA, graded honestly</h3>
<p>Multi-factor authentication is the highest-value control available, and the gap between its strongest and weakest forms is wider than most people assume.</p>
<table>
<thead><tr><th>Method</th><th>Resists phishing?</th><th>Failure mode</th></tr></thead>
<tbody>
<tr><td>SMS one-time code</td><td>No</td><td>SIM swap, SS7 interception, relayed straight through a proxy</td></tr>
<tr><td>TOTP authenticator app</td><td>No</td><td>Typed into a look-alike site and replayed within 30 seconds</td></tr>
<tr><td>Push approval</td><td>No</td><td>MFA fatigue — repeated prompts until someone taps approve</td></tr>
<tr><td>Number matching push</td><td>Partially</td><td>Blocks fatigue; a real-time proxy can still show the right number</td></tr>
<tr><td><b>FIDO2 / WebAuthn / passkeys</b></td><td><b>Yes</b></td><td>Needs enrolment and recovery planning, which is where it goes wrong</td></tr>
</tbody>
</table>

<h3>Why passkeys are different in kind</h3>
<p>Not because the cryptography is stronger — because of <b>origin binding</b>. The authenticator records which origin each credential belongs to, and will not produce a signature for any other. Presented with <code>login.c0mpany.com</code>, the key does not warn the user: it cannot find a credential and cannot be persuaded to make one up.</p>
<p>This removes the human from the decision, which is the entire point. Every phishable factor fails because a person under time pressure decides whether a domain looks right. A FIDO2 authenticator is not capable of being wrong about that, and a real-time relay proxy — the technique that defeats TOTP and push outright — gets nothing from it.</p>

<div class="callout">
<h4>Where it still breaks</h4>
<p>Three places, and they are all process rather than protocol. <b>Recovery</b>: if losing a key means a help desk call that verifies the user by date of birth, the attacker phones the help desk. <b>Fallback</b>: if SMS remains enabled as a backup factor, the account's real strength is SMS. <b>Enrolment</b>: a stolen session that can register a new authenticator gives the attacker a permanent, phishing-resistant credential of their own.</p>
<p>The question to ask about any MFA deployment is not "is MFA enabled". It is "what is the weakest path to a session on this account", and the answer is usually recovery.</p>
</div>
`
    },
    {
      id: 'l4',
      title: 'Privileged access, and the token theft era',
      html: `
<h2>Privileged access, and the token theft era</h2>
<p>MFA at the front door is now common enough that attackers largely stopped attacking the front door. They attack what the front door issues.</p>

<h3>Session tokens bypass authentication entirely</h3>
<p>After a successful sign-in — password, MFA and all — the application issues a session cookie or refresh token. That artefact <i>is</i> the authenticated session. An attacker who steals it has not bypassed MFA; they have skipped the part of the process where MFA is consulted, because authentication already happened.</p>
<p>Tokens are stolen three ways. <b>Infostealer malware</b> harvests browser cookie stores wholesale, which is why a single unmanaged device signed into a corporate tenant is a serious exposure. <b>Adversary-in-the-middle phishing</b> proxies the real login page, relays the MFA challenge, and captures the resulting cookie — this is why phishing-resistant MFA matters so much. And <b>XSS</b> reads tokens held where script can reach them.</p>

<div class="callout warn">
<h4>The design consequence</h4>
<p>If a stolen token works from any device, from any network, until it expires, then your authentication strength is irrelevant to anyone who steals one. The mitigations are <b>token binding</b> to the device, <b>continuous evaluation</b> that re-checks conditions mid-session rather than only at sign-in, and short refresh lifetimes with revocation that actually takes effect.</p>
<p>And when you respond to a compromise: disabling the account does nothing to a live token. Revoking sessions is a separate action, and in module 41 you will do it in the wrong order and watch the export continue.</p>
</div>

<h3>OAuth consent abuse</h3>
<p>A variant with no credential theft at all. The victim is shown a genuine consent screen from their real identity provider and approves an application requesting broad permissions — read all mail, read all files, offline access. There is no malware, no phishing of credentials, and no MFA prompt to fail.</p>
<p>The result is a refresh token belonging to the attacker's application. Resetting the user's password does not revoke it. Re-enrolling MFA does not revoke it. The only remedy is revoking the application's grant, which means somebody has to be looking at the list of consented applications — a list most organisations have never audited.</p>
<p>The control is restricting user consent to verified publishers and low-risk scopes, with an admin consent workflow for anything else.</p>

<h3>Privileged access management</h3>
<p>Administrative accounts are where least privilege is most often abandoned, usually on the grounds that it is inconvenient.</p>
<ul>
<li><b>No standing privilege.</b> Rights are requested, time-boxed and expire. An attacker who compromises an account at 03:00 finds an account with no elevated rights.</li>
<li><b>Separate admin identities.</b> The account that reads email is not the account that administers the domain. Phishing lands on the mail-reading one.</li>
<li><b>Privileged access workstations.</b> Domain administration from a dedicated hardened device, not from the laptop that also browses the web.</li>
<li><b>Credential vaulting and session recording.</b> The administrator never sees the password; the vault injects it, rotates it afterwards, and records the session.</li>
<li><b>Break-glass accounts.</b> Two accounts excluded from conditional access, with split credentials in physical custody, monitored so that any use pages someone immediately. Every organisation that has locked itself out of its own tenant with a conditional access policy learned this the expensive way.</li>
</ul>

<div class="callout">
<h4>What to actually check in an access review</h4>
<p>Four queries that find real problems in almost any environment:</p>
<ol>
<li>Accounts with privileged roles that have not signed in for 90 days.</li>
<li>Service accounts with no expiry, no owner, or interactive sign-in capability.</li>
<li>Users whose group membership exceeds what their current job requires — start with anyone who changed roles in the last two years.</li>
<li>Third-party and integration identities, with the date each was created and the date each was last used.</li>
</ol>
<p>That fourth query is the one that would have prevented several of the largest breaches of the last few years. It takes an afternoon and nobody runs it.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm05q1', type: 'mcq',
        stem: 'A policy states: finance staff may approve payments, but only during business hours, from a managed device, and for amounts under 50,000. Which access control model is required?',
        options: [
          { t: 'ABAC', correct: true, why: 'The decision depends on attributes of the subject, the object and the context. Role alone cannot express time, device posture or amount.' },
          { t: 'RBAC', why: 'RBAC can express "finance staff may approve payments" but has no mechanism for the conditions.' },
          { t: 'MAC', why: 'MAC enforces classification labels set by the system, which is not what this policy describes.' },
          { t: 'DAC', why: 'DAC leaves the decision to the resource owner, with no central policy at all.' }
        ],
        explain: 'RBAC answers who you are. ABAC answers under what circumstances. Conditions in a question point at ABAC.'
      },
      {
        id: 'm05q2', type: 'mcq',
        stem: 'A system where the data owner cannot grant another user access, because the operating system enforces classification labels, implements which model?',
        options: [
          { t: 'MAC', correct: true, why: 'Mandatory access control is enforced by the system from labels, and owners cannot override it. SELinux is the common implementation.' },
          { t: 'DAC', why: 'Under DAC the owner has exactly the discretion this scenario denies.' },
          { t: 'RBAC', why: 'RBAC assigns permissions through roles, but an administrator can still change them.' },
          { t: 'ABAC', why: 'ABAC evaluates attributes, which may include labels, but the defining feature here is that owner discretion is removed by the system.' }
        ],
        explain: '"The owner may not change permissions" is the exam\'s signal for MAC.'
      },
      {
        id: 'm05q3', type: 'mcq',
        stem: 'An application accepts an OAuth 2.0 access token as proof of the user\'s identity. Why is this unsafe?',
        options: [
          { t: 'An access token proves that consent was granted somewhere, not who is presenting it, so a token issued to a different application can be replayed', correct: true, why: 'OAuth is an authorisation framework. Access tokens carry no verified audience for your application, which is why OIDC adds an ID token with an aud claim.' },
          { t: 'Access tokens are unsigned and can be forged freely', why: 'Many are signed. The flaw is the absence of an audience binding, not an absence of signature.' },
          { t: 'OAuth tokens never expire, so the session cannot be ended', why: 'Access tokens are typically short lived. Expiry is not the problem here.' },
          { t: 'The token contains the user\'s password', why: 'Avoiding exactly that is the whole purpose of OAuth.' }
        ],
        explain: 'OAuth authorises. OIDC authenticates. Using the first for the second is the confused deputy problem.'
      },
      {
        id: 'm05q4', type: 'multi',
        stem: 'Which claims must an application validate on an OIDC ID token? Select all that apply.',
        options: [
          { t: 'aud — that the token was issued for this client id', correct: true, why: 'Without it, a token minted for a different application is accepted, which allows cross-tenant replay.' },
          { t: 'iss — that it came from the expected issuer', correct: true, why: 'Without it, a token from any provider the attacker controls is accepted.' },
          { t: 'exp — that it has not expired', correct: true, why: 'Without it, an old captured token works indefinitely.' },
          { t: 'scope — that the token grants at least read access', why: 'Scope concerns authorisation for API calls, not the validity of an identity assertion.' }
        ],
        explain: 'Signature plus iss, aud, exp and nonce. Decoding a JWT without verifying it is the most common JWT bug in production.'
      },
      {
        id: 'm05q5', type: 'order',
        stem: 'Put the Kerberos authentication steps in order.',
        items: [
          'Client requests a TGT from the authentication service, proving password knowledge with an encrypted timestamp',
          'KDC returns a TGT encrypted with the krbtgt key',
          'Client presents the TGT to the ticket-granting service and names the target service principal',
          'TGS returns a service ticket encrypted with the service account key',
          'Client presents the service ticket to the service, which decrypts it with its own key'
        ],
        explain: 'The user password never crosses the network. The service trusts the ticket because only the KDC could have encrypted it with that service key.'
      },
      {
        id: 'm05q6', type: 'mcq',
        stem: 'Users across a domain suddenly cannot authenticate, and logs show clock skew errors. What is the most likely cause?',
        options: [
          { t: 'Time synchronisation has drifted beyond the Kerberos tolerance, which defaults to five minutes', correct: true, why: 'Kerberos uses timestamps for replay protection, so excessive skew invalidates authentication attempts domain-wide.' },
          { t: 'The krbtgt account password has been rotated', why: 'Rotation is handled transparently; the account retains the previous key precisely to avoid this.' },
          { t: 'Service principal names are duplicated', why: 'Duplicate SPNs break authentication to specific services, not domain-wide with skew errors.' },
          { t: 'The domain functional level is too low', why: 'Functional level affects available features, not clock tolerance.' }
        ],
        explain: 'A Kerberos outage is very often an NTP outage. Check time before anything else.'
      },
      {
        id: 'm05q7', type: 'mcq',
        stem: 'Why is FIDO2 phishing-resistant when TOTP is not?',
        options: [
          { t: 'The authenticator binds each credential to an origin and will not sign for any other, so a look-alike domain gets nothing', correct: true, why: 'Origin binding removes the human judgement that phishing depends on. The key cannot be tricked about which site it is talking to.' },
          { t: 'FIDO2 codes expire faster than TOTP codes', why: 'FIDO2 uses no codes at all. It is a challenge-response signature.' },
          { t: 'FIDO2 uses stronger cryptography than TOTP', why: 'Algorithm strength is not the issue. A relayed TOTP code is valid cryptographically and still steals the session.' },
          { t: 'FIDO2 requires biometric verification, which cannot be faked', why: 'Biometrics are optional and only unlock the authenticator locally. Origin binding is what resists phishing.' }
        ],
        explain: 'A real-time relay proxy defeats every factor the user can read and retype. It cannot defeat a key that checks the origin itself.'
      },
      {
        id: 'm05q8', type: 'mcq',
        stem: 'An attacker steals a user\'s session cookie with infostealer malware. The organisation enforces MFA on all sign-ins. What is the effect?',
        options: [
          { t: 'The attacker uses the session without any authentication, because MFA is evaluated at sign-in and the session already exists', correct: true, why: 'A session token is the output of authentication. Replaying it skips the stage where MFA applies.' },
          { t: 'The attacker is prompted for MFA when using the cookie', why: 'Only if continuous evaluation or token binding is in place, which is the mitigation, not the default.' },
          { t: 'The cookie is useless without the user\'s password', why: 'The cookie is sufficient by itself. That is what makes token theft effective.' },
          { t: 'MFA prevents the theft because the cookie is encrypted at rest', why: 'Infostealers extract cookies using the logged-in user\'s own context, defeating local encryption.' }
        ],
        explain: 'Token theft is not an MFA bypass. It is an attack on what happens after MFA succeeds.'
      },
      {
        id: 'm05q9', type: 'mcq',
        stem: 'A user approves a consent prompt from their genuine identity provider for an application requesting mail read and offline access. Which response actually removes the attacker\'s access?',
        options: [
          { t: 'Revoke the application\'s OAuth grant and refresh tokens', correct: true, why: 'The attacker holds a refresh token issued to their application. Only revoking that grant ends it.' },
          { t: 'Force a password reset for the user', why: 'The refresh token was issued legitimately and survives a password change.' },
          { t: 'Re-enrol the user\'s MFA method', why: 'The grant does not depend on the user\'s MFA registration.' },
          { t: 'Block the sender domain of the original email', why: 'That may prevent recurrence but does nothing about the access already granted.' }
        ],
        explain: 'Consent abuse needs no credential theft, so credential remediation does not touch it.'
      },
      {
        id: 'm05q10', type: 'fill',
        stem: 'Name the protocol used to automate provisioning and deprovisioning of user accounts between an identity provider and applications.',
        accept: ['scim', 'system\\s*for\\s*cross[\\s-]*domain\\s*identity\\s*management'],
        answerShown: 'SCIM',
        placeholder: 'an acronym',
        explain: 'Without automated deprovisioning, leaver accounts across dozens of SaaS tools persist indefinitely.'
      },
      {
        id: 'm05q11', type: 'multi',
        stem: 'Which findings would you expect from a privileged access review in a typical organisation? Select all that apply.',
        options: [
          { t: 'Service accounts with no expiry date and no identified owner', correct: true, why: 'The most common and most dangerous finding. Non-human identities outnumber humans and have no lifecycle.' },
          { t: 'Users retaining entitlements from previous roles after internal transfers', correct: true, why: 'Privilege creep. The mover step of the lifecycle is routinely skipped because nobody complains about extra access.' },
          { t: 'Privileged accounts with no sign-in activity for several months', correct: true, why: 'Dormant privileged accounts are attractive precisely because their use is unlikely to be noticed.' },
          { t: 'Break-glass accounts excluded from conditional access policies', why: 'That exclusion is deliberate and correct, provided the accounts are monitored and their credentials split. It is a design decision, not a finding.' }
        ],
        explain: 'Break-glass exclusion is a control. Treating it as a finding and removing it is how an organisation locks itself out of its own tenant.'
      },
      {
        id: 'm05q12', type: 'mcq',
        stem: 'A SAML service provider verifies the signature on an assertion and the signature is valid, yet an attacker authenticates as an administrator. What is the most likely flaw?',
        options: [
          { t: 'XML signature wrapping — the forged assertion the application reads is not the signed element the library verified', correct: true, why: 'The document is restructured so a valid signature covers one element while the application consumes a different, unsigned one.' },
          { t: 'The identity provider\'s signing key was too short', why: 'The scenario states the signature validated. Key length is not the issue.' },
          { t: 'The assertion was transmitted over plain HTTP', why: 'Transport exposure allows capture, but does not explain a validated signature over forged content.' },
          { t: 'The service provider did not enforce MFA', why: 'MFA happens at the identity provider and would not prevent a forged assertion being accepted.' }
        ],
        explain: 'Correct validation means checking that the element you consumed is the element that was signed. Verifying "a" signature is not enough.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: map the identity attack surface of one account',
    html: `
<p>Pick one real account you control — a work identity, a personal Google or Microsoft account, or your GitHub. Work through all four parts and write the answers down. Part 3 is the one that will surprise you.</p>

<h3>Part 1 — Enumerate every path to a session</h3>
<p>List every way someone could end up authenticated as you. Include at minimum: password plus each registered second factor, every account recovery route, every device with a live session, every API token or app password, and every third-party application with an OAuth grant.</p>
<p>Then mark the weakest one. <b>That is the real strength of the account</b>, not the strongest one. An account with a hardware key and SMS recovery is an SMS-protected account.</p>

<h3>Part 2 — Audit the OAuth grants</h3>
<p>Every major provider exposes this list; find it in your account's security settings. For each application: what scopes does it hold, when did you last use it, and would you grant it again today?</p>
<p>Revoke everything you do not recognise or no longer use. Note how many there are. Most people find between ten and forty, several from services they have forgotten exist. Each one is a standing credential to your data that survives a password change.</p>

<h3>Part 3 — Test the recovery path</h3>
<p>Without actually triggering it, write out exactly what an attacker would need to recover your account. A phone number they could SIM swap? An email address protected only by a password? Backup codes in a screenshot in your photo library? A help desk that verifies identity with facts available on LinkedIn?</p>
<p>Recovery is the authentication path nobody hardens, and it is almost always the weakest one you listed in part 1.</p>

<h3>Part 4 — The organisational version</h3>
<p>Write the four access review queries from the lesson as questions you could actually answer about an organisation you know. For each, note where the data would come from — identity provider logs, cloud IAM, the SaaS admin console. Then write down which of the four you could not answer today, and what you would need to be able to.</p>

<div class="callout">
<h4>If you only do one thing</h4>
<p>Enable a passkey or hardware key on your primary email account and remove SMS as a factor. Your email is the recovery path for everything else you own, which makes it the account whose compromise cascades. Securing it first is not a preference; it is the correct order.</p>
</div>
`
  }
};
