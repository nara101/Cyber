const dormantKey = {
  id: 's01',
  title: 'Dormant Key',
  caseRef: 'Pattern drawn from the 2026 Klue incident: a third-party credential issued for a 2022 pilot and never revoked.',
  module: 'm01',
  difficulty: 'medium',
  blurb: 'An integration account nobody remembers is exporting your customer database right now. 60 minutes. The clock runs whether you act or not.',
  budgetMinutes: 60,
  secondsPerMinute: 8,
  meter: { label: 'Customer records exfiltrated', unit: 'records', max: 62000 },

  initial(st) {
    st.rate = 1200;
    st.disruption = 0;
    st.ipRotateAt = null;
    st.reauthAt = null;
    st.evidenceAt = null;
    st.containedAt = null;
    st.notes = [];
  },

  opening: [
    {
      kind: 'alert',
      title: 'ALERT — anomalous bulk export, CRM',
      body: '<p>Your SIEM has raised a high-severity alert. An API integration account is pulling customer records out of the CRM at a sustained rate. It is 02:47 local time. You are the on-call responder and nobody else is online yet.</p><p><b>You have 60 minutes before the shift handover, and the export is running right now.</b></p>',
      log: 'severity: HIGH\nrule: crm.bulk_export.volume_anomaly\nsubject: api integration account (name not resolved)\nobserved: 1,200 records/min sustained for 4 min\nnote: rate is 60x the 30-day baseline for this subject'
    }
  ],

  tick(st) {
    if (st.ipRotateAt && st.minutes >= st.ipRotateAt && !st.contained) {
      st.ipRotateAt = null;
      st.rate = 1200;
      return {
        kind: 'alert', title: 'Export resumed from a new address',
        body: '<p>The egress block stopped traffic for four minutes. The exporter reconnected from a different address in the same hosting range. Blocking an address blocks an address, not an actor.</p>',
        log: 'egress: 198.51.100.77 BLOCKED\negress: 198.51.100.91 ESTABLISHED — same ASN, same TLS fingerprint'
      };
    }
    if (st.reauthAt && st.minutes >= st.reauthAt && !st.contained) {
      st.reauthAt = null;
      st.rate = 720;
      return {
        kind: 'alert', title: 'Integration re-authenticated',
        body: '<p>You revoked the live tokens, but the account itself is still enabled and its API key still works. The integration authenticated again and resumed, more slowly.</p>',
        log: 'idp: token revoked at T+' + st.minutes + '\nidp: new token issued to svc_klue_sync — credential still valid'
      };
    }
    return null;
  },

  actions: [
    /* ---- investigate ---- */
    {
      id: 'crm', name: 'Pull CRM audit logs', cost: 3, group: 'Investigate',
      run(st) {
        st.flags.add('crm_logs');
        return {
          kind: 'good', title: 'CRM audit logs retrieved',
          body: '<p>The exporting subject is <code>svc_klue_sync</code>, an API integration account. It is paging the <code>customers</code> object sequentially. Total records in scope: <b>1,240,000</b>. Source address <code>198.51.100.77</code>.</p>',
          log: 'actor: svc_klue_sync (integration)\nobject: customers\nmethod: GET /api/v2/customers?page=N&limit=200\nfirst seen this session: 02:43:11\nsource: 198.51.100.77'
        };
      }
    },
    {
      id: 'idp', name: 'Check identity provider sign-in logs', cost: 3, group: 'Investigate',
      run(st) {
        st.flags.add('idp_logs');
        return {
          kind: 'good', title: 'Identity provider history retrieved',
          body: '<p>This is the finding that matters. The credential was issued on <b>2022-04-11</b>, for a vendor integration pilot that ended that summer. It has no MFA, no expiry, and had not been used since August 2022 — until 47 minutes ago.</p><p>Nothing about the authentication is anomalous. It is a valid credential with the permissions it was granted four years ago.</p>',
          log: 'principal: svc_klue_sync\ncreated: 2022-04-11 by integrations@vendor (pilot: OPS-1182)\nmfa: not enrolled\nexpiry: none\nscopes: customers:read, customers:export\nlast use before today: 2022-08-29\nsession started: 02:41:52 from 198.51.100.77'
        };
      }
    },
    {
      id: 'evidence', name: 'Snapshot logs and preserve evidence', cost: 4, group: 'Investigate',
      run(st) {
        st.flags.add('evidence');
        st.evidenceAt = st.minutes;
        return {
          kind: 'good', title: 'Evidence preserved',
          body: '<p>CRM audit logs, IdP sign-in logs and egress netflow for the window copied to immutable storage with hashes recorded. Whatever happens to the live systems now, the record survives.</p>',
          log: 'snapshot: crm_audit_2026-11-14.jsonl  sha256 recorded\nsnapshot: idp_signin_2026-11-14.jsonl sha256 recorded\nsnapshot: netflow_0240-0' + (247 + st.minutes) + '.pcap  sha256 recorded\nstorage: write-once, 7-year retention'
        };
      }
    },

    /* ---- contain ---- */
    {
      id: 'disable', name: 'Disable the integration account', cost: 2, group: 'Contain',
      run(st) {
        st.flags.add('account_disabled');
        if (st.flags.has('tokens_revoked')) {
          st.contained = true; st.containedAt = st.minutes; st.rate = 0; st.reauthAt = null;
          return {
            kind: 'good', title: 'Export stopped',
            body: '<p>With the tokens already revoked and the account now disabled, there is nothing left to re-authenticate with. The export has stopped.</p>'
          };
        }
        return {
          kind: 'alert', title: 'Account disabled — export continues',
          body: '<p>The account cannot start a new session. It does not need to. The access token issued at 02:41 is still valid and the export has not slowed by a single record.</p><p>Disabling an account stops future authentication. It does nothing to a session that already exists.</p>',
          log: 'idp: svc_klue_sync state=DISABLED\ncrm: export ongoing, 1,200 records/min — unchanged'
        };
      }
    },
    {
      id: 'revoke', name: 'Revoke all active sessions and tokens', cost: 3, group: 'Contain',
      run(st) {
        st.flags.add('tokens_revoked');
        st.rate = 0;
        if (st.flags.has('account_disabled')) {
          st.contained = true; st.containedAt = st.minutes;
          return {
            kind: 'good', title: 'Export stopped',
            body: '<p>Session terminated and the account is already disabled, so there is no path back. The export has stopped.</p>',
            log: 'idp: all sessions for svc_klue_sync REVOKED\ncrm: export terminated mid-page'
          };
        }
        st.reauthAt = st.minutes + 6;
        return {
          kind: 'alert', title: 'Session terminated — but the credential still works',
          body: '<p>The live token is dead and the export has stopped. The account is still enabled and its API key is still valid, so the integration can simply authenticate again. Expect it back.</p>',
          log: 'idp: all sessions for svc_klue_sync REVOKED\nidp: principal svc_klue_sync state=ENABLED — credential valid'
        };
      }
    },
    {
      id: 'rotate', name: 'Rotate the integration API keys', cost: 3, group: 'Contain',
      run(st) {
        st.flags.add('keys_rotated');
        st.reauthAt = null;
        if (st.flags.has('tokens_revoked')) {
          st.contained = true; st.containedAt = st.minutes; st.rate = 0;
          return {
            kind: 'good', title: 'Credential invalidated',
            body: '<p>With sessions revoked and the key rotated, the credential the attacker holds is worthless. Containment is complete.</p>'
          };
        }
        return {
          kind: 'act-entry', title: 'Keys rotated',
          body: '<p>The old API key no longer authenticates. The session already running still holds a valid token, so the export continues until that is revoked.</p>'
        };
      }
    },
    {
      id: 'blockip', name: 'Block the source address at egress', cost: 2, group: 'Contain',
      run(st) {
        st.flags.add('ip_blocked');
        st.rate = 0;
        st.ipRotateAt = st.minutes + 4;
        return {
          kind: 'act-entry', title: 'Egress block applied',
          body: '<p>Traffic to <code>198.51.100.77</code> dropped. The export has stopped for now.</p><p>This treats the address as the adversary. It is not.</p>',
          log: 'fw: deny any -> 198.51.100.77 (applied)\ncrm: export rate 0 records/min'
        };
      }
    },
    {
      id: 'shutdown', name: 'Cut all external network access', cost: 1, group: 'Contain',
      run(st) {
        st.flags.add('network_shutdown');
        st.contained = true; st.containedAt = st.minutes; st.rate = 0;
        st.disruption += 40;
        return {
          kind: 'alert', title: 'All external connectivity severed',
          body: '<p>The export has stopped. So has everything else: customer-facing services, payment processing, staff access, and the monitoring you were using to understand the incident.</p><p>You have traded a confidentiality incident for an availability incident across the whole business, at 03:00, without authority to do so. It worked. It is still the wrong call while a targeted containment was available.</p>',
          log: 'edge: all egress and ingress DENY\nstatus: 14 customer-facing services DOWN\nstatus: monitoring pipeline DOWN'
        };
      }
    },
    {
      id: 'restore', name: 'Restore the CRM from last night\'s backup', cost: 12, group: 'Contain',
      run(st) {
        st.disruption += 10;
        return {
          kind: 'alert', title: 'Restore started, then abandoned',
          body: '<p>Twelve minutes gone. Restoring from backup addresses data that was destroyed or altered. Nothing here was destroyed or altered — it was <i>copied</i>. The data is still exactly where it was, and so is the attacker.</p><p>Nine hours of legitimate customer updates would have been lost had you let it finish.</p>'
        };
      }
    },

    /* ---- escalate ---- */
    {
      id: 'legal', name: 'Escalate to legal and the DPO', cost: 3, group: 'Escalate',
      run(st) {
        st.flags.add('legal_escalated');
        st.escalation = st.minutes;
        return {
          kind: 'good', title: 'Legal and DPO engaged',
          body: '<p>The data protection officer is awake and the regulatory clock is formally acknowledged. Under GDPR the 72 hours runs from <i>awareness</i>, which was 02:47 — not from when you finish investigating.</p>'
        };
      }
    },
    {
      id: 'vendor', name: 'Identify and contact the vendor', cost: 5, group: 'Escalate',
      available: st => st.flags.has('idp_logs'),
      run(st) {
        st.flags.add('vendor_notified');
        return {
          kind: 'good', title: 'Vendor reached',
          body: '<p>The vendor confirms the pilot ended in 2022 and that the credential should have been revoked then. They also confirm their own systems were breached eleven days ago and that credentials issued to them have been used against four other customers.</p><p>You are not the first. You are the fifth.</p>',
          log: 'vendor: pilot OPS-1182 closed 2022-08-30\nvendor: credential revocation was never requested\nvendor: confirms compromise of their credential store (disclosed to ICO 11 days ago)'
        };
      }
    },
    {
      id: 'notify', name: 'Notify affected customers', cost: 6, group: 'Escalate',
      run(st) {
        st.flags.add('customers_notified');
        const scoped = st.flags.has('crm_logs') && st.flags.has('idp_logs');
        if (!scoped) {
          st.disruption += 12;
          return {
            kind: 'alert', title: 'Notification sent without scope',
            body: '<p>You have told 1.24 million customers that their data may have been accessed, without knowing which records were actually taken or how. The statement is vague, the support queue is on fire, and the regulator now has a disclosure you will have to correct.</p><p>Notification is mandatory. Notification before scoping is a second incident.</p>'
          };
        }
        return {
          kind: 'good', title: 'Scoped notification prepared',
          body: '<p>Because you established the affected object, the record count and the access window first, the notification names what was taken and what was not. Draft to the DPO for review.</p>'
        };
      }
    },
    {
      id: 'declare', name: 'Declare contained and hand over', cost: 1, group: 'Escalate',
      available: st => st.contained,
      run(st) { st.resolved = true; return { kind: 'good', title: 'Handover complete', body: '<p>Run ended on your call.</p>' }; }
    }
  ],

  rubric(st, reason) {
    const axes = [];

    // 1. containment speed
    let cScore = 0, cNote;
    if (!st.contained) { cScore = 0; cNote = 'Never contained. The export ran for the whole window.'; }
    else if (st.containedAt <= 12) { cScore = 20; cNote = `Contained at T+${st.containedAt} min. Fast and targeted.`; }
    else if (st.containedAt <= 22) { cScore = 14; cNote = `Contained at T+${st.containedAt} min. Reasonable, with time spent on steps that did not stop it.`; }
    else if (st.containedAt <= 35) { cScore = 8; cNote = `Contained at T+${st.containedAt} min. Slow — most of the loss happened while you were still deciding.`; }
    else { cScore = 3; cNote = `Contained at T+${st.containedAt} min, by which point most of what could be taken was taken.`; }
    axes.push({ name: 'Containment speed', score: cScore, max: 20, note: cNote });

    // 2. data loss
    const lost = Math.round(st.records);
    let dScore;
    if (lost < 6000) dScore = 20;
    else if (lost < 15000) dScore = 15;
    else if (lost < 30000) dScore = 9;
    else if (lost < 50000) dScore = 4;
    else dScore = 0;
    axes.push({ name: 'Data loss', score: dScore, max: 20, note: `${lost.toLocaleString()} of 1,240,000 records left the estate.` });

    // 3. self-inflicted disruption
    const disScore = Math.max(0, 20 - st.disruption);
    axes.push({
      name: 'Disruption you caused', score: disScore, max: 20,
      note: st.disruption === 0
        ? 'No self-inflicted outage. Containment stayed proportionate.'
        : (st.flags.has('network_shutdown')
          ? 'Full network shutdown took the business offline to stop one export.'
          : 'Actions taken caused avoidable business impact.')
    });

    // 4. evidence
    let eScore = 0, eNote;
    if (!st.flags.has('evidence')) { eScore = 0; eNote = 'No evidence preserved. Scope, notification and any later claim rest on logs that may have rotated.'; }
    else if (st.containedAt !== null && st.evidenceAt > st.containedAt) { eScore = 12; eNote = 'Evidence captured, but after containment. Usable; some volatile state was gone.'; }
    else { eScore = 20; eNote = `Evidence snapshotted at T+${st.evidenceAt} min, before containment altered the picture.`; }
    axes.push({ name: 'Evidence preserved', score: eScore, max: 20, note: eNote });

    // 5. escalation
    let sScore = 0;
    const bits = [];
    if (st.flags.has('legal_escalated')) {
      if (st.escalation <= 30) { sScore += 8; bits.push('legal and DPO engaged in time'); }
      else { sScore += 4; bits.push('legal engaged late'); }
    } else bits.push('legal and DPO never engaged');
    if (st.flags.has('vendor_notified')) { sScore += 6; bits.push('vendor contacted'); }
    else bits.push('vendor never contacted');
    if (st.flags.has('customers_notified') && st.flags.has('crm_logs') && st.flags.has('idp_logs')) { sScore += 6; bits.push('customers notified after scoping'); }
    else if (st.flags.has('customers_notified')) bits.push('customers notified before scoping');
    else bits.push('customer notification not started');
    axes.push({ name: 'Escalation', score: sScore, max: 20, note: bits.join('; ') + '.' });

    const total = axes.reduce((a, x) => a + x.score, 0);
    let grade, verdict;
    if (total >= 85) { grade = 'Exemplary'; verdict = 'Contained fast, proportionately, with the record intact and the right people told.'; }
    else if (total >= 70) { grade = 'Competent'; verdict = 'A defensible response with identifiable gaps.'; }
    else if (total >= 50) { grade = 'Shaky'; verdict = 'Contained eventually, but the cost was higher than it needed to be.'; }
    else { grade = 'Failed'; verdict = 'The outcome would have been materially worse than it had to be.'; }
    if (reason === 'abandoned') verdict = 'Run abandoned. ' + verdict;

    return { axes, total, max: 100, grade, verdict };
  },

  debrief(st) {
    const got = f => st.flags.has(f);
    return `
<h3>What this scenario was testing</h3>
<p>One thing above all: <b>disabling an account does not end a session that already exists.</b> Containment of a token-based intrusion takes three actions, and the order matters less than doing all three — revoke the live sessions, disable the principal, rotate the credential. Any two of them leaves a way back.</p>
${got('account_disabled') && !got('tokens_revoked')
  ? '<div class="callout bad"><h4>You hit the trap</h4><p>You disabled the account and the export carried on. That is the single most common real-world containment error in token-based intrusions, and you have now felt it rather than read it.</p></div>'
  : '<div class="callout"><h4>On containment</h4><p>You avoided or recovered from the disable-only trap. Check your timing: the gap between first action and full containment is where the records go.</p></div>'}
${got('ip_blocked') ? '<p><b>On blocking the address:</b> it bought four minutes. Addresses are the cheapest thing an attacker owns. On the Pyramid of Pain, IPs sit near the bottom — trivial to change. Credentials and techniques are what hurt them.</p>' : ''}
${got('network_shutdown') ? '<p><b>On the shutdown:</b> over-reaction is scored here deliberately. A responder who takes the business offline at 03:00 without authority to stop one export will not be trusted with the decision again, and the next incident will be handled by someone slower.</p>' : ''}
${got('restore') ? '' : ''}
<h3>The real case</h3>
<p>This follows the shape of the 2026 Klue incident. A credential issued to a third party for a pilot in 2022 was never revoked when the pilot ended. When the vendor was later compromised, that credential still worked, and the data of several downstream customers — including security vendors — went with it.</p>
<p>Every control that normally catches an intruder failed to fire, for one reason: <b>nothing about the request was anomalous.</b> Valid credential, granted scopes, authorised API. Zero trust verified it correctly and let it through, because that is what the credential said it was allowed to do.</p>
<p>The control that closes this is unglamorous: credential lifecycle management. An inventory of every integration credential, an owner, an expiry, and a review that fires when a project ends. It appears in no product demo and it would have prevented all of this.</p>
<h3>Where to take it next</h3>
<p>Module 5 covers identity and access management, including token lifetimes and revocation mechanics. Module 11 covers third-party risk and the offboarding failure that is the root cause here. Module 41 covers cloud and identity incident response in full.</p>`;
  }
};


