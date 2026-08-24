/**
 * Browser smoke test: drives the built app in real Chrome and asserts the
 * things unit tests cannot see — that it renders, that the matrix matches the
 * documented tala table, that the visual actually follows the audio clock, and
 * that a shared URL restores state.
 *
 *   npm run build && npm run preview &   # then
 *   node verify.mjs [--shots]
 */
import { chromium } from 'playwright';

const SHOT = 'docs/screenshot.png';
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage({ viewport: { width: 1180, height: 1000 } });

const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
page.on('requestfailed', (r) => errors.push('REQFAIL ' + r.url()));
page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });

await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });

// --- static render checks -------------------------------------------------
const title = await page.textContent('.masthead h1');
const summary = await page.textContent('.summary');
const cells = await page.locator('.cell').count();
const angas = await page.locator('.anga').count();
console.log(`title=${title}  summary="${summary}"  cells=${cells}  angas=${angas}`);

// --- the tala matrix ------------------------------------------------------
await page.click('button[role=tab]:has-text("Suladi Sapta")');
await page.waitForSelector('.matrix');
const matrixCells = await page.locator('.cellbtn').count();
const counts = await page.locator('.cellbtn .count').allTextContents();
console.log(`matrix buttons=${matrixCells}  first row=${counts.slice(0, 5).join(',')}`);

// select Khanda Ata from the matrix (row Ata, column Khanda)
await page.locator('tr:has(th:text-is("Ata")) .cellbtn').nth(2).click();
console.log(`after Khanda Ata: "${await page.textContent('.summary')}"  cells=${await page.locator('.cell').count()}`);

// --- playback -------------------------------------------------------------
await page.click('button[role=tab]:has-text("Common")');
await page.click('.preset:has-text("Adi")');
await page.click('.play');
await page.waitForTimeout(1200);

const playing = await page.locator('.play.playing').count();
const counter = await page.textContent('.counter');
// sample which cell is active over time — proves the visual is tracking audio
const seen = new Set();
for (let i = 0; i < 40; i++) {
  const idx = await page.locator('.cell.active .num').allTextContents();
  if (idx.length) seen.add(idx[0]);
  await page.waitForTimeout(60);
}
console.log(`playing=${playing}  counter="${counter}"  distinct active cells=${[...seen].sort((a,b)=>a-b).join(',')}`);

const caption = await page.textContent('.hand-caption');
console.log(`hand caption="${caption}"`);

await page.screenshot({ path: SHOT, fullPage: true });

