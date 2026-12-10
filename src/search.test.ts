import { describe, expect, it } from 'vitest';
import { norm, prepare, search } from './search';

const pages = prepare([
  { url: '/rozwiazania/jajka', lang: 'pl', title: 'Automat na jajka', desc: 'Sprzedaż jajek 24/7', headings: ['Jajka z automatu'], text: 'Świeże jajka prosto z kurnika, całą dobę.' },
  { url: '/finansowanie', lang: 'pl', title: 'Finansowanie', desc: 'Leasing i raty', headings: ['Leasing'], text: 'Leasing automatu na jajka od pierwszej raty.' },
  { url: '/rozwiazania/kwiaty', lang: 'pl', title: 'Kwiatomat', desc: 'Kwiaty z automatu', headings: [], text: 'Żółte tulipany i róże.' },
]);

describe('search', () => {
  it('ignores Polish diacritics', () => {
    expect(norm('Żółty Łabędź')).toBe('zolty labedz');
    expect(search(pages, 'zolte')[0].url).toBe('/rozwiazania/kwiaty');
  });
  it('ranks title matches first and requires every word', () => {
    expect(search(pages, 'jajka').map((r) => r.url)).toEqual(['/rozwiazania/jajka', '/finansowanie']);
    expect(search(pages, 'leasing jajka').map((r) => r.url)).toEqual(['/finansowanie']);
    expect(search(pages, 'pizza')).toEqual([]);
  });
  it('highlights matches and escapes HTML', () => {
    expect(search(pages, 'tulipany')[0].snip).toContain('<mark>tulipany</mark>');
    expect(search(pages, '<b>')).toEqual([]);
  });
});