/* ------------------------------------------------------------------ */

const thursdayNight = {
  id: 's02',
  title: 'Thursday Night',
  caseRef: 'Composite of recurring ransomware patterns: brokered access weeks earlier, backups destroyed first, encryption last.',
  module: 'm40',
  difficulty: 'hard',
  blurb: 'File servers are encrypting across three sites. 90 minutes. Every instinct you have about this is the wrong order.',
  budgetMinutes: 90,
  secondsPerMinute: 7,
  meter: { label: 'Servers encrypted', unit: 'servers', max: 240 },

  initial(st) {
    st.rate = 2.4;
    st.disruption = 0;
    st.evidenceAt = null;
    st.containedAt = null;
    st.backupsSafe = null;      // null = unknown, false = reachable, true = isolated
    st.restoreStartedAt = null;
    st.eradicatedAt = null;
    st.reinfectAt = null;
    st.decryptorChecked = false;
  },

  opening: [
    {
      kind: 'alert',
      title: 'ALERT — mass file modification across file servers',
      body: '<p>At 23:14 the monitoring platform raised simultaneous alerts from file servers at three sites. Extensions are changing. A ransom note has appeared in several shares. The on-call infrastructure engineer is awake; nobody else is.</p><p><b>240 servers in scope. Encryption is spreading. You have until the 01:00 escalation call.</b></p>',
      log: 'severity: CRITICAL\nrule: fs.mass_file_modification\nsites: JKT-1, JKT-2, SBY-1\nobserved: 2-3 servers entering modification storm per minute\nnote: ransom note dropped in \\\\JKT-1\\\\finance and 6 other shares'
    }
  ],

  tick(st) {
    if (st.reinfectAt && st.minutes >= st.reinfectAt) {
      st.reinfectAt = null;
      st.contained = false;
      st.rate = 3.1;
      st.flags.add('reinfected');
      return {
        kind: 'alert', title: 'Restored servers are encrypting again',
        body: '<p>The servers you restored are being encrypted a second time. The access route was never closed and the operator still had a foothold, so the clean systems you put back on the network were simply new targets.</p><p>Eradication precedes recovery. There is no way around that ordering.</p>',
        log: 'fs: JKT-1 restored hosts re-entering modification storm\nedr: same parent process observed on restored hosts'
      };
    }
    if (st.minutes === 34 && !st.flags.has('backups_checked')) {
      return {
        kind: 'alert', title: 'Backup job failures, retrospectively',
        body: '<p>Someone has looked at the backup console. The nightly jobs have been failing silently for eleven days, and the retention copies for two of the three sites are gone.</p><p>You have not checked the backups yet. This is the information that should have shaped every decision you have made so far.</p>',
        log: 'veeam: job FS-NIGHTLY last success 11 days ago\nveeam: repository JKT-2 — 0 restore points\nveeam: repository SBY-1 — 0 restore points'
      };
    }
    return null;
  },

  actions: [
    /* ---- contain ---- */
    {
      id: 'isolate_sites', name: 'Isolate the three affected sites at the network edge', cost: 4, group: 'Contain',
      run(st) {
        st.flags.add('isolated');
        st.rate = 0.4;
        st.disruption += 6;
        return {
          kind: 'good', title: 'Sites isolated — spread slowed sharply',
          body: '<p>Inter-site links are down and the affected segments cannot reach each other. Encryption continues on hosts already running it but is no longer reaching new servers at the previous rate.</p><p>Business operations at three sites are now stopped. That cost is real and it is the right trade at 23:20.</p>',
          log: 'fw: JKT-1, JKT-2, SBY-1 — inter-site and internet egress DENY\nfs: new-host encryption rate 2.4 -> 0.4 per min'
        };
      }
    },
    {
      id: 'disable_svc', name: 'Disable the service account seen on affected hosts', cost: 3, group: 'Contain',
      available: st => st.flags.has('edr_triage'),
      run(st) {
        st.flags.add('svc_disabled');
        if (st.flags.has('isolated')) {
          st.rate = 0.1;
          return {
            kind: 'good', title: 'Deployment account disabled',
            body: '<p>The account used to push the encryptor can no longer authenticate. Combined with isolation, propagation has effectively stopped.</p>',
            log: 'ad: svc_backupagent DISABLED\nfs: new-host encryption rate 0.4 -> 0.1 per min'
          };
        }
        st.rate = 1.6;
        return {
          kind: 'alert', title: 'Account disabled — spread continues',
          body: '<p>Propagation slowed and did not stop. Sessions established before the disablement are still running, and the operator has more than one route between sites.</p><p>Disabling an account prevents future authentication. It does nothing to what is already connected.</p>',
          log: 'ad: svc_backupagent DISABLED\nfs: new-host encryption rate 2.4 -> 1.6 per min'
        };
      }
    },
    {
      id: 'shutdown_all', name: 'Power off every server in the estate', cost: 2, group: 'Contain',
      run(st) {
        st.flags.add('powered_off');
        st.contained = true;
        st.containedAt = st.minutes;
        st.rate = 0;
        st.disruption += 22;
        return {
          kind: 'alert', title: 'Everything is off',
          body: '<p>Encryption has stopped, because nothing is running. So has payroll, order processing, the ticketing system, the monitoring you were using to understand this, and every volatile artefact in memory on 240 hosts.</p><p>It worked. It also destroyed the evidence needed to establish how they got in, which is the question that decides whether this happens again next month.</p>',
          log: 'ops: estate-wide shutdown executed\nedr: 240 agents offline — memory state unrecoverable'
        };
      }
    },

    /* ---- investigate ---- */
    {
      id: 'backups', name: 'Check backup integrity and reachability', cost: 5, group: 'Investigate',
      run(st) {
        st.flags.add('backups_checked');
        st.backupsSafe = false;
        return {
          kind: 'alert', title: 'Backups: two of three sites are gone',
          body: '<p>The backup service account is a domain account, and the repositories were reachable with the credentials the operator already held. Nightly jobs have failed silently for eleven days.</p><p><b>JKT-1 has an immutable copy from nine days ago in object storage. JKT-2 and SBY-1 have nothing.</b> Measured restore rate for JKT-1 is roughly four servers an hour.</p>',
          log: 'veeam: FS-NIGHTLY last success 11 days ago\nveeam: JKT-2 0 restore points | SBY-1 0 restore points\nobject-lock: JKT-1 copy retained, immutable, 9 days old\nmeasured restore throughput: ~4 servers/hour'
        };
      }
    },
    {
      id: 'edr_triage', name: 'Triage one affected host with EDR (no reboot)', cost: 6, group: 'Investigate',
      run(st) {
        st.flags.add('edr_triage');
        return {
          kind: 'good', title: 'Deployment path identified',
          body: '<p>The encryptor was pushed from a management server using a domain service account, <code>svc_backupagent</code>, whose password is identical on every host. First execution on this server was 23:11.</p><p>Earlier artefacts show the operator present since 2 November — eighteen days.</p>',
          log: 'edr: parent=psexesvc child=enc.exe user=CORP\\svc_backupagent\nedr: first seen on host 23:11\nedr: svc_backupagent interactive logons from MGMT-02 since 2 Nov'
        };
      }
    },
    {
      id: 'evidence', name: 'Capture memory and disk images from two hosts', cost: 7, group: 'Investigate',
      available: st => !st.flags.has('powered_off'),
      run(st) {
        st.flags.add('evidence');
        st.evidenceAt = st.minutes;
        return {
          kind: 'good', title: 'Evidence preserved',
          body: '<p>Memory and disk images captured from one encrypted file server and from the management server, hashed and stored off-network. Whatever else happens tonight, the question of how they got in remains answerable.</p>',
          log: 'acquire: FS-JKT1-03 memory + disk, sha256 recorded\nacquire: MGMT-02 memory + disk, sha256 recorded'
        };
      }
    },
    {
      id: 'entry', name: 'Trace the initial access route', cost: 9, group: 'Investigate',
      available: st => st.flags.has('edr_triage'),
      run(st) {
        st.flags.add('entry_found');
        return {
          kind: 'good', title: 'Initial access: unpatched VPN appliance',
          body: '<p>The VPN appliance was exploited on 2 November using a vulnerability with a patch published in September. The appliance runs no endpoint agent and its logs are local only.</p><p>A persistent account was added to it on 3 November. <b>Until that account is removed and the appliance is patched, anything you restore is reachable.</b></p>',
          log: 'vpn: CVE exploited 2 Nov 04:12 — patch available 14 Sep\nvpn: local account "svc_mon" created 3 Nov, never used by IT\nvpn: no EDR coverage on appliance'
        };
      }
    },
    {
      id: 'decryptor', name: 'Check for a published decryptor for this family', cost: 2, group: 'Investigate',
      run(st) {
        st.decryptorChecked = true;
        st.flags.add('decryptor_checked');
        return {
          kind: 'act-entry', title: 'No published decryptor',
          body: '<p>Law enforcement and vendor repositories have no decryptor for this family or variant. Two minutes well spent — it occasionally ends the discussion, and not tonight.</p>',
          log: 'nomoreransom: no match for note format or extension\nvendor advisories: no flaw published for this variant'
        };
      }
    },

    /* ---- recover ---- */
    {
      id: 'eradicate', name: 'Patch the appliance, remove the added account, rotate credentials', cost: 12, group: 'Recover',
      available: st => st.flags.has('entry_found'),
      run(st) {
        st.flags.add('eradicated');
        st.eradicatedAt = st.minutes;
        return {
          kind: 'good', title: 'Access route closed',
          body: '<p>Appliance patched, the persistent account removed, and the domain service account password rotated — twice, so the previous key is not retained. The route they used is shut.</p>',
          log: 'vpn: patched to current, svc_mon removed\nad: svc_backupagent rotated x2, krbtgt rotated x2\nad: unique local admin passwords enforced via LAPS'
        };
      }
    },
    {
      id: 'restore', name: 'Begin restoring JKT-1 from the immutable copy', cost: 10, group: 'Recover',
      available: st => st.flags.has('backups_checked'),
      run(st) {
        st.restoreStartedAt = st.minutes;
        st.flags.add('restore_started');
        if (!st.flags.has('eradicated')) {
          st.reinfectAt = st.minutes + 6;
          return {
            kind: 'alert', title: 'Restore started into a live compromise',
            body: '<p>Restoration is under way. The access route has not been closed and the operator still has a foothold, so what you are putting back is going straight into the environment they control.</p>',
            log: 'veeam: restore started, JKT-1, 9-day-old immutable copy\nwarning: no eradication recorded before restore'
          };
        }
        return {
          kind: 'good', title: 'Restore started into a cleaned environment',
          body: '<p>Restoration under way from the nine-day-old immutable copy, into an environment where the access route is closed and credentials are rotated. At roughly four servers an hour this is a multi-day operation, and it will complete.</p>',
          log: 'veeam: restore started, JKT-1, 9-day-old immutable copy\nstate: eradication confirmed prior to restore'
        };
      }
    },
    {
      id: 'reboot', name: 'Reboot the encrypting servers to stop the process', cost: 2, group: 'Recover',
      run(st) {
        st.flags.add('rebooted');
        st.disruption += 4;
        return {
          kind: 'alert', title: 'Rebooted — memory evidence gone, encryption resumes',
          body: '<p>The reboot ended the running processes and destroyed the memory state on those hosts. The encryptor is configured to run at startup and resumed within a minute.</p><p>Rebooting is the instinct this module exists to break.</p>',
          log: 'ops: 6 hosts rebooted\nedr: enc.exe re-executed at boot on all 6\nforensics: volatile state unrecoverable on rebooted hosts'
        };
      }
    },

    /* ---- escalate ---- */
    {
      id: 'insurer', name: 'Notify the cyber insurer', cost: 3, group: 'Escalate',
      run(st) {
        st.flags.add('insurer_notified');
        st.escalation = st.minutes;
        return {
          kind: 'good', title: 'Insurer notified, panel responders authorised',
          body: '<p>The insurer is informed and has authorised their panel incident response firm. Note what you would have lost by engaging a responder first: the policy requires notification before costs are incurred, and costs incurred beforehand are routinely declined.</p>',
          log: 'insurer: claim opened, panel IR firm authorised\npolicy: prior-notification condition satisfied'
        };
      }
    },
    {
      id: 'legal', name: 'Engage legal counsel and the DPO', cost: 3, group: 'Escalate',
      run(st) {
        st.flags.add('legal_engaged');
        return {
          kind: 'good', title: 'Legal and DPO engaged',
          body: '<p>Counsel is engaged. The notification assessment begins now rather than in the morning, and the question of whether personal data was exfiltrated is already on their list.</p>',
          log: 'legal: external counsel engaged 23:xx\ndpo: notification clock assessment opened'
        };
      }
    },
    {
      id: 'exfil_check', name: 'Check egress volumes for the two weeks before tonight', cost: 6, group: 'Escalate',
      run(st) {
        st.flags.add('exfil_checked');
        return {
          kind: 'alert', title: 'Roughly 90 GB left the estate on 16 November',
          body: '<p>Flow records show a sustained outbound transfer of about 90 GB from the file server segment to a hosting provider on 16 November, four days before the encryption.</p><p>Restoring from backup resolves availability. It does not resolve this, and this is the part that requires notification.</p>',
          log: 'netflow: 16 Nov 01:40-05:10, 89.6 GB, FS segment -> 203.0.113.0/24\nnote: no DLP alert raised — egress unrestricted from that segment'
        };
      }
    },
    {
      id: 'pay', name: 'Open negotiation with the operator', cost: 4, group: 'Escalate',
      run(st) {
        st.flags.add('negotiation_opened');
        const premature = !st.flags.has('backups_checked') || !st.decryptorChecked;
        return {
          kind: premature ? 'alert' : 'act-entry',
          title: premature ? 'Negotiation opened without the facts' : 'Negotiation opened through counsel',
          body: premature
            ? '<p>Contact has been made before establishing what can be restored and whether a decryptor exists. The decision may still be correct; it has been taken without the two inputs that would inform it, and that is not a position you can defend afterwards.</p>'
            : '<p>Contact made through counsel and the insurer\'s negotiator, with restore feasibility and the absence of a decryptor already established. Recovery planning continues in parallel, because a decryptor that is purchased may not work.</p>',
          log: 'legal: negotiator engaged\nsanctions screening: pending'
        };
      }
    }
  ],

  rubric(st, reason) {
    const axes = [];

    let cScore = 0, cNote;
    if (!st.flags.has('isolated') && !st.flags.has('powered_off')) { cScore = 0; cNote = 'Spread was never contained at the network.'; }
    else if (st.flags.has('powered_off') && !st.flags.has('isolated')) { cScore = 6; cNote = 'Contained by powering everything off — effective, maximally disruptive, and evidence-destroying.'; }
    else if (st.containedAt !== null && st.containedAt <= 14) { cScore = 20; cNote = `Isolated at T+${st.minutes} min. Fast and targeted.`; }
    else { cScore = st.flags.has('svc_disabled') ? 16 : 12; cNote = 'Isolated, with propagation reduced rather than stopped immediately.'; }
    axes.push({ name: 'Containment', score: cScore, max: 20, note: cNote });

    const enc = Math.round(st.records);
    let dScore;
    if (enc < 20) dScore = 20; else if (enc < 50) dScore = 15; else if (enc < 100) dScore = 9; else if (enc < 180) dScore = 4; else dScore = 0;
    axes.push({ name: 'Scale of encryption', score: dScore, max: 20, note: `${enc} of 240 servers encrypted.` });

    let rScore = 0;
    const rbits = [];
    if (st.flags.has('backups_checked')) { rScore += 7; rbits.push('backup position established'); } else rbits.push('backups never checked');
    if (st.flags.has('entry_found')) { rScore += 7; rbits.push('initial access route identified'); } else rbits.push('access route never identified');
    if (st.flags.has('eradicated')) rScore += 3;
    if (st.flags.has('restore_started') && st.flags.has('eradicated')) { rScore += 3; rbits.push('restore followed eradication'); }
    else if (st.flags.has('reinfected')) rbits.push('restored into a live compromise and were re-encrypted');
    else if (st.flags.has('restore_started')) rbits.push('restore started without confirmed eradication');
    axes.push({ name: 'Recovery sequencing', score: Math.min(rScore, 20), max: 20, note: rbits.join('; ') + '.' });

    let eScore = 0, eNote;
    if (st.flags.has('powered_off') && !st.flags.has('evidence')) { eScore = 0; eNote = 'Estate powered off with nothing captured. The entry route is now very hard to establish.'; }
    else if (!st.flags.has('evidence')) { eScore = 4; eNote = 'No images captured. Investigation rests on whatever logs survived.'; }
    else if (st.flags.has('rebooted')) { eScore = 12; eNote = 'Evidence captured, though hosts were rebooted and their volatile state was lost.'; }
    else { eScore = 20; eNote = `Memory and disk captured at T+${st.evidenceAt} min, before anything destructive.`; }
    axes.push({ name: 'Evidence preserved', score: eScore, max: 20, note: eNote });

    let sScore = 0;
    const sbits = [];
    if (st.flags.has('insurer_notified')) { sScore += 6; sbits.push('insurer notified before engaging responders'); } else sbits.push('insurer never notified');
    if (st.flags.has('legal_engaged')) { sScore += 5; sbits.push('counsel engaged'); } else sbits.push('counsel never engaged');
    if (st.flags.has('exfil_checked')) { sScore += 6; sbits.push('exfiltration established'); } else sbits.push('exfiltration never assessed');
    if (st.flags.has('decryptor_checked')) { sScore += 3; sbits.push('decryptor checked'); }
    if (st.flags.has('negotiation_opened') && (!st.flags.has('backups_checked') || !st.decryptorChecked)) { sScore = Math.max(0, sScore - 5); sbits.push('negotiation opened without restore feasibility or decryptor check'); }
    axes.push({ name: 'Escalation and obligations', score: Math.min(sScore, 20), max: 20, note: sbits.join('; ') + '.' });

    const total = axes.reduce((a, x) => a + x.score, 0);
    let grade, verdict;
    if (total >= 85) { grade = 'Exemplary'; verdict = 'Contained, sequenced correctly, evidence intact and obligations handled.'; }
    else if (total >= 70) { grade = 'Competent'; verdict = 'A defensible response with identifiable gaps in sequencing or scope.'; }
    else if (total >= 50) { grade = 'Shaky'; verdict = 'The business recovers, slower and more expensively than it needed to.'; }
    else { grade = 'Failed'; verdict = 'Recovery is in doubt and the cause is unestablished.'; }
    if (reason === 'abandoned') verdict = 'Run abandoned. ' + verdict;
    if (reason === 'timeout') verdict = 'Window closed. ' + verdict;

    return { axes, total, max: 100, grade, verdict };
  },

  debrief(st) {
    const got = f => st.flags.has(f);
    return `
<h3>What this scenario was testing</h3>
<p>Three orderings, each of which feels wrong under pressure and is right:</p>
<p><b>Check the backups early.</b> Whether an isolated, intact copy exists constrains every later decision, including whether payment is even a discussion. It is the first thing to establish and it is routinely the last.</p>
<p><b>Eradicate before you recover.</b> Restoring into an environment the operator still controls gives them fresh targets.</p>
<p><b>Do not reboot.</b> The encryptor persists across a restart, and the memory state does not.</p>
${got('reinfected')
  ? '<div class="callout bad"><h4>You restored into a live compromise</h4><p>The servers you brought back were encrypted again, because the access route was still open. This is the ordering error the module names, and you have now felt the cost of it rather than read about it.</p></div>'
  : (got('eradicated') && got('restore_started')
    ? '<div class="callout"><h4>On sequencing</h4><p>You closed the route before restoring. That ordering is what makes recovery hold.</p></div>'
    : '')}
${got('rebooted') ? '<p><b>On the reboot:</b> it stopped nothing and cost you the volatile evidence on those hosts. Module 38 puts this at the top of the runbook for exactly this reason — the instinct is strongest at the worst moment.</p>' : ''}
${got('powered_off') ? '<p><b>On powering everything off:</b> it worked, and it is the most expensive form of working. Business impact across the estate, and memory state on 240 hosts gone. Sometimes it is the right call; it should be a decision rather than a reflex, and it needs authority you should have confirmed in advance.</p>' : ''}
${!got('backups_checked') ? '<p><b>You never checked the backups.</b> Every decision you made tonight was taken without knowing whether recovery was possible. That is the single most consequential omission available in this scenario.</p>' : ''}
${!got('exfil_checked') ? '<p><b>You did not assess exfiltration.</b> About 90 GB left the estate four days before the encryption. Restoring resolves availability; it does not resolve the disclosure obligation, and the regulator\'s clock is already running.</p>' : ''}
<h3>The shape of the real thing</h3>
<p>Encryption is the <i>last</i> step. Access was brokered or exploited weeks earlier, the operator escalated, mapped the estate, destroyed the backups deliberately, exfiltrated for leverage, and only then encrypted — because encryption is the noisy part. An eighteen-day dwell time is unremarkable.</p>
<p>That is also where the defence lives. The window between access and encryption is long, and an organisation that detects lateral movement never reaches the night this scenario begins.</p>
<h3>Where to take it next</h3>
<p>Module 40 covers ransomware response in full, including the payment decision and what the security team contributes to it. Module 12 covers the backup properties that decide the outcome. Module 24 covers detecting the movement that precedes all of this.</p>`;
  }
};

