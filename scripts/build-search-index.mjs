// Buduje public/search-index.json dla wyszukiwarki (lupa w menu, src/search.ts).
// Źródło listy stron: public/sitemap.xml. Uruchamiane automatycznie w `npm run build`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.replace(/\/$/, '') || '/');

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
const clean = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function fileFor(path) {
  const rel = path === '/' ? 'index.html' : path.slice(1);
  for (const f of [rel.endsWith('.html') ? rel : `${rel}.html`, join(rel, 'index.html')]) {
    if (existsSync(join(root, f))) return join(root, f);
  }
  return null;
}

function extract(html) {
  const lang = (html.match(/<html[^>]*\blang="([a-z]+)"/i) || [])[1] || 'pl';
  const title = clean((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s*[|—–-]\s*VendingFresh.*$/i, '');
  const desc = decode((html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '');
  const body = ((html.match(/<body[^>]*>([\s\S]*)<\/body>/i) || [])[1] || html)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|nav|header|footer|template)\b[\s\S]*?<\/\1>/gi, ' ');
  const headings = [...body.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((m) => clean(m[1])).filter(Boolean).slice(0, 30);
  return { lang, title, desc, headings, text: clean(body).slice(0, 6000) };
}

const pages = [];
for (const url of urls) {
  const file = fileFor(url);
  if (!file) {
    console.warn(`[search-index] brak pliku dla ${url}`);
    continue;
  }
  pages.push({ url, ...extract(readFileSync(file, 'utf8')) });
}
writeFileSync(join(root, 'public/search-index.json'), JSON.stringify({ generated: new Date().toISOString(), pages }));
console.log(`[search-index] ${pages.length} stron → public/search-index.json`);
