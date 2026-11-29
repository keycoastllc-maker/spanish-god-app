const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../lib/plans.js');

test('every paid plan makes money even if the subscriber uses every minute', () => {
  for (const [id, p] of Object.entries(P.PLANS)) {
    if (!p.price) continue;
    assert.ok(P.worstCaseProfit(p) > 0, `${id} loses money in the worst case`);
  }
  // Numbers from the business plan
  assert.equal(P.worstCaseProfit(P.PLANS.plus_month), 4.34);
  assert.equal(P.worstCaseProfit(P.PLANS.plus_year), 1.5);
  assert.equal(P.worstCaseProfit(P.PLANS.pro_month), 4.49);
  const pack = P.PACKS.minutes60;
  assert.ok(pack.price * (1 - P.STORE_FEE) > pack.minutes * P.COST_PER_MINUTE, 'minutes pack must be profitable');
});

test('entitlements: today everything is BYOK and open', () => {
  const e = P.entitlement();
  assert.equal(e.plan, 'byok');
  assert.ok(P.can(e, 'live'));
  assert.ok(P.can(e, 'lesson', { free: false }));
  assert.ok(P.can(e, 'progress'));
  assert.ok(!P.can(e, 'unknown-feature'));
});

test('entitlements: server answers gate live minutes and paid lessons', () => {
  const free = P.entitlement({ plan: 'free', minutesLeft: 0 });
  assert.ok(!P.can(free, 'live'));
  assert.ok(P.can(free, 'lesson', { free: true }));
  assert.ok(!P.can(free, 'lesson', { free: false }));
  assert.ok(P.can(free, 'progress'), 'progress stays free');
  assert.ok(P.can(P.entitlement({ plan: 'free', minutesLeft: 0, packMinutes: 60 }), 'live'), 'a minutes pack reopens live');
  assert.ok(!P.can(P.entitlement({ plan: 'plus_month', minutesLeft: 100, active: false }), 'live'), 'cancelled = no AI');
  assert.equal(P.entitlement({ plan: 'made_up' }).plan, 'byok');
});

test('meter: token counts to dollars', () => {
  // 1M text-in tokens on the tutor = $1.50; 1M out = $7.50; thinking billed as output
  assert.equal(P.callCost('tutor', { promptTokenCount: 1e6 }), 1.5);
  assert.equal(P.callCost('tutor', { candidatesTokenCount: 5e5, thoughtsTokenCount: 5e5 }), 7.5);
  assert.equal(P.callCost('tutor', { promptTokenCount: 1e6, cachedContentTokenCount: 1e6 }), 0.15);
  // 30 s of voice = 750 audio tokens at $18/M
  assert.ok(Math.abs(P.callCost('tts', { candidatesTokenCount: 750 }) - 0.0135) < 1e-9);
  assert.equal(P.callCost('tts', null), 0);
});

test('meter: monthly summary and per-minute cost', () => {
  const when = new Date(2026, 10, 29);
  let m = null;
  m = P.record(m, 'tts', { candidatesTokenCount: 750 }, { when });              // tutor speaks 30 s
  m = P.record(m, 'fast', { promptTokenCount: 800 }, { when, learnerSec: 30 }); // learner speaks 30 s
  m = P.record(m, 'tutor', { promptTokenCount: 4000, candidatesTokenCount: 200 }, { when });
  const s = P.summary(m, when);
  assert.equal(s.calls, 3);
  assert.ok(Math.abs(s.minutes - 1) < 1e-9);
  assert.ok(s.perMinute > 0.01 && s.perMinute < P.COST_PER_MINUTE, `per minute ${s.perMinute}`);
  assert.equal(P.summary(m, new Date(2026, 11, 1)).calls, 0, 'a new month starts at zero');
  for (let i = 0; i < 14; i++) m = P.record(m, 'tutor', {}, { when: new Date(2025, i, 1) });
  assert.ok(Object.keys(m.months).length <= 12, 'keeps 12 months');
});
