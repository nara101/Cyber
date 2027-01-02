/* Puzzle-hunt engine.

   A hunt is a sequence of gates. Gate n+1 is hidden until gate n is answered,
   because the whole point of a layered puzzle is that you cannot see how deep
   it goes. There is no clock: this is the deliberate counterpart to the
   incident simulations, which are all clock.

   A puzzle module supplies:
     {id, title, kind, difficulty, estMinutes, blurb, caseRef, brief,
      stages: [{id, title, points, brief, artifacts:[{name, body}],
                prompt, placeholder, answerHashes:[sha256], hints:[{cost,text}],
                explain}],
      debrief}

   Answers are compared as SHA-256 of normAnswer(input), so the plaintext answer
   is not in the source. normAnswer is deliberately forgiving — case, spacing
   and punctuation are noise, and a learner who has done the work should not
   lose on a hyphen.
*/

import { h, clear, sha256hex } from './util.js';

export function normAnswer(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

export async function checkAnswer(stage, input) {
  const v = normAnswer(input);
  if (!v) return false;
  const hash = await sha256hex(v);
  return stage.answerHashes.includes(hash);
}

/* Renders one gate. `state` is the store-backed view of progress for this
   puzzle; `onSolved` and `onHint` write through to it. */
function renderStage(puzzle, stage, idx, opts) {
  const { state, onSolved, onHint, openIds, setOpen } = opts;
  const ss = state.stages[stage.id] || { solved: false, hintsUsed: [], points: 0 };
  const prev = idx === 0 ? null : puzzle.stages[idx - 1];
  const prevSolved = !prev || (state.stages[prev.id] || {}).solved;
  const locked = !prevSolved;
  const open = openIds.has(stage.id);

  const card = h('div', { class: 'gate' + (ss.solved ? ' solved' : '') + (locked ? ' locked' : '') });

  const head = h('button', {
    class: 'gate-head',
    disabled: locked,
    onclick: () => setOpen(stage.id, !open)
  },
    h('span', { class: 'gate-n mono', text: locked ? '🔒' : (ss.solved ? '✓' : String(idx + 1)) }),
    h('span', { class: 'gate-t' },
      h('span', { text: locked ? `Gate ${idx + 1} — locked` : stage.title }),
      h('span', { class: 'tiny faint', text: locked ? 'answer the gate above to open this one' : (ss.solved ? `solved · ${ss.points} pts` : `${stage.points} pts`) })
    ),
    h('span', { class: 'gate-caret', text: locked ? '' : (open ? '▾' : '▸') })
  );
  card.append(head);

  if (locked || !open) return card;

  const body = h('div', { class: 'gate-body' });
  body.append(h('div', { html: stage.brief }));

  (stage.artifacts || []).forEach(a => {
    body.append(h('div', { class: 'artifact-box' },
      h('div', { class: 'ab-head', text: a.name }),
      h('pre', {}, h('code', { text: a.body }))
    ));
  });

  if (ss.solved) {
    body.append(h('div', { class: 'callout good' },
      h('h4', { text: 'Solved' }),
      h('div', { class: 'small', html: stage.explain })
    ));
    card.append(body);
    return card;
  }

  // hints
  if (stage.hints && stage.hints.length) {
    body.append(h('h4', { class: 'gate-sub', text: 'Hints' }));
    stage.hints.forEach((hint, i) => {
      const used = ss.hintsUsed.includes(i);
      const box = h('div', { class: 'hint' + (used ? ' open' : '') });
      if (used) box.append(h('div', { class: 'small', text: hint.text }));
      else box.append(h('div', { style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap' },
        h('span', { class: 'muted small', text: `Hint ${i + 1}` }),
        h('button', {
          class: 'btn ghost small', text: `Reveal (−${hint.cost} pts)`,
          onclick: () => onHint(stage.id, i, hint.cost)
        })
      ));
      body.append(box);
    });
  }

  // answer
  const input = h('input', { class: 'flag-in', placeholder: stage.placeholder || 'answer', autocomplete: 'off', spellcheck: 'false' });
  const msg = h('div', { class: 'flag-msg' });
  const btn = h('button', { class: 'btn', text: 'Submit' });
  let wrong = 0;

  async function submit() {
    const val = input.value.trim();
    if (!val) return;
    btn.disabled = true;
    const ok = await checkAnswer(stage, val);
    btn.disabled = false;
    if (ok) {
      onSolved(stage.id, stage.points);
    } else {
      wrong++;
      msg.className = 'flag-msg no';
      msg.textContent = wrong < 3
        ? 'Not that. Case, spacing and punctuation are ignored, so the difference is the answer itself.'
        : 'Still no. If you are sure of your method, check that you are answering the question asked — the gate wants one specific thing, not the whole plaintext.';
    }
  }
  btn.addEventListener('click', submit);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });

  body.append(h('div', { class: 'gate-ask' },
    h('div', { class: 'small', style: 'margin-bottom:6px' }, h('b', { text: stage.prompt })),
    h('div', { class: 'flag-row' }, input, btn),
    msg,
    h('div', { class: 'tiny faint', text: 'Case, spacing and punctuation are ignored.' })
  ));

  card.append(body);
  return card;
}

