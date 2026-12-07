"""Trocou o files/cv.pdf? Rode:  python scripts/cv_para_site.py
Gera img/cv.webp (a imagem do CV que aparece no site) e imprime o bloco de links
para colar no index.html, entre os comentários CV-LINKS. Precisa de: pip install pymupdf pillow"""
import pathlib
import pymupdf as fitz
from PIL import Image
raiz = pathlib.Path(__file__).resolve().parent.parent
doc = fitz.open(raiz / "files" / "cv.pdf"); pg = doc[0]
pix = pg.get_pixmap(matrix=fitz.Matrix(1600 / pg.rect.width, 1600 / pg.rect.width))
Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(raiz / "img" / "cv.webp", "WEBP", quality=88, method=6)
W, H = pg.rect.width, pg.rect.height
juntos = {}
for l in pg.get_links():
    if "uri" not in l: continue
    r = l["from"]; a = juntos.get(l["uri"])
    juntos[l["uri"]] = r if a is None else a | r
for uri, r in juntos.items():
    print(f'<a href="{uri}" target="_blank" rel="noopener" style="left:{r.x0/W*100:.2f}%;top:{r.y0/H*100:.2f}%;width:{r.width/W*100:.2f}%;height:{r.height/H*100:.2f}%" aria-label="{uri}"></a>')
print("\nimg/cv.webp atualizado. Cole os links acima no index.html.")
