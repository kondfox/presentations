/* Rebuilds the two things the slide overview (Esc) serves, from the deck as it renders in a browser:
     assets/thumbs/NN.jpg            one thumbnail per slide
     Release_or_not_to_release.pdf   one page per slide; the workflow and the long-screenshot slide get one page per part
   Run after changing the deck:  node make-pdf.cjs
   Needs playwright-core (set PLAYWRIGHT=/path/to/playwright-core if it is not installed here). */
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const dir = __dirname, url = 'file://' + path.join(dir, 'index.html');
const pad = n => String(n).padStart(2, '0');

async function open(browser, viewport, deviceScaleFactor) {
  const p = await browser.newPage({ viewport, deviceScaleFactor });
  await p.goto(url);
  await p.addStyleTag({ content: '.chrome, .help { display: none !important; }' });
  await p.waitForTimeout(1000);
  return p;
}
// every slide in its states: all parts for camera / scroll slides, the fully revealed state for the others
async function* states(p) {
  const n = await p.evaluate(() => document.querySelectorAll('.slide').length);
  for (let i = 0; i < n; i++) {
    const { steps, each } = await p.evaluate(i => {
      deck.go(i);
      const s = document.querySelectorAll('.slide')[i];
      return { steps: Number(s.dataset.steps) || 1, each: s.classList.contains('wf') || s.hasAttribute('data-scroll') };
    }, i);
    await p.waitForTimeout(1900);
    for (let s = 1; s <= steps; s++) {
      if (each || s === steps) yield { slide: i + 1, step: s, first: s === 1, last: s === steps, each };
      if (s < steps) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(each ? 1500 : 500); }
    }
  }
}
(async () => {
  let browser;
  try { browser = await chromium.launch(); } catch (e) { browser = await chromium.launch({ channel: 'chrome' }); }

  const thumbs = path.join(dir, 'assets', 'thumbs');
  fs.rmSync(thumbs, { recursive: true, force: true }); fs.mkdirSync(thumbs, { recursive: true });
  let p = await open(browser, { width: 480, height: 270 }, 2);
  for await (const st of states(p)) {
    if (st.each ? st.first : st.last) await p.screenshot({ path: path.join(thumbs, pad(st.slide) + '.jpg'), type: 'jpeg', quality: 72 });
  }
  await p.close();

  const pages = [];
  p = await open(browser, { width: 1600, height: 900 }, 1.5);
  for await (const st of states(p)) pages.push((await p.screenshot({ type: 'jpeg', quality: 86 })).toString('base64'));
  await p.close();

  p = await browser.newPage();
  await p.setContent(`<style>@page { size: 1600px 900px; margin: 0 } html, body { margin: 0 } img { display: block; width: 1600px; height: 900px; break-after: page }</style>` +
    pages.map(b => `<img src="data:image/jpeg;base64,${b}">`).join(''));
  const out = path.join(dir, 'Release_or_not_to_release.pdf');
  await p.pdf({ path: out, width: '1600px', height: '900px', printBackground: true });
  await browser.close();
  console.log(`${fs.readdirSync(thumbs).length} thumbnails, ${pages.length} PDF pages, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
})();
