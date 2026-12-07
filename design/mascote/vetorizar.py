# Vetoriza o MASTER em partes animaveis (v3): corpo do gato, cabeca, orelhas, pata da frente,
# cabeca da cobra (arte tracada) e corpo da cobra como TRACOS ao longo de uma linha central
# (contorno + base + listras tracejadas), para dobrar com ossos no Rive.
# Uso: python design/mascote/vetorizar.py design/mascote/master.png saida.svg
# Requer: pip install numpy pillow scipy potracer
import sys, json, numpy as np, potrace
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGBA')).astype(int)
H, W = im.shape[:2]
alpha = im[..., 3] > 128
pal = {'outline': (0x19,0x01,0x00), 'orange': (0xec,0x5d,0x22), 'shade': (0xc9,0x46,0x1c), 'cream': (0xfb,0xf4,0xea),
       'oliveDark': (0x6d,0x64,0x2c), 'oliveLight': (0xab,0xa1,0x53), 'earInner': (0x7d,0x25,0x0f), 'pink': (0xf5,0xb1,0xb7)}
names = list(pal); cols = np.array([pal[n] for n in names])
lab = ((im[..., None, :3] - cols[None, None]) ** 2).sum(-1).argmin(-1); lab[~alpha] = -1
masks = {n: ndimage.binary_opening(lab == i, iterations=1) for i, n in enumerate(names)}
yy, xx = np.mgrid[0:H, 0:W]
LT = chr(60)
hexc = lambda n: '#%02x%02x%02x' % pal[n]
order = ['orange', 'shade', 'oliveDark', 'oliveLight', 'earInner', 'cream', 'pink']

def trace(mask):
    if mask.sum() < 30: return ''
    pl = potrace.Bitmap(~mask).trace(turdsize=20, alphamax=1.0, opticurve=True, opttolerance=0.3)
    s = []
    for c in pl:
        st = c.start_point; s.append(f'M{st.x:.1f},{st.y:.1f}')
        for seg in c.segments:
            if seg.is_corner: s.append(f'L{seg.c.x:.1f},{seg.c.y:.1f}L{seg.end_point.x:.1f},{seg.end_point.y:.1f}')
            else: s.append(f'C{seg.c1.x:.1f},{seg.c1.y:.1f} {seg.c2.x:.1f},{seg.c2.y:.1f} {seg.end_point.x:.1f},{seg.end_point.y:.1f}')
        s.append('Z')
    return ''.join(s)

svg = [f'{LT}svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">']
def group(name, region, sil=None, extra=None, attrs=''):
    svg.append(f'{LT}g id="{name}"{attrs}>')
    if sil is None: sil = ndimage.binary_fill_holes(alpha & region)
    # 3px a mais de contorno: as partes se sobrepoem e nao aparece fresta entre elas
    sil = ndimage.binary_dilation(sil, iterations=3) & ndimage.binary_dilation(alpha, iterations=1)
    svg.append(f'{LT}path id="{name}-contorno" fill="{hexc("outline")}" d="{trace(sil)}"/>')
    for n in order:
        m = masks[n] & region
        if extra and n in extra: m = m | extra[n]
        dd = trace(m)
        if dd: svg.append(f'{LT}path id="{name}-{n}" fill="{hexc(n)}" d="{dd}"/>')
    svg.append(LT + '/g>')

# --- regioes pelo contorno preto: cada parte e uma "ilha" de cor cercada de preto
black = (im[..., :3].sum(-1) < 200) & alpha
nonb = alpha & ~black
cl, _ = ndimage.label(nonb)
def ilha(x, y): return cl == cl[y, x]
def com_contorno(m, r=20):
    near = ndimage.distance_transform_edt(~m) <= r
    return ndimage.binary_fill_holes(alpha & near & (black | m))
face = ndimage.binary_fill_holes(ilha(1450, 600))
# orelhas: as ilhas grandes dentro das caixas das orelhas
def ilha_na_caixa(x0, x1, y0, y1):
    best = None
    for i in np.unique(cl[y0:y1, x0:x1]):
        if i == 0 or i == cl[600, 1450]: continue
        m = cl == i; ys, xs = np.nonzero(m)
        if xs.min() >= x0 and xs.max() <= x1 and ys.min() >= y0 and ys.max() <= y1 and m.sum() > 2000: best = m if best is None else best | m
    return best
earL = ilha_na_caixa(1130, 1420, 260, 520)
earR = ilha_na_caixa(1480, 1720, 260, 540)
pawR = ilha(1700, 760)
cabeca = com_contorno(face)
orelhaE = com_contorno(earL) & ~cabeca
orelhaD = com_contorno(earR) & ~cabeca
pata = com_contorno(pawR)
# orelhas um pouco "para dentro" da cabeca (escondido por ela) para nao abrir buraco ao girar
orelhaE_full = com_contorno(earL) | (ndimage.binary_dilation(orelhaE, iterations=25) & cabeca)
orelhaD_full = com_contorno(earR) | (ndimage.binary_dilation(orelhaD, iterations=25) & cabeca)

