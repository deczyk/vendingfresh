"""Tłumaczy strony kart producenta OLE na polski i zapisuje je jako JPEG (dla merge.py).

Hiszpański tekst jest zamazywany (inpainting tła), a w to samo miejsce wpisywany polski
(tlumaczenia.py). Strony z warstwą tekstową czytamy z PDF, strony-obrazy przez OCR (tesseract, spa).

Uruchomienie: python3 scripts/karty-ole/tlumacz.py <katalog z PDF producenta> <katalog wyjściowy JPEG>
Wymaga: pymupdf, pillow, numpy, opencv-python-headless, tesseract-ocr + tesseract-ocr-spa.
Linie bez tłumaczenia zostają bez zmian i są wypisywane na końcu (do uzupełnienia)."""
import csv
import io
import os
import subprocess
import sys
from collections import OrderedDict

import cv2
import numpy as np
import pymupdf
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tlumaczenia import TL, PAGE_TL, EXTRA, PIONOWO  # noqa: E402

# (plik producenta, strony 0-based lub None = wszystkie) — te same co w merge.py
STRONY = [('ESPECIFICACIONES_TECNICAS_OLEBIO.pdf', None), ('FICHA_TECNICA_OLE50_LIFT.pdf', None),
          ('FICHA_TECNICA_OLE140_2026.pdf', None), ('OLEPIZZA_2026_ESP.pdf', [3, 7, 9]),
          ('FICHA-TECNICA_OLE27.pdf', None), ('FICHA_TECNICA_OLE_40.pdf', None), ('FICHA_TECNICA_OLE_50.pdf', None),
          ('Ficha-tecnica-OLE-STREET-FOOD.pdf', None), ('FICHA_TECNICA_OLE-FRY-BOX.pdf', None),
          ('FichaTecnica_OleCafetin-1.pdf', None), ('ole400.pdf', None)]
MAXPX = 2200  # dłuższy bok strony w pikselach
FONT_DIR = '/usr/share/fonts/opentype/inter'
FONTS = {False: os.path.join(FONT_DIR, 'Inter-Regular.otf'), True: os.path.join(FONT_DIR, 'Inter-Bold.otf')}
norm = lambda s: ' '.join(s.split())


def linie_pdf(page, sc):
    out = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = ''.join(s['text'] for s in l['spans'])
            if not t.strip():
                continue
            sp = max(l['spans'], key=lambda s: len(s['text'].strip()))
            bold = bool(sp['flags'] & 16) or any(k in sp['font'] for k in ('Bold', 'Black', 'Heavy', 'Semibold', 'SemiBold'))
            bb = [v * sc for v in l['bbox']]
            prev = out[-1] if out else None
            if (prev and prev['blok'] == b['number'] and abs(prev['bbox'][1] - bb[1]) < 0.4 * (bb[3] - bb[1])
                    and bb[0] > prev['bbox'][0] and bb[0] - prev['bbox'][2] < 2 * sp['size'] * sc):
                prev['t'] = norm(prev['t'] + ' ' + t)
                prev['bbox'] = [min(prev['bbox'][0], bb[0]), min(prev['bbox'][1], bb[1]), max(prev['bbox'][2], bb[2]), max(prev['bbox'][3], bb[3])]
                continue
            out.append({'bbox': bb, 't': norm(t), 'size': sp['size'] * sc, 'blok': b['number'],
                        'color': '#%06x' % sp['color'], 'bold': bold, 'ocr': False})
    return out


def em(t, h):
    """Wielkość czcionki z wysokości ramki OCR (x-height Inter ~0,55 em, wydłużenia ~0,2 em)."""
    asc = any(c.isupper() or c.isdigit() or c in 'bdfhklt"\'' for c in t)
    desc = any(c in 'gjpqy,;()' for c in t)
    return h / (0.55 + 0.2 * asc + 0.2 * desc)


def nakladaja(a, b):
    ix = min(a[2], b[2]) - max(a[0], b[0])
    iy = min(a[3], b[3]) - max(a[1], b[1])
    if ix <= 0 or iy <= 0:
        return False
    return ix * iy > 0.3 * min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))


