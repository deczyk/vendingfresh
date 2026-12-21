import { getClaudeClient } from './_lib/claude.js';
import { buildLeadPrompt, summarizeLead } from './_lib/lead-summary.js';
import { doborAutomatu, MODELE_DOBORU } from './_lib/dobor-automatu.js';

const LEADS_ENDPOINT = 'https://www.sklepzastodola.pl/api/leads';
const MAX_PAYLOAD_SIZE = 20000;

export function validateLeadPayload(body) {
  if (!body || typeof body !== 'object') {
    return 'Nieprawidłowe dane.';
  }
  if (body.marka !== 'vendingfresh') {
    return 'Nieprawidłowa marka.';
  }
  if (body.typ !== 'konfigurator' && body.typ !== 'kontakt') {
    return 'Nieprawidłowy typ zgłoszenia.';
  }
  if (!body.payload || typeof body.payload !== 'object') {
    return 'Brak danych formularza.';
  }
  if (JSON.stringify(body.payload).length > MAX_PAYLOAD_SIZE) {
    return 'Zgłoszenie jest za duże.';
  }
  if (body.payload.website) {
    return 'Nieprawidłowe zgłoszenie.';
  }
  return null;
}

// Czytelne nazwy wyborów z konfiguratora (wartości z konfigurator.html) - do oferty dla klienta.
const LINIA_LABELS = { smart: 'Smart — WestVend', premium: 'Premium — Sielaff', ole: 'OLE — automaty specjalne', doradzcie: 'do doradzenia' };
const MODEL_LABELS = {
  wv_hybrid: 'WV Hybrid', wv_8: 'WV 8',
  siline_snack_combi: 'SiLine Snack & Combi', sn48: 'SN48', siline_gf: 'SiLine GF', robimat_x: 'Robimat X',
  seria_fk: 'Seria FK', outdoor: 'Outdoor (RO)', siline_public: 'SiLine Public (RP)',
};
const OPTION_LABELS = {
  uklad_spiral_pod_produkty: 'Układ spiral pod produkty klienta', weryfikacja_wieku: 'Weryfikacja wieku', alarm: 'Alarm',
  zamek_bezpieczenstwa: 'Zamek bezpieczeństwa', mocowanie_podloga_sciana: 'Mocowanie do podłogi lub ściany',
  indywidualna_okleina: 'Indywidualna okleina', wersja_outdoor: 'Wersja zewnętrzna / daszek outdoor',
  szkolenie_na_miejscu: 'Szkolenie na miejscu', winda: 'Winda — delikatne wydawanie', bariera_swietlna: 'Bariera świetlna',
  spirale_i_popychacze: 'Spirale i popychacze pod kształt opakowań', pakiet_designu_led: 'Pakiet designu A — panel LED',
  panel_antywandalowy: 'Panel antywandalowy 8 mm', rama_antywlamaniowa_keso: 'Rama antywłamaniowa (KESO)',
  ogrzewanie_przeciwmrozowe: 'Ogrzewanie przeciwmrozowe', szyba_uv: 'Szyba bezpieczna z filtrem UV',
  panel_tylny_reklama: 'Dodatkowy panel tylny na reklamę', automat_do_kawy: 'Automat do kawy obok',
  rozmiar_na_wymiar: 'Rozmiar automatu pod miejsce klienta', komory_na_wymiar: 'Komory na wymiar produktów',
  kilka_temperatur: 'Różne temperatury w komorach', oklejenie: 'Oklejenie z logo i napisami', ekran: 'Ekran z logo',
  karta_blik: 'Płatność kartą i BLIK', gotowka: 'Płatność gotówką', telemetria: 'Telemetria',
};
const PRODUCT_LABELS = {
  chleb: 'chleb', jajka: 'jajka', sery: 'sery', nabial: 'nabiał', ziemniaki: 'ziemniaki', warzywa: 'warzywa', owoce: 'owoce',
  mieso: 'mięso', wedliny: 'wędliny', dania: 'dania gotowe', miod: 'miód', przetwory: 'przetwory', napoje: 'napoje',
  kwiaty: 'kwiaty', ciastka: 'ciastka i słodycze',
};

/**
 * Pola konfiguratora (nie zagranicznego formularza) dla sklepzastodola.pl/api/leads: dzięki
 * vf_konfigurator serwer traktuje zgłoszenie 1:1 jak konfigurator SZS - konfiguracja na karcie
 * klienta i w powiadomieniach, a klient dostaje mail z ofertą + PDF.
 */
