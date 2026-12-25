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

export const scenarios = [dormantKey];
export function scenarioById(id) { return scenarios.find(s => s.id === id); }
