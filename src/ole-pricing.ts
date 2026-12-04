// Ceny automatów OLE w konfiguratorze. Cennik (same ceny sprzedaży netto w PLN) pochodzi
// z serwera Sklep za Stodołą — ceny zakupu i narzut nie są w tym repozytorium.
export const OLE_PRICES_URL = 'https://www.sklepzastodola.pl/api/leads?cennik=ole';

export interface OlePriceTable {
  modele: { id: string; nazwa: string; netto: number; uwaga?: string }[];
  opcje: { id: string; label: string; netto: number }[];
}

const zl = (n: number): string => `${Math.round(n).toLocaleString('pl-PL')} zł`;

export function formatZl(n: number): string {
  return zl(n);
}

/** Suma netto dla wybranego modelu i opcji; null, gdy model nie ma ceny (np. „doradźcie”). */
export function oleTotal(table: OlePriceTable, model: string, opcje: string[]): number | null {
  const m = table.modele.find((x) => x.id === model);
  if (!m) return null;
  return opcje.reduce((sum, id) => sum + (table.opcje.find((o) => o.id === id)?.netto ?? 0), m.netto);
}

export function oleTotalText(table: OlePriceTable, model: string, opcje: string[]): string {
  const total = oleTotal(table, model, opcje);
  if (total === null) return '';
  const m = table.modele.find((x) => x.id === model);
  return `Razem: ${zl(total)} netto (${zl(total * 1.23)} brutto) — bez transportu i montażu.${m?.uwaga ? ` ${m.uwaga}.` : ''}`;
}

function initOlePrices(): void {
  const form = document.getElementById('config-form');
  if (!form || !form.querySelector('[data-ole-price]')) return;
  let table: OlePriceTable | null = null;

  const update = (): void => {
    const totalEl = document.getElementById('ole-total');
    if (!table || !totalEl) return;
    const model = form.querySelector<HTMLInputElement>('[data-linia-opts="ole"] input[name="model-automatu"]:checked')?.value ?? '';
    const opcje = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="ole-opcje"]:checked')).map((el) => el.value);
    const text = oleTotalText(table, model, opcje);
    totalEl.textContent = text;
    totalEl.hidden = !text;
  };

  fetch(OLE_PRICES_URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((d: OlePriceTable | null) => {
      if (!d || !Array.isArray(d.modele)) return;
      table = d;
      d.modele.forEach((m) => {
        const el = form.querySelector(`[data-ole-price="${CSS.escape(m.id)}"]`);
        if (el) el.textContent = `— ${zl(m.netto)} netto`;
      });
      d.opcje.forEach((o) => {
        const el = form.querySelector(`[data-ole-opt-price="${CSS.escape(o.id)}"]`);
        if (el) el.textContent = `+ ${zl(o.netto)} netto`;
      });
      update();
    })
    .catch(() => {
      // Bez cennika konfigurator działa dalej — cenę podamy w wycenie.
      const note = form.querySelector('[data-ole-note]');
      if (note) note.textContent = 'Cenę wybranego modelu podamy w wycenie.';
    });

  form.addEventListener('change', update);
}

if (typeof document !== 'undefined') initOlePrices();
