import { BAZA_AUTOMATOW } from './baza-automatow-dane.js';
import { responseText } from './claude.js';

// Dobór automatu, gdy klient zaznaczył w konfiguratorze „Nie wiem — doradźcie” (linia albo model).
// AI dostaje bazę wiedzy z kart producentów (bez cen) i wybiera model z listy, którą obsługuje
// oferta na sklepzastodola.pl (cena, zdjęcie, karta PDF). Bez klucza albo przy błędzie — reguły.
// Mocniejszy model niż do podsumowania: tu liczy się trafność doboru, nie tylko streszczenie.
export const DOBOR_MODEL = 'claude-sonnet-5-5';

// Modele, które oferta z konfiguratora umie wycenić i pokazać: linia -> { id: nazwa }.
export const MODELE_DOBORU = {
  smart: { wv_hybrid: 'WV Hybrid', wv_8: 'WV 8' },
  premium: {
    siline_snack_combi: 'SiLine Snack & Combi', outdoor: 'Outdoor (RO)', siline_public: 'SiLine Public (RP)',
    sn48: 'SN48', siline_gf: 'SiLine GF', robimat_x: 'Robimat X', seria_fk: 'Seria FK',
  },
  ole: {
    ole_bio: 'OLE BIO', ole_50_lift: 'OLE 50 LIFT', ole_140_lift: 'OLE 140 LIFT', ole_frost: 'OLE FROST',
    ole_27: 'OLE 27', ole_40: 'OLE 40', ole_50: 'OLE 50', ole_street_food: 'OLE STREET FOOD', ole_pizza: 'OLE PIZZA',
    ole_fry_box: 'OLE FRY-BOX', ole_ramen: 'OLE RAMEN', ole_cafetin: 'OLE CAFETÍN 2.0', ole_400: 'OLE 400',
    ole_in_one: 'OLE IN ONE', ole_protein: 'OLE PROTEIN',
  },
};

/** true, gdy klient zostawił dobór nam (linia „doradzcie” albo model „doradzcie”/pusty w linii). */
export function needsDobor(p = {}) {
  if (p.jezyk) return false; // zagraniczne zapytania — bez automatycznej oferty
  if (!p.linia || p.linia === 'doradzcie') return true;
  return Boolean(MODELE_DOBORU[p.linia]) && (!p.modelAutomatu || p.modelAutomatu === 'doradzcie');
}

/** Tekst bazy wiedzy do promptu (bez cen — te liczy serwer oferty). */
export function bazaText() {
  return [
    'BAZA WIEDZY O AUTOMATACH (dane z kart producentów; „dobór” = wnioski handlowe). Wymiary: szer. × gł. × wys.',
    'ZASADY DOBORU:',
    ...BAZA_AUTOMATOW.zasady.map((z) => `- ${z}`),
    'MODELE:',
    ...BAZA_AUTOMATOW.modele.map((m) => `- ${m.nazwa} (${m.marka}) — ${m.typ}. Dane: ${m.dane}. Dobór: ${m.dobor}`),
  ].join('\n');
}

function allowedList(linia) {
  const linie = MODELE_DOBORU[linia] ? [linia] : Object.keys(MODELE_DOBORU);
  return linie.flatMap((l) => Object.entries(MODELE_DOBORU[l]).map(([id, nazwa]) => `${l}/${id} = ${nazwa}`)).join('\n');
}

const SYSTEM = `Jesteś doradcą technicznym VendingFresh / Sklep za Stodołą. Dobierasz JEDEN automat sprzedażowy do odpowiedzi klienta z konfiguratora: jego produktów, temperatury, miejsca (wewnątrz / pod wiatą / na zewnątrz przy drodze / miejsce publiczne), skali sprzedaży i opakowań. Kieruj się zasadami doboru i danymi z kart w bazie wiedzy. Wybierasz wyłącznie z listy dozwolonych modeli. Mleko nalewane z kanny to mlekomat BRUNIMAT — wtedy nadal wybierz automat na pozostałe produkty, jeśli jakieś są, a mlekomat wspomnij w polu powod.
Odpowiedz WYŁĄCZNIE obiektem JSON, bez markdownu: {"linia":"smart|premium|ole","model":"id z listy","powod":"1–2 zdania po polsku do klienta: dlaczego ten automat pasuje do jego produktów i miejsca"}`;

