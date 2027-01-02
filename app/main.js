import { h, clear, toast, pct, sha256hex, mmss, shuffle } from './util.js';
import * as store from './store.js';
import { createQuestion, gradeOne } from './quiz.js';
import { runScenario } from './scenario.js';
import { renderPuzzle } from './puzzle.js';
import { phases, modules, loaders, moduleById } from '../content/catalog.js';

const view = document.getElementById('view');
const crumbs = document.getElementById('crumbs');
const navLinks = document.getElementById('nav-links');
const nav = document.getElementById('nav');
const overlay = document.getElementById('overlay');

let ctfData = null, examData = null, simData = null, puzzleData = null;
const moduleCache = {};

async function loadCtf() { if (!ctfData) ctfData = await import('../content/ctf.js'); return ctfData; }
async function loadExam() { if (!examData) examData = await import('../content/exam-secplus.js'); return examData; }
async function loadSims() { if (!simData) simData = await import('../content/scenarios.js'); return simData; }
async function loadPuzzles() { if (!puzzleData) puzzleData = await import('../content/puzzles.js'); return puzzleData; }
async function loadModule(id) {
  if (!moduleCache[id]) {
    if (!loaders[id]) return null;
    moduleCache[id] = (await loaders[id]()).default;
  }
  return moduleCache[id];
}

/* ---------------- navigation ---------------- */

function renderNav() {
  const s = store.get();
  clear(navLinks);
  phases.forEach(p => {
    const mods = modules.filter(m => m.phase === p.n);
    const done = mods.filter(m => store.moduleState(m.id).done).length;
    const group = h('div', { class: 'nav-group' + (p.n > 1 ? ' collapsed' : '') });
    const head = h('button', { class: 'nav-group-head' },
      h('span', { text: `Phase ${p.n} · ${p.title}` }),
      h('span', { class: 'chev', text: '▾' })
    );
    head.addEventListener('click', () => group.classList.toggle('collapsed'));
    const items = h('div', { class: 'nav-items' });
    mods.forEach(m => {
      const ms = store.moduleState(m.id);
      const unlocked = m.ready && store.isModuleUnlocked(m);
      const cls = ['nav-item'];
      if (ms.done) cls.push('done'); else if (ms.started) cls.push('started');
      if (!m.ready) cls.push('locked');
      const item = h('button', {
        class: cls.join(' '),
        title: m.ready ? m.title : 'Content unavailable',
        onclick: () => { if (m.ready) go(`#/module/${m.id}`); else toast('This module\'s content is unavailable.'); }
      },
        h('span', { class: 'num', text: String(m.n).padStart(2, '0') }),
        h('span', { class: 'dot' }),
        h('span', { text: m.title })
      );
      item.dataset.route = `#/module/${m.id}`;
      items.append(item);
    });
    group.append(head, items);
    navLinks.append(group);
    head.querySelector('span').textContent = `Phase ${p.n} · ${p.title} (${done}/${mods.length})`;
  });

  const extra = h('div', { class: 'nav-group' });
  extra.append(h('div', { class: 'nav-group-head', style: 'cursor:default', text: 'Practice' }));
  [['#/ctf', 'CTF challenges'], ['#/puzzle', 'Puzzle hunts'], ['#/sim', 'Incident simulations'], ['#/exam', 'Exam simulators'], ['#/review', 'Review queue']]
    .forEach(([route, label]) => {
      const b = h('button', { class: 'nav-item', onclick: () => go(route) }, h('span', { class: 'num', text: '›' }), h('span', { text: label }));
      b.dataset.route = route;
      extra.append(b);
    });
  navLinks.append(extra);
  markActive();
}

function markActive() {
  const hash = location.hash || '#/';
  navLinks.querySelectorAll('[data-route]').forEach(el => {
    el.classList.toggle('active', hash.startsWith(el.dataset.route) && el.dataset.route !== '#/');
  });
}

function renderProgress() {
  const s = store.get();
  const done = modules.filter(m => store.moduleState(m.id).done).length;
  document.getElementById('xp-val').textContent = s.xp.toLocaleString();
  document.getElementById('overall-bar').style.width = pct(done, modules.length) + '%';
  document.getElementById('overall-text').textContent = `${done} of ${modules.length} modules`;
}

function go(hash) { if (location.hash === hash) route(); else location.hash = hash; closeNav(); }
function closeNav() { nav.classList.remove('open'); overlay.hidden = true; }

/* ---------------- views ---------------- */

function setCrumbs(...parts) {
  clear(crumbs);
  parts.forEach((p, i) => {
    if (i) crumbs.append(document.createTextNode(' / '));
    crumbs.append(i === parts.length - 1 ? h('b', { text: p }) : document.createTextNode(p));
  });
}

