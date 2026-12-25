#!/usr/bin/env node
// Structural validation for Cyber Range content. Run: node tools/validate.mjs
import { readdir } from 'node:fs/promises';

const QUESTION_TYPES = new Set(['mcq', 'multi', 'order', 'fill']);
const errors = [];
const warnings = [];
let checked = 0;

function fail(where, msg) { errors.push(`${where}: ${msg}`); }
function warn(where, msg) { warnings.push(`${where}: ${msg}`); }

function checkQuestion(where, q) {
  if (!q.id) return fail(where, 'question has no id');
  const at = `${where} ${q.id}`;
  if (!QUESTION_TYPES.has(q.type)) fail(at, `unknown type "${q.type}"`);
  if (!q.stem) fail(at, 'no stem');

  if (q.type === 'mcq' || q.type === 'multi') {
    if (!Array.isArray(q.options) || q.options.length < 2) return fail(at, 'needs at least two options');
    q.options.forEach((o, i) => {
      if (typeof o !== 'object' || o === null) return fail(at, `option ${i} is not an object`);
      if (typeof o.t !== 'string' || !o.t) fail(at, `option ${i} has no text`);
      if (typeof o.why !== 'string' || !o.why) warn(at, `option ${i} has no rationale`);
      const extra = Object.keys(o).filter(k => !['t', 'why', 'correct'].includes(k));
      if (extra.length) fail(at, `option ${i} has unexpected keys: ${extra.join(', ')}`);
    });
    const correct = q.options.filter(o => o.correct).length;
    if (q.type === 'mcq' && correct !== 1) fail(at, `mcq must have exactly one correct option, has ${correct}`);
    if (q.type === 'multi' && correct < 2) fail(at, `multi should have two or more correct options, has ${correct}`);
  }

  if (q.type === 'order') {
    if (!Array.isArray(q.items) || q.items.length < 3) fail(at, 'order needs at least three items');
    if ((q.items || []).some(i => typeof i !== 'string' || !i)) fail(at, 'order items must be non-empty strings');
  }

  if (q.type === 'fill') {
    if (!Array.isArray(q.accept) || !q.accept.length) fail(at, 'fill needs accept patterns');
    (q.accept || []).forEach(p => {
      try { new RegExp(p, 'i'); } catch (e) { fail(at, `accept pattern "${p}" is not a valid regex: ${e.message}`); }
    });
    if (!q.answerShown) warn(at, 'fill has no answerShown');
    if (q.answerShown && !q.accept.some(p => new RegExp(p, 'i').test(q.answerShown))) {
      warn(at, 'answerShown does not itself match any accept pattern');
    }
  }

  if (!q.explain) warn(at, 'no explain text');
}

const files = (await readdir('content')).filter(f => /^m\d\d\.js$/.test(f)).sort();

for (const file of files) {
  const where = `content/${file}`;
  let mod;
  try {
    mod = (await import(`../content/${file}`)).default;
  } catch (e) {
    fail(where, `does not load: ${e.message}`);
    continue;
  }
  checked++;

  const expectedId = file.replace('.js', '');
  if (mod.id !== expectedId) fail(where, `id is "${mod.id}", expected "${expectedId}"`);
  if (!mod.title) fail(where, 'no title');
  if (!mod.intro) fail(where, 'no intro');

  if (!Array.isArray(mod.lessons) || !mod.lessons.length) fail(where, 'no lessons');
  const lessonIds = new Set();
  (mod.lessons || []).forEach((l, i) => {
    if (!l.id) fail(where, `lesson ${i} has no id`);
    if (lessonIds.has(l.id)) fail(where, `duplicate lesson id "${l.id}"`);
    lessonIds.add(l.id);
    if (!l.title) fail(where, `lesson ${l.id} has no title`);
    if (!l.html || l.html.length < 200) fail(where, `lesson ${l.id} has little or no html`);
  });

  if (!mod.quiz) fail(where, 'no quiz');
  else {
    if (typeof mod.quiz.passMark !== 'number') fail(where, 'quiz has no numeric passMark');
    if (!Array.isArray(mod.quiz.questions) || !mod.quiz.questions.length) fail(where, 'quiz has no questions');
    const qIds = new Set();
    (mod.quiz.questions || []).forEach(q => {
      if (q.id && qIds.has(q.id)) fail(where, `duplicate question id "${q.id}"`);
      if (q.id) qIds.add(q.id);
      if (q.id && !q.id.startsWith(expectedId)) warn(where, `question id "${q.id}" is not prefixed with "${expectedId}"`);
      checkQuestion(where, q);
    });
  }

  if (!mod.practical) fail(where, 'no practical');
  else {
    if (!mod.practical.title) fail(where, 'practical has no title');
    if (!mod.practical.html || mod.practical.html.length < 200) fail(where, 'practical has little or no html');
  }
}

