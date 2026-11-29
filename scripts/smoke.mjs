// Browser smoke test (optional, needs Playwright + Chrome): `npm run smoke`.
// Serves the app, opens it as a phone-sized page with no Gemini key, and clicks through the
// screens that don't need a key: lessons, progress, usage, moving data. Fails on any page error.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch {
  try { ({ chromium } = require(join(process.env.NPM_GLOBAL || '/home/claude/.npm-global/lib/node_modules', 'playwright'))); } catch { console.log('Playwright not installed; skipping smoke test.'); process.exit(0); }
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); const f = join(root, p === '/' ? 'index.html' : p);
  try { const b = await readFile(f); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const errors = [], ok = (c, m) => { if (!c) throw new Error('✗ ' + m); console.log('✓ ' + m); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 740 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.route(/generativelanguage\.googleapis\.com/, (r) => r.abort());
  await page.goto(url + '?pro=1');
  ok(await page.locator('#chips .chip').count() >= 11, 'scene chips + Lessons button render');
  ok(await page.locator('#chips').getByText('Taquería').count() === 1, 'Mexico scenes are there');
  // header fits on a small phone: the settings button is still on screen
  const set = await page.locator('#bSet').boundingBox(); ok(set && set.x + set.width <= 375, 'header fits a 375px screen');
  await page.click('#bLes');
  ok(await page.locator('#lesList .les').count() === 25, 'lessons list shows 25 lessons');
  await page.locator('#lesList .les').first().click();
  ok(await page.locator('#lesList .lrow').count() >= 6, 'a lesson opens with its phrases');
  ok((await page.locator('#lesHead').textContent()) === 'Saludos y presentaciones', 'lesson title in Spanish');
  await page.getByText('✓ I finished this lesson').click();
  ok((await page.getByText('✓ Saved to your progress').count()) === 1, 'finishing a lesson saves it');
  ok(await page.locator('#bRev').isHidden(), 'no review chip while nothing is due');
  await page.getByText('🔁 Add these to my review').click();
  ok(/Review \(9 due\)/.test(await page.locator('#bRev').textContent()), 'review chip shows 9 due');
  await page.locator('#pLes [data-close]').click();
  await page.click('#bRev');
  ok(/How do you say/.test(await page.locator('#revBox').textContent()), 'review card asks in English');
  await page.getByText('Show the Spanish').click();
  await page.getByText('✗ I missed it').click();
  for (let i = 0; i < 8; i++) { await page.getByText('Show the Spanish').click(); await page.getByText('✓ I got it').click(); }
  ok(/1 left/.test(await page.locator('#revBox').textContent()), 'a missed phrase comes back once at the end');
  await page.getByText('Show the Spanish').click(); await page.getByText('✓ I got it').click();
  ok(/All done for today/.test(await page.locator('#revBox').textContent()), 'review session finishes');
  ok(await page.locator('#bRev').isHidden(), 'review chip hides when nothing is due');
  const missedDue = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('sgProgress')).review).filter((r) => r.box === 0).length);
  ok(missedDue === 1, 'the missed phrase is scheduled again (box 0)');
  await page.locator('#pRev [data-close]').click();
  await page.click('#bLes');
  ok((await page.locator('#lesList .done').count()) === 1, 'the list marks it done');
  await page.locator('#pLes [data-close]').click();
  ok(/🔥/.test(await page.locator('#lvl').textContent()) === false, 'no streak badge for a single day');
  await page.click('#bSet'); await page.click('#bProg');
  ok((await page.locator('#pgStreak').textContent()) === '1', 'progress shows a 1-day streak');
  ok((await page.locator('#pgLes').textContent()) === '1/25', 'progress shows lessons done');
  await page.locator('#pProg [data-close]').click();
  await page.click('#bUse');
  ok((await page.locator('#usCalls').textContent()) === '0', 'usage panel opens with zero calls');
  ok(await page.locator('#usPlans table tr').count() === 6, 'Pro plan preview shows with ?pro=1');
  await page.locator('#pUse [data-close]').click();
  // Move data: a bad code is refused, a damaged-but-valid code doesn't break the memory screen
  await page.click('#bLink');
  const code = await page.locator('#lkOut').inputValue(); ok(code.startsWith('SG1:'), 'transfer code is made');
  await page.fill('#lkIn', 'garbage'); await page.click('#lkGo');
  ok(/doesn't look right/.test(await page.locator('#lkMsg').textContent()), 'bad code refused');
  const broken = 'SG1:' + Buffer.from(JSON.stringify({ p: { facts: 'oops', name: 'Begoña' }, g: { days: { '2026-11-28': { c: 1, t: 2 } } } })).toString('base64');
  await page.fill('#lkIn', broken); await page.click('#lkGo');
  ok(/Done/.test(await page.locator('#lkMsg').textContent()), 'damaged code is cleaned and accepted');
  await page.locator('#pLink [data-close]').click();
  await page.click('#bMem');
  ok(/Begoña/.test(await page.locator('#memList').textContent()), 'memory screen still works after import');
  // accessibility: tap targets, Escape closes, focus returns, close buttons are named, text size, reduced motion
  for (const sel of ['#bSet', '#bLog', '#bLes', '#bRep', '#bSlow']) { const b = await page.locator(sel).boundingBox(); ok(b.height >= 44 && b.width >= 44, `${sel} is at least 44px`); }
  ok(await page.locator('#pLes [data-close]').getAttribute('aria-label') === 'Close', 'close buttons are labeled');
  ok(await page.locator('#pLes').getAttribute('role') === 'dialog', 'panels are dialogs');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  ok(await page.locator('.panel.open').count() === 0, 'Escape closes stacked panels, top first');
  await page.click('#bLog'); ok(await page.evaluate(() => document.activeElement.closest('#pLog') !== null), 'focus moves into an opened panel');
  await page.keyboard.press('Escape'); ok(!(await page.locator('#pLog').evaluate((e) => e.classList.contains('open'))), 'Escape closes it');
  ok(await page.evaluate(() => document.activeElement.id) === 'bLog', 'focus returns to the button that opened it');
  await page.click('#bSet'); await page.selectOption('#sText', 'xl'); await page.keyboard.press('Escape');
  ok(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize) === '23px', 'Extra large text size applies');
  const set2 = await page.locator('#bSet').boundingBox(); ok(set2.x + set2.width <= 375, 'header still fits with extra large text');
  await page.screenshot({ path: process.env.SHOT || '/tmp/sg-xl.png' });
  await page.click('#bSet'); await page.selectOption('#sText', 'n'); await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(300);
  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  // With a (fake) key: practice a lesson with the tutor. Gemini is mocked; nothing leaves the machine.
  const ctx = await browser.newContext({ viewport: { width: 375, height: 740 }, permissions: ['microphone'] });
  const p2 = await ctx.newPage(); const errs2 = [];
  p2.on('pageerror', (e) => errs2.push(e.message));
  let tutorPrompt = '';
  await p2.route(/generativelanguage\.googleapis\.com/, async (r) => {
    const u = r.request().url();
    if (/\/models\?/.test(u)) return r.fulfill({ json: { models: [{ name: 'models/gemini-test-flash', supportedGenerationMethods: ['generateContent'] }] } });
    if (/streamGenerateContent/.test(u)) {
      tutorPrompt = r.request().postData() || '';
      const chunk = (text, usage) => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }], ...(usage ? { usageMetadata: usage } : {}) }) + '\n\n';
      return r.fulfill({ contentType: 'text/event-stream', body: chunk('SCORE: none\nREPLY: ¡Buenas tardes! ¿Qué le sirvo?\n') + chunk('ENGLISH: Good afternoon! What can I get you?\nFIX: none\nLEVEL: Beginner\nIDEAS: Me da… (Can I have…) | ¿Qué me recomienda? (What do you recommend?) | Quiero… (I want…)\n', { promptTokenCount: 4000, candidatesTokenCount: 80 }) });
    }
    return r.fulfill({ json: { candidates: [{ content: { parts: [{ text: '{}' }] } }], usageMetadata: { promptTokenCount: 30, candidatesTokenCount: 0 } } }); // TTS: no audio -> phone voice
  });
  await p2.addInitScript(() => { localStorage.setItem('sgKey', JSON.stringify('test-key-not-real-0000000000')); });
  await p2.goto(url);
  await p2.click('#bLes'); await p2.locator('#lesList .les').nth(1).click();
  await p2.getByText('🗣 Practice with the tutor').click();
  await p2.waitForFunction(() => /Buenas tardes/.test(document.getElementById('say').textContent), null, { timeout: 10000 });
  ok(true, 'tutor answers in the lesson scene');
  ok(/taquería/.test(tutorPrompt) && /Me da tres tacos al pastor/.test(tutorPrompt), 'tutor prompt carries the lesson phrases');
  ok(await p2.locator('#chips').getByText('📚 At the taquería').count() === 1, 'lesson chip added once');
  const meterCalls = await p2.evaluate(() => { const m = JSON.parse(localStorage.getItem('sgMeter') || 'null'); return m ? Object.values(m.months)[0].calls : 0; });
  ok(meterCalls >= 1, `usage meter recorded ${meterCalls} call(s)`);
  ok(errs2.length === 0, 'no page errors with the tutor' + (errs2.length ? ': ' + errs2.join(' | ') : ''));
} finally { await browser.close(); server.close(); }