async function viewDashboard() {
  setCrumbs('Cyber Range');
  const s = store.get();
  const done = modules.filter(m => store.moduleState(m.id).done).length;
  const ctf = await loadCtf();
  const solved = ctf.challenges.filter(c => store.ctfState(c.id).solved).length;
  const due = store.dueSrs().length;
  const ready = modules.filter(m => m.ready);
  const next = ready.find(m => !store.moduleState(m.id).done) || null;

  clear(view);
  view.append(h('h1', { text: 'Cyber Range' }));
  view.append(h('p', { class: 'muted', text: 'Fifty-two modules across four phases: fundamentals, offensive security, defensive security and SOC, then AI and cloud. Every module carries lessons, a graded quiz and a hands-on exercise. Capture-the-flag challenges, multi-stage puzzle hunts, incident simulations and a Security+ SY0-801 practice exam sit alongside.' }));

  view.append(h('div', { class: 'grid c3', style: 'margin:1.5rem 0' },
    h('div', { class: 'card tight' }, h('div', { class: 'stat', text: String(s.xp) }), h('div', { class: 'stat-l', text: 'total XP' })),
    h('div', { class: 'card tight' }, h('div', { class: 'stat', text: `${done}/${ready.length}` }), h('div', { class: 'stat-l', text: 'modules cleared' })),
    h('div', { class: 'card tight' }, h('div', { class: 'stat', text: `${solved}/${ctf.challenges.length}` }), h('div', { class: 'stat-l', text: 'flags captured' }))
  ));

  if (next) {
    view.append(h('div', { class: 'callout' },
      h('h4', { text: 'Continue here' }),
      h('p', {}, h('b', { text: `Module ${next.n} — ${next.title}` })),
      h('p', { class: 'muted small', text: next.summary }),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', text: 'Open module', onclick: () => go(`#/module/${next.id}`) }))
    ));
  }
  if (due) {
    view.append(h('div', { class: 'callout warn' },
      h('h4', { text: `${due} question${due > 1 ? 's' : ''} due for review` }),
      h('p', { class: 'small', text: 'Questions you got wrong come back on a spacing schedule. This is the single highest-return ten minutes available to you.' }),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn ghost', text: 'Start review', onclick: () => go('#/review') }))
    ));
  }

  view.append(h('h2', { style: 'margin-top:2rem', text: 'Practice' }));
  view.append(h('div', { class: 'grid c2' },
    tile('Incident simulations', 'Three scenarios with a running clock, a rising consequence meter and no undo.', '#/sim'),
    tile('CTF challenges', 'Sixteen challenges across crypto, web, forensics and recon, solvable in the browser. Hints cost points.', '#/ctf'),
    tile('Puzzle hunts', 'Three layered hunts after Cicada 3301, the Zodiac Z340 and real covert channels. Five gates each, no clock.', '#/puzzle'),
    tile('Exam simulators', 'Security+ SY0-801 practice under exam conditions, drawn from an 80-question bank and scored by domain.', '#/exam'),
    tile('Review queue', 'Spaced repetition over every question you have missed.', '#/review')
  ));

  view.append(h('h2', { style: 'margin-top:2rem', text: 'The rules of this range' }));
  view.append(h('div', { class: 'callout bad' },
    h('h4', { text: 'Targets' }),
    h('p', { class: 'small', text: 'Everything you practise against here is supplied by this site or hosted by you. Scanning, testing or attacking a system you do not own or have written permission to test is a criminal offence in most jurisdictions, including where no damage results. That line is the difference between the job and the charge, and nothing on this site asks you to cross it.' })
  ));
}

function tile(title, body, route, locked) {
  return h('button', {
    class: 'tile' + (locked ? ' locked' : ''),
    onclick: () => { if (locked) toast('Not available.'); else go(route); }
  },
    h('h3', { text: title }),
    h('p', { class: 'muted small', style: 'margin:0', text: body })
  );
}

