const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../lib/core.js');

test('repeat requests: whole utterance only', () => {
  for (const s of ['Repeat', 'repeat that please', '¿Puedes repetir?', 'Otra vez', 'otra vez por favor', 'Say it again', '¿Mande?', 'Repítelo', 'una vez más'])
    assert.ok(C.isRepeatRequest(s), s);
  for (const s of ['Fui al cine otra vez', 'I went there again', 'Quiero ir otra vez a México', 'Hola', ''])
    assert.ok(!C.isRepeatRequest(s), s);
});

test('slow requests: whole utterance only', () => {
  for (const s of ['Slower', 'slower please', 'More slowly, please', '¡Más despacio!', 'Más despacio, por favor', 'despacio', 'Habla más despacio', 'say it slower', 'a little slower'])
    assert.ok(C.isSlowRequest(s), s);
  for (const s of ['Me gusta caminar despacio', 'I drive slowly', 'El tráfico es más lento hoy', ''])
    assert.ok(!C.isSlowRequest(s), s);
});

test('lost: catches "what?" at the end of a line (old regex missed it)', () => {
  for (const s of ['what?', 'What?', 'Sorry, what?', 'No entiendo', 'what does that mean', '¿Qué significa?', "I'm confused", 'huh'])
    assert.ok(C.isLost(s), s);
  for (const s of ['What did you eat?', 'Me gusta el café', 'whatever'])
    assert.ok(!C.isLost(s), s);
});

test('streaks: today, yesterday, gaps, month edges', () => {
  const d = (t = 1) => ({ c: 1, t, s: 0, n: 0 });
  assert.deepEqual(C.streaks({}, '2026-11-29'), { current: 0, best: 0, today: false });
  const days = { '2026-11-26': d(), '2026-11-27': d(), '2026-11-28': d() };
  assert.equal(C.streaks(days, '2026-11-29').current, 3, 'still alive if you have not practiced yet today');
  assert.equal(C.streaks(days, '2026-11-30').current, 0, 'a missed day ends it');
  assert.equal(C.streaks({ ...days, '2026-11-29': d() }, '2026-11-29').current, 4);
  const edge = { '2026-10-31': d(), '2026-11-01': d(), '2026-02-28': d(), '2026-03-01': d(), '2026-03-02': d() };
  assert.equal(C.streaks(edge, '2026-11-01').current, 2);
  assert.equal(C.streaks(edge, '2026-11-01').best, 3);
  assert.equal(C.streaks({ '2026-11-29': { c: 0, t: 0, l: 1 } }, '2026-11-29').current, 1, 'a lesson counts as practice');
  assert.equal(C.streaks({}, '2026-11-29', 12).best, 12, 'saved best survives trimmed days');
});

test('addLesson records lessons, the day, and the best streak', () => {
  let p = { days: { '2026-11-28': { c: 1, t: 3, s: 0, n: 0 } } };
  p = C.addLesson(p, 'taqueria', '2026-11-29', 80);
  p = C.addLesson(p, 'taqueria', '2026-11-29', 60);
  assert.equal(p.lessons.taqueria.n, 2);
  assert.equal(p.lessons.taqueria.best, 80);
  assert.equal(p.days['2026-11-29'].l, 2);
  assert.equal(p.best, 2);
  assert.equal(C.lessonsDone(p), 1);
});

test('transfer code round-trips and is sanitized', () => {
  const prof = { name: 'Ana', facts: ['Lives in Denver'], interests: [{ topic: 'Soccer', weight: 2 }], style: [], mistakes: [], words: ['hola'], level: 'Beginner', talks: 3, updated: '2026-11-01' };
  const prog = { days: { '2026-11-01': { c: 1, t: 2, s: 150, n: 2 } }, lessons: { greetings: { first: '2026-11-01', last: '2026-11-01', n: 1, best: 90 } } };
  const back = C.readTransfer(C.makeTransfer(prof, prog));
  assert.equal(back.p.name, 'Ana');
  assert.equal(back.p.interests[0].topic, 'soccer');
  assert.equal(back.g.days['2026-11-01'].s, 150);
  assert.equal(back.g.lessons.greetings.best, 90);
  assert.equal(C.readTransfer('nope'), null);
  assert.equal(C.readTransfer('SG1:!!!'), null);
  // A broken profile (facts not a list) used to crash the tutor prompt; now it's cleaned up
  const bad = C.readTransfer(C.makeTransfer({ facts: 'oops', interests: [null, { topic: 5 }], talks: -3, level: 'Expert' }, { days: { bad: 1, '2026-01-01': { c: 'x' } } }));
  assert.deepEqual(bad.p.facts, []);
  assert.deepEqual(bad.p.interests, []);
  assert.equal(bad.p.talks, 0);
  assert.equal(bad.p.level, '');
  assert.deepEqual(Object.keys(bad.g.days), ['2026-01-01']);
  assert.equal(bad.g.days['2026-01-01'].c, 0);
  // Accents and ñ survive the trip
  assert.equal(C.readTransfer(C.makeTransfer({ name: 'Begoña Muñoz' }, null)).p.name, 'Begoña Muñoz');
});

