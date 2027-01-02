#!/usr/bin/env node
// End-to-end smoke test. Serve the site first (python3 -m http.server 8080),
// then: node tools/smoke.mjs
// Exits non-zero on any console error, failed request or failed assertion.
// Set BASE_URL to point it elsewhere; `npm run check` starts a server for you.
import pw from 'playwright';
const { chromium } = pw;

const BASE = process.env.BASE_URL || 'http://localhost:8080';
const errors = [];
const results = [];
function note(s) { results.push(s); console.log(s); }

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();

page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('requestfailed', r => errors.push('REQFAIL: ' + r.url() + ' ' + (r.failure()?.errorText || '')));

// ---- boot ----
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForSelector('#shell:not([hidden])', { timeout: 10000 });
note('boot: shell visible');

const overall = await page.textContent('#overall-text');
note('progress text: ' + overall);
if (!/of 52 modules/.test(overall)) errors.push('dashboard does not report 52 modules');

// sidebar groups
const groups = await page.$$eval('.nav-group-head', els => els.map(e => e.textContent.trim()));
note('nav groups: ' + groups.length);
const navItems = await page.$$eval('.nav-item[data-route^="#/module/"]', els => els.length);
note('nav module items: ' + navItems);
if (navItems !== 52) errors.push(`expected 52 module nav items, got ${navItems}`);
const locked = await page.$$eval('.nav-item.locked', els => els.length);
note('locked items: ' + locked);
if (locked !== 0) errors.push(`${locked} modules still marked locked`);

// ---- every module loads ----
let moduleFailures = 0;
for (let n = 1; n <= 52; n++) {
  const id = 'm' + String(n).padStart(2, '0');
  const before = errors.length;
  await page.goto(`${BASE}/#/module/${id}`, { waitUntil: 'load' });
  await page.waitForTimeout(140);
  const h1 = (await page.textContent('#view h1').catch(() => '')) || '';
  const lessonTabs = await page.$$eval('.lesson-nav button', els => els.length).catch(() => 0);
  const bodyLen = (await page.textContent('.lesson-body').catch(() => '') || '').length;
  const unavailable = await page.$$eval('.callout.warn h4', els => els.map(e => e.textContent)).catch(() => []);
  const bad = unavailable.some(t => /Content did not load/.test(t));
  if (!h1.startsWith(String(n) + '.') || lessonTabs < 2 || bodyLen < 400 || bad || errors.length > before) {
    moduleFailures++;
    errors.push(`MODULE ${id}: h1="${h1}" tabs=${lessonTabs} bodyLen=${bodyLen} unavailable=${bad}`);
  }
}
note(`modules loaded: ${52 - moduleFailures}/52`);

// ---- take a quiz end to end ----
await page.goto(`${BASE}/#/module/m04/quiz`, { waitUntil: 'load' });
await page.waitForSelector('.q', { timeout: 5000 });
const qCount = await page.$$eval('.q', els => els.length);
note('m04 quiz questions rendered: ' + qCount);

// answer every question: first option / first two for multi / inputs
const cards = await page.$$('.card');
for (const card of cards) {
  const fill = await card.$('.fill-in');
  if (fill) { await fill.fill('least privilege'); continue; }
  const opts = await card.$$('.opt');
  if (opts.length) {
    const role = await opts[0].getAttribute('role');
    await opts[0].click();
    if (role === 'checkbox' && opts[1]) await opts[1].click();
    continue;
  }
  const ord = await card.$('.order-list');
  if (ord) continue; // order questions already have an answer
}
await page.waitForTimeout(200);
const submit = page.locator('button', { hasText: 'Submit answers' });
const disabled = await submit.isDisabled();
note('submit enabled after answering: ' + !disabled);
if (disabled) errors.push('submit button still disabled after answering every question');
else {
  await submit.click();
  await page.waitForSelector('.score-num', { timeout: 5000 });
  const score = await page.textContent('.score-num');
  note('quiz graded, score: ' + score);
  const rationales = await page.$$eval('.rationale', els => els.length);
  note('rationales revealed: ' + rationales);
  if (rationales < 5) errors.push('too few rationales revealed after grading');
}

// XP should have moved
await page.waitForTimeout(400);
const xp = await page.textContent('#xp-val');
note('xp after quiz: ' + xp);
if (xp === '0') errors.push('XP did not increase after completing a quiz');

// ---- CTF ----
await page.goto(`${BASE}/#/ctf`, { waitUntil: 'load' });
await page.waitForSelector('.tile', { timeout: 5000 });
const chals = await page.$$eval('.tile', els => els.length);
note('ctf challenges listed: ' + chals);
if (chals < 16) errors.push(`expected 16 ctf challenges, got ${chals}`);