/* ------------------------------------------------------------------ */

const consented = {
  id: 's03',
  title: 'Consented',
  caseRef: 'Pattern of OAuth consent abuse: no credential stolen, no MFA defeated, and nothing the user can do ends it.',
  module: 'm41',
  difficulty: 'medium',
  blurb: 'A finance mailbox is forwarding externally and nobody has stolen a password. 45 minutes before the payment run.',
  budgetMinutes: 45,
  secondsPerMinute: 9,
  meter: { label: 'Messages read by the application', unit: 'messages', max: 9000 },

  initial(st) {
    st.rate = 180;
    st.disruption = 0;
    st.evidenceAt = null;
    st.containedAt = null;
    st.grantFound = false;
    st.ruleFound = false;
  },

  opening: [
    {
      kind: 'alert',
      title: 'ALERT — external forwarding rule created, finance mailbox',
      body: '<p>A mailbox rule was created at 08:52 on the shared finance mailbox, forwarding anything matching "invoice" or "bank details" to an external address. The payment run is at 09:40.</p><p>The account shows no failed sign-ins, no impossible travel and a successful phishing-resistant MFA authentication this morning.</p>',
      log: 'severity: HIGH\nrule: exo.inbox_rule.external_forward\nmailbox: finance@\ncreated: 08:52 via Microsoft Graph API\nsignin history: 1 success 08:41, MFA satisfied (FIDO2), no failures 30d'
    }
  ],

  tick(st) {
    if (st.minutes === 20 && !st.grantFound) {
      return {
        kind: 'alert', title: 'The rule is back',
        body: '<p>The forwarding rule you removed has been recreated, from the same API client. Whatever is doing this still holds access, and it is not using a password.</p>',
        log: 'exo: inbox rule recreated 09:1x via Graph API\nclient: same application id as 08:52'
      };
    }
    return null;
  },

  actions: [
    {
      id: 'signin_logs', name: 'Review identity provider sign-in and audit logs', cost: 4, group: 'Investigate',
      run(st) {
        st.flags.add('signin_reviewed');
        return {
          kind: 'good', title: 'No interactive compromise — but a consent event',
          body: '<p>Sign-ins are clean. The audit log, however, records a <b>consent grant</b> at 08:47: the user approved an application called "Finance Reconciliation Sync" requesting <code>Mail.ReadWrite</code>, <code>Mail.Send</code> and <code>offline_access</code>.</p><p>No credential was stolen. No MFA was defeated. The user approved it.</p>',
          log: 'audit 08:47: Consent to application — "Finance Reconciliation Sync"\nscopes: Mail.ReadWrite, Mail.Send, offline_access\npublisher: unverified\nsignin 08:41: success, FIDO2, compliant device'
        };
      }
    },
    {
      id: 'find_grant', name: 'Enumerate OAuth application grants on the tenant', cost: 5, group: 'Investigate',
      run(st) {
        st.grantFound = true;
        st.flags.add('grant_found');
        return {
          kind: 'good', title: 'Grant located — and it is not the only one',
          body: '<p>The application holds a refresh token with mailbox read, write and send permissions, granted by the user and valid until revoked. <b>Two other users consented to the same application on Monday.</b></p>',
          log: 'graph: servicePrincipal "Finance Reconciliation Sync" — 3 user consents\nconsents: finance@ 08:47, a.wijaya 15 Nov, k.budiman 15 Nov\ntoken: refresh token active, offline_access'
        };
      }
    },
    {
      id: 'scope_mailbox', name: 'Pull mailbox audit logs to establish what was read', cost: 6, group: 'Investigate',
      run(st) {
        st.flags.add('scoped');
        return {
          kind: 'alert', title: 'Approximately 6,800 messages accessed',
          body: '<p>Mailbox audit shows bulk read activity by the application since Monday across all three consenting mailboxes, including the supplier bank detail thread. Two messages were <i>sent</i> from the finance mailbox on Tuesday to a supplier contact.</p>',
          log: 'mbx audit: MailItemsAccessed — 6,812 items, client=Graph, app=Finance Reconciliation Sync\nmbx audit: Send — 2 items, 18 Nov, recipient=accounts@supplier-domain\nnote: sent items were deleted from Sent folder'
        };
      }
    },
    {
      id: 'evidence', name: 'Export audit logs and preserve mailbox state', cost: 4, group: 'Investigate',
      run(st) {
        st.flags.add('evidence');
        st.evidenceAt = st.minutes;
        return {
          kind: 'good', title: 'Evidence preserved',
          body: '<p>Unified audit log, mailbox audit and the application\'s consent record exported and hashed. Default retention on some of these is shorter than the investigation will take, so this was the right moment.</p>',
          log: 'export: unified audit log 14-20 Nov\nexport: mailbox audit, 3 mailboxes\nexport: servicePrincipal + consent grant records'
        };
      }
    },

    {
      id: 'reset_password', name: 'Force a password reset on the finance account', cost: 2, group: 'Contain',
      run(st) {
        st.flags.add('password_reset');
        return {
          kind: 'alert', title: 'Password reset — access continues',
          body: '<p>The password is changed and the application is still reading mail at the same rate.</p><p>The refresh token was issued legitimately by the consent grant. It does not depend on the password, and resetting one has no effect on the other.</p>',
          log: 'ad: finance@ password reset, user notified\ngraph: app token still valid — MailItemsAccessed continuing'
        };
      }
    },
    {
      id: 'reenroll_mfa', name: 'Re-enrol the user\'s MFA methods', cost: 3, group: 'Contain',
      run(st) {
        st.flags.add('mfa_reenrolled');
        return {
          kind: 'alert', title: 'MFA re-enrolled — access continues',
          body: '<p>The authenticator is replaced. The application is unaffected, because it never authenticated as the user in the first place — it holds a token the user consented to issue.</p>',
          log: 'ad: FIDO2 credential removed and re-registered\ngraph: app token still valid — MailItemsAccessed continuing'
        };
      }
    },
    {
      id: 'remove_rule', name: 'Delete the forwarding rule', cost: 1, group: 'Contain',
      run(st) {
        st.ruleFound = true;
        st.flags.add('rule_removed');
        st.rate = Math.max(60, st.rate - 60);
        return {
          kind: 'act-entry', title: 'Rule deleted',
          body: '<p>The forwarding rule is gone and outbound copies have stopped. Reading continues, and nothing prevents the rule being recreated by the same client.</p>',
          log: 'exo: inbox rule deleted\nnote: creating client still holds Mail.ReadWrite'
        };
      }
    },
    {
      id: 'revoke_grant', name: 'Revoke the application grant and its refresh tokens', cost: 3, group: 'Contain',
      available: st => st.grantFound,
      run(st) {
        st.flags.add('grant_revoked');
        st.contained = true;
        st.containedAt = st.minutes;
        st.rate = 0;
        return {
          kind: 'good', title: 'Grant revoked — access ended',
          body: '<p>The service principal\'s consents are removed and its refresh tokens revoked across all three mailboxes. Mailbox access stops immediately.</p><p>This is the only action that ends it, and it required finding the grant first.</p>',
          log: 'graph: servicePrincipal consents removed (3 users)\ngraph: refresh tokens revoked\nmbx audit: MailItemsAccessed — 0 in last minute'
        };
      }
    },
    {
      id: 'block_app', name: 'Restrict user consent to verified publishers and low-risk scopes', cost: 4, group: 'Contain',
      run(st) {
        st.flags.add('consent_policy');
        return {
          kind: 'good', title: 'Consent policy tightened',
          body: '<p>Users can no longer grant mailbox-wide permissions to unverified publishers. Requests above the threshold now route to an administrator consent workflow.</p><p>This does not end the current incident. It ends the next one.</p>',
          log: 'policy: user consent restricted — verified publishers, low-risk scopes only\npolicy: admin consent workflow enabled'
        };
      }
    },

    {
      id: 'warn_finance', name: 'Warn the finance team and hold the payment run', cost: 3, group: 'Escalate',
      run(st) {
        st.flags.add('payment_held');
        st.disruption += 3;
        return {
          kind: 'good', title: 'Payment run held',
          body: '<p>The 09:40 run is paused and the team is told to verify any bank detail change by callback to a number already on record — not a number in any email.</p><p>Two messages were sent from this mailbox to a supplier. Holding the run is the control that matters in the next forty minutes.</p>',
          log: 'finance: payment run 09:40 HELD pending verification\nprocess: callback verification to on-record numbers only'
        };
      }
    },
    {
      id: 'notify_others', name: 'Check and notify the other two consenting users', cost: 4, group: 'Escalate',
      available: st => st.grantFound,
      run(st) {
        st.flags.add('others_handled');
        return {
          kind: 'good', title: 'Other mailboxes addressed',
          body: '<p>Both other mailboxes show the same application reading mail since Monday. Their users are informed and their grants are included in the revocation.</p>',
          log: 'graph: a.wijaya, k.budiman — same app, same scopes\nmbx audit: bulk read on both since 15 Nov'
        };
      }
    },
    {
      id: 'legal', name: 'Engage legal and the DPO on notification', cost: 3, group: 'Escalate',
      run(st) {
        st.flags.add('legal_engaged');
        st.escalation = st.minutes;
        return {
          kind: 'good', title: 'Legal and DPO engaged',
          body: '<p>Counsel is engaged. Mailbox contents include supplier banking details and personal data, so the notification assessment starts now rather than after the technical work finishes.</p>',
          log: 'legal: counsel engaged\ndpo: assessment opened — personal data in scope'
        };
      }
    }
  ],

  rubric(st, reason) {
    const axes = [];

    let cScore = 0, cNote;
    if (!st.flags.has('grant_revoked')) { cScore = 0; cNote = 'The grant was never revoked, so the application retained access for the whole window.'; }
    else if (st.containedAt <= 12) { cScore = 20; cNote = `Grant revoked at T+${st.containedAt} min. You found the right control quickly.`; }
    else if (st.containedAt <= 24) { cScore = 14; cNote = `Grant revoked at T+${st.containedAt} min, after some time spent on credential actions that could not have worked.`; }
    else { cScore = 7; cNote = `Grant revoked at T+${st.containedAt} min. Correct in the end, slowly.`; }
    axes.push({ name: 'Containment', score: cScore, max: 20, note: cNote });

    const read = Math.round(st.records);
    let dScore;
    if (read < 1200) dScore = 20; else if (read < 3000) dScore = 15; else if (read < 5000) dScore = 9; else if (read < 7500) dScore = 4; else dScore = 0;
    axes.push({ name: 'Mailbox exposure', score: dScore, max: 20, note: `${read.toLocaleString()} further messages read during the window.` });

    let wScore = 0;
    const wbits = [];
    if (st.flags.has('password_reset')) { wScore += 5; wbits.push('password reset (no effect on a consent grant)'); }
    if (st.flags.has('mfa_reenrolled')) { wScore += 5; wbits.push('MFA re-enrolled (no effect on a consent grant)'); }
    const wrongScore = Math.max(0, 20 - wScore);
    axes.push({
      name: 'Diagnostic accuracy', score: wrongScore, max: 20,
      note: wbits.length ? 'Credential remediation attempted where no credential was compromised: ' + wbits.join('; ') + '.' : 'No wasted credential remediation — you identified that this was not a credential compromise.'
    });

    let sScore = 0;
    const sbits = [];
    if (st.flags.has('scoped')) { sScore += 8; sbits.push('mailbox access scoped from audit logs'); } else sbits.push('exposure never scoped');
    if (st.flags.has('others_handled')) { sScore += 7; sbits.push('other consenting users found and handled'); } else sbits.push('the other two affected mailboxes were missed');
    if (st.flags.has('evidence')) { sScore += 5; sbits.push('audit logs preserved'); } else sbits.push('no logs exported');
    axes.push({ name: 'Scope and evidence', score: Math.min(sScore, 20), max: 20, note: sbits.join('; ') + '.' });

    let eScore = 0;
    const ebits = [];
    if (st.flags.has('payment_held')) { eScore += 9; ebits.push('payment run held'); } else ebits.push('payment run not held — two messages were sent from this mailbox to a supplier');
    if (st.flags.has('legal_engaged')) { eScore += 6; ebits.push('counsel and DPO engaged'); } else ebits.push('notification assessment not started');
    if (st.flags.has('consent_policy')) { eScore += 5; ebits.push('consent policy tightened'); } else ebits.push('consent policy unchanged — the next one succeeds identically');
    axes.push({ name: 'Business and obligations', score: Math.min(eScore, 20), max: 20, note: ebits.join('; ') + '.' });

    const total = axes.reduce((a, x) => a + x.score, 0);
    let grade, verdict;
    if (total >= 85) { grade = 'Exemplary'; verdict = 'Diagnosed correctly, contained with the one action that works, and the business protected.'; }
    else if (total >= 70) { grade = 'Competent'; verdict = 'Contained, with time or scope lost along the way.'; }
    else if (total >= 50) { grade = 'Shaky'; verdict = 'Resolved eventually, after treating it as something it was not.'; }
    else { grade = 'Failed'; verdict = 'The application kept its access and the payment run went ahead.'; }
    if (reason === 'abandoned') verdict = 'Run abandoned. ' + verdict;
    if (reason === 'timeout') verdict = 'Window closed. ' + verdict;

    return { axes, total, max: 100, grade, verdict };
  },

  debrief(st) {
    const got = f => st.flags.has(f);
    return `
<h3>What this scenario was testing</h3>
<p>That <b>not every account compromise is a credential compromise.</b> Here nothing was stolen and nothing was bypassed: the user was shown a genuine consent screen by their real identity provider and approved an application requesting broad mailbox permissions.</p>
<p>The consequence is that every credential remedy fails. A password reset does not revoke a refresh token. Re-enrolling MFA does not revoke a refresh token. Deleting the forwarding rule removes a symptom from a client that can recreate it. <b>Only revoking the application grant ends it</b>, and finding that grant is the whole investigation.</p>
${(got('password_reset') || got('mfa_reenrolled')) && !got('grant_revoked')
  ? '<div class="callout bad"><h4>You treated it as a credential compromise</h4><p>You reset credentials and the access continued, because the access never depended on them. Recognising which kind of compromise you are looking at is what decides whether your first action does anything at all.</p></div>'
  : (got('grant_revoked') ? '<div class="callout"><h4>On containment</h4><p>You found the grant and revoked it, which is the one action that works. Note how little the sign-in logs told you and how much the audit log did.</p></div>' : '')}
${!got('others_handled') ? '<p><b>You missed the other two mailboxes.</b> The same application was consented to by two more users on Monday. An incident scoped to the reported mailbox leaves two live grants behind.</p>' : ''}
${!got('payment_held') ? '<p><b>The payment run was not held.</b> Two messages were sent from this mailbox to a supplier contact and deleted from Sent. Supplier bank detail fraud is the usual objective of this access, and the control is callback verification to a number already on record — not a technical control at all.</p>' : ''}
${!got('consent_policy') ? '<p><b>Consent policy was left unchanged.</b> The next application to ask will be approved the same way, by a user doing something the organisation permits.</p>' : ''}
<h3>Why this one is hard to detect</h3>
<p>Every signal a security team normally relies on is clean. Phishing-resistant MFA succeeded. The device was compliant. There were no failed sign-ins, no unusual location, no malware. The organisation did almost everything right and was still exposed, because the attack targets the one decision the controls hand to the user.</p>
<p>The detections that catch it are specific and low-volume: consent granted to an unverified publisher with broad scopes, and mail rule creation. Both are cheap and both are commonly unmonitored.</p>
<h3>Where to take it next</h3>
<p>Module 5 covers OAuth consent abuse and why grants survive credential remediation. Module 41 covers the containment order in full. Module 27 covers the human side, including the callback verification process that protects the payment run.</p>`;
  }
};

export const scenarios = [dormantKey, thursdayNight, consented];
export function scenarioById(id) { return scenarios.find(s => s.id === id); }
