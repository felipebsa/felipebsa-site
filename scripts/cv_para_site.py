"""Trocou um PDF do currículo? Rode:  python scripts/cv_para_site.py

Para cada idioma, gera a imagem do CV que aparece no visor e as áreas clicáveis por cima dela:
  public/files/cv.pdf     ->  src/assets/img/cv.webp     + src/content/cv-links.json      (português)
  public/files/cv-en.pdf  ->  src/assets/img/cv-en.webp  + src/content/cv-links-en.json   (inglês)
Precisa de: pip install pymupdf pillow
"""
import json
import pathlib

import pymupdf as fitz
from PIL import Image

raiz = pathlib.Path(__file__).resolve().parent.parent

# (PDF, imagem, arquivo dos links). Para um idioma novo, é só acrescentar uma linha.
IDIOMAS = [
    ("cv.pdf", "cv.webp", "cv-links.json"),
    ("cv-en.pdf", "cv-en.webp", "cv-links-en.json"),
]


def gerar(pdf: str, imagem: str, links_json: str) -> None:
    pg = fitz.open(raiz / "public" / "files" / pdf)[0]

    # Imagem da primeira página com 1600px de largura
    escala = 1600 / pg.rect.width
    pix = pg.get_pixmap(matrix=fitz.Matrix(escala, escala))
    Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
        raiz / "src" / "assets" / "img" / imagem, "WEBP", quality=88, method=6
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
    (raiz / "src" / "content" / links_json).write_text(
        json.dumps(links, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"{pdf}: {imagem} e {len(links)} links atualizados.")


for conjunto in IDIOMAS:
    gerar(*conjunto)
