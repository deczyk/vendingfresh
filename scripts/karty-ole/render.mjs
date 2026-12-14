// Polskie karty techniczne automatow OLE (public/ole/karty/<id>-pl.pdf).
// Strona 1: dane po polsku (modele.json - te same dane co w ofertach, z kart producenta
// olevending.es), dalej strony karty producenta przetlumaczone na polski (tlumacz.py) - dokleja je merge.py.
// Bez cen. Uruchomienie: python3 scripts/karty-ole/tlumacz.py <PDF producenta> <katalog JPEG>,
// potem node scripts/karty-ole/render.mjs <katalog JPEG z tlumacz.py>
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '../..');
const origDir = process.argv[2] || ''; // katalog z przetlumaczonymi stronami producenta (JPEG)
const outDir = path.join(root, 'public/ole/karty');
// modele bez dolaczanych stron producenta (brak karty albo karta z cenami producenta)
const BEZ_STRON_PRODUCENTA = ['ole_in_one', 'ole_protein'];
fs.mkdirSync(outDir, { recursive: true });
const modele = JSON.parse(fs.readFileSync(path.join(dir, 'modele.json'), 'utf8'));
const fontsDir = path.join(root, 'scripts/catalog/fonts');
const font = (name) => `data:font/woff2;base64,${fs.readFileSync(path.join(fontsDir, name)).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const GRUPY = { farm: 'Produkty z gospodarstwa i świeże', snack: 'Przekąski i napoje', hot: 'Dania na ciepło', kawa: 'Kawa i napoje' };

function html(m) {
  const foto = path.join(root, 'public/ole', `${m.id.replace(/_/g, '-')}.webp`);
  const img = fs.existsSync(foto) ? `data:image/webp;base64,${fs.readFileSync(foto).toString('base64')}` : '';
  const rows = m.specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
  return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:700;src:url(${font('fraunces-latin-ext-700-normal.woff2')});unicode-range:U+0100-02AF}
@font-face{font-family:F;font-weight:700;src:url(${font('fraunces-latin-700-normal.woff2')});unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:J;font-weight:400;src:url(${font('plus-jakarta-sans-latin-ext-400-normal.woff2')});unicode-range:U+0100-02AF}
@font-face{font-family:J;font-weight:400;src:url(${font('plus-jakarta-sans-latin-400-normal.woff2')});unicode-range:U+0000-00FF,U+2000-206F,U+2212}
@font-face{font-family:J;font-weight:700;src:url(${font('plus-jakarta-sans-latin-ext-700-normal.woff2')});unicode-range:U+0100-02AF}
@font-face{font-family:J;font-weight:700;src:url(${font('plus-jakarta-sans-latin-700-normal.woff2')});unicode-range:U+0000-00FF,U+2000-206F,U+2212}
@page{size:A4;margin:0}
*{box-sizing:border-box}body{margin:0;font-family:J,sans-serif;color:#1E2A28;background:#F7F5F0}
.page{width:210mm;height:297mm;padding:16mm 16mm 14mm;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0E5C5C;padding-bottom:8px}
.brand{font-family:F;font-weight:700;font-size:20px;color:#0E5C5C;letter-spacing:.5px}.brand b{color:#C9A227}
.kicker{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#3D7A7A;font-weight:700}
h1{font-family:F;font-size:34px;margin:18px 0 4px;color:#083D3D}
.lead{font-size:14px;margin:0 0 16px;color:#3D7A7A}
.main{display:flex;gap:22px;flex:1}
.foto{width:38%;background:#FFFDF8;border:1px solid #E5DFD2;border-radius:12px;display:flex;align-items:center;justify-content:center;padding:14px;max-height:150mm}
.foto img{max-width:100%;max-height:140mm;object-fit:contain}
.dane{flex:1}
table{width:100%;border-collapse:collapse;font-size:11.5px}
th{text-align:left;width:38%;color:#3D7A7A;font-weight:700;padding:8px 8px 8px 0;vertical-align:top;border-bottom:1px solid #E5DFD2}
td{padding:8px 0;border-bottom:1px solid #E5DFD2;vertical-align:top}
h2{font-family:F;font-size:16px;color:#0E5C5C;margin:0 0 6px}
.box{margin-top:16px;background:#F3E3A6;border-radius:10px;padding:12px 14px;font-size:11px;line-height:1.5}
.foot{margin-top:auto;font-size:9px;gap:16px;color:#3D7A7A;border-top:1px solid #E5DFD2;padding-top:8px;display:flex;justify-content:space-between}
</style></head><body><div class="page">
<div class="top"><div class="brand">Vending<b>Fresh</b></div><div class="kicker">Karta techniczna · Linia OLE</div></div>
<h1>Automat ${esc(m.nazwa)}</h1>
<p class="lead">${esc(m.krotko)}${GRUPY[m.grupa] ? ` · ${esc(GRUPY[m.grupa])}` : ''}</p>
<div class="main">
<div class="foto">${img ? `<img src="${img}" alt="">` : ''}</div>
<div class="dane"><h2>Dane techniczne</h2><table>${rows}</table>
<div class="box"><b>Dobrze wiedzieć:</b> automat oklejamy Twoim logo i napisami. Transport z Hiszpanii i montaż wyceniamy osobno. Możesz kupić za gotówkę, w leasingu albo z dofinansowaniem (ARiMR).${m.kitAutonomii ? '<br><b>Uwaga:</b> praca bez przyłącza wody wymaga kitu autonomii (wycena osobno).' : ''}<br>Cenę i wyposażenie dobierzesz w konfiguratorze: <a href="https://vendingfresh.pl/konfigurator" style="color:#0E5C5C;font-weight:700">vendingfresh.pl/konfigurator</a></div>
</div></div>
<div class="foot"><span>Producent: OLE Vending (Hiszpania). Dane z karty producenta; ${origDir && !BEZ_STRON_PRODUCENTA.includes(m.id) ? 'na kolejnych stronach karta producenta w tłumaczeniu na polski.' : 'szczegóły potwierdzamy przy wycenie.'}</span><span>kontakt@vendingfresh.pl · +48 735 115 427</span></div>
</div></body></html>`;
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage();
for (const m of modele) {
  await page.setContent(html(m), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(outDir, `${m.id.replace(/_/g, '-')}-pl.pdf`);
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log('karta', out);
}
await browser.close();
if (origDir) execFileSync('python3', ['-I', path.join(dir, 'merge.py'), outDir, origDir], { stdio: 'inherit' });
