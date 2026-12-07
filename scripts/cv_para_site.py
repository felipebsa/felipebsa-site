"""Trocou o public/files/cv.pdf? Rode:  python scripts/cv_para_site.py

Gera src/assets/img/cv.webp (a imagem do CV que aparece no visor) e
src/content/cv-links.json (as áreas clicáveis por cima da imagem).
Precisa de: pip install pymupdf pillow
"""
import json
import pathlib

import pymupdf as fitz
from PIL import Image

raiz = pathlib.Path(__file__).resolve().parent.parent
doc = fitz.open(raiz / "public" / "files" / "cv.pdf")
pg = doc[0]

# Imagem da primeira página com 1600px de largura
escala = 1600 / pg.rect.width
pix = pg.get_pixmap(matrix=fitz.Matrix(escala, escala))
Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
    raiz / "src" / "assets" / "img" / "cv.webp", "WEBP", quality=88, method=6
)

# Links do PDF, em % da página (assim acompanham a imagem em qualquer tamanho)
W, H = pg.rect.width, pg.rect.height
juntos = {}
for l in pg.get_links():
    if "uri" not in l:
        continue
    r, a = l["from"], juntos.get(l["uri"])
    juntos[l["uri"]] = r if a is None else a | r
links = [
    {
        "url": uri,
        "left": round(r.x0 / W * 100, 2),
        "top": round(r.y0 / H * 100, 2),
        "width": round(r.width / W * 100, 2),
        "height": round(r.height / H * 100, 2),
    }
    for uri, r in juntos.items()
]
(raiz / "src" / "content" / "cv-links.json").write_text(json.dumps(links, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Pronto: cv.webp e {len(links)} links atualizados.")