export function buildKonfiguratorFields(payload) {
  const linia = payload.linia || '';
  const model = ['smart', 'premium', 'ole'].includes(linia) && payload.modelAutomatu && payload.modelAutomatu !== 'doradzcie'
    ? String(payload.modelAutomatu) : '';
  const opcje = [
    ...(Array.isArray(payload.opcjeLinii) ? payload.opcjeLinii : []),
    ...(payload.kolorObudowy ? [`Kolor obudowy: ${payload.kolorObudowy}`] : []),
    ...(Array.isArray(payload.platnosci) ? payload.platnosci.map((v) => OPTION_LABELS[v] || v) : []),
  ].map(String).filter(Boolean);
  const produkty = [
    ...(Array.isArray(payload.produkty) ? payload.produkty.map((v) => PRODUCT_LABELS[v] || v) : []),
    ...(payload.produktInne ? [payload.produktInne] : []),
  ];
  const konfiguracja = [
    linia ? `Linia: ${LINIA_LABELS[linia] || linia}` : '',
    model ? `Model: ${MODEL_LABELS[model] || model.replace(/^ole_/, 'OLE ').replace(/_/g, ' ').toUpperCase()}` : '',
    payload.doborAutomatu ? `Dobór: automat dobrany do odpowiedzi klienta${payload.doborAutomatu.powod ? ` — ${payload.doborAutomatu.powod}` : ''}` : '',
    Array.isArray(payload.oleOpcje) && payload.oleOpcje.length ? `Płatności OLE: ${payload.oleOpcje.join(', ')}` : '',
    opcje.length ? `Opcje: ${opcje.join(', ')}` : '',
    payload.liczbaAutomatow && payload.liczbaAutomatow !== '1' ? `Liczba automatów: ${payload.liczbaAutomatow}` : '',
    produkty.length ? `Produkty: ${produkty.join(', ')}` : '',
    payload.temperatura ? `Temperatura: ${payload.temperatura}` : '',
    payload.lokalizacja ? `Lokalizacja: ${payload.lokalizacja}${payload.miejscowoscTyp ? ` (${payload.miejscowoscTyp})` : ''}` : '',
  ].filter(Boolean).join(' | ');
  return {
    vf_konfigurator: true,
    vf_linia: linia,
    vf_model: model,
    vf_model_nazwa: MODEL_LABELS[model] || (MODELE_DOBORU[linia] && MODELE_DOBORU[linia][model]) || '',
    vf_opcje: opcje.slice(0, 15),
    // Id opcji i lokalizacja - serwer SZS liczy z nich cene automatu w ofercie (WestVend, Sielaff Combi-M).
    vf_opcje_id: Array.isArray(payload.platnosci) ? payload.platnosci.filter((v) => typeof v === 'string').slice(0, 15) : [],
    vf_lokalizacja: typeof payload.lokalizacja === 'string' ? payload.lokalizacja.slice(0, 40) : '',
    konfiguracja,
  };
}