async function viewModule(id, sub) {
  const meta = moduleById(id);
  if (!meta) return viewDashboard();
  const mod = await loadModule(id);
  if (!mod) {
    setCrumbs(`Phase ${meta.phase}`, meta.title);
    clear(view);
    view.append(h('h1', { text: `${meta.n}. ${meta.title}` }));
    view.append(h('p', { class: 'muted', text: meta.summary }));
    view.append(h('div', { class: 'callout warn' }, h('h4', { text: 'Content did not load' }),
      h('p', { class: 'small', text: 'This module is in the curriculum but its content file could not be loaded. If you are serving the site yourself, check the browser console and that content/' + meta.id + '.js is reachable.' })));
    return;
  }
  if (sub === 'quiz') return viewQuiz(meta, mod);

  setCrumbs(`Phase ${meta.phase}`, `Module ${meta.n}`, meta.title);
  const ms = store.moduleState(id);
  clear(view);
  view.append(h('h1', { text: `${meta.n}. ${mod.title}` }));
  view.append(h('p', { class: 'muted', text: mod.intro }));
  if (meta.certDomains.length) {
    view.append(h('div', { class: 'pills' }, ...meta.certDomains.map(d => h('span', { class: 'pill accent', text: d }))));
  }

  const nav2 = h('div', { class: 'lesson-nav' });
  const body = h('div', { class: 'lesson-body' });
  const tabs = [...mod.lessons.map(l => ({ id: l.id, title: l.title, html: l.html })),
    { id: 'practical', title: mod.practical.title, html: mod.practical.html }];

  let current = tabs[0].id;
  function paint() {
    clear(nav2);
    tabs.forEach(t => {
      const seen = store.moduleState(id).lessonsSeen.includes(t.id);
      const b = h('button', { class: t.id === current ? 'active' : '', onclick: () => { current = t.id; store.markLesson(id, t.id); paint(); view.scrollIntoView({ block: 'start' }); } },
        h('span', { text: t.title }), seen ? h('span', { class: 'tick', text: '✓' }) : null);
      nav2.append(b);
    });
    const t = tabs.find(x => x.id === current);
    clear(body);
    body.append(h('div', { html: t.html }));
    const idx = tabs.findIndex(x => x.id === current);
    const row = h('div', { class: 'btn-row' });
    if (idx > 0) row.append(h('button', { class: 'btn ghost', text: '← ' + tabs[idx - 1].title, onclick: () => { current = tabs[idx - 1].id; store.markLesson(id, current); paint(); } }));
    if (idx < tabs.length - 1) row.append(h('button', { class: 'btn', text: tabs[idx + 1].title + ' →', onclick: () => { current = tabs[idx + 1].id; store.markLesson(id, current); paint(); } }));
    else row.append(h('button', { class: 'btn', text: 'Take the module quiz →', onclick: () => go(`#/module/${id}/quiz`) }));
    body.append(row);
  }
  store.markLesson(id, current);
  paint();
  view.append(nav2, body);

  const qs = h('div', { class: 'card', style: 'margin-top:2rem' },
    h('h3', { text: 'Module quiz' }),
    h('p', { class: 'muted small', text: `${mod.quiz.questions.length} questions. ${mod.quiz.passMark}% to clear the module.` }),
    ms.quizBest !== null ? h('p', { class: 'small' }, h('span', { class: 'pill ' + (ms.quizBest >= mod.quiz.passMark ? 'good' : 'warn'), text: `best ${ms.quizBest}%` }), ' ', h('span', { class: 'muted', text: `${ms.quizAttempts} attempt${ms.quizAttempts === 1 ? '' : 's'}` })) : null,
    h('div', { class: 'btn-row' }, h('button', { class: 'btn', text: ms.quizBest === null ? 'Start quiz' : 'Retake quiz', onclick: () => go(`#/module/${id}/quiz`) }))
  );
  view.append(qs);
}

function viewQuiz(meta, mod) {
  setCrumbs(`Module ${meta.n}`, 'Quiz');
  clear(view);
  view.append(h('h1', { text: `${mod.title} — quiz` }));
  view.append(h('p', { class: 'muted', text: `${mod.quiz.questions.length} questions. ${mod.quiz.passMark}% to clear. Wrong answers go into your review queue.` }));

  const seed = Date.now() % 100000;
  const holder = h('div');
  const items = mod.quiz.questions.map((q, i) => {
    const api = createQuestion(q, { index: i, seed, onChange: updateBtn });
    holder.append(h('div', { class: 'card' }, api.el));
    return api;
  });
  view.append(holder);

  const submit = h('button', { class: 'btn', text: 'Submit answers', disabled: true, onclick: grade });
  const row = h('div', { class: 'btn-row' }, submit, h('button', { class: 'btn ghost', text: 'Back to module', onclick: () => go(`#/module/${meta.id}`) }));
  view.append(row);

  function updateBtn() {
    submit.disabled = !items.every(it => it.getAnswer() !== null);
  }

  function grade() {
    const missed = [];
    let correct = 0;
    items.forEach(it => {
      const ok = gradeOne(it.question, it.getAnswer());
      if (ok) correct++; else missed.push(it.question.id);
      it.reveal();
    });
    const p = pct(correct, items.length);
    const passed = p >= mod.quiz.passMark;
    store.recordQuiz(meta.id, p, passed, missed);
    submit.remove();
    const result = h('div', { class: 'card' },
      h('div', { class: 'score-ring' },
        h('div', { class: 'score-num ' + (passed ? 'pass' : 'fail'), text: p + '%' }),
        h('div', {},
          h('div', { style: 'font-weight:650', text: passed ? 'Module cleared' : `Below the ${mod.quiz.passMark}% pass mark` }),
          h('div', { class: 'muted small', text: `${correct} of ${items.length} correct. ${missed.length ? missed.length + ' added to your review queue.' : 'Nothing to review.'}` })
        )
      ),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', text: passed ? 'Next module' : 'Retake', onclick: () => { if (passed) { const nx = modules.find(m => m.ready && !store.moduleState(m.id).done); go(nx ? `#/module/${nx.id}` : '#/'); } else go(`#/module/${meta.id}/quiz`); } }),
        h('button', { class: 'btn ghost', text: 'Back to module', onclick: () => go(`#/module/${meta.id}`) })
      )
    );
    view.insertBefore(result, holder);
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderNav(); renderProgress();
  }
}

/* ---------------- CTF ---------------- */

