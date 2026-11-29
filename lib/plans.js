// Spanish God Pro groundwork: plans, what each plan unlocks, and a usage meter in dollars.
// NOTHING here takes payments. Today the app is "bring your own key" (BYOK): the user pays Google
// (free tier), so every feature is unlocked and the meter only shows what the same use WOULD cost on
// the paid tier. When Pro ships, entitlements come from the server (RevenueCat), not from this file,
// and the server, not the phone, enforces the dollar cap. Numbers come from the Pro business plan
// (2027 Gemini prices, 15% store fee) and are estimates to be replaced by the paid beta's real costs.
// Loaded as a plain <script> in the app (window.SGPlans) and with require() in the tests.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.SGPlans = m; })(this, function () {
  const STORE_FEE = 0.15;
  const COST_PER_MINUTE = 0.035; // planning number per live conversation minute (with retries and slack)
  // Plans from the business plan. minutes = live conversation minutes per month (once, for free/trial).
  const PLANS = {
    byok: { name: 'Free (your own Gemini key)', price: 0, period: 'none', minutes: Infinity, lessons: 'all', note: 'Today\'s app. You pay Google directly (free tier).' },
    free: { name: 'Free', price: 0, period: 'once', minutes: 10, lessons: 'free', note: 'A taste: 10 live minutes, once.' },
    trial: { name: 'Free trial (3 days)', price: 0, period: 'once', minutes: 45, lessons: 'all', days: 3 },
    plus_month: { name: 'Plus monthly', price: 14.99, period: 'month', minutes: 240, lessons: 'all' },
    plus_year: { name: 'Plus yearly', price: 119.99, period: 'year', minutes: 200, lessons: 'all' },
    pro_month: { name: 'Pro monthly', price: 29.99, period: 'month', minutes: 600, lessons: 'all' },
  };
  const PACKS = { minutes60: { name: 'Extra minutes pack', price: 3.99, minutes: 60, expires: false } };
  const monthlyRevenue = (p) => (p.period === 'month' ? p.price : p.period === 'year' ? p.price / 12 : 0) * (1 - STORE_FEE);
  const maxCost = (p) => (Number.isFinite(p.minutes) ? p.minutes * COST_PER_MINUTE : Infinity);
  // Worst case = the subscriber uses every minute. Must stay positive for every paid plan.
  const worstCaseProfit = (p) => Math.round((monthlyRevenue(p) - maxCost(p)) * 100) / 100;

  // ---------- entitlements: what the current user may use ----------
  // Today there is no account or store, so it is always BYOK. A future build passes the server's answer in.
  function entitlement(server = null) {
    if (!server || !PLANS[server.plan]) return { plan: 'byok', active: true, minutesLeft: Infinity, source: 'device' };
    const p = PLANS[server.plan], left = Math.max(0, Number(server.minutesLeft ?? p.minutes) + Number(server.packMinutes || 0));
    return { plan: server.plan, active: server.active !== false, minutesLeft: left, source: 'server' };
  }
  // Features that cost (almost) nothing stay open on every plan: lessons marked free, scores, streaks, progress, replay.
  function can(ent, feature, opts = {}) {
    ent = ent || entitlement();
    const plan = PLANS[ent.plan] || PLANS.free;
    switch (feature) {
      case 'live': return ent.active && ent.minutesLeft > 0; // talking with Sofía / Mateo
      case 'lesson': return plan.lessons === 'all' || (plan.lessons === 'free' && !!opts.free);
      case 'progress': case 'replay': case 'scores': return true;
      default: return false;
    }
  }

  // ---------- the meter: real token counts from Google -> dollars at the paid 2027 prices ----------
  // Per 1M tokens. tts = the voice; tutor/fast = the brain and the hearing.
  const PRICES = {
    tutor: { in: 1.5, audioIn: 1.5, out: 7.5, cached: 0.15 },
    fast: { in: 1.5, audioIn: 1.5, out: 7.5, cached: 0.15 }, // Flash-Lite is cheaper; Flash prices keep the estimate on the safe side
    tts: { in: 1.5, audioIn: 1.5, out: 18, cached: 0.15 },
  };
  const AUDIO_TOKENS_PER_SEC = 25;
  // usageMetadata from a Gemini response -> what that call would cost on the paid tier
  function callCost(kind, u) {
    const pr = PRICES[kind] || PRICES.tutor; u = u || {};
    const cached = Number(u.cachedContentTokenCount) || 0, prompt = Math.max(0, (Number(u.promptTokenCount) || 0) - cached);
    const audioIn = (u.promptTokensDetails || []).filter((d) => d.modality === 'AUDIO').reduce((a, d) => a + (Number(d.tokenCount) || 0), 0);
    const out = (Number(u.candidatesTokenCount) || 0) + (Number(u.thoughtsTokenCount) || 0); // thinking is billed as output
    return ((prompt - Math.min(prompt, audioIn)) * pr.in + Math.min(prompt, audioIn) * pr.audioIn + out * pr.out + cached * pr.cached) / 1e6;
  }
  const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const blankMonth = () => ({ calls: 0, usd: 0, tutorSec: 0, learnerSec: 0, byKind: {} });
  // meter = { months: { 'YYYY-MM': blankMonth } }. Keeps the last 12 months.
  function record(meter, kind, usage, { learnerSec = 0, when = new Date() } = {}) {
    meter = meter && meter.months ? meter : { months: {} };
    const k = monthKey(when), m = (meter.months[k] ||= blankMonth()), usd = callCost(kind, usage);
    m.calls++; m.usd = Math.round((m.usd + usd) * 1e6) / 1e6; m.learnerSec += Math.max(0, learnerSec);
    if (kind === 'tts') m.tutorSec += (Number(usage?.candidatesTokenCount) || 0) / AUDIO_TOKENS_PER_SEC;
    const b = (m.byKind[kind] ||= { calls: 0, usd: 0 }); b.calls++; b.usd = Math.round((b.usd + usd) * 1e6) / 1e6;
    const keep = Object.keys(meter.months).sort().slice(-12); meter.months = Object.fromEntries(keep.map((x) => [x, meter.months[x]]));
    return meter;
  }
  // A month in plain numbers: live minutes, estimated dollars, dollars per minute (the number the paid beta must confirm)
  function summary(meter, when = new Date()) {
    const m = (meter && meter.months && meter.months[monthKey(when)]) || blankMonth();
    const minutes = (m.tutorSec + m.learnerSec) / 60;
    return { calls: m.calls, usd: m.usd, minutes, perMinute: minutes > 0.5 ? m.usd / minutes : null, byKind: m.byKind };
  }
  return { PLANS, PACKS, STORE_FEE, COST_PER_MINUTE, PRICES, monthlyRevenue, maxCost, worstCaseProfit, entitlement, can, callCost, record, summary, monthKey };
});