# --- cobra
snakezone = (xx < 330) | ((yy < 400) & (xx < 700))
cobra_cabeca = alpha & snakezone & (xx >= 440) & (yy < 330)
catzone = ~((yy < 400) & (xx < 700)) & (xx >= 300)
olive = ndimage.binary_dilation(masks['oliveDark'] | masks['oliveLight'], iterations=2)

# linha central do corpo da cobra (medida no master), da base (escondida no pelo) ate o pescoco
C = [[291.4,683.4],[270.0,651.0],[236.2,637.0],[202.3,619.3],[171.6,593.6],[148.1,562.1],[133.0,527.0],[125.7,488.7],[125.0,449.4],[131.0,410.6],[141.0,373.4],[158.6,339.4],[182.2,307.8],[211.6,279.4],[243.5,256.5],[277.1,237.9],[312.2,223.0],[349.4,213.0],[388.4,207.6],[427.6,202.4],[467.0,198.0]]
def catmull(P):
    P = [P[0]] + P + [P[-1]]; d = f'M{P[1][0]},{P[1][1]}'
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i-1], P[i], P[i+1], P[i+2]
        c1 = (p1[0] + (p2[0]-p0[0])/6, p1[1] + (p2[1]-p0[1])/6); c2 = (p2[0] - (p3[0]-p1[0])/6, p2[1] - (p3[1]-p1[1])/6)
        d += f'C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]},{p2[1]}'
    return d
dC = catmull(C)
svg.append(f'{LT}g id="cobra" data-base="291,683">')
svg.append(f'{LT}g id="cobra-corpo" data-linha-central="{json.dumps(C)}">')
svg.append(f'{LT}path id="cobra-corpo-contorno" fill="none" stroke="{hexc("outline")}" stroke-width="136" stroke-linecap="round" stroke-linejoin="round" d="{dC}"/>')
svg.append(f'{LT}path id="cobra-corpo-base" fill="none" stroke="{hexc("oliveDark")}" stroke-width="106" stroke-linecap="round" stroke-linejoin="round" d="{dC}"/>')
svg.append(f'{LT}path id="cobra-corpo-listras" fill="none" stroke="{hexc("oliveLight")}" stroke-width="106" stroke-dasharray="56 64" stroke-dashoffset="100" d="{catmull(C[:18])}"/>')
svg.append(LT + '/g>')
# cabeca da cobra: arte do master; o olho fica num grupo proprio (piscar e pupila)
eye = ((xx - 528) ** 2 + (yy - 186) ** 2) < 38 ** 2
eyedisk = ndimage.binary_dilation(ndimage.binary_fill_holes(masks['outline'] & eye), iterations=1)
saved = {k: masks[k].copy() for k in masks}
for k in masks: masks[k] &= ~eyedisk
masks['oliveDark'] |= eyedisk
group('cobra-cabeca', cobra_cabeca, attrs=' data-pivo="447,200"')
for k in masks: masks[k] = saved[k] & eyedisk
svg.append(f'{LT}g id="cobra-olho" data-centro="528,186">')
svg.append(f'{LT}path id="cobra-olho-contorno" fill="{hexc("outline")}" d="{trace(eyedisk)}"/>')
for n in order:
    dd = trace(masks[n])
    if dd: svg.append(f'{LT}path id="cobra-olho-{n}" fill="{hexc(n)}" d="{dd}"/>')
svg.append(LT + '/g>')
for k in masks: masks[k] = saved[k]
svg.append(LT + '/g>')

# --- gato
for k in ['oliveDark', 'oliveLight']: masks[k] &= ~catzone
corpo = catzone & ~cabeca & ~orelhaE & ~orelhaD & ~pata
# embaixo da cabeca o corpo continua laranja (aparece se a cabeca girar)
sob = ndimage.binary_erosion(cabeca, iterations=22)
# o contorno do corpo nao passa por baixo da cabeca/orelhas: elas se mexem e o contorno velho apareceria
corpo_sil = ndimage.binary_fill_holes(alpha & catzone) & ~olive & ~cabeca & ~orelhaE_full & ~orelhaD_full
group('gato-corpo', corpo, sil=corpo_sil, extra={'orange': sob})
group('gato-orelha-esq', orelhaE_full, sil=ndimage.binary_fill_holes(orelhaE_full & alpha), attrs=' data-pivo="1290,470"')
group('gato-orelha-dir', orelhaD_full, sil=ndimage.binary_fill_holes(orelhaD_full & alpha), attrs=' data-pivo="1600,470"')
group('gato-cabeca', cabeca, attrs=' data-pivo="1450,790"')
group('gato-pata', pata)
svg.append(LT + '/svg>')
open(out, 'w').write('\n'.join(svg))
