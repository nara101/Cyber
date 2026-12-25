export default {
  id: 'm03',
  title: 'Operating systems and privilege',
  intro: 'Attackers do not break operating systems very often. They log into them, then walk upward through misconfiguration. This module is about where that walk starts.',
  lessons: [
    {
      id: 'l1',
      title: 'Linux permissions and the roads upward',
      html: `
<h2>Linux permissions and the roads upward</h2>
<p>Every file has an owner, a group, and three permission triples: owner, group, other. Read, write, execute. <code>rwxr-x---</code> means owner may do anything, group may read and execute, everyone else nothing.</p>
<p>Numerically, read is 4, write is 2, execute is 1. So <code>chmod 750</code> is <code>rwxr-x---</code> and <code>chmod 777</code> is everything to everyone, which is almost always a mistake and sometimes a vulnerability.</p>

<h3>SUID: the single most productive escalation path</h3>
<p>A binary with the SUID bit set runs with the privileges of its <i>owner</i>, not the user who ran it. <code>/usr/bin/passwd</code> is SUID root, because changing your password means writing to a file you cannot write to directly.</p>
<p>The bit shows as <code>s</code> in the owner's execute position: <code>-rwsr-xr-x</code>. Finding them is one command:</p>
<pre><code>find / -perm -4000 -type f 2>/dev/null</code></pre>
<p>The danger is not SUID itself. It is a SUID binary that can be made to do something general. If <code>find</code>, <code>vim</code>, <code>awk</code>, <code>python</code> or <code>cp</code> is SUID root, the attacker does not need an exploit — each of those can execute commands or write arbitrary files, and now does so as root.</p>

<div class="callout warn">
<h4>Why this keeps happening</h4>
<p>Someone needed a script to run as root, set the SUID bit on the interpreter to make it work, and solved their problem. The bit is still there two years later. The fix is almost always a narrowly scoped <code>sudo</code> rule instead.</p>
</div>

<h3>The rest of the checklist</h3>
<table>
<thead><tr><th>Path</th><th>What the attacker looks for</th></tr></thead>
<tbody>
<tr><td><code>sudo -l</code></td><td>Commands this user may run as root. A single permissive entry is often enough</td></tr>
<tr><td>Capabilities</td><td><code>getcap -r / 2>/dev/null</code>. <code>cap_setuid</code> on an interpreter is equivalent to SUID root</td></tr>
<tr><td>Cron jobs</td><td>A root cron running a script that a lower-privileged user can write to</td></tr>
<tr><td>Writable PATH entries</td><td>A root script calling a command by bare name with a writable directory earlier in PATH</td></tr>
<tr><td>World-writable config</td><td>Service configuration a non-root user can edit, where the service runs as root</td></tr>
<tr><td>Credentials on disk</td><td><code>.bash_history</code>, <code>.env</code>, config files, backup archives, mounted shares</td></tr>
</tbody>
</table>

<p>Notice how few of these are software vulnerabilities. Almost all are configuration. That is the general shape of privilege escalation and it is why patching alone does not close it.</p>

<h3>The sticky bit and other special bits, briefly</h3>
<p><b>SGID</b> (2000) runs with the group's privileges, or on a directory makes new files inherit the group. <b>Sticky bit</b> (1000) on a directory, as on <code>/tmp</code>, means only the file's owner can delete their files, which is why a shared temp directory is not a free-for-all.</p>
`
    },
    {
      id: 'l2',
      title: 'Windows: where the credentials are',
      html: `
<h2>Windows: where the credentials are</h2>
<p>Windows security is built around <b>tokens</b>. When you log in, the system creates an access token holding your SID, group SIDs and privileges. Every process you launch carries a copy. Access decisions compare the token against the object's security descriptor.</p>
<p>This has a consequence that defines Windows attacks: if an attacker can get hold of, duplicate or impersonate a token, they become that user without ever knowing a password.</p>

<h3>The four places credentials sit</h3>
<table>
<thead><tr><th>Location</th><th>Holds</th><th>Attack</th></tr></thead>
<tbody>
<tr><td>SAM database</td><td>Local account password hashes</td><td>Dumped offline from the registry hive or a backup</td></tr>
<tr><td>LSASS process memory</td><td>Hashes, Kerberos tickets, sometimes plaintext</td><td>Memory dump, then parsed offline</td></tr>
<tr><td>NTDS.dit (domain controllers)</td><td>Every domain account hash</td><td>DCSync or volume shadow copy — total domain compromise</td></tr>
<tr><td>Credential Manager / DPAPI</td><td>Saved application and browser credentials</td><td>Decrypted with the user's master key once you are that user</td></tr>
</tbody>
</table>

<div class="callout">
<h4>Pass-the-hash, in one paragraph</h4>
<p>NTLM authentication proves you know the password by using its hash, not the password itself. So the hash <i>is</i> the credential. An attacker who dumps a hash can authenticate as that user without ever cracking it. This is why "the passwords were hashed" is not reassurance in a Windows domain context, and why Kerberos, credential guard, and restricting local admin reuse across machines matter so much.</p>
</div>

<h3>Kerberos attacks you will meet by name</h3>
<ul>
<li><b>Kerberoasting.</b> Any domain user can request a service ticket for an account with a service principal name. The ticket is encrypted with that account's password hash, so it can be cracked offline at leisure. Service accounts with weak, non-expiring passwords are the target.</li>
<li><b>AS-REP roasting.</b> Accounts with pre-authentication disabled will hand out an encrypted blob to anyone who asks, also crackable offline.</li>
<li><b>DCSync.</b> An account with directory replication rights can ask a domain controller to hand over password data for any account, including krbtgt. With krbtgt you can forge tickets for anyone, indefinitely. This is the end of the game.</li>
</ul>

<h3>Registry locations worth recognising</h3>
<p><code>HKLM\\SAM</code> and <code>HKLM\\SECURITY</code> hold local secrets. <code>HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run</code> and its <code>HKCU</code> equivalent are the classic persistence keys. Scheduled tasks and services are the other two persistence mechanisms you will see most.</p>
`
    },
    {
      id: 'l3',
      title: 'Processes, services and what runs as what',
      html: `
<h2>Processes, services and what runs as what</h2>
<p>Most detection work is reading process relationships. A process has a parent, a command line, a user context and an integrity level. Attacks usually show up as an unexpected combination of those four, not as an unknown binary.</p>

<h3>Parent-child relationships that should alarm you</h3>
<table>
<thead><tr><th>Parent</th><th>Child</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td>winword.exe / excel.exe</td><td>powershell.exe, cmd.exe, wscript.exe</td><td>Office documents should not spawn shells. Macro execution</td></tr>
<tr><td>w3wp.exe / httpd / php-fpm</td><td>any shell</td><td>A web server spawning a shell is a web shell or RCE, almost without exception</td></tr>
<tr><td>services.exe</td><td>an executable from a user-writable path</td><td>Service installed for persistence</td></tr>
<tr><td>explorer.exe</td><td>rundll32 with an unusual command line</td><td>Common living-off-the-land execution</td></tr>
</tbody>
</table>

<p>As a web developer, take the second row personally. If your Laravel application can be made to execute a system command — through an unsanitised <code>exec</code>, an upload that lands in a web-served directory, or an unsafe deserialisation — the resulting process has <code>php-fpm</code> or <code>apache</code> as its parent. That single relationship is one of the highest-fidelity detections in existence, because it has almost no legitimate cause.</p>

<h3>Living off the land</h3>
<p>Modern intrusions mostly avoid dropping malware. They use tools already present and trusted: PowerShell, WMI, certutil, bitsadmin, rundll32, regsvr32 on Windows; curl, wget, bash, python, cron on Linux. These are called LOLBins, and they defeat detection that depends on recognising bad files, because the file is signed by Microsoft and entirely legitimate.</p>
<p>The defensive answer is behavioural: not "is this binary bad" but "is this binary doing something this host has never done". That shift is the whole premise of EDR and of module 33.</p>

<h3>Integrity levels and UAC</h3>
<p>Windows processes run at an integrity level — low, medium, high, system. A standard user's processes run medium; elevation moves to high. UAC is the prompt between them. UAC is explicitly not a security boundary in Microsoft's own documentation, which surprises people: it is a convenience that reduces accidental elevation, and there is a long catalogue of bypasses.</p>
`
    },
    {
      id: 'l4',
      title: 'Logs: what exists, and what attackers do to it',
      html: `
<h2>Logs: what exists, and what attackers do to it</h2>
<p>You cannot investigate what was not recorded. Knowing which events exist by default, and which have to be turned on, is a surprisingly large part of being useful in an incident.</p>

<h3>Windows event IDs worth knowing cold</h3>
<table>
<thead><tr><th>ID</th><th>Event</th><th>Use in investigation</th></tr></thead>
<tbody>
<tr><td>4624</td><td>Successful logon</td><td>Logon type matters: 2 interactive, 3 network, 10 RDP</td></tr>
<tr><td>4625</td><td>Failed logon</td><td>Volume and spread reveal spraying vs brute force</td></tr>
<tr><td>4672</td><td>Special privileges assigned</td><td>Effectively "an admin logged on"</td></tr>
<tr><td>4688</td><td>Process creation</td><td>Command line only if that auditing is enabled. Often is not</td></tr>
<tr><td>4720 / 4728</td><td>Account created / added to group</td><td>Persistence and privilege escalation</td></tr>
<tr><td>1102</td><td>Audit log cleared</td><td>Rarely benign. Treat as an incident on its own</td></tr>
<tr><td>7045</td><td>Service installed</td><td>A standard persistence mechanism</td></tr>
</tbody>
</table>

<p><b>Sysmon</b> is not installed by default and is the single biggest improvement available for free. It adds process creation with full command lines and hashes (ID 1), network connections per process (ID 3), image loads (ID 7) and more. Most published detection rules assume it.</p>

<h3>Linux equivalents</h3>
<p><code>/var/log/auth.log</code> or <code>/var/log/secure</code> for authentication; <code>journalctl</code> for systemd units; <code>auditd</code> for syscall-level auditing, which is the closest analogue to Sysmon and is likewise off unless configured.</p>

<h3>The spraying pattern, and how to read it</h3>
<p><b>Brute force</b>: many passwords against one account. Shows as a wall of 4625 for one username. Account lockout stops it.</p>
<p><b>Password spraying</b>: one common password against many accounts, slowly. Shows as a thin scatter of 4625 across hundreds of usernames from one source, often just under the lockout threshold. Lockout policy does not stop it, which is the point. You detect it by counting distinct accounts per source, not failures per account.</p>

<div class="callout bad">
<h4>Anti-forensics</h4>
<p>Attackers clear logs (4625 and 1102), truncate <code>auth.log</code>, delete <code>.bash_history</code> or point it at <code>/dev/null</code>, timestomp files to blend into old timestamps, and clear shadow copies before ransomware detonates.</p>
<p>This is why logs are forwarded off the host in real time. A log that exists only on the machine the attacker controls is a log the attacker controls. Centralised, append-only, forwarded immediately — that is the whole design requirement.</p>
</div>
`
    }
  ],

  quiz: {
    passMark: 80,
    questions: [
      {
        id: 'm03q1', type: 'mcq',
        stem: 'A pentester finds /usr/bin/find owned by root with permissions -rwsr-xr-x. What is the significance?',
        options: [
          { t: 'find is SUID root and can execute commands, so it gives a direct path to root', correct: true, why: 'The s bit means it runs as its owner. find has an -exec option, so it runs arbitrary commands as root.' },
          { t: 'It is a normal configuration and not significant', why: 'find is not SUID by default on any mainstream distribution.' },
          { t: 'It means only root can run find', why: 'The x bits show everyone can run it. That is precisely the problem.' },
          { t: 'It indicates the file has been encrypted', why: 'Permission bits say nothing about encryption.' }
        ],
        explain: 'Any SUID binary that can run commands, write arbitrary files or spawn a shell is equivalent to handing out root.'
      },
      {
        id: 'm03q2', type: 'mcq',
        stem: 'Which Linux command lists files with the SUID bit set?',
        options: [
          { t: 'find / -perm -4000 -type f 2>/dev/null', correct: true, why: 'Permission mask 4000 is the SUID bit; the redirect hides permission-denied noise.' },
          { t: 'ls -la / | grep root', why: 'Lists one directory and filters by owner, which finds nothing useful.' },
          { t: 'chmod -R 4000 /', why: 'That would set the bit everywhere, which is catastrophic rather than diagnostic.' },
          { t: 'ps aux | grep suid', why: 'Lists running processes, not file permission bits.' }
        ],
        explain: 'SGID is 2000 and the sticky bit is 1000, searched the same way.'
      },
      {
        id: 'm03q3', type: 'mcq',
        stem: 'Why does dumping LSASS memory give an attacker so much, even on a fully patched host?',
        options: [
          { t: 'It holds hashes and Kerberos tickets for accounts logged into that machine, which can be reused without cracking', correct: true, why: 'Pass-the-hash and pass-the-ticket mean the material itself is the credential.' },
          { t: 'It stores the BitLocker recovery key in plaintext', why: 'Recovery keys are not held in LSASS memory for this purpose.' },
          { t: 'It contains the domain controller\'s private certificate', why: 'That is not what LSASS holds on a member workstation.' },
          { t: 'It disables Windows Defender when read', why: 'Reading memory does not disable protections.' }
        ],
        explain: 'This is why credential guard, limiting where domain admins log on, and unique local admin passwords all matter.'
      },
      {
        id: 'm03q4', type: 'mcq',
        stem: 'An alert fires: php-fpm has spawned /bin/sh. What is the most likely explanation?',
        options: [
          { t: 'Remote code execution in the web application, such as a web shell or command injection', correct: true, why: 'A web server process spawning a shell has almost no legitimate cause. This is one of the highest-fidelity detections available.' },
          { t: 'Routine PHP garbage collection', why: 'Garbage collection does not spawn shells.' },
          { t: 'A scheduled backup running under the web user', why: 'Possible in a badly built system, but the first hypothesis must be RCE.' },
          { t: 'Normal behaviour for any PHP application', why: 'If it were normal, the detection would be useless. It is not normal.' }
        ],
        explain: 'Parent-child relationships are often stronger evidence than file reputation, because the binaries involved are legitimate.'
      },
      {
        id: 'm03q5', type: 'mcq',
        stem: 'Logs show 4625 failures for 380 distinct usernames from one source over six hours, roughly one attempt per account. Which attack is this?',
        options: [
          { t: 'Password spraying', correct: true, why: 'One password against many accounts, paced below lockout thresholds. Detected by distinct accounts per source, not failures per account.' },
          { t: 'Brute force', why: 'Brute force concentrates many attempts on one account, producing the opposite pattern.' },
          { t: 'Pass-the-hash', why: 'That produces successful logons, not a wall of failures.' },
          { t: 'Kerberoasting', why: 'Kerberoasting requests service tickets and cracks them offline, generating few or no failed logons.' }
        ],
        explain: 'Account lockout policy does not stop spraying. That is the whole design of the attack.'
      },
      {
        id: 'm03q6', type: 'multi',
        stem: 'Which of these are privilege escalation paths that require no software vulnerability? Select all that apply.',
        options: [
          { t: 'A root cron job executing a script writable by a standard user', correct: true, why: 'Pure configuration. Edit the script, wait for cron.' },
          { t: 'A permissive sudo rule allowing a user to run an interpreter as root', correct: true, why: 'Working as designed, and catastrophic.' },
          { t: 'A writable directory appearing early in root\'s PATH', correct: true, why: 'Plant a binary with the name of a command the root script calls.' },
          { t: 'A buffer overflow in a SUID binary', why: 'That one is a software vulnerability, which is the contrast being drawn.' }
        ],
        explain: 'Most escalation is misconfiguration. This is why patching alone leaves the path open.'
      },
      {
        id: 'm03q7', type: 'order',
        stem: 'Order these Windows events as they would appear in a typical intrusion timeline.',
        items: ['4625 — repeated failed logons across many accounts', '4624 type 3 — successful network logon', '4672 — special privileges assigned to new logon', '7045 — new service installed for persistence', '1102 — audit log cleared'],
        explain: 'Access, then elevation, then persistence, then anti-forensics. The 1102 at the end is often the only thing a thin logging setup preserves.'
      },
      {
        id: 'm03q8', type: 'fill',
        stem: 'Which Windows attack lets an account with directory replication rights request password data for any domain account, including krbtgt?',
        accept: ['dcsync', 'dc\\s*sync'],
        answerShown: 'DCSync',
        placeholder: 'one word',
        explain: 'With the krbtgt hash an attacker can forge golden tickets, which is why recovery requires rotating it twice.'
      },
      {
        id: 'm03q9', type: 'mcq',
        stem: 'Why is Sysmon so often a prerequisite for published detection rules?',
        options: [
          { t: 'It adds process creation with full command lines, hashes and per-process network connections, which default Windows auditing lacks', correct: true, why: 'Default 4688 often omits command lines, and there is no default per-process network logging.' },
          { t: 'It replaces the Windows event log entirely', why: 'It writes to its own channel alongside the standard logs.' },
          { t: 'It is an antivirus engine', why: 'Sysmon detects nothing by itself; it records.' },
          { t: 'It is installed by default on Windows Server', why: 'It is a separate Sysinternals download that must be deployed and configured.' }
        ],
        explain: 'Detection content is written against the telemetry it assumes. Deploying the telemetry comes first.'
      },
      {
        id: 'm03q10', type: 'mcq',
        stem: 'An attacker runs history -c, truncates /var/log/auth.log and timestomps a dropped binary. What is the correct defensive conclusion?',
        options: [
          { t: 'Local logs are untrustworthy once a host is compromised, so logs must be forwarded off-host in real time', correct: true, why: 'Anything the attacker can reach, they can alter. Forwarding puts the record out of reach.' },
          { t: 'The investigation is impossible and should be closed', why: 'Memory, network telemetry and forwarded logs usually survive. Anti-forensics is itself evidence.' },
          { t: 'The attacker had no administrative access', why: 'Truncating auth.log requires exactly that.' },
          { t: 'Timestomping proves the binary is benign', why: 'It is an attempt to avoid timeline analysis, which is the opposite of benign.' }
        ],
        explain: 'Append-only, centralised, forwarded immediately. The anti-forensic actions themselves become detections.'
      },
      {
        id: 'm03q11', type: 'mcq',
        stem: 'Which statement about UAC is accurate?',
        options: [
          { t: 'Microsoft does not treat UAC as a security boundary, and documented bypasses exist', correct: true, why: 'It reduces accidental elevation. It is not designed to stop a determined local attacker.' },
          { t: 'UAC prevents all privilege escalation on modern Windows', why: 'Contradicted by a long public catalogue of bypasses.' },
          { t: 'UAC encrypts the SAM database', why: 'Unrelated mechanisms.' },
          { t: 'UAC is equivalent to sudo with full auditing', why: 'sudo logs invocations by policy; UAC is a consent prompt, not an auditing control.' }
        ],
        explain: 'Knowing what a control is not designed to do is as important as knowing what it does.'
      },
      {
        id: 'm03q12', type: 'multi',
        stem: 'Which are examples of living off the land? Select all that apply.',
        options: [
          { t: 'Using certutil.exe to download a payload', correct: true, why: 'Signed Microsoft binary with a download capability, widely abused.' },
          { t: 'Using PowerShell to enumerate the domain', correct: true, why: 'Built in, trusted, and fully capable of the task.' },
          { t: 'Using curl and cron on Linux for persistence and retrieval', correct: true, why: 'Same principle on the other platform.' },
          { t: 'Dropping a custom packed executable written in C', why: 'That is the opposite approach — bringing your own tooling, which is what file-based detection is good at catching.' }
        ],
        explain: 'LOLBins defeat reputation-based detection, which is why behavioural detection exists.'
      }
    ]
  },

  practical: {
    title: 'Hands-on: find the successful intrusion',
    html: `
<p>Below is an extract from <code>/var/log/auth.log</code> on a jump host. Somewhere in it, the attacker succeeded. Find it, and answer the five questions.</p>
<div class="artifact-box">
<div class="ab-head">/var/log/auth.log — jump01 — 2026-11-14</div>
<pre><code>02:11:04 jump01 sshd[4412]: Failed password for admin from 203.0.113.47 port 51022 ssh2
02:11:07 jump01 sshd[4414]: Failed password for root from 203.0.113.47 port 51024 ssh2
02:11:11 jump01 sshd[4416]: Failed password for invalid user oracle from 203.0.113.47 port 51026 ssh2
02:11:15 jump01 sshd[4418]: Failed password for postgres from 203.0.113.47 port 51028 ssh2
02:11:19 jump01 sshd[4420]: Failed password for invalid user test from 203.0.113.47 port 51030 ssh2
02:11:23 jump01 sshd[4422]: Failed password for deploy from 203.0.113.47 port 51032 ssh2
02:11:27 jump01 sshd[4424]: Failed password for jenkins from 203.0.113.47 port 51034 ssh2
02:11:31 jump01 sshd[4426]: Failed password for svc_backup from 203.0.113.47 port 51036 ssh2
02:11:35 jump01 sshd[4428]: Failed password for www-data from 203.0.113.47 port 51038 ssh2
02:14:52 jump01 sshd[4502]: Accepted password for svc_backup from 203.0.113.47 port 52114 ssh2
02:14:52 jump01 sshd[4502]: pam_unix(sshd:session): session opened for user svc_backup by (uid=0)
02:15:08 jump01 sudo:  svc_backup : TTY=pts/1 ; PWD=/home/svc_backup ; USER=root ; COMMAND=/usr/bin/find / -perm -4000 -type f
02:15:44 jump01 sudo:  svc_backup : TTY=pts/1 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/vim /etc/crontab
02:16:02 jump01 sshd[4502]: pam_unix(sshd:session): session closed for user svc_backup
02:20:00 jump01 CRON[4688]: (root) CMD (/tmp/.cache/update.sh)</code></pre>
</div>
<ol>
<li>Which account did the attacker get in with, and from which address?</li>
<li>What distinguishes this from a brute force attack on a single account?</li>
<li>What did the attacker do in the 76 seconds they were logged in?</li>
<li>What is the significance of the 02:20:00 line, and what would have happened at 02:25:00?</li>
<li>Name two controls that would each independently have stopped this chain.</li>
</ol>
<details style="margin-top:1.5rem">
<summary style="cursor:pointer;color:var(--accent);font-weight:600">Show the reading</summary>
<div style="margin-top:1rem">
<p><b>1.</b> <code>svc_backup</code> from <code>203.0.113.47</code>, at 02:14:52.</p>
<p><b>2.</b> Nine different usernames, one attempt each, four seconds apart. That is spraying a common password across accounts, not hammering one account. Note also the three-minute gap before the success — the attacker went away and came back, which suggests the first round informed a second.</p>
<p><b>3.</b> Enumerated SUID binaries, then edited <code>/etc/crontab</code> as root via <code>sudo vim</code>. Note that <code>sudo vim</code> is itself a root shell — vim can run commands — so the sudo rule was the real weakness.</p>
<p><b>4.</b> A root cron job running <code>/tmp/.cache/update.sh</code>, a hidden path in a world-writable directory. That is persistence. It would have run again at 02:25:00 and every five minutes after, surviving the closed session.</p>
<p><b>5.</b> Any two of: a sudo rule that does not grant an interpreter (<code>vim</code>, <code>find</code>) as root; SSH key authentication with passwords disabled; a service account with no interactive shell; network restriction on who may reach SSH; detection on distinct-usernames-per-source. The sudo rule and disabling password authentication are the two strongest.</p>
</div>
</details>
<p style="margin-top:1.5rem">This log is the source material for the CTF challenge <b>The Verbose Log</b>. The flag is the account and address, in the format shown there.</p>
`
  }
};
