import { describe, expect, it } from 'vitest';
import { buildLeadsRequestBody, validateLeadPayload } from './konfigurator.js';

describe('validateLeadPayload', () => {
  it('rejects a missing body', () => {
    expect(validateLeadPayload(null)).toMatch(/Nieprawidłowe/);
  });

  it('rejects a wrong marka', () => {
    expect(validateLeadPayload({ marka: 'inna', typ: 'konfigurator', payload: {} })).toMatch(/marka/);
  });

  it('rejects an unknown typ', () => {
    expect(validateLeadPayload({ marka: 'vendingfresh', typ: 'costam', payload: {} })).toMatch(/typ/);
  });

  it('rejects a missing payload', () => {
    expect(validateLeadPayload({ marka: 'vendingfresh', typ: 'konfigurator' })).toMatch(/danych/);
  });

  it('accepts a valid lead', () => {
    expect(
      validateLeadPayload({ marka: 'vendingfresh', typ: 'konfigurator', payload: { kim: 'piekarnia' } }),
    ).toBeNull();
  });

  it('rejects an oversized payload', () => {
    const bigString = 'x'.repeat(20001);
    expect(
      validateLeadPayload({ marka: 'vendingfresh', typ: 'konfigurator', payload: { notes: bigString } }),
    ).toMatch(/za duże/);
  });

  it('rejects a payload with the honeypot field filled in', () => {
    expect(
      validateLeadPayload({
        marka: 'vendingfresh',
        typ: 'konfigurator',
        payload: { kim: 'piekarnia', website: 'http://spam.example' },
      }),
    ).toMatch(/Nieprawidłowe zgłoszenie/);
  });
});

describe('buildLeadsRequestBody', () => {
  it('adds the machine model, line options and custom packaging to the notes', () => {
    const body = buildLeadsRequestBody({
      linia: 'premium', modelAutomatu: 'siline_snack_combi', opcjeLinii: ['Wersja temperaturowa: LM', 'Panel dolny: VA stal nierdzewna'],
      opakowanie: 'inne', opakowanieInne: 'tacka z folią', liczbaAutomatow: '2', platnosci: ['winda'], telefon: '600000000', rodo: true,
    });
    expect(body.notes).toContain('Model automatu: siline_snack_combi');
    expect(body.notes).toContain('Opcje linii: Wersja temperaturowa: LM; Panel dolny: VA stal nierdzewna');
    expect(body.notes).toContain('Opakowanie: inne — tacka z folią');
    expect(body.notes).toContain('Liczba automatów: 2');
  });

  it('maps configurator fields onto the sklepzastodola.pl /api/leads schema', () => {
    const body = buildLeadsRequestBody({
      produkty: ['chleb'],
      produktInne: '',
      opakowanie: 'worek',
      wymiary: '20x10x8 cm',
      temperatura: 'pokojowa',
      wolumenDzienny: '40 szt dziennie',
      liczbaProduktow: '3',
      lokalizacja: 'budynek',
      miejscowoscTyp: 'miasto',
      platnosci: ['karta_blik'],
      imie: 'Jan',
      telefon: '600123456',
      email: 'jan@example.com',
      miejscowoscKontakt: 'Kraków',
      rodo: true,
      website: '',
    });

    expect(body.source).toBe('kontakt');
    expect(body.marka).toBe('vendingfresh');
    expect(body.imie).toBe('Jan');
    expect(body.telefon).toBe('600123456');
    expect(body.email).toBe('jan@example.com');
    expect(body.miejscowosc).toBe('Kraków');
    expect(body.website).toBe('');
    expect(body.produkt).toBe('chleb');
    expect(body.notes).toContain('Opakowanie: worek (wymiary: 20x10x8 cm)');
    expect(body.notes).toContain('Temperatura: pokojowa');
    expect(body.notes).toContain('Model współpracy: —');
  });

  it('falls back to the free-text "inne" product when no checkboxes are selected', () => {
    const body = buildLeadsRequestBody({
      produkty: [], produktInne: 'kawa mielona', opakowanie: '', wymiary: '',
      temperatura: '', wolumenDzienny: '', liczbaProduktow: '', lokalizacja: '',
      miejscowoscTyp: '', platnosci: [], imie: '', telefon: '600000000',
      email: '', miejscowoscKontakt: '', rodo: true, website: '',
    });

    expect(body.produkt).toBe('kawa mielona');
    expect(body.notes).toContain('Produkty: kawa mielona');
  });

  it('includes the chosen machine line', () => {
    const body = buildLeadsRequestBody({ model: 'zakup', linia: 'smart', produkty: ['jajka'], telefon: '1', rodo: true, website: '' });
    expect(body.notes).toContain('Linia automatów: Smart (Westvend)');
  });

  it('marks inquiries from the translated site with their language', () => {
    const body = buildLeadsRequestBody({ model: 'zakup', produktInne: 'Chléb', jezyk: 'cs', telefon: '1', rodo: true, website: '' });
    expect(body.notes).toContain('Język strony: cs');
    expect(body.zainteresowanie).toBe('Zapytanie VendingFresh (CS) — zakup na własność');
  });

  it('includes the chosen cooperation model in notes and interest', () => {
    const body = buildLeadsRequestBody({
      model: 'zakup', produkty: ['napoje'], produktInne: '', telefon: '600000000', rodo: true, website: '',
    });

    expect(body.notes).toContain('Model współpracy: zakup na własność');
    expect(body.zainteresowanie).toBe('Konfigurator VendingFresh — zakup na własność');
  });
  it('passes the chosen OLE machine to the panel as offer_config', () => {
    const body = buildLeadsRequestBody({ model: 'zakup', linia: 'ole', modelAutomatu: 'ole_bio', oleOpcje: ['banknoty'], telefon: '1', rodo: true, website: '' });
    expect(body.offer_config).toEqual({ products: ['ole'], ole: { model: 'ole_bio', opcje: ['banknoty'] } });
    expect(body.notes).toContain('Opcje OLE: banknoty');
    expect(buildLeadsRequestBody({ model: 'zakup', linia: 'ole', modelAutomatu: 'doradzcie', telefon: '1' }).offer_config).toBeUndefined();
  });
});

describe('buildKonfiguratorFields (oferta jak na sklepzastodola.pl)', () => {
  it('marks a Polish configurator lead and sends readable choices', () => {
    const body = buildLeadsRequestBody({
      linia: 'smart', modelAutomatu: 'wv_hybrid', platnosci: ['winda', 'karta_blik'], produkty: ['jajka'],
      telefon: '600000000', email: 'a@b.pl', rodo: true,
    }, null, 'konfigurator');
    expect(body.vf_konfigurator).toBe(true);
    expect(body.vf_linia).toBe('smart');
    expect(body.vf_model).toBe('wv_hybrid');
    expect(body.vf_model_nazwa).toBe('WV Hybrid');
    expect(body.vf_opcje).toContain('Płatność kartą i BLIK');
    expect(Array.isArray(body.vf_opcje_id)).toBe(true);
    expect(body.vf_opcje_id.length).toBeGreaterThan(0);
    expect(body.konfiguracja).toContain('Model: WV Hybrid');
    expect(body.konfiguracja).toContain('Produkty: jajka');
  });

  it('does not mark foreign inquiries or contact forms', () => {
    expect(buildLeadsRequestBody({ jezyk: 'en', telefon: '1' }, null, 'konfigurator').vf_konfigurator).toBeUndefined();
    expect(buildLeadsRequestBody({ telefon: '1' }, null, 'kontakt').vf_konfigurator).toBeUndefined();
  });
});