def linie_ocr(page, sc, tmp, psm='3'):
    k = 2.0
    pix = page.get_pixmap(matrix=pymupdf.Matrix(sc * k, sc * k))
    pix.save(tmp)
    tsv = subprocess.run(['tesseract', tmp, '-', '-l', 'spa', '--psm', psm, 'tsv'], capture_output=True, text=True).stdout
    rows = list(csv.DictReader(io.StringIO(tsv), delimiter='\t', quoting=csv.QUOTE_NONE))
    g = OrderedDict()
    for r in rows:
        if r['level'] == '5' and r['text'].strip() and float(r['conf']) >= 30:
            g.setdefault((r['block_num'], r['par_num'], r['line_num']), []).append(r)
    segs = []
    for ws in g.values():  # dzielimy linię na kolumny przy dużych odstępach (tabele)
        ws = sorted(ws, key=lambda w: int(w['left']))
        cur = [ws[0]]
        for w in ws[1:]:
            h = max(int(x['height']) for x in cur)
            if int(w['left']) - (int(cur[-1]['left']) + int(cur[-1]['width'])) > 1.6 * h:
                segs.append(cur)
                cur = [w]
            else:
                cur.append(w)
        segs.append(cur)
    out = []
    for ws in segs:
        x0 = min(int(w['left']) for w in ws) / k
        y0 = min(int(w['top']) for w in ws) / k
        x1 = max(int(w['left']) + int(w['width']) for w in ws) / k
        y1 = max(int(w['top']) + int(w['height']) for w in ws) / k
        t = norm(' '.join(w['text'] for w in ws))
        out.append({'bbox': [x0, y0, x1, y1], 't': t, 'size': em(t, y1 - y0), 'color': None,
                    'bold': t.isupper() and len(t) > 3, 'ocr': True, 'par': (ws[0]['block_num'], ws[0]['par_num'])})
    return out


def wygladz_rozmiary(lines):
    """OCR myli się w wysokości pojedynczych linii — wyrównujemy do podobnych rozmiarów na stronie."""
    ocr = [l for l in lines if l['ocr'] and not l.get('obrot')]
    sizes = [l['size'] for l in ocr]
    nowe = []
    for l in ocr:
        bliskie = [t for t in sizes if 0.8 * l['size'] < t < 1.25 * l['size']]
        nowe.append(float(np.median(bliskie)))
    for l, n in zip(ocr, nowe):
        l['size'] = n


def linie_pionowe(page, sc, tmp):
    """Słowa z PIONOWO pisane pionowo: OCR na obróconej stronie, współrzędne z powrotem."""
    out = []
    pix = page.get_pixmap(matrix=pymupdf.Matrix(sc * 2, sc * 2), alpha=False)
    W = pix.w / 2
    base = Image.frombytes('RGB', (pix.w, pix.h), pix.samples)
    for kat in (90, -90):
        base.rotate(kat, expand=True).save(tmp)
        tsv = subprocess.run(['tesseract', tmp, '-', '-l', 'spa', '--psm', '11', 'tsv'], capture_output=True, text=True).stdout
        for r in csv.DictReader(io.StringIO(tsv), delimiter='\t', quoting=csv.QUOTE_NONE):
            t = (r.get('text') or '').strip()
            if r['level'] != '5' or t not in PIONOWO or float(r['conf']) < 40:
                continue
            u0, v0 = int(r['left']) / 2, int(r['top']) / 2
            u1, v1 = u0 + int(r['width']) / 2, v0 + int(r['height']) / 2
            H = pix.h / 2
            if kat == 90:   # obrót w lewo: (x, y) -> (y, W - x)
                box = [W - v1, u0, W - v0, u1]
            else:           # obrót w prawo: (x, y) -> (H - y, x)
                box = [v0, H - u1, v1, H - u0]
            out.append({'bbox': box, 't': t, 'size': (v1 - v0) / 0.95, 'color': None, 'bold': True, 'ocr': True,
                        'obrot': -90 if kat == 90 else 90})
    return out