async function viewCtfList() {
  setCrumbs('CTF challenges');
  const { challenges } = await loadCtf();
  clear(view);
  view.append(h('h1', { text: 'Capture the flag' }));
  view.append(h('p', { class: 'muted', text: 'Every flag is FLAG{...}. Hints cost 20% of the challenge value each. Everything here is solvable in your browser with no tools beyond a text editor and a console, and each challenge names the module it draws on.' }));
  const total = challenges.reduce((a, c) => a + c.points, 0);
  const earned = challenges.reduce((a, c) => a + store.ctfState(c.id).points, 0);
  view.append(h('p', { class: 'small' }, h('span', { class: 'pill accent', text: `${earned} / ${total} points` })));

  const grid = h('div', { class: 'grid c2' });
  challenges.forEach(c => {
    const cs = store.ctfState(c.id);
    grid.append(h('button', { class: 'tile', onclick: () => go(`#/ctf/${c.id}`) },
      h('div', { style: 'display:flex;align-items:baseline;gap:8px' },
        h('h3', { style: 'margin:0', text: c.title }),
        cs.solved ? h('span', { class: 'pill good', text: `✓ ${cs.points}` }) : null
      ),
      h('div', { class: 'pills' },
        h('span', { class: 'pill', text: c.category }),
        h('span', { class: 'pill', text: c.difficulty }),
        h('span', { class: 'pill accent', text: c.points + ' pts' })
      ),
      h('p', { class: 'muted small', style: 'margin:0', text: c.prompt.slice(0, 110) + (c.prompt.length > 110 ? '…' : '') })
    ));
  });
  view.append(grid);
}

async function viewChallenge(cid) {
  const { challenges } = await loadCtf();
  const c = challenges.find(x => x.id === cid);
  if (!c) return viewCtfList();
  setCrumbs('CTF', c.title);
  const cs = store.ctfState(c.id);
  clear(view);

  view.append(h('div', { class: 'chal-head' },
    h('div', {},
      h('h1', { style: 'margin-bottom:.2em', text: c.title }),
      h('div', { class: 'pills' },
        h('span', { class: 'pill', text: c.category }),
        h('span', { class: 'pill', text: c.difficulty }),
        cs.solved ? h('span', { class: 'pill good', text: `solved · ${cs.points} pts` }) : null
      )
    ),
    h('div', { class: 'pts', text: c.points })
  ));
  view.append(h('p', { text: c.prompt }));

  (c.artifacts || []).forEach(a => {
    view.append(h('div', { class: 'artifact-box' },
      h('div', { class: 'ab-head', text: a.name }),
      h('pre', {}, h('code', { text: a.body }))
    ));
  });

  if (c.interactive === 'cookie') view.append(cookieWidget(c));

  // hints
  if (c.hints && c.hints.length) {
    view.append(h('h3', { style: 'margin-top:1.5rem', text: 'Hints' }));
    c.hints.forEach((hint, i) => {
      const used = store.ctfState(c.id).hintsUsed.includes(i);
      const box = h('div', { class: 'hint' + (used ? ' open' : '') });
      if (used) {
        box.append(h('div', { class: 'small', text: hint.text }));
      } else {
        box.append(h('div', { style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap' },
          h('span', { class: 'muted small', text: `Hint ${i + 1}` }),
          h('button', {
            class: 'btn ghost small', text: `Reveal (−${hint.cost} pts)`,
            onclick: () => { store.useHint(c.id, i, hint.cost); viewChallenge(cid); }
          })
        ));
      }
      view.append(box);
    });
  }

  // flag submission
  const input = h('input', { class: 'flag-in', placeholder: 'FLAG{...}', autocomplete: 'off', spellcheck: 'false', value: cs.solved ? 'captured' : '' });
  if (cs.solved) input.disabled = true;
  const msg = h('div', { class: 'flag-msg' });
  const btn = h('button', { class: 'btn', text: cs.solved ? 'Captured' : 'Submit flag', disabled: cs.solved });

  async function check() {
    const val = input.value.trim();
    if (!val) return;
    const hash = await sha256hex(val);
    if (hash === c.flagHash) {
      store.solveCtf(c.id, c.points);
      msg.className = 'flag-msg ok';
      msg.textContent = `Correct. +${store.ctfState(c.id).points} points.`;
      input.disabled = true; btn.disabled = true; btn.textContent = 'Captured';
      toast('Flag captured');
      renderProgress();
    } else {
      msg.className = 'flag-msg no';
      msg.textContent = 'Not that one. Check whitespace, case, and the exact format.';
    }
  }
  btn.addEventListener('click', check);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

  view.append(h('div', { class: 'flag-row' }, input, btn));
  view.append(msg);
  view.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn ghost', text: 'All challenges', onclick: () => go('#/ctf') })));
}

function cookieWidget(c) {
  const box = h('div', { class: 'card' });
  box.append(h('h3', { text: 'portal.example — session' }));
  box.append(h('p', { class: 'small muted', text: 'You are signed in as guest. The server reads your role from this value on every request and does not verify it against anything.' }));
  box.append(h('div', { class: 'artifact-box' },
    h('div', { class: 'ab-head', text: 'Cookie: session=' }),
    h('pre', {}, h('code', { text: c.cookie }))
  ));
  const inp = h('input', { class: 'flag-in', value: c.cookie, spellcheck: 'false', autocomplete: 'off' });
  const out = h('div', { class: 'flag-msg', style: 'margin-top:.8rem' });
  const send = h('button', {
    class: 'btn', text: 'Send request',
    onclick: () => {
      let parsed;
      try { parsed = JSON.parse(atob(inp.value.trim())); }
      catch (_) { out.className = 'flag-msg no'; out.textContent = '400 Bad Request — session value is not valid base64 JSON.'; return; }
      if (parsed && parsed.role === 'admin') {
        out.className = 'flag-msg ok';
        out.textContent = '200 OK — welcome, admin. Admin note: FLAG{never_trust_the_client}';
      } else {
        out.className = 'flag-msg no';
        out.textContent = `403 Forbidden — role "${String(parsed && parsed.role)}" may not view this page.`;
      }
    }
  });
  box.append(h('p', { class: 'small', style: 'margin-top:1rem', text: 'Edit the value and send it back:' }));
  box.append(h('div', { class: 'flag-row' }, inp, send));
  box.append(out);
  return box;
}

/* ---------------- exam ---------------- */

async function viewExamList() {
  setCrumbs('Exam simulators');
  const { exam } = await loadExam();
  const history = store.get().exams[exam.id] || [];
  clear(view);
  view.append(h('h1', { text: 'Exam simulators' }));
  view.append(h('p', { class: 'muted', text: exam.note }));
  view.append(h('div', { class: 'card' },
    h('h3', { text: exam.name }),
    h('p', { class: 'small muted', text: `${exam.questionCount} questions · ${exam.minutes} minutes · pass at ${exam.passScaled} on a 100-900 scale` }),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', { text: 'Domain' }), h('th', { text: 'Weight' }))),
      h('tbody', {}, ...exam.domains.map(d => h('tr', {}, h('td', { text: `${d.id} ${d.name}` }), h('td', { class: 'mono', text: d.weight + '%' }))))),
    history.length ? h('p', { class: 'small' }, h('span', { class: 'pill ' + (history.some(r => r.passed) ? 'good' : 'warn'), text: `best ${Math.max(...history.map(r => r.scaled))}` }), ' ', h('span', { class: 'muted', text: `${history.length} attempt${history.length === 1 ? '' : 's'}` })) : null,
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn', text: 'Start timed exam', onclick: () => go('#/exam/run/timed') }),
      h('button', { class: 'btn ghost', text: 'Practice mode, untimed', onclick: () => go('#/exam/run/practice') })
    )
  ));
  view.append(h('div', { class: 'callout warn' },
    h('h4', { text: 'Before you book anything' }),
    h('p', { class: 'small', text: 'SY0-801 launched on 17 November 2026 and is the version to study. SY0-701 remains bookable in English until 11 June 2027 but its blueprint is superseded. CySA+ CS0-003 retired in English on 22 December 2026; CS0-004 is the only current version. Verify against CompTIA directly before paying for anything.' })
  ));
}