test('review queue: add, due, grade, spacing', () => {
  const T = '2026-11-29';
  let p = { days: {} };
  p = C.reviewAdd(p, { es: 'Ayer jugué fútbol.', hint: 'past tense: jugar → jugué', src: 'fix' }, T);
  p = C.reviewAdd(p, { es: 'Me da tres tacos, por favor.', en: 'Three tacos, please.' }, T);
  assert.equal(C.reviewDue(p, T).length, 2);
  const k = C.reviewKey('Ayer jugué fútbol.');
  p = C.reviewGrade(p, k, true, T);
  assert.equal(p.review[k].box, 1);
  assert.equal(p.review[k].due, '2026-12-01', 'box 1 waits 2 days');
  assert.equal(C.reviewDue(p, T).length, 1);
  assert.equal(C.reviewDue(p, '2026-12-01').length, 2);
  p = C.reviewGrade(p, k, false, '2026-12-01');
  assert.equal(p.review[k].box, 0);
  assert.equal(p.review[k].due, '2026-12-02', 'a miss comes back tomorrow');
  assert.equal(p.review[k].miss, 2);
  assert.equal(p.days[T].r, 1, 'reviewing counts as practice');
  assert.equal(C.streaks(p.days, T).current, 1);
  // missing the same phrase again (different punctuation) resets it instead of duplicating
  p = C.reviewGrade(p, k, true, '2026-12-02'); p = C.reviewGrade(p, k, true, '2026-12-04');
  p = C.reviewAdd(p, { es: '¡Ayer jugué fútbol!' }, '2026-12-05');
  assert.equal(Object.keys(p.review).length, 2);
  assert.equal(p.review[k].box, 0);
  // the top box stays at 30 days
  for (let i = 0; i < 10; i++) p = C.reviewGrade(p, k, true, T);
  assert.equal(p.review[k].box, C.INTERVALS.length - 1);
  assert.equal(p.review[k].due, C.addDays(T, 30));
  // ignores empty or huge text
  assert.equal(Object.keys(C.reviewAdd({}, { es: '' }, T).review).length, 0);
  assert.equal(Object.keys(C.reviewAdd({}, { es: 'a '.repeat(40) }, T).review).length, 0);
});

test('review queue: capped at 150, keeps the hardest', () => {
  let p = {};
  for (let i = 0; i < 160; i++) { p = C.reviewAdd(p, { es: `Frase número ${i}.` }, '2026-11-01'); if (i < 20) p.review[C.reviewKey(`Frase número ${i}.`)].box = 5; }
  assert.equal(Object.keys(p.review).length, 150);
  assert.ok(!p.review[C.reviewKey('Frase número 0.')], 'a well-known phrase was dropped first');
  assert.ok(p.review[C.reviewKey('Frase número 159.')], 'the newest miss is kept');
});

test('review queue travels in the transfer code and is cleaned', () => {
  let g = { days: {} };
  g = C.reviewAdd(g, { es: 'Perdón por llegar tarde.', en: 'Sorry for being late.' }, '2026-11-29');
  g.review.junk = { es: 42 };
  g.review.bad = { es: 'Hola.', box: 99, due: 'tomorrow' };
  const back = C.readTransfer(C.makeTransfer({}, g)).g;
  assert.equal(back.review[C.reviewKey('Perdón por llegar tarde.')].en, 'Sorry for being late.');
  assert.equal(Object.keys(back.review).length, 2);
  assert.equal(back.review.hola.box, 5);
  assert.equal(back.review.hola.due, '2000-01-01', 'a bad date makes it due now');
});
