import { describe, expect, it } from 'vitest';
import { cenaModelu, tekstCeny } from './ceny-automatow';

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
  it('nieznany model', () => {
    expect(cenaModelu(dane, 'westvend:xyz')).toBeNull();
  });
});
