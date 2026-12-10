// Wyszukiwarka (lupa w menu). Indeks: /search-index.json (scripts/build-search-index.mjs),
// ładowany dopiero po otwarciu. Szuka bez polskich znaków ("zolty" = "żółty"), tylko w stronach
// w języku bieżącej strony.
import { track } from './analytics';

interface IndexPage {
  url: string;
  lang: string;
  title: string;
  desc: string;
  headings: string[];
  text: string;
}
interface Page extends IndexPage {
  nTitle: string;
  nHead: string;
  nDesc: string;
  nText: string;
}
export interface SearchHit {
  url: string;
  title: string;
  snip: string;
}

const T: Record<string, Record<string, string>> = {
  pl: {
    btn: 'Szukaj na stronie',
    ph: 'Szukaj: automat na jajka, leasing, Sielaff, cena…',
    hint: 'Wpisz, czego szukasz — np. <b>jajka</b>, <b>leasing</b>, <b>ile kosztuje automat</b>.',
    loading: 'Wczytuję…',
    none: 'Nic nie znaleźliśmy dla „{q}”.',
    fail: 'Wyszukiwarka chwilowo nie działa.',
    call: 'Zadzwoń: <a href="tel:+48735115427">735 115 427</a> albo <a href="/kontakt">napisz do nas</a> — odpowiemy.',
    close: 'Zamknij',
  },
  en: {
    btn: 'Search the site',
    ph: 'Search: egg vending machine, leasing, Sielaff…',
    hint: 'Type what you are looking for — e.g. <b>eggs</b>, <b>bread</b>, <b>price</b>.',
    loading: 'Loading…',
    none: 'Nothing found for “{q}”.',
    fail: 'Search is temporarily unavailable.',
    call: 'Call: <a href="tel:+48735115427">+48 735 115 427</a> or <a href="/en/inquiry">send an inquiry</a>.',
    close: 'Close',
  },
  cs: {
    btn: 'Hledat na webu',
    ph: 'Hledat: automat na vejce, leasing, Sielaff…',
    hint: 'Napište, co hledáte — např. <b>vejce</b>, <b>pečivo</b>, <b>cena</b>.',
    loading: 'Načítám…',
    none: 'Pro „{q}” jsme nic nenašli.',
    fail: 'Vyhledávání je dočasně nedostupné.',
    call: 'Zavolejte: <a href="tel:+48735115427">+48 735 115 427</a> nebo <a href="/cs/poptavka">pošlete poptávku</a>.',
    close: 'Zavřít',
  },
  sk: {
    btn: 'Hľadať na webe',
    ph: 'Hľadať: automat na vajcia, leasing, Sielaff…',
    hint: 'Napíšte, čo hľadáte — napr. <b>vajcia</b>, <b>pečivo</b>, <b>cena</b>.',
    loading: 'Načítavam…',
    none: 'Pre „{q}” sme nič nenašli.',
    fail: 'Vyhľadávanie je dočasne nedostupné.',
    call: 'Zavolajte: <a href="tel:+48735115427">+48 735 115 427</a> alebo <a href="/sk/dopyt">pošlite dopyt</a>.',
    close: 'Zavrieť',
  },
};

const ICON =
  '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';

export const norm = (s: unknown): string =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l');
const esc = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

export function prepare(list: IndexPage[]): Page[] {
  return list.map((p) => ({
    ...p,
    nTitle: norm(p.title),
    nHead: norm(p.headings.join(' ')),
    nDesc: norm(p.desc),
    nText: norm(p.text),
  }));
}

// Fragment treści wokół pierwszego trafienia, z podświetlonymi słowami.
function snippet(text: string, words: string[]): string {
  const n = norm(text);
  let pos = -1;
  words.forEach((w) => {
    const i = n.indexOf(w);
    if (i >= 0 && (pos < 0 || i < pos)) pos = i;
  });
  const start = Math.max(0, pos - 70);
  const s = text.slice(start, start + 200);
  const ns = n.slice(start, start + 200);
  const marks: [number, number][] = [];
  words.forEach((w) => {
    let i = ns.indexOf(w);
    while (i >= 0) {
      // podświetlaj tylko od początku słowa (żeby "na" nie świeciło w środku "oznakowanie")
      if (i === 0 || !/[a-z0-9]/.test(ns[i - 1])) marks.push([i, i + w.length]);
      i = ns.indexOf(w, i + w.length);
    }
  });
  marks.sort((a, b) => a[0] - b[0]);
  let out = '';
  let last = 0;
  marks.forEach(([a, b]) => {
    if (a < last) return;
    out += `${esc(s.slice(last, a))}<mark>${esc(s.slice(a, b))}</mark>`;
    last = b;
  });
  out += esc(s.slice(last));
  return (start > 0 ? '…' : '') + out + (start + 200 < text.length ? '…' : '');
}