await page.goto(`${BASE}/#/ctf/c01`, { waitUntil: 'load' });
await page.waitForSelector('.flag-in', { timeout: 5000 });
await page.fill('.flag-in', 'FLAG{et_tu_brute_force}');
await page.click('button:has-text("Submit flag")');
await page.waitForTimeout(600);
const flagMsg = await page.textContent('.flag-msg');
note('c01 flag submit: ' + flagMsg.slice(0, 60));
if (!/Correct/.test(flagMsg)) errors.push('c01 known flag was rejected: ' + flagMsg);

// new challenges: verify two known flags
for (const [cid, flag] of [['c09','FLAG{jwt_payload_is_not_encrypted}'], ['c12','FLAG{beacon_300s}']]) {
  await page.goto(`${BASE}/#/ctf/${cid}`, { waitUntil: 'load' });
  await page.waitForSelector('.flag-in', { timeout: 5000 });
  await page.fill('.flag-in', flag);
  await page.click('button:has-text("Submit flag")');
  await page.waitForTimeout(500);
  const m = await page.textContent('.flag-msg');
  note(`${cid} flag: ` + m.slice(0, 40));
  if (!/Correct/.test(m)) errors.push(`${cid} known flag rejected`);
}

// ---- puzzle hunts ----
await page.goto(`${BASE}/#/puzzle`, { waitUntil: 'load' });
await page.waitForSelector('.card', { timeout: 5000 });
const huntTitles = await page.$$eval('#view .card h3', els => els.map(e => e.textContent));
note('puzzle hunts listed: ' + huntTitles.length + ' -> ' + huntTitles.join(' | '));
if (huntTitles.length < 3) errors.push(`expected 3 puzzle hunts, got ${huntTitles.length}`);

// Solve p03 end to end with the known answers. This is the only check that
// proves the gates actually unlock in sequence and that the engine's answer
// normalisation matches the stored hashes.
const p03Answers = [
  'cdn-telemetry-sync.example',
  'meridian',
  'ARBOUR',
  'Raven',
  'flag{arbour_meridian_raven}'   // deliberately wrong case: normalisation must accept it
];
await page.goto(`${BASE}/#/puzzle/p03`, { waitUntil: 'load' });
await page.waitForSelector('.gate', { timeout: 5000 });
const gateCount = await page.$$eval('.gate', els => els.length);
note('p03 gates rendered: ' + gateCount);
if (gateCount !== 5) errors.push(`p03 should render 5 gates, rendered ${gateCount}`);
const lockedGates = await page.$$eval('.gate.locked', els => els.length);
note('p03 gates locked at start: ' + lockedGates);
if (lockedGates !== 4) errors.push(`p03 should start with 4 locked gates, has ${lockedGates}`);

const openUnsolved = '.gate:not(.solved):not(.locked) .gate-body';
for (let i = 0; i < p03Answers.length; i++) {
  await page.waitForSelector(`${openUnsolved} .flag-in`, { timeout: 5000 });
  await page.fill(`${openUnsolved} .flag-in`, p03Answers[i]);
  await page.click(`${openUnsolved} .flag-row .btn`);
  await page.waitForTimeout(450);
  const solvedNow = await page.$$eval('.gate.solved', els => els.length);
  if (solvedNow !== i + 1) {
    errors.push(`p03 gate ${i + 1}: known answer "${p03Answers[i]}" rejected (solved=${solvedNow})`);
    break;
  }
}
const p03Solved = await page.$$eval('.gate.solved', els => els.length);
note('p03 gates solved: ' + p03Solved + '/5');
const completePanel = await page.$('.card.complete');
note('p03 completion panel: ' + !!completePanel);
if (!completePanel) errors.push('p03 solved every gate but showed no completion panel');