/* Draw a question set that follows the blueprint's domain weights, so each
   attempt is a different sample of the bank rather than the whole of it. */
function sampleByDomain(questions, exam, seed) {
  const total = exam.questionCount || questions.length;
  const byDomain = {};
  questions.forEach(q => { (byDomain[q.domain] = byDomain[q.domain] || []).push(q); });

  const picked = [];
  const quotas = exam.domains.map(d => {
    const pool = byDomain[d.id] || [];
    return { id: d.id, pool: shuffle(pool, seed + d.id.charCodeAt(1)), want: Math.round(total * (d.weight / 100)) };
  });

  quotas.forEach(q => { picked.push(...q.pool.slice(0, Math.min(q.want, q.pool.length))); });

  // Rounding and small pools can leave the set short or long; top up from
  // whatever remains and then trim, so the count always matches the blueprint.
  if (picked.length < total) {
    const chosen = new Set(picked.map(q => q.id));
    const rest = shuffle(questions.filter(q => !chosen.has(q.id)), seed + 17);
    picked.push(...rest.slice(0, total - picked.length));
  }
  return shuffle(picked.slice(0, total), seed + 29);
}

async function viewExamRun(mode) {
  const { exam, questions } = await loadExam();
  setCrumbs('Exam', exam.name, mode === 'timed' ? 'timed' : 'practice');
  const timed = mode === 'timed';
  const seed = Date.now() % 100000;
  const picked = sampleByDomain(questions, exam, seed);
  clear(view);
  view.classList.add('wide');

  let idx = 0;
  const answers = new Array(picked.length).fill(null);
  const flagged = new Set();
  let remaining = exam.minutes * 60;
  let timer = null;

  const clockEl = h('span', { class: 'exam-clock', text: timed ? mmss(remaining) : '—' });
  const counter = h('span', { class: 'muted small' });
  const bar = h('div', { class: 'exam-bar' },
    h('span', { class: 'tiny faint mono', text: timed ? 'TIME LEFT' : 'PRACTICE' }),
    clockEl, counter,
    h('button', { class: 'btn ghost small', style: 'margin-left:auto', text: 'Flag', onclick: () => { flagged.has(idx) ? flagged.delete(idx) : flagged.add(idx); paintMap(); } }),
    h('button', { class: 'btn small', text: 'Finish', onclick: () => finish() })
  );
  const mapEl = h('div', { class: 'qmap' });
  const qHolder = h('div');
  const navRow = h('div', { class: 'btn-row' },
    h('button', { class: 'btn ghost', text: '← Previous', onclick: () => { if (idx > 0) { idx--; paintQ(); } } }),
    h('button', { class: 'btn', text: 'Next →', onclick: () => { if (idx < picked.length - 1) { idx++; paintQ(); } else finish(); } })
  );
  view.append(bar, mapEl, qHolder, navRow);

  function paintMap() {
    clear(mapEl);
    picked.forEach((_, i) => {
      const cls = ['', answers[i] !== null ? 'answered' : '', flagged.has(i) ? 'flagged' : '', i === idx ? 'current' : ''].filter(Boolean).join(' ');
      mapEl.append(h('button', { class: cls, text: String(i + 1), onclick: () => { idx = i; paintQ(); } }));
    });
    counter.textContent = `${answers.filter(a => a !== null).length} of ${picked.length} answered`;
  }

  let api = null;
  function paintQ() {
    clear(qHolder);
    const q = picked[idx];
    api = createQuestion(q, { index: idx, seed, onChange: () => { answers[idx] = api.getAnswer(); paintMap(); } });
    if (answers[idx] !== null) api.setAnswer(answers[idx]);
    qHolder.append(h('div', { class: 'card' },
      h('div', { class: 'pills' }, h('span', { class: 'pill', text: q.domain })),
      api.el
    ));
    paintMap();
  }

  if (timed) {
    timer = setInterval(() => {
      remaining--;
      clockEl.textContent = mmss(remaining);
      clockEl.classList.toggle('low', remaining <= 300);
      if (remaining <= 0) finish();
    }, 1000);
  }

  function finish() {
    if (timer) clearInterval(timer);
    const byDomain = {};
    const missed = [];
    let correct = 0;
    picked.forEach((q, i) => {
      const ok = gradeOne(q, answers[i]);
      byDomain[q.domain] = byDomain[q.domain] || { right: 0, total: 0 };
      byDomain[q.domain].total++;
      if (ok) { correct++; byDomain[q.domain].right++; } else missed.push(q.id);
    });
    const p = pct(correct, picked.length);
    // scaled: linear map of raw % onto 100-900, pass 750 ~ 83% raw
    const scaled = Math.round(100 + (p / 100) * 800);
    const passed = scaled >= exam.passScaled;
    store.recordQuiz('__exam__', p, false, missed);
    store.recordExam(exam.id, { score: p, scaled, passed, at: Date.now(), byDomain, mode });

    clear(view);
    view.append(h('h1', { text: 'Exam result' }));
    view.append(h('div', { class: 'score-ring' },
      h('div', { class: 'score-num ' + (passed ? 'pass' : 'fail'), text: String(scaled) }),
      h('div', {},
        h('div', { style: 'font-weight:650', text: passed ? 'Pass' : 'Below the pass mark' }),
        h('div', { class: 'muted small', text: `${correct} of ${picked.length} correct (${p}%) · pass is ${exam.passScaled}` })
      )
    ));
    const tb = h('tbody');
    exam.domains.forEach(d => {
      const r = byDomain[d.id] || { right: 0, total: 0 };
      const dp = pct(r.right, r.total);
      tb.append(h('tr', {},
        h('td', { text: `${d.id} ${d.name}` }),
        h('td', { class: 'mono', text: `${r.right}/${r.total}` }),
        h('td', {}, h('span', { class: 'pill ' + (dp >= 80 ? 'good' : dp >= 60 ? 'warn' : 'bad'), text: dp + '%' }))
      ));
    });
    view.append(h('table', {}, h('thead', {}, h('tr', {}, h('th', { text: 'Domain' }), h('th', { text: 'Raw' }), h('th', { text: 'Rate' }))), tb));
    view.append(h('p', { class: 'muted small', text: 'The scaled score is a linear approximation, not CompTIA\'s scoring model. Treat the per-domain rates as the signal and the number as a rough guide.' }));

    view.append(h('h2', { style: 'margin-top:2rem', text: 'Review every question' }));
    picked.forEach((q, i) => {
      const a = createQuestion(q, { index: i, seed });
      if (answers[i] !== null) a.setAnswer(answers[i]);
      a.reveal();
      view.append(h('div', { class: 'card' }, h('div', { class: 'pills' }, h('span', { class: 'pill', text: q.domain })), a.el));
    });
    view.append(h('div', { class: 'btn-row' },
      h('button', { class: 'btn', text: 'Back to simulators', onclick: () => go('#/exam') })
    ));
    window.scrollTo(0, 0);
    renderProgress();
  }

  paintQ();
}

