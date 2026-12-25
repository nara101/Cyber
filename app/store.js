// Progress store: localStorage is the instant, always-available layer.
// The artifact db, when it resolves, is the durable cross-device layer.
// Reconciliation is last-write-wins on updatedAt.

const LS_KEY = 'cyberrange.progress.v1';
const DOC_PATH = 'data/progress';

const EMPTY = () => ({
  version: 1,
  updatedAt: 0,
  xp: 0,
  modules: {},     // id -> {started, lessonsSeen:[], quizBest, quizAttempts, done}
  ctf: {},         // id -> {solved, hintsUsed:[], points, solvedAt}
  exams: {},       // id -> [{score, scaled, passed, at, byDomain}]
  scenarios: {},   // id -> [{at, axes, grade, totals}]
  srs: {},         // questionId -> {due, interval, lapses}
  settings: { theme: 'dark' }
});

let state = EMPTY();
let db = null;
let dbReady = false;
const listeners = new Set();
let saveTimer = null;

function readLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return { ...EMPTY(), ...parsed };
  } catch (_) { /* storage blocked or corrupt — fall through */ }
  return null;
}

function writeLocal() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {}
}

function emit() { listeners.forEach(fn => { try { fn(state); } catch (_) {} }); }

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function get() { return state; }

export function mutate(fn) {
  fn(state);
  state.updatedAt = Date.now();
  writeLocal();
  emit();
  queueRemote();
}

function queueRemote() {
  if (!dbReady || !db) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try { await db.doc(DOC_PATH).set(JSON.parse(JSON.stringify(state))); }
    catch (_) { /* offline or refused: local copy still holds */ }
  }, 900);
}

/** Synchronous: read the local copy so the UI can render immediately. */
export function initLocal() {
  state = readLocal() || EMPTY();
  emit();
  return state;
}

/** Background: reconcile with the durable store. Never block first paint on this. */
export async function initRemote(onSyncState) {
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; onSyncState('local only'); }, 10000);

  try {
    db = await (window.claude && window.claude.use ? window.claude.use('db') : Promise.resolve(null));
  } catch (_) { db = null; }

  if (!db) { clearTimeout(timer); if (!timedOut) onSyncState('local only'); return; }

  try {
    const snap = await db.doc(DOC_PATH).get();
    if (snap && snap.exists) {
      const remote = snap.data();
      const stale = snap.metadata && snap.metadata.fromCache;
      if (remote && typeof remote.updatedAt === 'number' && remote.updatedAt > (state.updatedAt || 0) && !stale) {
        state = { ...EMPTY(), ...remote };
        writeLocal();
        emit();
      }
    }
    dbReady = true;
    clearTimeout(timer);
    onSyncState('synced');
    if (state.updatedAt) queueRemote();
  } catch (_) {
    clearTimeout(timer);
    onSyncState('local only');
  }
}

/* ---- derived helpers ---- */

export function moduleState(id) {
  return state.modules[id] || { started: false, lessonsSeen: [], quizBest: null, quizAttempts: 0, done: false };
}

export function isModuleUnlocked(mod, catalog) {
  if (!mod.prerequisites || !mod.prerequisites.length) return true;
  return mod.prerequisites.every(p => moduleState(p).done);
}

export function markLesson(moduleId, lessonId) {
  mutate(s => {
    const m = s.modules[moduleId] || (s.modules[moduleId] = { started: false, lessonsSeen: [], quizBest: null, quizAttempts: 0, done: false });
    m.started = true;
    if (!m.lessonsSeen.includes(lessonId)) {
      m.lessonsSeen.push(lessonId);
      s.xp += 5;
    }
  });
}

export function recordQuiz(moduleId, pct, passed, missedIds) {
  mutate(s => {
    const m = s.modules[moduleId] || (s.modules[moduleId] = { started: true, lessonsSeen: [], quizBest: null, quizAttempts: 0, done: false });
    m.quizAttempts += 1;
    const first = m.quizBest === null;
    if (m.quizBest === null || pct > m.quizBest) m.quizBest = pct;
    if (passed && !m.done) { m.done = true; s.xp += 60; }
    if (first) s.xp += 10;
    const now = Date.now();
    missedIds.forEach(qid => {
      const card = s.srs[qid] || { due: 0, interval: 1, lapses: 0 };
      card.lapses += 1; card.interval = 1; card.due = now + 864e5;
      s.srs[qid] = card;
    });
  });
}

export function recordSrsPass(qid) {
  mutate(s => {
    const card = s.srs[qid] || { due: 0, interval: 1, lapses: 0 };
    card.interval = Math.min(card.interval * 2.2, 60);
    card.due = Date.now() + card.interval * 864e5;
    s.srs[qid] = card;
  });
}

export function dueSrs() {
  const now = Date.now();
  return Object.entries(state.srs).filter(([, c]) => c.due <= now).map(([id]) => id);
}

export function ctfState(id) { return state.ctf[id] || { solved: false, hintsUsed: [], points: 0 }; }

export function useHint(id, idx, cost) {
  mutate(s => {
    const c = s.ctf[id] || (s.ctf[id] = { solved: false, hintsUsed: [], points: 0 });
    if (!c.hintsUsed.includes(idx)) c.hintsUsed.push(idx);
  });
}

export function solveCtf(id, basePoints) {
  mutate(s => {
    const c = s.ctf[id] || (s.ctf[id] = { solved: false, hintsUsed: [], points: 0 });
    if (c.solved) return;
    const penalty = c.hintsUsed.length * 0.2;
    const pts = Math.max(Math.round(basePoints * (1 - penalty)), Math.round(basePoints * 0.3));
    c.solved = true; c.points = pts; c.solvedAt = Date.now();
    s.xp += pts;
  });
}

export function recordExam(examId, result) {
  mutate(s => {
    const list = s.exams[examId] || (s.exams[examId] = []);
    list.push(result);
    s.xp += result.passed ? 120 : 30;
  });
}

export function recordScenario(scenarioId, result) {
  mutate(s => {
    const list = s.scenarios[scenarioId] || (s.scenarios[scenarioId] = []);
    list.push(result);
    s.xp += Math.round(result.total * 1.5);
  });
}

export function setTheme(t) {
  mutate(s => { s.settings.theme = t; });
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}

export function importJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) throw new Error('Not a Cyber Range progress file.');
  state = { ...EMPTY(), ...parsed };
  state.updatedAt = Date.now();
  writeLocal(); emit(); queueRemote();
}

export function resetAll() {
  state = EMPTY();
  state.updatedAt = Date.now();
  writeLocal(); emit(); queueRemote();
}
