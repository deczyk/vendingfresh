"""Dokleja do polskich kart OLE oryginalne strony karty producenta i kompresuje zdjecia.
Strony z cenami producenta (studia oplacalnosci, dossier z cenami) celowo pomijamy."""
import os
import sys
import pymupdf

out_dir, orig_dir = sys.argv[1], sys.argv[2]
# id karty -> (plik producenta, strony 0-based lub None = wszystkie)
ORYGINALY = {
    'ole-bio': ('ESPECIFICACIONES_TECNICAS_OLEBIO.pdf', None),
    'ole-50-lift': ('FICHA_TECNICA_OLE50_LIFT.pdf', None),
    'ole-140-lift': ('FICHA_TECNICA_OLE140_2026.pdf', None),
    'ole-frost': ('OLEPIZZA_2026_ESP.pdf', [7]),
    'ole-27': ('FICHA-TECNICA_OLE27.pdf', None),
    'ole-40': ('FICHA_TECNICA_OLE_40.pdf', None),
    'ole-50': ('FICHA_TECNICA_OLE_50.pdf', None),
    'ole-street-food': ('Ficha-tecnica-OLE-STREET-FOOD.pdf', None),
    'ole-pizza': ('OLEPIZZA_2026_ESP.pdf', [3]),
    'ole-fry-box': ('FICHA_TECNICA_OLE-FRY-BOX.pdf', None),
    'ole-ramen': ('OLEPIZZA_2026_ESP.pdf', [9]),
    'ole-cafetin': ('FichaTecnica_OleCafetin-1.pdf', None),
    'ole-400': ('ole400.pdf', None),
}
for name in sorted(os.listdir(out_dir)):
    if not name.endswith('-pl.pdf'):
        continue
    key = name[:-7]
    path = os.path.join(out_dir, name)
    doc = pymupdf.open(path)
    if key in ORYGINALY:
        src_name, pages = ORYGINALY[key]
        src = pymupdf.open(os.path.join(orig_dir, src_name))
        # Strony producenta jako obraz JPEG (czesc kart to ciezka grafika wektorowa - do 14 MB).
        for p in (pages if pages is not None else range(len(src))):
            sp = src[p]
            dpi = int(min(110, 1700 / (max(sp.rect.width, sp.rect.height) / 72)))
            pix = sp.get_pixmap(dpi=dpi)
            page = doc.new_page(width=sp.rect.width, height=sp.rect.height)
            page.insert_image(page.rect, stream=pix.tobytes('jpeg', jpg_quality=72))
        src.close()
    doc.save(path + '.tmp', garbage=4, deflate=True)
    doc.close()
    os.replace(path + '.tmp', path)
    print(name, os.path.getsize(path) // 1024, 'KB')