export function buildLeadsRequestBody(payload, aiSummary = null, typ = 'kontakt') {
  const produkty = Array.isArray(payload.produkty) && payload.produkty.length > 0
    ? payload.produkty.join(', ')
    : (payload.produktInne || '');
  const platnosci = Array.isArray(payload.platnosci) && payload.platnosci.length > 0
    ? payload.platnosci.join(', ')
    : '';

  const modelLabels = {
    zakup: 'zakup na własność',
  };
  const model = modelLabels[payload.model] || payload.model || '—';

  const notes = [
    ...(payload.jezyk ? [`Język strony: ${payload.jezyk} (zapytanie z zagranicznej wersji strony)`] : []),
    `Model współpracy: ${model}`,
    ...(payload.linia ? [`Linia automatów: ${{ smart: 'Smart (Westvend)', premium: 'Premium (Sielaff)', ole: 'OLE (OLE Vending)', doradzcie: 'do doradzenia' }[payload.linia] || payload.linia}`] : []),
    `Produkty: ${produkty || '—'}`,
    ...(payload.modelAutomatu ? [`Model automatu: ${payload.modelAutomatu}`] : []),
    ...(payload.doborAutomatu ? [`Dobór automatyczny (${payload.doborAutomatu.zrodlo === 'ai' ? 'AI z bazą kart producentów' : 'reguły'}): klient zaznaczył „doradźcie” — dobrano ${payload.doborAutomatu.nazwa}. ${payload.doborAutomatu.powod}`.trim()] : []),
    ...(Array.isArray(payload.oleOpcje) && payload.oleOpcje.length ? [`Opcje OLE: ${payload.oleOpcje.join(', ')}`] : []),
    ...(payload.kolorObudowy ? [`Kolor obudowy: ${payload.kolorObudowy}`] : []),
    ...(Array.isArray(payload.opcjeLinii) && payload.opcjeLinii.length ? [`Opcje linii: ${payload.opcjeLinii.join('; ')}`] : []),
    ...(payload.liczbaAutomatow && payload.liczbaAutomatow !== '1' ? [`Liczba automatów: ${payload.liczbaAutomatow}`] : []),
    `Opakowanie: ${[payload.opakowanie, payload.opakowanieInne].filter(Boolean).join(' — ') || '—'} (wymiary: ${payload.wymiary || '—'})`,
    `Temperatura: ${payload.temperatura || '—'}`,
    `Wolumen / osoby na miejscu: ${payload.wolumenDzienny || '—'} (liczba produktów: ${payload.liczbaProduktow || '—'})`,
    `Częstotliwość uzupełniania: ${payload.czestotliwosc || '—'}`,
    `Lokalizacja: ${payload.lokalizacja || '—'} (${payload.miejscowoscTyp || '—'})`,
    `Płatności i dodatki: ${platnosci || '—'}`,
  ].join('\n');
  const notesWithSummary = aiSummary ? `${notes}\n\n--- Podsumowanie zgłoszenia (do weryfikacji) ---\n${aiSummary}` : notes;

  return {
    source: 'kontakt',
    marka: 'vendingfresh',
    zainteresowanie: [
      payload.jezyk ? `Zapytanie VendingFresh (${String(payload.jezyk).toUpperCase()})` : 'Konfigurator VendingFresh',
      payload.model ? model : null,
    ].filter(Boolean).join(' — '),
    produkt: produkty,
    imie: payload.imie || '',
    telefon: payload.telefon || '',
    email: payload.email || '',
    miejscowosc: payload.miejscowoscKontakt || '',
    website: payload.website || '',
    notes: notesWithSummary,
    // Konfigurator po polsku (nie zagraniczny formularz z polem jezyk) = oferta jak na sklepzastodola.pl.
    ...(typ === 'konfigurator' && !payload.jezyk ? buildKonfiguratorFields(payload) : {}),
    // Automat OLE: panel liczy cenę z cennika serwera i otwiera konfigurator oferty z tym wyborem.
    ...(payload.linia === 'ole' && /^ole_[a-z0-9_]+$/.test(String(payload.modelAutomatu || ''))
      ? { offer_config: { products: ['ole'], ole: { model: payload.modelAutomatu, opcje: Array.isArray(payload.oleOpcje) ? payload.oleOpcje : [] } } }
      : {}),
  };
}

/** Wynik doboru -> payload z linią i modelem (oryginał bez zmian). */
export function applyDobor(payload, dobor) {
  if (!dobor) return payload;
  return {
    ...payload,
    linia: dobor.linia,
    modelAutomatu: dobor.model,
    doborAutomatu: dobor,
    doborOpis: `${dobor.nazwa} — ${dobor.powod}`,
  };
}

async function sendToLeadsApi(payload, aiSummary, typ) {
  const response = await fetch(LEADS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildLeadsRequestBody(payload, aiSummary, typ)),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`leads API responded ${response.status}: ${detail}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const error = validateLeadPayload(req.body);
  if (error) {
    res.status(400).json({ error });
    return;
  }

  try {
    // Best effort: a missing key or a failed AI call just sends the lead without a summary.
    // „Doradźcie” w konfiguratorze: automat dobierany z bazy kart producentów (AI albo reguły),
    // żeby klient od razu dostał ofertę z konkretnym modelem i ceną.
    const konf = req.body.typ === 'konfigurator';
    const client = konf ? getClaudeClient() : null;
    const dobor = konf ? await doborAutomatu(req.body.payload, client, buildLeadPrompt(req.body.payload)) : null;
    const payload = applyDobor(req.body.payload, dobor);
    const aiSummary = konf ? await summarizeLead(payload, client) : null;
    await sendToLeadsApi(payload, aiSummary, req.body.typ);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('konfigurator handler error', err);
    res.status(500).json({ error: 'Nie udało się zapisać zgłoszenia.' });
  }
}