/* ---------------- puzzle hunts ---------------- */

async function viewPuzzleList() {
  setCrumbs('Puzzle hunts');
  const { puzzles } = await loadPuzzles();
  clear(view);
  view.append(h('h1', { text: 'Puzzle hunts' }));
  view.append(h('p', { class: 'muted', text: 'Layered puzzles in the tradition of Cicada 3301: each gate hands you the key to the next, and you cannot see how deep it goes until you are in it. No clock, no consequence meter — the only pressure here is that nothing tells you which technique a gate wants. Each hint costs the points printed on its button, and a gate never drops below 30% of its value.' }));

  puzzles.forEach(p => {
    const st = store.puzzleState(p.id);
    const solved = p.stages.filter(s => (st.stages[s.id] || {}).solved).length;
    const earned = p.stages.reduce((a, s) => a + ((st.stages[s.id] || {}).points || 0), 0);
    const total = p.stages.reduce((a, s) => a + s.points, 0);
    view.append(h('div', { class: 'card' },
      h('h3', { text: p.title }),
      h('div', { class: 'pills' },
        h('span', { class: 'pill', text: p.kind }),
        h('span', { class: 'pill', text: p.difficulty }),
        h('span', { class: 'pill', text: `~${p.estMinutes} min` }),
        h('span', { class: 'pill ' + (st.done ? 'good' : 'accent'), text: `${solved}/${p.stages.length} gates` }),
        earned ? h('span', { class: 'pill', text: `${earned}/${total} pts` }) : null
      ),
      h('p', { text: p.blurb }),
      h('p', { class: 'muted small', text: p.caseRef }),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', text: st.done ? 'Review it' : (solved ? 'Continue' : 'Begin'), onclick: () => go(`#/puzzle/${p.id}`) })
      )
    ));
  });

  view.append(h('div', { class: 'callout' },
    h('h4', { text: 'How these differ from the CTF challenges' }),
    h('p', { class: 'small', text: 'A CTF challenge is one artefact and one flag: you know what you are looking at. A hunt hides its own depth. Every gate here is a different technique from the gate before it, and the last gate of each hunt is not a cipher at all — it asks what the evidence actually supports, which is the part that decides whether the rest of the work was worth anything.' })
  ));
}

