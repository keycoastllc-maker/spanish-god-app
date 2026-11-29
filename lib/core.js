// Spanish God core helpers that don't touch the screen: spoken-command detection, streaks,
// lesson progress, and checking data brought in from another phone.
// Loaded as a plain <script> in the app (window.SGCore) and with require() in the tests.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.SGCore = m; })(this, function () {
  // ---------- what the learner said ----------
  // lowercase, no accents, no punctuation, single spaces: "¿Más despacio, por favor!" -> "mas despacio por favor"
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9'\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const POLITE = "(?:(?:please|por favor|can you|could you|can u|would you|puedes|podrias|puede|podria|me (?:lo )?puedes|okay|ok|sorry|perdon|uh|um|eh) )*";
  const END = '(?: (?:please|por favor|again|otra vez|one more time|una vez mas))*';
  const whole = (core) => new RegExp(`^${POLITE}(?:${core})${END}$`);
  // The WHOLE utterance has to be the request, so "fui al cine otra vez" is a normal answer, not "repeat".
  const REPEAT = whole("repeat(?: (?:that|it|yourself|the last (?:part|sentence|thing)))?|say (?:that|it) again|again|what did you say|come again|repite(?:lo| eso)?|repitelo|repetir|otra vez|una vez mas|puedes repetir|que dijiste|mande");
  const SLOW = whole("(?:say (?:that|it) |speak |talk |go )?(?:a (?:little|bit) )?(?:slower|more slowly|slowly)|(?:habla(?:r)? |dilo |di(?:lo)? )?(?:un poco )?mas (?:despacio|lento)|despacio|mas despacio|lento|mas lento");
  const isRepeatRequest = (t) => REPEAT.test(norm(t));
  const isSlowRequest = (t) => SLOW.test(norm(t));
  // "I don't understand", "what does that mean?", "what?" … the learner is lost
  const LOST = /\b(i don'?t (understand|get it|know what)|what does (that|it) mean|huh|i'?m (lost|confused)|no entiendo|no comprendo|qu[eé] significa|in english|en ingl[eé]s)\b/i;
  const isLost = (t) => { t = String(t || '').trim(); return LOST.test(t) || /(^|[\s¿¡])what\s*\?/i.test(t) || /^(what|que|qué|cómo|como)[\s?!.]*$/i.test(t); };

  // ---------- dates and streaks ----------
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const practiced = (x) => !!x && ((x.t || 0) > 0 || (x.l || 0) > 0);
  // Current streak: days in a row with practice, ending today (or yesterday, so the streak isn't "lost" before you've practiced today).
  // Best: the longest run in the kept days, or the saved best if that's higher (old days are trimmed after 120).
  function streaks(days, todayKey, savedBest = 0) {
    days = days || {};
    let cur = 0, k = practiced(days[todayKey]) ? todayKey : addDays(todayKey, -1);
    while (practiced(days[k])) { cur++; k = addDays(k, -1); }
    let best = 0, run = 0, prev = '';
    for (const key of Object.keys(days).sort()) {
      if (!practiced(days[key])) continue;
      run = prev && addDays(prev, 1) === key ? run + 1 : 1; prev = key; best = Math.max(best, run);
    }
    return { current: cur, best: Math.max(best, cur, Number(savedBest) || 0), today: practiced(days[todayKey]) };
  }

  // ---------- progress (stored as sgProgress: { days: {date: {c,t,s,n,l}}, lastSid, lessons: {id: {first, last, n, best}}, best }) ----------
  const blankDay = () => ({ c: 0, t: 0, s: 0, n: 0, l: 0 });
  const trimDays = (days) => Object.fromEntries(Object.keys(days).sort().slice(-120).map((k) => [k, days[k]]));
  function addLesson(p, id, dateKey, score = null) {
    p = p || {}; p.days ||= {}; p.lessons ||= {};
    const d = (p.days[dateKey] ||= blankDay()); d.l = (d.l || 0) + 1;
    const l = (p.lessons[id] ||= { first: dateKey, last: dateKey, n: 0, best: null });
    l.last = dateKey; l.n++; if (typeof score === 'number' && (l.best == null || score > l.best)) l.best = Math.round(score);
    p.days = trimDays(p.days);
    p.best = streaks(p.days, dateKey, p.best).best;
    return p;
  }
  const lessonsDone = (p) => Object.keys((p && p.lessons) || {}).length;

  // ---------- data from another phone ----------
  const strList = (a, n, max) => (Array.isArray(a) ? a : []).filter((x) => typeof x === 'string' || typeof x === 'number').map((x) => String(x).trim().slice(0, n)).filter(Boolean).slice(0, max);
  function cleanProfile(raw) {
    const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const interests = (Array.isArray(r.interests) ? r.interests : [])
      .filter((i) => i && typeof i.topic === 'string' && i.topic.trim())
      .map((i) => ({ topic: i.topic.trim().toLowerCase().slice(0, 40), weight: Number.isFinite(+i.weight) ? Math.max(0, +i.weight) : 1 })).slice(0, 12);
    return {
      name: typeof r.name === 'string' ? r.name.trim().slice(0, 40) : '',
      facts: strList(r.facts, 140, 25), interests, style: strList(r.style, 120, 6), mistakes: strList(r.mistakes, 140, 10), words: strList(r.words, 30, 60),
      level: /^(Beginner|Intermediate|Advanced)$/i.test(r.level || '') ? r.level : '',
      talks: Number.isFinite(+r.talks) && +r.talks >= 0 ? Math.floor(+r.talks) : 0,
      updated: typeof r.updated === 'string' ? r.updated.slice(0, 10) : '',
    };
  }
  const num = (v) => (Number.isFinite(+v) && +v >= 0 ? +v : 0);
  function cleanProgress(raw) {
    const r = raw && typeof raw === 'object' ? raw : {}, days = {};
    for (const [k, v] of Object.entries(r.days && typeof r.days === 'object' ? r.days : {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== 'object') continue;
      days[k] = { c: num(v.c), t: num(v.t), s: num(v.s), n: num(v.n), l: num(v.l) };
    }
    const lessons = {};
    for (const [k, v] of Object.entries(r.lessons && typeof r.lessons === 'object' ? r.lessons : {})) {
      if (!/^[a-z0-9-]{1,40}$/.test(k) || !v || typeof v !== 'object') continue;
      lessons[k] = { first: String(v.first || '').slice(0, 10), last: String(v.last || '').slice(0, 10), n: num(v.n), best: v.best == null ? null : num(v.best) };
    }
    return { days: trimDays(days), lastSid: '', lessons, best: num(r.best) };
  }
  // The "Move to another phone" code: SG1: + base64 of {p: profile, g: progress}. Never contains the key.
  function makeTransfer(profile, progress) { return 'SG1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ p: profile, g: progress })))); }
  function readTransfer(code) {
    const v = String(code || '').replace(/\s+/g, '');
    if (!v.startsWith('SG1:')) return null;
    try { const d = JSON.parse(decodeURIComponent(escape(atob(v.slice(4))))); if (!d || typeof d !== 'object') return null; return { p: cleanProfile(d.p), g: d.g ? cleanProgress(d.g) : null }; }
    catch { return null; }
  }
  return { norm, isRepeatRequest, isSlowRequest, isLost, ymd, addDays, streaks, addLesson, lessonsDone, cleanProfile, cleanProgress, makeTransfer, readTransfer, blankDay };
});