// A wrong answer must be rejected, and a hint must cost points.
await page.goto(`${BASE}/#/puzzle/p01`, { waitUntil: 'load' });
await page.waitForSelector(`${openUnsolved} .flag-in`, { timeout: 5000 });
await page.fill(`${openUnsolved} .flag-in`, 'definitely not the keyword');
await page.click(`${openUnsolved} .flag-row .btn`);
await page.waitForTimeout(350);
const rejectMsg = (await page.textContent(`${openUnsolved} .flag-msg`)) || '';
note('p01 wrong answer: ' + rejectMsg.slice(0, 40));
if (!/Not that/.test(rejectMsg)) errors.push('p01 accepted or ignored a wrong answer');
await page.click(`${openUnsolved} .hint .btn`);
await page.waitForTimeout(350);
await page.fill(`${openUnsolved} .flag-in`, 'onyx');
await page.click(`${openUnsolved} .flag-row .btn`);
await page.waitForTimeout(450);
// The solved gate keeps its explanation open, and the gate it unlocked opens too.
const openAfterSolve = await page.$$eval('.gate-body', els => els.length);
note('p01 panels open after solving gate 1: ' + openAfterSolve);
if (openAfterSolve !== 2) errors.push(`expected the solved gate and the next one to be open, got ${openAfterSolve} open panels`);
const firstGatePts = await page.$$eval('.gate.solved .gate-t span:nth-child(2)', els => els.map(e => e.textContent));
note('p01 gate 1 after one hint: ' + firstGatePts.join(','));
if (!/solved · 95 pts/.test(firstGatePts.join(','))) {
  errors.push('p01 gate 1 should be worth 95 points after one 25-point hint, got: ' + firstGatePts.join(','));
}

// ---- exam ----
await page.goto(`${BASE}/#/exam`, { waitUntil: 'load' });
await page.waitForSelector('table', { timeout: 5000 });
note('exam page rendered');
await page.goto(`${BASE}/#/exam/run/practice`, { waitUntil: 'load' });
await page.waitForSelector('.qmap', { timeout: 8000 });
const mapped = await page.$$eval('.qmap button', els => els.length);
note('exam questions in map: ' + mapped);
if (mapped !== 40) errors.push(`exam should present 40 questions, presented ${mapped}`);
await page.click('.qmap button:nth-child(1)');
await page.waitForSelector('.q', { timeout: 5000 });
const firstOpt = await page.$('.opt');
if (firstOpt) await firstOpt.click();
await page.click('button:has-text("Finish")');
await page.waitForSelector('.score-num', { timeout: 8000 });
note('exam finished, scaled score: ' + await page.textContent('.score-num'));

// ---- simulation ----
await page.goto(`${BASE}/#/sim`, { waitUntil: 'load' });
await page.waitForSelector('.card', { timeout: 5000 });
const simCards = await page.$$eval('.card h3', els => els.map(e => e.textContent));
note('simulations listed: ' + simCards.length + ' -> ' + simCards.join(' | '));
if (simCards.length < 3) errors.push(`expected 3 simulations, got ${simCards.length}`);
for (let i = 0; i < simCards.length; i++) {
  await page.goto(`${BASE}/#/sim`, { waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' });   // full reload: a hash-only goto does not re-route
  await page.waitForSelector('.card', { timeout: 5000 });
  const buttons = await page.$$('.btn-row .btn');
  await buttons[i].click();
  await page.waitForSelector('.sim', { timeout: 5000 });
  const acts = await page.$$eval('.act', els => els.length);
  // click up to three available actions to exercise run() paths
  for (let k = 0; k < 3; k++) {
    if (await page.$('.score-ring')) break;          // run already finished
    const a = await page.$('.act:not([disabled])');
    if (!a) break;
    await a.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  if (!(await page.$('.score-ring'))) {
    await page.click('button:has-text("Abandon run")', { timeout: 4000 });
  }
  await page.waitForSelector('.score-ring', { timeout: 6000 });
  const axes = await page.$$eval('tbody tr', els => els.length);
  note(`  sim ${i + 1} (${simCards[i]}): ${acts} actions, rubric axes ${axes}, ` + (await page.textContent('.score-num')));
  if (axes < 4) errors.push(`sim ${simCards[i]} produced only ${axes} rubric axes`);
}

// ---- review queue ----
await page.goto(`${BASE}/#/review`, { waitUntil: 'load' });
await page.waitForTimeout(1500);
const reviewText = (await page.textContent('#view')) || '';
note('review queue: ' + reviewText.slice(0, 90).replace(/\s+/g, ' '));

// ---- theme + export ----
await page.goto(BASE, { waitUntil: 'load' });
await page.click('#btn-theme');
const theme = await page.getAttribute('html', 'data-theme');
note('theme toggled to: ' + theme);

const shotDir = process.env.SHOT_DIR || '.';
await page.screenshot({ path: shotDir + '/dashboard.png', fullPage: false });
await page.goto(`${BASE}/#/module/m18`, { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.screenshot({ path: shotDir + '/module.png', fullPage: false });

await browser.close();

console.log('\n================ SUMMARY ================');
if (errors.length) {
  console.log(`${errors.length} problem(s):`);
  errors.slice(0, 40).forEach(e => console.log('  - ' + e));
  process.exit(1);
}
console.log('No console errors, no failed requests, all checks passed.');