/** Odpowiedź modelu -> { linia, model, nazwa, powod } albo null, gdy model spoza listy. */
export function parseDobor(text, linia) {
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  let o;
  try { o = JSON.parse(m[0]); } catch { return null; }
  const l = String(o.linia || '');
  const id = String(o.model || '');
  if (!MODELE_DOBORU[l] || !MODELE_DOBORU[l][id]) return null;
  if (MODELE_DOBORU[linia] && l !== linia) return null;
  return { linia: l, model: id, nazwa: MODELE_DOBORU[l][id], powod: String(o.powod || '').slice(0, 400), zrodlo: 'ai' };
}

const has = (p, ...ids) => (p.produkty ?? []).some((x) => ids.includes(x));

/** Dobór regułami (bez AI) — te same zasady, co w bazie wiedzy, w uproszczeniu. */
export function doborRegulami(p = {}) {
  const linia = MODELE_DOBORU[p.linia] ? p.linia : '';
  const zewnatrz = ['zewnatrz', 'publiczne'].includes(p.lokalizacja);
  const delikatne = has(p, 'jajka', 'przetwory', 'miod', 'kwiaty', 'ciastka');
  const duze = has(p, 'chleb', 'warzywa', 'owoce', 'ziemniaki');
  const chlodzone = p.temperatura === 'chlodzenie' || has(p, 'sery', 'nabial', 'mieso', 'wedliny', 'dania');
  const pick = (l, model, powod) => ({ linia: l, model, nazwa: MODELE_DOBORU[l][model], powod, zrodlo: 'reguly' });
  if (linia === 'smart') {
    return delikatne || chlodzone || duze
      ? pick('smart', 'wv_hybrid', 'Winda towarowa delikatnie wydaje jajka, słoiki i produkty chłodzone.')
      : pick('smart', 'wv_8', 'Spiralny automat chłodzony do napojów i produktów w regularnych opakowaniach.');
  }
  if (linia === 'ole') {
    if (has(p, 'dania')) return pick('ole', 'ole_street_food', 'Podgrzewa dania gotowe w około 90 sekund.');
    if (duze || has(p, 'kwiaty')) return pick('ole', 'ole_bio', '28 szafek mieści pieczywo, warzywa i paczki o dowolnym kształcie.');
    if (delikatne || chlodzone) return pick('ole', 'ole_50_lift', 'Winda i chłodzenie od +3 °C — bezpieczne wydanie jajek i słoików.');
    return pick('ole', 'ole_40', 'Spiralny automat chłodzony na przekąski i napoje.');
  }
  if (zewnatrz) {
    return p.lokalizacja === 'publiczne'
      ? pick('premium', 'siline_public', 'Wersja antywandalowa do miejsc publicznych, z dużą komorą chłodzoną.')
      : pick('premium', 'outdoor', 'Automat zewnętrzny IP24 z daszkiem, pracuje zimą do −20 °C — można postawić przy drodze bez pawilonu.');
  }
  if (linia === 'premium') {
    return pick('premium', 'siline_snack_combi', 'Duża komora chłodzona 3 °C, spirale, popychacze i taśmy — jajka, sery, nabiał i słoiki w jednym automacie.');
  }
  if (duze) return pick('ole', 'ole_bio', '28 szafek mieści pieczywo, warzywa i paczki o dowolnym kształcie.');
  if (delikatne || chlodzone) return pick('smart', 'wv_hybrid', 'Winda towarowa delikatnie wydaje jajka, słoiki i produkty chłodzone.');
  return pick('smart', 'wv_8', 'Spiralny automat chłodzony do napojów i produktów w regularnych opakowaniach.');
}

/** Dobór automatu: AI z bazą wiedzy, a bez klucza / przy błędzie — reguły. null, gdy dobór niepotrzebny. */
export async function doborAutomatu(payload, client, promptLead) {
  if (!needsDobor(payload)) return null;
  const linia = MODELE_DOBORU[payload.linia] ? payload.linia : '';
  if (!client) return doborRegulami(payload);
  try {
    const message = await client.messages.create({
      model: DOBOR_MODEL,
      max_tokens: 400,
      system: [{ type: 'text', text: SYSTEM }, { type: 'text', text: bazaText(), cache_control: { type: 'ephemeral' } }],
      messages: [{
        role: 'user',
        content: `DOZWOLONE MODELE (linia/id = nazwa):\n${allowedList(linia)}\n\nODPOWIEDZI KLIENTA:\n${promptLead}`,
      }],
    }, { timeout: 9000, maxRetries: 0 });
    return parseDobor(responseText(message), linia) ?? doborRegulami(payload);
  } catch (err) {
    console.error('dobor automatu failed, using rules', err?.status ?? '', err?.message ?? err);
    return doborRegulami(payload);
  }
}
