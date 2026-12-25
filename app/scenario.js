import { h, clear, hhmm } from './util.js';

/* A scenario module supplies:
   {id, title, caseRef, brief, budgetMinutes, secondsPerMinute,
    meter:{label,unit,max}, initial(st), actions:[{id,name,cost,group,available(st),run(st)}],
    rubric(st) -> {axes:[{name,score,max,note}], total, max, grade, verdict},
    debrief(st) -> html}
*/

export function runScenario(scenario, host, onFinish) {
  const st = {
    minutes: 0,
    budget: scenario.budgetMinutes,
    flags: new Set(),
    records: 0,
    rate: 0,
    disruption: 0,
    evidence: 0,
    escalation: 0,
    contained: false,
    containedAt: null,
    used: new Set(),
    feed: [],
    over: false
  };
  scenario.initial(st);

  const sim = h('div', { class: 'sim' });
  const clockEl = h('div', { class: 'sim-clock' });
  const meterFill = h('div', { class: 'bar-fill' });
  const meterNum = h('span', { class: 'mono' });
  const meterCap = h('span', { class: 'mono faint' });
  const feedEl = h('div', { class: 'sim-feed' });
  const actionsEl = h('div', { class: 'sim-actions' });

  const head = h('div', { class: 'sim-head' },
    h('div', {},
      h('div', { class: 'tiny faint mono', text: 'TIME ELAPSED / BUDGET' }),
      clockEl
    ),
    h('div', { class: 'sim-meter' },
      h('div', { class: 'sim-meter-label' }, h('span', { text: scenario.meter.label }), meterNum),
      h('div', { class: 'bar' }, meterFill),
      h('div', { class: 'tiny faint', style: 'margin-top:4px' }, meterCap)
    ),
    h('button', { class: 'btn ghost small', text: 'Abandon run', onclick: () => finish('abandoned') })
  );

  sim.append(head, h('div', { class: 'sim-body' }, feedEl, actionsEl));
  host.append(sim);

  function paintClock() {
    const left = st.budget - st.minutes;
    clockEl.textContent = `${hhmm(st.minutes)} / ${hhmm(st.budget)}`;
    clockEl.classList.toggle('urgent', left <= 12);
  }

  function paintMeter() {
    const p = Math.min(100, (st.records / scenario.meter.max) * 100);
    meterFill.style.width = p + '%';
    meterNum.textContent = `${Math.round(st.records).toLocaleString()} ${scenario.meter.unit}`;
    meterCap.textContent = st.contained
      ? 'contained — no further loss'
      : `rising at ${Math.round(st.rate).toLocaleString()} ${scenario.meter.unit}/min`;
  }

  function entry(e) {
    st.feed.push(e);
    const node = h('div', { class: 'entry ' + (e.kind || 'act-entry') },
      h('div', { class: 't', text: `T+${hhmm(st.minutes)}` }),
      h('h4', { text: e.title }),
      e.body ? h('div', { html: e.body }) : null,
      e.log ? h('div', { class: 'log', text: e.log }) : null
    );
    feedEl.append(node);
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  function advance(mins) {
    for (let i = 0; i < mins; i++) {
      if (st.over) return;
      st.minutes += 1;
      if (scenario.tick) {
        const ev = scenario.tick(st);
        if (ev) entry(ev);
      }
      if (!st.contained) st.records = Math.min(scenario.meter.max, st.records + st.rate);
      if (st.minutes >= st.budget) { finish('timeout'); return; }
    }
    paintClock(); paintMeter();
  }

  // Real-time pressure: the clock drips whether or not you act.
  const dripMs = (scenario.secondsPerMinute || 8) * 1000;
  const drip = setInterval(() => { if (!st.over) advance(1); }, dripMs);

  function paintActions() {
    clear(actionsEl);
    const groups = {};
    scenario.actions.forEach(a => { (groups[a.group || 'Actions'] = groups[a.group || 'Actions'] || []).push(a); });
    Object.entries(groups).forEach(([name, list]) => {
      actionsEl.append(h('h4', { text: name }));
      list.forEach(a => {
        const used = st.used.has(a.id) && !a.repeatable;
        const avail = a.available ? a.available(st) : true;
        const btn = h('button', {
          class: 'act' + (used ? ' used' : ''),
          disabled: used || !avail || st.over,
          onclick: () => doAction(a)
        },
          h('span', { class: 'act-name', text: a.name }),
          h('span', { class: 'act-cost', text: `${a.cost} min${used ? ' · done' : ''}` })
        );
        actionsEl.append(btn);
      });
    });
  }

  function doAction(a) {
    if (st.over) return;
    st.used.add(a.id);
    advance(a.cost);
    if (st.over) return;
    const res = a.run(st) || {};
    if (res.title) entry(res);
    paintClock(); paintMeter(); paintActions();
    if (st.resolved) finish('resolved');
  }

  function finish(reason) {
    if (st.over) return;
    st.over = true;
    clearInterval(drip);
    const report = scenario.rubric(st, reason);
    paintActions();
    clear(actionsEl);
    actionsEl.append(h('h4', { text: 'Run complete' }));

    const panel = h('div', { class: 'view', style: 'padding-top:8px' });
    panel.append(h('h2', { text: 'After-action review' }));
    panel.append(h('div', { class: 'score-ring' },
      h('div', { class: 'score-num ' + (report.total >= report.max * 0.7 ? 'pass' : 'fail'), text: `${report.total}/${report.max}` }),
      h('div', {},
        h('div', { style: 'font-weight:650', text: report.grade }),
        h('div', { class: 'muted small', text: report.verdict })
      )
    ));

    const tbl = h('table', {}, h('thead', {}, h('tr', {},
      h('th', { text: 'Axis' }), h('th', { text: 'Score' }), h('th', { text: 'What happened' })
    )));
    const tb = h('tbody');
    report.axes.forEach(ax => {
      tb.append(h('tr', {},
        h('td', { text: ax.name }),
        h('td', { class: 'mono', text: `${ax.score}/${ax.max}` }),
        h('td', { class: 'small', text: ax.note })
      ));
    });
    tbl.append(tb);
    panel.append(tbl);
    panel.append(h('div', { html: scenario.debrief(st) }));
    panel.append(h('div', { class: 'btn-row' },
      h('button', { class: 'btn', text: 'Run it again', onclick: () => { sim.remove(); onFinish(report, true); } }),
      h('button', { class: 'btn ghost', text: 'Back to scenarios', onclick: () => { sim.remove(); onFinish(report, false); } })
    ));

    feedEl.append(h('hr'));
    feedEl.append(panel);
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  // opening state
  (scenario.opening || []).forEach(e => entry(e));
  paintClock(); paintMeter(); paintActions();

  return () => { clearInterval(drip); sim.remove(); };
}
