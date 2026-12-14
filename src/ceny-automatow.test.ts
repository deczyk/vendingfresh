import { describe, expect, it } from 'vitest';
import { cenaModelu, eur, tekstCeny } from './ceny-automatow';

const dane = {
  westvend: { modele: [{ id: 'wv8', netto: 27300 }] },
  ole: { modele: [{ id: 'ole_27', netto: 15500 }] },
  sielaff: { modele: [{ id: 'siline_snack_combi', od: 63059 }, { id: 'sn48', od: null }] },
};

describe('ceny automatów', () => {
  it('WestVend i OLE: cena netto', () => {
    expect(cenaModelu(dane, 'westvend:wv8')).toEqual({ netto: 27300, od: false });
    expect(tekstCeny(cenaModelu(dane, 'ole:ole_27'), '')).toBe('15 500 zł netto');
  });
  it('Sielaff: cena „od” albo wycena indywidualna', () => {
    expect(tekstCeny(cenaModelu(dane, 'sielaff:siline_snack_combi'), 'short')).toBe('— od 63 059 zł netto');
    expect(tekstCeny(cenaModelu(dane, 'sielaff:sn48'), '')).toBe('Cena: wycena indywidualna');
  });
  it('wersje EN/CS/SK: netto w PLN, EUR orientacyjnie', () => {
    const c = cenaModelu(dane, 'sielaff:siline_snack_combi');
    expect(tekstCeny(c, '', 'en')).toBe('from PLN 63,059 net');
    expect(tekstCeny(c, '', 'cs')).toBe('od 63 059 PLN bez DPH');
    expect(tekstCeny(cenaModelu(dane, 'sielaff:sn48'), '', 'sk')).toBe('Cena: na vyžiadanie');
    expect(eur(27300, 4.4621, 'en')).toBe('≈ €6,100');
    expect(eur(27300, 4.4621, 'cs')).toBe('≈ 6 100 €');
  });
  it('nieznany model', () => {
    expect(cenaModelu(dane, 'westvend:xyz')).toBeNull();
  });
});
