// Ceny automatów na stronach linii (Smart/WestVend, Premium/Sielaff, OLE) i w konfiguratorze.
// Źródło: serwer Sklep za Stodołą (same ceny sprzedaży netto w PLN; WestVend i OLE liczone
// codziennie po kursie NBP). W HTML są wartości startowe — skrypt podmienia je na aktualne.
// Elementy: [data-cena="westvend:<id>" | "ole:<id>" | "sielaff:<id>"].
export const CENY_URL = 'https://www.sklepzastodola.pl/api/leads?cennik=automaty';

interface Model { id: string; netto?: number; od?: number | null }
export interface CenyAutomatow {
  westvend?: { modele: Model[] };
  ole?: { modele: Model[] };
  sielaff?: { modele: Model[] };
  kurs?: { kurs?: number };
}

/** Wersje językowe: PL pokazuje netto + brutto, EN/CS/SK netto w PLN + orientacyjnie w EUR (kurs NBP). */
export type Jezyk = 'pl' | 'en' | 'cs' | 'sk';
const TXT: Record<Jezyk, { od: string; netto: string; wycena: string; wycenaKrotko: string }> = {
  pl: { od: 'od ', netto: 'netto', wycena: 'Cena: wycena indywidualna', wycenaKrotko: 'wycena indywidualna' },
  en: { od: 'from ', netto: 'net', wycena: 'Price: on request', wycenaKrotko: 'price on request' },
  cs: { od: 'od ', netto: 'bez DPH', wycena: 'Cena: na dotaz', wycenaKrotko: 'cena na dotaz' },
  sk: { od: 'od ', netto: 'bez DPH', wycena: 'Cena: na vyžiadanie', wycenaKrotko: 'cena na vyžiadanie' },
};
const LOCALE: Record<Jezyk, string> = { pl: 'pl-PL', en: 'en-GB', cs: 'cs-CZ', sk: 'sk-SK' };
const KURS_STARTOWY = 4.46;

const liczba = (n: number, j: Jezyk): string => Math.round(n).toLocaleString(LOCALE[j]).replace(/[\u00a0\u202f]/g, ' ');
const pln = (n: number, j: Jezyk): string => (j === 'pl' ? `${liczba(n, j)} zł` : j === 'en' ? `PLN ${liczba(n, j)}` : `${liczba(n, j)} PLN`);
/** Orientacyjna cena w EUR, zaokrąglona do 100 €. */
export const eur = (netto: number, kurs: number, j: Jezyk): string => {
  const v = liczba(Math.round(netto / kurs / 100) * 100, j);
  return j === 'en' ? `≈ €${v}` : `≈ ${v} €`;
};

const zl = (n: number): string => `${Math.round(n).toLocaleString('pl-PL').replace(/ /g, ' ')} zł`;

/** Cena netto modelu i czy to cena „od” (Sielaff); null = wycena indywidualna / nieznany model. */
export function cenaModelu(dane: CenyAutomatow, klucz: string): { netto: number; od: boolean } | null {
  const [linia, id] = klucz.split(':');
  if (linia === 'sielaff') {
    const m = dane.sielaff?.modele.find((x) => x.id === id);
    return m && m.od ? { netto: m.od, od: true } : null;
  }
  const lista = linia === 'westvend' ? dane.westvend?.modele : linia === 'ole' ? dane.ole?.modele : undefined;
  const m = lista?.find((x) => x.id === id);
  return m && m.netto ? { netto: m.netto, od: false } : null;
}

export function tekstCeny(c: { netto: number; od: boolean } | null, format: string, j: Jezyk = 'pl'): string {
  const t = TXT[j];
  if (!c) return format === 'short' ? `— ${t.wycenaKrotko}` : t.wycena;
  const netto = `${c.od ? t.od : ''}${pln(c.netto, j)} ${t.netto}`;
  return format === 'short' ? `— ${netto}` : netto;
}

function jezyk(): Jezyk {
  const l = (document.documentElement.lang || 'pl').slice(0, 2).toLowerCase();
  return l === 'en' || l === 'cs' || l === 'sk' ? l : 'pl';
}

function zastosuj(dane: CenyAutomatow): void {
  const j = jezyk();
  const kurs = dane.kurs?.kurs && dane.kurs.kurs > 3 ? dane.kurs.kurs : KURS_STARTOWY;
  document.querySelectorAll<HTMLElement>('[data-cena]').forEach((el) => {
    const c = cenaModelu(dane, el.dataset.cena ?? '');
    const format = el.dataset.cenaFormat ?? '';
    const val = el.querySelector<HTMLElement>('.model-price__val');
    const brutto = el.querySelector<HTMLElement>('.model-price__brutto');
    if (val) {
      val.textContent = tekstCeny(c, format, j);
      if (brutto) {
        if (!c) brutto.textContent = '';
        else brutto.textContent = j === 'pl' ? `(${zl(c.netto * 1.23)} brutto)` : `(${eur(c.netto, kurs, j)})`;
      }
    } else if (el.classList.contains('wv-card__price')) {
      el.textContent = c ? `${pln(c.netto, j)} ${TXT[j].netto}` : TXT[j].wycenaKrotko;
    } else {
      el.textContent = tekstCeny(c, format, j);
    }
  });
}

function initCeny(): void {
  if (!document.querySelector('[data-cena]')) return;
  fetch(CENY_URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((d: CenyAutomatow | null) => { if (d) zastosuj(d); })
    .catch(() => { /* zostają ceny startowe z HTML */ });
}

if (typeof document !== 'undefined') initCeny();