def wszystkie_linie(page, sc, tmp):
    """Warstwa tekstowa PDF + OCR (dwa tryby) dla tekstu wtopionego w grafikę."""
    lines = linie_pdf(page, sc)
    for psm in ('3', '11'):
        for l in linie_ocr(page, sc, tmp, psm):
            if not any(nakladaja(l['bbox'], m['bbox']) for m in lines):
                lines.append(l)
    wygladz_rozmiary(lines)
    lines += linie_pionowe(page, sc, tmp)
    return lines


def tlo(arr, box, pad):
    x0, y0, x1, y1 = box
    H, W = arr.shape[:2]
    a = arr[max(0, y0 - pad):min(H, y1 + pad), max(0, x0 - pad):min(W, x1 + pad)].reshape(-1, 3)
    return np.median(a, axis=0)


def render_strony(src_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    brak = []
    for f, pages in STRONY:
        doc = pymupdf.open(os.path.join(src_dir, f))
        for i in (pages if pages is not None else range(len(doc))):
            page = doc[i]
            sc = MAXPX / max(page.rect.width, page.rect.height)
            lines = wszystkie_linie(page, sc, os.path.join(out_dir, '_ocr.png'))
            pix = page.get_pixmap(matrix=pymupdf.Matrix(sc, sc))
            orig = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w, pix.n)[:, :, :3].copy()
            tl = dict(TL)
            tl.update(PIONOWO)
            tl.update(PAGE_TL.get((f, i), {}))
            for n, (box, txt, opt) in enumerate(EXTRA.get((f, i), [])):
                lines = [l for l in lines if not nakladaja(l['bbox'], box)]
                key = f'@extra{n}'
                tl[key] = txt
                lines.append({'bbox': box, 't': key, 'size': (box[3] - box[1]) / len(txt) * opt.get('k', 0.72),
                              'color': opt.get('color'), 'bold': opt.get('bold', False), 'ocr': True, 'fill': opt.get('fill', False), 'obrot_box': opt.get('obrot')})
            todo = []
            mask = np.zeros(orig.shape[:2], np.uint8)
            for l in lines:
                if l['t'] not in tl:
                    if any(c.isalpha() for c in l['t']) and len(l['t']) > 2:
                        brak.append((f, i, l['t']))
                    continue
                x0, y0, x1, y1 = [int(round(v)) for v in l['bbox']]
                pad = 3 if l['ocr'] else 1
                box = (max(0, x0 - pad), max(0, y0 - pad), min(pix.w, x1 + pad), min(pix.h, y1 + pad))
                # kolor tekstu: z PDF albo najciemniejsze/najjaśniejsze piksele w ramce (OCR)
                reg = orig[box[1]:box[3], box[0]:box[2]].reshape(-1, 3).astype(float)
                bg = tlo(orig, box, 4)
                if isinstance(l['color'], tuple):
                    reg = reg[:0]
                d = np.linalg.norm(reg - bg, axis=1)
                if isinstance(l['color'], tuple):
                    col = l['color']
                elif reg.size and d.max() > 40:
                    col = tuple(int(v) for v in np.median(reg[d >= np.percentile(d, 90)], axis=0))
                elif l['color']:
                    col = tuple(int(l['color'][j:j + 2], 16) for j in (1, 3, 5))
                else:
                    col = (0, 0, 0)
                mask[box[1]:box[3], box[0]:box[2]] = 255
                todo.append((l, box, col, tl[l['t']]))
            img = cv2.inpaint(orig, mask, 4, cv2.INPAINT_TELEA) if todo else orig.copy()
            for l, box, col, txt in todo:  # na jednolitym tle zwykła zalewka (czyściej niż inpainting)
                x0, y0, x1, y1 = box
                ring = np.concatenate([orig[max(0, y0 - 3):y0, x0:x1].reshape(-1, 3), orig[y1:y1 + 3, x0:x1].reshape(-1, 3),
                                       orig[y0:y1, max(0, x0 - 3):x0].reshape(-1, 3), orig[y0:y1, x1:x1 + 3].reshape(-1, 3)])
                if len(ring):
                    med = np.median(ring, axis=0)
                    if (np.linalg.norm(ring - med, axis=1) < 20).mean() > (0.75 if l['ocr'] else 0.5) or l.get('fill'):
                        img[y0:y1, x0:x1] = med
            im = Image.fromarray(img)
            dr = ImageDraw.Draw(im)
            gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY).astype(float)
            for l, box, col, txt in todo:
                if not txt:
                    continue
                if isinstance(txt, str) and l['ocr'] and txt.startswith('• ') and l['t'][:1] not in '*•»«+-·':
                    txt = txt[2:]
                x0, y0, x1, y1 = [int(round(v)) for v in l['bbox']]
                fs = l['size']
                if isinstance(txt, list) and l.get('obrot_box'):  # pionowy napis w obszarze EXTRA
                    t = ' '.join(txt)
                    fsz = (x1 - x0) * 0.7
                    font = ImageFont.truetype(FONTS[True], max(6, int(fsz)))
                    if font.getlength(t) > (y1 - y0):
                        font = ImageFont.truetype(FONTS[True], max(6, int(fsz * (y1 - y0) / font.getlength(t))))
                    w = int(font.getlength(t)) + 4
                    tmpimg = Image.new('RGBA', (w, x1 - x0), (0, 0, 0, 0))
                    ImageDraw.Draw(tmpimg).text((2, (x1 - x0) / 2), t, font=font, fill=col, anchor='lm')
                    rot = tmpimg.rotate(l['obrot_box'], expand=True)
                    im.paste(rot, (x0, y1 - rot.height if l['obrot_box'] == 90 else y0), rot)
                    continue
                if isinstance(txt, list):  # obszar wielowierszowy z EXTRA
                    fsz = fs
                    font = ImageFont.truetype(FONTS[l['bold']], max(6, int(fsz)))
                    widest = max(font.getlength(t) for t in txt)
                    if widest > x1 - x0:
                        font = ImageFont.truetype(FONTS[l['bold']], max(6, int(fsz * (x1 - x0) / widest)))
                    step = (y1 - y0) / len(txt)
                    for k, t in enumerate(txt):
                        dr.text((x0 + 4, y0 + step * (k + 0.5)), t, font=font, fill=col, anchor='lm')
                    continue
                if l.get('obrot'):
                    font = ImageFont.truetype(FONTS[True], max(6, int(fs)))
                    w = int(font.getlength(txt)) + 4
                    tmpimg = Image.new('RGBA', (w, int(fs * 1.3)), (0, 0, 0, 0))
                    ImageDraw.Draw(tmpimg).text((2, fs * 0.65), txt, font=font, fill=col, anchor='lm')
                    rot = tmpimg.rotate(l['obrot'], expand=True)
                    im.paste(rot, (x0, y0), rot)
                    continue
                # dostępna szerokość: ramka + wolne (jednolite) tło po prawej
                avail_x = x1
                while avail_x < im.width - 8:
                    col_px = gray[y0:y1 + 1, avail_x:avail_x + 6]
                    if col_px.size == 0 or col_px.std() > 6:
                        break
                    avail_x += 6
                avail = max(x1 - x0, avail_x - x0 - 4)
                font = ImageFont.truetype(FONTS[l['bold']], max(6, int(fs)))
                w = font.getlength(txt)
                if w > avail:
                    fs2 = max(fs * 0.6, fs * avail / w)
                    font = ImageFont.truetype(FONTS[l['bold']], max(6, int(fs2)))
                # pionowo: wyśrodkowanie na środku oryginalnej linii
                cy = (y0 + y1) / 2
                dr.text((x0, cy), txt, font=font, fill=col, anchor='lm')
            name = f'{os.path.splitext(f)[0]}-{i}.jpg'
            im.save(os.path.join(out_dir, name), quality=80)
            print(name, im.size, len(todo), 'linii')
    tmp = os.path.join(out_dir, '_ocr.png')
    if os.path.exists(tmp):
        os.remove(tmp)
    if brak:
        print('\nBez tłumaczenia (zostają w oryginale):')
        for b in brak:
            print(' ', b)


if __name__ == '__main__':
    render_strony(sys.argv[1], sys.argv[2])
