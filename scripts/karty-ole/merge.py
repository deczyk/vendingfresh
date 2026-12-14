"""Dokleja do polskich kart OLE strony karty producenta przetlumaczone na polski (tlumacz.py).
Strony z cenami producenta (studia oplacalnosci, dossier z cenami) celowo pomijamy."""
import os
import sys
import pymupdf

out_dir, pl_dir = sys.argv[1], sys.argv[2]
# id karty -> strony producenta przetlumaczone przez tlumacz.py (JPEG w pl_dir)
STRONY_PL = {
    'ole-bio': ['ESPECIFICACIONES_TECNICAS_OLEBIO-0'],
    'ole-50-lift': ['FICHA_TECNICA_OLE50_LIFT-0'],
    'ole-140-lift': ['FICHA_TECNICA_OLE140_2026-0'],
    'ole-frost': ['OLEPIZZA_2026_ESP-7'],
    'ole-27': ['FICHA-TECNICA_OLE27-0'],
    'ole-40': ['FICHA_TECNICA_OLE_40-0'],
    'ole-50': ['FICHA_TECNICA_OLE_50-0'],
    'ole-street-food': ['Ficha-tecnica-OLE-STREET-FOOD-0'],
    'ole-pizza': ['OLEPIZZA_2026_ESP-3'],
    'ole-fry-box': ['FICHA_TECNICA_OLE-FRY-BOX-0'],
    'ole-ramen': ['OLEPIZZA_2026_ESP-9'],
    'ole-cafetin': ['FichaTecnica_OleCafetin-1-0', 'FichaTecnica_OleCafetin-1-1', 'FichaTecnica_OleCafetin-1-2', 'FichaTecnica_OleCafetin-1-3'],
    'ole-400': ['ole400-0', 'ole400-1'],
}
for name in sorted(os.listdir(out_dir)):
    if not name.endswith('-pl.pdf'):
        continue
    key = name[:-7]
    path = os.path.join(out_dir, name)
    doc = pymupdf.open(path)
    for jpg in STRONY_PL.get(key, []):
        img = pymupdf.open(os.path.join(pl_dir, jpg + '.jpg'))
        w, h = img[0].rect.width, img[0].rect.height
        k = 842 / max(w, h)  # dluzszy bok = A4
        page = doc.new_page(width=w * k, height=h * k)
        page.insert_image(page.rect, filename=os.path.join(pl_dir, jpg + '.jpg'))
    doc.save(path + '.tmp', garbage=4, deflate=True)
    doc.close()
    os.replace(path + '.tmp', path)
    print(name, os.path.getsize(path) // 1024, 'KB')
