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
}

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

export function tekstCeny(c: { netto: number; od: boolean } | null, format: string): string {
  if (!c) return format === 'short' ? '— wycena indywidualna' : 'Cena: wycena indywidualna';
  const netto = `${c.od ? 'od ' : ''}${zl(c.netto)} netto`;
  return format === 'short' ? `— ${netto}` : netto;
}

function zastosuj(dane: CenyAutomatow): void {
  document.querySelectorAll<HTMLElement>('[data-cena]').forEach((el) => {
    const c = cenaModelu(dane, el.dataset.cena ?? '');
    const format = el.dataset.cenaFormat ?? '';
    const val = el.querySelector<HTMLElement>('.model-price__val');
    const brutto = el.querySelector<HTMLElement>('.model-price__brutto');
    if (val) {
      val.textContent = tekstCeny(c, format);
      if (brutto) brutto.textContent = c ? `(${zl(c.netto * 1.23)} brutto)` : '';
    } else if (el.classList.contains('wv-card__price')) {
      el.textContent = c ? `${zl(c.netto)} netto` : 'wycena indywidualna';
    } else {
      el.textContent = tekstCeny(c, format);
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