async function viewPuzzle(pid) {
  const { puzzleById } = await loadPuzzles();
  const p = puzzleById(pid);
  if (!p) return viewPuzzleList();
  setCrumbs('Puzzle hunts', p.title);
  clear(view);

  const host = h('div');
  view.append(host);

  /* Which gates are expanded is view state, not progress, so it lives here and
     is thrown away on navigation. It opens on the first unsolved gate; after a
     solve the solved gate stays open — its explanation is the point of having
     solved it — and the gate it just unlocked opens beside it. */
  const firstUnsolved = () => {
    const st = store.puzzleState(p.id);
    const s2 = p.stages.find(x => !(st.stages[x.id] || {}).solved);
    return s2 ? s2.id : p.stages[p.stages.length - 1].id;
  };
  const openIds = new Set([firstUnsolved()]);

  function paint() {
    renderPuzzle(p, host, {
      state: store.puzzleState(p.id),
      openIds,
      onSolved: (sid, pts) => {
        const wasDone = store.puzzleState(p.id).done;
        store.solvePuzzleStage(p.id, sid, pts, p.stages.length);
        renderProgress();
        const st = store.puzzleState(p.id);
        toast(st.done && !wasDone ? 'Hunt complete' : `Gate solved · +${(st.stages[sid] || {}).points} points`);
        openIds.add(sid);
        const i = p.stages.findIndex(x => x.id === sid);
        if (p.stages[i + 1]) openIds.add(p.stages[i + 1].id);
        paint();
      },
      onHint: (sid, i, cost) => { store.usePuzzleHint(p.id, sid, i, cost); openIds.add(sid); paint(); },
      onBack: () => go('#/puzzle')
    });
  }
  paint();
}

/* ---------------- simulations ---------------- */

async function viewSimList() {
  setCrumbs('Incident simulations');
  const { scenarios } = await loadSims();
  clear(view);
  view.append(h('h1', { text: 'Incident simulations' }));
  view.append(h('p', { class: 'muted', text: 'A clock that runs whether you act or not, a consequence meter that keeps climbing, and no undo. Scored on five axes, including the disruption you cause yourself.' }));
  scenarios.forEach(s => {
    const runs = store.get().scenarios[s.id] || [];
    const best = runs.length ? Math.max(...runs.map(r => r.total)) : null;
    view.append(h('div', { class: 'card' },
      h('h3', { text: s.title }),
      h('div', { class: 'pills' },
        h('span', { class: 'pill', text: s.difficulty }),
        h('span', { class: 'pill', text: `${s.budgetMinutes} min` }),
        best !== null ? h('span', { class: 'pill ' + (best >= 70 ? 'good' : 'warn'), text: `best ${best}/100` }) : null
      ),
      h('p', { text: s.blurb }),
      h('p', { class: 'muted small', text: s.caseRef }),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', text: runs.length ? 'Run again' : 'Begin', onclick: () => startSim(s) }))
    ));
  });
  view.append(h('div', { class: 'callout warn' },
    h('h4', { text: 'One thing to know before you start' }),
    h('p', { class: 'small', text: 'The simulated clock advances by itself, roughly one minute every eight seconds, on top of what each action costs. Reading the whole action list before doing anything is itself a decision, and it is scored.' })
  ));
}

let stopSim = null;

/* A simulation renders over the whole page, so it must be torn down when the
   user navigates away — otherwise its panel stays attached to the body and
   covers whatever they navigated to. */