export function search(pages: Page[], q: string): SearchHit[] {
  const words = norm(q)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);
  if (!words.length) return [];
  return pages
    .map((p) => {
      let score = 0;
      for (const w of words) {
        const s =
          (p.nTitle.includes(w) ? 12 : 0) +
          (p.nHead.includes(w) ? 6 : 0) +
          (p.nDesc.includes(w) ? 4 : 0) +
          (p.nText.includes(w) ? 1 + Math.min(4, p.nText.split(w).length - 2) : 0);
        if (!s) return null; // wszystkie słowa muszą wystąpić
        score += s;
      }
      return { p, score };
    })
    .filter((x): x is { p: Page; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map(({ p }) => {
      const src = words.some((w) => p.nText.includes(w)) ? p.text : p.desc;
      return { url: p.url, title: p.title, snip: snippet(src || p.desc, words) };
    });
}

export function initSearch(): void {
  const nav = document.querySelector<HTMLElement>('.site-header .nav');
  if (!nav || document.getElementById('site-search')) return;
  const lang = (document.documentElement.lang || 'pl').slice(0, 2);
  const t = T[lang] ?? T.pl;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'search-btn';
  btn.setAttribute('aria-label', t.btn);
  btn.title = t.btn;
  btn.innerHTML = ICON;
  const toggle = nav.querySelector('.nav__toggle');
  if (toggle) nav.insertBefore(btn, toggle);
  else nav.appendChild(btn);

  const modal = document.createElement('div');
  modal.className = 'site-search';
  modal.id = 'site-search';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', t.btn);
  modal.innerHTML = `<div class="site-search__box">
    <div class="site-search__bar">${ICON}<input type="search" enterkeyhint="search" placeholder="${esc(t.ph)}" aria-label="${esc(t.btn)}" autocomplete="off"><button type="button" class="site-search__close" aria-label="${esc(t.close)}">✕</button></div>
    <div class="site-search__results" aria-live="polite"></div>
  </div>`;
  document.body.appendChild(modal);
  const input = modal.querySelector('input') as HTMLInputElement;
  const results = modal.querySelector('.site-search__results') as HTMLElement;

  let pages: Page[] | null = null;
  let loading: Promise<void> | null = null;
  let loadFailed = false;
  let active = -1;

  function load(): Promise<void> {
    if (pages) return Promise.resolve();
    if (!loading) {
      loading = fetch('/search-index.json')
        .then((r) => r.json())
        .then((d: { pages?: IndexPage[] }) => {
          const all = d.pages ?? [];
          const same = all.filter((p) => p.lang === lang);
          pages = prepare(same.length ? same : all);
        })
        .catch(() => {
          pages = [];
          loadFailed = true;
          loading = null;
        });
    }
    return loading;
  }

  function render(): void {
    const q = input.value.trim();
    active = -1;
    if (!q) {
      results.innerHTML = `<div class="site-search__empty">${t.hint}</div>`;
      return;
    }
    if (!pages) {
      results.innerHTML = `<div class="site-search__empty">${t.loading}</div>`;
      void load().then(render);
      return;
    }
    if (loadFailed) {
      results.innerHTML = `<div class="site-search__empty">${t.fail} ${t.call}</div>`;
      pages = null;
      loadFailed = false;
      return;
    }
    const list = search(pages, q);
    results.innerHTML = list.length
      ? list
          .map(
            (r) =>
              `<a class="site-search__item" href="${esc(r.url)}"><div class="site-search__title">${esc(r.title)}</div><div class="site-search__snip">${r.snip}</div></a>`,
          )
          .join('')
      : `<div class="site-search__empty">${t.none.replace('{q}', esc(q))} ${t.call}</div>`;
  }

  function open(): void {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    void load();
    render();
    setTimeout(() => input.focus(), 30);
    track('search_open');
  }
  function close(): void {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    btn.focus();
    const q = input.value.trim();
    if (q) track('search', { search_term: q.slice(0, 80) });
  }

  btn.addEventListener('click', open);
  modal.querySelector('.site-search__close')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  let timer: number | undefined;
  input.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(render, 120);
  });
  input.addEventListener('keydown', (e) => {
    const items = results.querySelectorAll<HTMLAnchorElement>('.site-search__item');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle('active', i === active));
      items[active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items.length) {
      e.preventDefault();
      items[active >= 0 ? active : 0].click();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      close();
      return;
    }
    const tag = (e.target as HTMLElement | null)?.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable;
    if (!modal.classList.contains('open') && ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)))) {
      e.preventDefault();
      open();
    }
  });
}