// Catalogue consistency
try {
  const { modules, loaders } = await import('../content/catalog.js');
  const ids = new Set(files.map(f => f.replace('.js', '')));
  modules.forEach(m => {
    if (m.ready && !ids.has(m.id)) fail('content/catalog.js', `${m.id} is marked ready but has no content file`);
    if (m.ready && !loaders[m.id]) fail('content/catalog.js', `${m.id} is marked ready but has no loader`);
    (m.prerequisites || []).forEach(p => {
      if (!modules.some(x => x.id === p)) fail('content/catalog.js', `${m.id} lists unknown prerequisite "${p}"`);
    });
  });
  Object.keys(loaders).forEach(id => {
    if (!ids.has(id)) fail('content/catalog.js', `loader for "${id}" has no content file`);
    const meta = modules.find(m => m.id === id);
    if (meta && !meta.ready) warn('content/catalog.js', `${id} has a loader but is not marked ready`);
  });
  ids.forEach(id => { if (!loaders[id]) warn('content/catalog.js', `${id} has a content file but no loader`); });
} catch (e) {
  fail('content/catalog.js', `does not load: ${e.message}`);
}

// Flag hashes must be 64 hex characters
try {
  const { challenges } = await import('../content/ctf.js');
  challenges.forEach(c => {
    if (!/^[0-9a-f]{64}$/.test(c.flagHash || '')) fail('content/ctf.js', `${c.id} flagHash is not a sha256 hex digest`);
    if (typeof c.points !== 'number' || c.points <= 0) fail('content/ctf.js', `${c.id} has no positive points value`);
    (c.hints || []).forEach((h, i) => {
      if (typeof h.cost !== 'number') fail('content/ctf.js', `${c.id} hint ${i} has no numeric cost`);
    });
  });
} catch (e) {
  fail('content/ctf.js', `does not load: ${e.message}`);
}

// Exam bank
try {
  const { exam, questions } = await import('../content/exam-secplus.js');
  const domainIds = new Set(exam.domains.map(d => d.id));
  const weight = exam.domains.reduce((a, d) => a + d.weight, 0);
  if (weight !== 100) warn('content/exam-secplus.js', `domain weights total ${weight}, not 100`);
  questions.forEach(q => {
    if (!domainIds.has(q.domain)) fail('content/exam-secplus.js', `${q.id} has unknown domain "${q.domain}"`);
    checkQuestion('content/exam-secplus.js', q);
  });
  if (questions.length < exam.questionCount) {
    fail('content/exam-secplus.js', `exam.questionCount is ${exam.questionCount} but only ${questions.length} questions exist`);
  }
} catch (e) {
  fail('content/exam-secplus.js', `does not load: ${e.message}`);
}

// Scenarios
try {
  const { scenarios } = await import('../content/scenarios.js');
  scenarios.forEach(s => {
    ['id', 'title', 'blurb', 'caseRef'].forEach(k => { if (!s[k]) fail('content/scenarios.js', `${s.id || '?'} has no ${k}`); });
    ['initial', 'rubric', 'debrief'].forEach(k => {
      if (typeof s[k] !== 'function') fail('content/scenarios.js', `${s.id} has no ${k}() function`);
    });
    if (!s.meter || typeof s.meter.max !== 'number') fail('content/scenarios.js', `${s.id} has no meter.max`);
    if (!Array.isArray(s.actions) || !s.actions.length) fail('content/scenarios.js', `${s.id} has no actions`);
    const seen = new Set();
    (s.actions || []).forEach(a => {
      if (seen.has(a.id)) fail('content/scenarios.js', `${s.id} has duplicate action id "${a.id}"`);
      seen.add(a.id);
      if (typeof a.cost !== 'number') fail('content/scenarios.js', `${s.id}/${a.id} has no numeric cost`);
      if (typeof a.run !== 'function') fail('content/scenarios.js', `${s.id}/${a.id} has no run()`);
    });
  });
} catch (e) {
  fail('content/scenarios.js', `does not load: ${e.message}`);
}

console.log(`Checked ${checked} module file${checked === 1 ? '' : 's'}.`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning${warnings.length === 1 ? '' : 's'}:`);
  warnings.forEach(w => console.log('  ' + w));
}
if (errors.length) {
  console.log(`\n${errors.length} error${errors.length === 1 ? '' : 's'}:`);
  errors.forEach(e => console.log('  ' + e));
  process.exit(1);
}
console.log('\nNo errors.');