function endSim() {
  if (stopSim) { const fn = stopSim; stopSim = null; fn(); }
}

async function startSim(s) {
  endSim();
  stopSim = runScenario(s, document.body, (report, again) => {
    stopSim = null;
    store.recordScenario(s.id, report);
    renderProgress();
    if (again) startSim(s); else viewSimList();
  });
}

/* ---------------- review ---------------- */

async function viewReview() {
  setCrumbs('Review queue');
  clear(view);
  const dueIds = store.dueSrs();
  view.append(h('h1', { text: 'Review queue' }));
  if (!dueIds.length) {
    view.append(h('p', { class: 'muted', text: 'Nothing due. Questions you get wrong in a module quiz or an exam come back here after a day, then at widening intervals until you have them.' }));
    view.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn ghost', text: 'Back', onclick: () => go('#/') })));
    return;
  }
  // gather question objects from every loaded source
  const pool = [];
  for (const id of Object.keys(loaders)) {
    const m = await loadModule(id);
    if (m) pool.push(...m.quiz.questions);
  }
  const { questions } = await loadExam();
  pool.push(...questions);
  const due = pool.filter(q => dueIds.includes(q.id));
  if (!due.length) {
    view.append(h('p', { class: 'muted', text: 'Your queue references questions from content not in this release. They will return when those modules ship.' }));
    return;
  }

  view.append(h('p', { class: 'muted', text: `${due.length} question${due.length > 1 ? 's' : ''} due. Get one right and it moves further out; get it wrong and it comes back tomorrow.` }));
  let i = 0;
  const holder = h('div');
  view.append(holder);

  function next() {
    clear(holder);
    if (i >= due.length) {
      holder.append(h('div', { class: 'card' },
        h('h3', { text: 'Queue clear' }),
        h('p', { class: 'muted small', text: 'Come back tomorrow for the next interval.' }),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn', text: 'Back to dashboard', onclick: () => go('#/') }))));
      renderProgress();
      return;
    }
    const q = due[i];
    const api = createQuestion(q, { index: i, seed: Date.now() % 1000, onChange: () => { check.disabled = api.getAnswer() === null; } });
    const check = h('button', { class: 'btn', text: 'Check', disabled: true });
    check.addEventListener('click', () => {
      const ok = gradeOne(q, api.getAnswer());
      api.reveal();
      if (ok) store.recordSrsPass(q.id); else store.recordQuiz('__review__', 0, false, [q.id]);
      check.remove();
      holder.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn', text: i < due.length - 1 ? 'Next question' : 'Finish', onclick: () => { i++; next(); } })));
    });
    holder.append(h('div', { class: 'card' }, api.el, h('div', { class: 'btn-row' }, check)));
  }
  next();
}

/* ---------------- router ---------------- */

function route() {
  if (!/^#\/sim/.test(location.hash || '')) endSim();
  view.classList.remove('wide');
  window.scrollTo(0, 0);
  const parts = (location.hash || '#/').replace(/^#\//, '').split('/').filter(Boolean);
  markActive();
  if (!parts.length) return viewDashboard();
  switch (parts[0]) {
    case 'module': return viewModule(parts[1], parts[2]);
    case 'ctf': return parts[1] ? viewChallenge(parts[1]) : viewCtfList();
    case 'exam': return parts[1] === 'run' ? viewExamRun(parts[2]) : viewExamList();
    case 'puzzle': return parts[1] ? viewPuzzle(parts[1]) : viewPuzzleList();
    case 'sim': return viewSimList();
    case 'review': return viewReview();
    default: return viewDashboard();
  }
}

/* ---------------- boot ---------------- */

function applyTheme(t) {
  document.documentElement.dataset.theme = t;
}

document.getElementById('btn-theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next); store.setTheme(next);
});
document.getElementById('nav-open').addEventListener('click', () => { nav.classList.add('open'); overlay.hidden = false; });
document.getElementById('nav-close').addEventListener('click', closeNav);
overlay.addEventListener('click', closeNav);

document.getElementById('btn-export').addEventListener('click', () => {
  const blob = new Blob([store.exportJson()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'cyber-range-progress.json';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Progress exported');
});

const fileInput = document.getElementById('file-input');
document.getElementById('btn-import').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async () => {
  const f = fileInput.files && fileInput.files[0];
  if (!f) return;
  try {
    store.importJson(await f.text());
    toast('Progress imported');
    renderNav(); renderProgress(); route();
  } catch (e) {
    toast('Could not read that file');
  }
  fileInput.value = '';
});

window.addEventListener('hashchange', route);
store.subscribe(() => { renderProgress(); });

(function boot() {
  // Paint from the local copy at once. The durable store reconciles afterwards.
  store.initLocal();
  applyTheme(store.get().settings.theme || 'dark');
  document.getElementById('boot').hidden = true;
  document.getElementById('shell').hidden = false;
  renderNav();
  renderProgress();
  route();

  store.initRemote(label => {
    const el = document.getElementById('sync-state');
    if (el) el.textContent = label === 'synced' ? 'synced to your account' : 'saved in this browser only';
    if (label === 'synced') { renderNav(); renderProgress(); }
  });
})();