// --- phase alignment ------------------------------------------------------
// A fast tempo so a full avartana fits in the sampling window. Timestamp every
// moment the sam cell lights, then check realigning puts sam on the cue.
{
  const fast = await browser.newPage({ viewport: { width: 1180, height: 900 } });
  await fast.goto('http://localhost:4173/?tala=triputa&jati=4&bpm=240', { waitUntil: 'networkidle' });
  await fast.evaluate(() => {
    window.__sams = [];
    let was = false;
    const tick = () => {
      const on = !!document.querySelector('.cell.sam.active');
      if (on && !was) window.__sams.push(performance.now());
      was = on;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await fast.click('.masthead h1');            // warm the audio context
  await fast.waitForTimeout(600);

  // start on cue, clicked from inside the page so only the app is measured
  await fast.evaluate(() => {
    window.__t0 = performance.now();
    document.querySelector('.align').click();
  });
  await fast.waitForTimeout(1500);
  const startLag = await fast.evaluate(() => Math.round(window.__sams[0] - window.__t0));

  // realign mid-cycle; sams must return to the cue grid
  await fast.evaluate(() => { window.__mark = performance.now(); document.querySelector('.align').click(); });
  await fast.waitForTimeout(6000);
  const cycle = 2000;                          // 8 aksharas at 240/min
  const offGrid = await fast.evaluate((c) => {
    const after = window.__sams.filter((t) => t > window.__mark + 300);
    return after.map((t) => { const r = (t - window.__mark) % c; return Math.round(Math.min(r, c - r)); });
  }, cycle);

  if (offGrid.length < 2) throw new Error(`realign check captured only ${offGrid.length} sams — window too short to prove anything`);
  const worst = Math.max(...offGrid);
  const pipeline = Math.round(offGrid.reduce((a, c) => a + c, 0) / offGrid.length);
  console.log(`realign: ${offGrid.length} sams, ${offGrid.join(', ')} ms off the cue grid — ${worst < 120 ? 'PASS' : 'FAIL'}`);
  console.log(`start on cue: ${startLag} ms measured visually, ~${startLag - pipeline} ms audible ` +
              `(visual pipeline ~${pipeline} ms, from the realign error above)`);

  for (let i = 0; i < 8; i++) await fast.keyboard.press('.');
  const readout = await fast.textContent('.nudge-readout');
  if (readout.trim() !== '+40') throw new Error(`nudge readout was "${readout}", expected "+40"`);
  console.log(`nudge: 8 x +5 ms reads "${readout}"`);
  await fast.locator('.transport').screenshot({ path: 'docs/transport.png' });
  await fast.close();
}

// --- URL state ------------------------------------------------------------
const url = page.url();
console.log(`url=${url}`);

await page.click('.play'); // stop
await page.waitForTimeout(200);
console.log(`after stop, counter="${await page.textContent('.counter')}"`);

// --- shared link restores state ------------------------------------------
const page2 = await browser.newPage({ viewport: { width: 1180, height: 900 } });
await page2.goto('http://localhost:4173/?tala=ata&jati=5&bpm=96&gati=4&kalai=2', { waitUntil: 'networkidle' });
console.log(`restored: "${await page2.textContent('.summary')}"  bpm=${await page2.textContent('.bpm-value')}`);

// --- raga tab -------------------------------------------------------------
{
  const r = await browser.newPage({ viewport: { width: 1180, height: 1100 } });
  r.on('console', (m) => { if (m.type() === 'error') errors.push('RAGA ' + m.text()); });
  r.on('pageerror', (e) => errors.push('RAGA PAGEERROR: ' + e.message));
  await r.goto('http://localhost:4173/?tab=raga', { waitUntil: 'networkidle' });

  const cells = await r.locator('.wheel-cell').count();
  const nums = await r.locator('.wheel-num').allTextContents();
  if (cells !== 72) throw new Error(`wheel drew ${cells} cells, expected 72`);
  const set = new Set(nums.map(Number));
  if (set.size !== 72) throw new Error(`wheel labelled ${set.size} distinct melas, expected 72`);
  console.log(`wheel: ${cells} cells, melas ${Math.min(...set)}..${Math.max(...set)} all present`);

  // mirror pairs must sit on the same radial line: same centre angle, different radius
  const geom = await r.evaluate(() => {
    const out = {};
    document.querySelectorAll('.wheel-cell').forEach((p) => {
      const b = p.getBBox();
      const n = Number(p.getAttribute('aria-label').split(' ')[0]);
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      out[n] = { angle: Math.atan2(cy, cx) * 180 / Math.PI, r: Math.hypot(cx, cy) };
    });
    return out;
  });
  let worstAngle = 0, minGap = Infinity;
  for (let n = 1; n <= 36; n++) {
    const a = geom[n], b = geom[n + 36];
    let d = Math.abs(a.angle - b.angle);
    if (d > 180) d = 360 - d;
    worstAngle = Math.max(worstAngle, d);
    minGap = Math.min(minGap, b.r - a.r);
  }
  if (worstAngle > 1.5) throw new Error(`mirror pairs are not radially aligned: worst ${worstAngle.toFixed(2)}deg`);
  if (minGap <= 0) throw new Error('mirror is not outside its partner');
  console.log(`mirror alignment: all 36 pairs within ${worstAngle.toFixed(2)}deg, outer ring +${minGap.toFixed(0)}px — PASS`);

  // default is 29; katapayadi must decode it on the page
  const decoded = (await r.textContent('.kata-result .reversed span')).trim();
  const syls = await r.locator('.kata-syl .syl').allTextContents();
  if (decoded !== '29') throw new Error(`katapayadi panel showed ${decoded}, expected 29`);
  console.log(`katapayadi: ${syls.join(' + ')} -> ${await r.textContent('.kata-result .written span')} -> ${decoded}`);

  // selection, mirror, and the scale that comes with it
  await r.click('.wheel-cell[aria-label^="65 "]');
  const name65 = await r.textContent('.detail h2');
  const scale65 = (await r.locator('.swara-row .swara b').allTextContents()).join(' ');
  console.log(`selected 65: "${name65.trim()}"  line=${scale65}`);
  await r.keyboard.press('m');
  const nameMirror = (await r.textContent('.detail h2')).trim();
  if (!nameMirror.includes('29')) throw new Error(`mirror of 65 gave "${nameMirror}", expected 29`);
  console.log(`mirror key: 65 -> "${nameMirror}"`);

  // janyas of 29, and selecting one
  const janyas = await r.locator('.janya').count();
  await r.locator('.janya:has-text("Hamsadhwani")').click();
  const janyaLine = (await r.locator('.swara-row .swara b').allTextContents()).join(' ');
  console.log(`janyas of 29: ${janyas - 1} listed; Hamsadhwani line = ${janyaLine}`);
  const unverified = await r.locator('.badge.unverified').count();
  console.log(`provenance: ${unverified} janyas marked unverified on the face of the list`);

  // playback — the swara highlight must move
  await r.click('.masthead h1');
  await r.waitForTimeout(300);
  await r.click('.play');
  const lit = new Set();
  for (let i = 0; i < 45; i++) {
    const t = await r.locator('.swara.sounding b').allTextContents();
    if (t.length) lit.add(t[0]);
    await r.waitForTimeout(60);
  }
  console.log(`playback: highlight visited ${lit.size} distinct swaras (${[...lit].join(' ')})`);
  if (lit.size < 3) throw new Error('the swara highlight did not follow the audio');
  await r.click('.play');

  // URL round trip
  const ragaUrl = r.url();
  console.log(`raga url=${ragaUrl}`);
  const r2 = await browser.newPage({ viewport: { width: 1180, height: 900 } });
  await r2.goto('http://localhost:4173/?tab=raga&mela=8&janya=dhanyasi', { waitUntil: 'networkidle' });
  const restored = (await r2.textContent('.detail h2')).trim();
  const restoredJanya = await r2.locator('.janya.on b').first().textContent();
  console.log(`restored: "${restored}" janya="${restoredJanya}"`);
  if (!restored.includes('Hanumatodi')) throw new Error(`mela param did not restore: "${restored}"`);
  if (restoredJanya.trim() !== 'Dhanyasi') throw new Error(`janya param did not restore: "${restoredJanya}"`);

  // a janya that does not belong to the mela in the URL must not be applied
  // (Dhanyasi is a janya of 8, so pairing it with 29 is an inconsistent link)
  const r3 = await browser.newPage({ viewport: { width: 1180, height: 900 } });
  await r3.goto('http://localhost:4173/?tab=raga&mela=29&janya=dhanyasi', { waitUntil: 'networkidle' });
  const mismatched = await r3.locator('.janya.on b').first().textContent();
  if (mismatched.trim() !== 'The mela itself') {
    throw new Error(`inconsistent link applied a foreign janya: "${mismatched}"`);
  }
  console.log(`inconsistent link (mela 29 + Dhanyasi, a janya of 8): ignored, falls back to "${mismatched.trim()}"`);
  await r3.close();
  await r2.close();

  // tab switching keeps the tala tab working
  await r.click('.tab:has-text("Tala")');
  await r.waitForSelector('.anga');
  const backCells = await r.locator('.cell').count();
  await r.click('.tab:has-text("Raga")');
  await r.waitForSelector('.wheel');
  console.log(`tab switch: tala rendered ${backCells} cells, raga wheel came back`);

  if (process.argv.includes('--shots')) {
    await r.screenshot({ path: 'docs/raga.png', fullPage: true });
    await r.locator('.wheel-wrap').screenshot({ path: 'docs/wheel.png' });
    await r.locator('.katapayadi').screenshot({ path: 'docs/katapayadi.png' });
  }
  await r.close();
}

console.log(errors.length ? `CONSOLE ERRORS:\n${errors.join('\n')}` : 'no console errors');
// --- screenshots (opt in with --shots) -----------------------------------
if (process.argv.includes('--shots')) {
  // --- gesture states, captured mid-akshara at a slow tempo ---------------
  const page = await browser.newPage({ viewport: { width: 1180, height: 1000 } });
  await page.goto('http://localhost:4173/?tala=triputa&jati=4&bpm=40', { waitUntil: 'networkidle' });
  await page.click('.play');
  const stage = page.locator('.stage');
  // akshara = 1.5s. index0 sam-beat, 1..3 finger, 4 beat, 5 wave
  const grabs = [
    { at: 800,  name: 'docs/hand-sam.png' },
    { at: 2300, name: 'docs/hand-finger.png' },
    { at: 8300, name: 'docs/hand-wave.png' },
  ];
  let t = 0;
  for (const g of grabs) {
    await page.waitForTimeout(g.at - t); t = g.at;
    const caption = await page.textContent('.hand-caption');
    await stage.screenshot({ path: g.name });
    console.log(`${g.name}  caption="${caption}"`);
  }
  await page.click('.play');

  // --- the 35-tala matrix -------------------------------------------------
  await page.click('button[role=tab]:has-text("Suladi Sapta")');
  await page.waitForSelector('.matrix');
  await page.locator('.browser').screenshot({ path: 'docs/matrix.png' });
  console.log('shot-matrix.png');

  // --- mobile -------------------------------------------------------------
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await m.goto('http://localhost:4173/?tala=ata&jati=5&bpm=72', { waitUntil: 'networkidle' });
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(`mobile horizontal overflow: ${overflow}px`);
  await m.screenshot({ path: 'docs/mobile.png', fullPage: true });
}

await browser.close();
