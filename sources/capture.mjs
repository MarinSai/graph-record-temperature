import puppeteer from 'puppeteer-core';
const f = 'file://' + process.cwd() + '/dist-fr/index.html';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage();
const errs=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
for (const [w, ts] of [[1040, ['1.2','3.5','9','11.2','99']], [390, ['11.2','99']]]) {
  await p.setViewport({ width: w, height: 900, deviceScaleFactor: 2 });
  for (const t of ts) {
    await p.goto(f + '?t=' + t); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 300));
    await p.screenshot({ path: `cap_${w}_${t}.png`, fullPage: true });
  }
}
console.log('erreurs:', errs);
await b.close();
