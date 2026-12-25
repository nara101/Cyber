import { h, clear, shuffle } from './util.js';

/* Question shapes
   mcq    {id,type:'mcq',stem,html?,options:[{t,correct?,why}],explain}
   multi  {id,type:'multi',stem,html?,options:[{t,correct?,why}],explain}
   order  {id,type:'order',stem,html?,items:[...in correct order],explain}
   fill   {id,type:'fill',stem,html?,accept:[regex strings],placeholder,explain}
*/

const LETTERS = 'ABCDEFGH';

export function createQuestion(q, { index = 0, mono = false, seed = 0, onChange = () => {} } = {}) {
  const wrap = h('div', { class: 'q' });
  const stem = h('div', { class: 'q-stem' });
  stem.append(h('span', { class: 'qn', text: `Q${index + 1}` }));
  stem.append(document.createTextNode(q.stem));
  wrap.append(stem);
  if (q.html) wrap.append(h('div', { html: q.html }));

  let answer = null;
  let locked = false;
  const api = { el: wrap, question: q };

  if (q.type === 'mcq' || q.type === 'multi') {
    const order = q.shuffle === false ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i), seed + index + 1);
    const rows = [];
    order.forEach((optIdx, pos) => {
      const o = q.options[optIdx];
      const row = h('div', {
        class: 'opt' + (mono || q.mono ? ' mono-opt' : ''),
        role: q.type === 'mcq' ? 'radio' : 'checkbox',
        tabindex: '0'
      },
        h('span', { class: 'mark', text: LETTERS[pos] }),
        h('span', { class: 'txt', text: o.t })
      );
      const pick = () => {
        if (locked) return;
        if (q.type === 'mcq') {
          answer = [optIdx];
          rows.forEach(r => r.el.classList.remove('sel'));
          row.classList.add('sel');
        } else {
          answer = answer || [];
          const at = answer.indexOf(optIdx);
          if (at >= 0) { answer.splice(at, 1); row.classList.remove('sel'); }
          else { answer.push(optIdx); row.classList.add('sel'); }
        }
        onChange(api);
      };
      row.addEventListener('click', pick);
      row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      rows.push({ el: row, optIdx });
      wrap.append(row);
    });

    api.getAnswer = () => (answer && answer.length ? answer.slice().sort((a, b) => a - b) : null);
    api.setAnswer = v => {
      answer = v ? v.slice() : null;
      rows.forEach(r => r.el.classList.toggle('sel', !!answer && answer.includes(r.optIdx)));
    };
    api.reveal = () => {
      locked = true;
      rows.forEach(r => {
        const o = q.options[r.optIdx];
        const chosen = !!answer && answer.includes(r.optIdx);
        r.el.classList.remove('sel');
        r.el.classList.add('locked');
        if (o.correct) r.el.classList.add('correct');
        else if (chosen) r.el.classList.add('wrong');
        if ((chosen || o.correct) && o.why) {
          r.el.after(h('div', { class: 'rationale ' + (o.correct ? 'good' : 'bad'), text: o.why }));
        }
      });
    };

  } else if (q.type === 'order') {
    const start = shuffle(q.items.map((_, i) => i), seed + index + 7);
    let current = start.slice();
    const list = h('ol', { class: 'order-list' });
    const paint = () => {
      clear(list);
      current.forEach((itemIdx, pos) => {
        const li = h('li', { class: 'order-item' },
          h('span', { class: 'ord', text: String(pos + 1) }),
          h('span', { class: 'txt', text: q.items[itemIdx] })
        );
        if (!locked) {
          const mv = h('div', { class: 'mv' },
            h('button', {
              class: 'icon-btn', 'aria-label': 'Move up', text: '↑',
              onclick: () => { if (pos > 0) { [current[pos - 1], current[pos]] = [current[pos], current[pos - 1]]; paint(); onChange(api); } }
            }),
            h('button', {
              class: 'icon-btn', 'aria-label': 'Move down', text: '↓',
              onclick: () => { if (pos < current.length - 1) { [current[pos + 1], current[pos]] = [current[pos], current[pos + 1]]; paint(); onChange(api); } }
            })
          );
          li.append(mv);
        } else {
          li.classList.add(itemIdx === pos ? 'correct' : 'wrong');
        }
        list.append(li);
      });
    };
    paint();
    wrap.append(list);
    api.getAnswer = () => current.slice();
    api.setAnswer = v => { if (v && v.length === current.length) { current = v.slice(); paint(); } };
    api.reveal = () => {
      locked = true; paint();
      wrap.append(h('div', { class: 'rationale', text: 'Correct order: ' + q.items.join(' → ') }));
    };

  } else if (q.type === 'fill') {
    const input = h('input', { class: 'fill-in', type: 'text', placeholder: q.placeholder || 'Type your answer', autocomplete: 'off', spellcheck: 'false' });
    input.addEventListener('input', () => onChange(api));
    wrap.append(input);
    api.getAnswer = () => (input.value.trim() ? input.value.trim() : null);
    api.setAnswer = v => { input.value = v || ''; };
    api.reveal = () => {
      locked = true; input.disabled = true;
      const ok = gradeOne(q, api.getAnswer());
      input.style.borderColor = ok ? 'var(--good)' : 'var(--bad)';
      if (!ok && q.answerShown) wrap.append(h('div', { class: 'rationale bad', text: 'Accepted answer: ' + q.answerShown }));
    };
  }

  const baseReveal = api.reveal;
  api.reveal = () => {
    baseReveal();
    if (q.explain) wrap.append(h('div', { class: 'rationale', text: q.explain }));
  };

  return api;
}

export function gradeOne(q, answer) {
  if (answer === null || answer === undefined) return false;
  if (q.type === 'mcq' || q.type === 'multi') {
    const correct = q.options.map((o, i) => (o.correct ? i : -1)).filter(i => i >= 0).sort((a, b) => a - b);
    const given = answer.slice().sort((a, b) => a - b);
    return correct.length === given.length && correct.every((v, i) => v === given[i]);
  }
  if (q.type === 'order') return answer.every((v, i) => v === i);
  if (q.type === 'fill') {
    const v = String(answer).trim();
    return (q.accept || []).some(p => new RegExp(p, 'i').test(v));
  }
  return false;
}