/* `openIds` is a live Set shared with the caller: gates expand and collapse
   independently, so a solved gate can stay open next to the one it unlocked,
   and the caller's own repaints do not throw that away. */
export function renderPuzzle(puzzle, host, opts) {
  const { state, onSolved, onHint, onBack, openIds } = opts;

  function paint() {
    clear(host);
    const solvedCount = puzzle.stages.filter(s => (state.stages[s.id] || {}).solved).length;
    const totalPoints = puzzle.stages.reduce((a, s) => a + s.points, 0);
    const earned = puzzle.stages.reduce((a, s) => a + ((state.stages[s.id] || {}).points || 0), 0);
    const complete = solvedCount === puzzle.stages.length;

    host.append(h('div', { class: 'chal-head' },
      h('div', {},
        h('h1', { style: 'margin-bottom:.2em', text: puzzle.title }),
        h('div', { class: 'pills' },
          h('span', { class: 'pill', text: puzzle.kind }),
          h('span', { class: 'pill', text: puzzle.difficulty }),
          h('span', { class: 'pill', text: `~${puzzle.estMinutes} min` }),
          h('span', { class: 'pill ' + (complete ? 'good' : 'accent'), text: `${solvedCount}/${puzzle.stages.length} gates` })
        )
      ),
      h('div', { class: 'pts', text: `${earned}/${totalPoints}` })
    ));

    host.append(h('div', { html: puzzle.brief }));

    const gates = h('div', { class: 'gates' });
    puzzle.stages.forEach((s, i) => gates.append(renderStage(puzzle, s, i, {
      state,
      onSolved: (sid, pts) => { onSolved(sid, pts); },
      onHint: (sid, i2, cost) => { onHint(sid, i2, cost); },
      openIds,
      setOpen: (sid, open) => { if (open) openIds.add(sid); else openIds.delete(sid); paint(); }
    })));
    host.append(gates);

    if (complete) {
      host.append(h('div', { class: 'card complete' },
        h('h2', { text: 'Hunt complete' }),
        h('p', { class: 'muted small', text: `${earned} of ${totalPoints} points. Hints cost what they said they would.` }),
        h('div', { html: puzzle.debrief })
      ));
    } else {
      host.append(h('div', { class: 'callout' },
        h('h4', { text: 'Reference' }),
        h('p', { class: 'small', text: puzzle.caseRef })
      ));
    }

    host.append(h('div', { class: 'btn-row' },
      h('button', { class: 'btn ghost', text: 'All puzzles', onclick: onBack })
    ));
  }

  paint();
  return { repaint: paint };
}
