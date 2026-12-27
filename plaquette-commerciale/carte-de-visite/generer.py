"""Carte de visite ONE CONNEXION, 85 x 55 mm + 3 mm de fond perdu, d'après les captures Vistaprint.
Dépendances : segno, opencv, fonttools, brotli, potrace, ghostscript, playwright (node)."""
import base64, pathlib, re, subprocess, tempfile
import cv2, numpy as np, segno
from fontTools.ttLib import TTFont
ici = pathlib.Path(__file__).resolve().parent; src = ici/'source'
tmp = pathlib.Path(tempfile.mkdtemp())
MM = 1823/85                      # pixels de capture par mm
OR, NOIR, BLANC, GRIS = '#ed5518', '#0E0F10', '#FFFFFF', '#6b6b6a'

def trace(mask, coul, x, y, k, lisse=1.0, taches=20):
    """Masque agrandi k fois -> tracé vectoriel placé en (x, y), unités capture."""
    f = tmp/'m.pbm'
    h, w = mask.shape
    f.write_bytes(b'P4\n%d %d\n' % (w, h) + np.packbits(mask > 0, axis=1).tobytes())
    s = subprocess.run(['potrace', '-s', '-a', str(lisse), '-t', str(taches), '-o', '-', str(f)], capture_output=True, text=True, check=True).stdout
    g = re.search(r'<g transform="([^"]+)"', s).group(1)
    d = ''.join(f'<path d="{p}"/>' for p in re.findall(r'<path d="([^"]+)"', s))
    return f'<g transform="translate({x} {y}) scale({1/k})" fill="{coul}"><g transform="{g}">{d}</g></g>'

# --- plan de Paris : repris de la capture (545 dpi à taille réelle), fond et couleurs remis à plat
v = cv2.imread(str(src/'capture-verso.webp')); k = 2
x0, y0, x1, y1 = 990, 150, 1880, 862
z = cv2.resize(v[y0:y1, x0:x1], None, fx=k, fy=k, interpolation=cv2.INTER_LANCZOS4).astype(float)
z = z + .6*(z - cv2.GaussianBlur(z, (0, 0), 2.5))
b, r = z[..., 0], z[..., 2]
def rvb(c): return np.array([int(c[i:i+2], 16) for i in (5, 3, 1)], float)      # ordre BGR
sat = np.clip(((r-b)-18)/150, 0, 1)
zone = cv2.dilate((sat > .45).astype('uint8'), np.ones((9, 9), 'uint8'))
zone = cv2.bitwise_and(zone, cv2.dilate(cv2.morphologyEx((sat > .45).astype('uint8'), cv2.MORPH_OPEN, np.ones((13, 13), 'uint8')), np.ones((13, 13), 'uint8')))
no = np.clip(sat*zone, 0, 1)[..., None]
nb = np.clip((b-27)/(205-27), 0, 1)[..., None]
img = rvb(NOIR)*(1-no) + rvb(OR)*no
img = img*(1-nb) + rvb(BLANC)*nb
png = cv2.imencode('.png', np.clip(img, 0, 255).round().astype('uint8'))[1].tobytes()
plan = f'<image x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" preserveAspectRatio="none" href="data:image/png;base64,{base64.b64encode(png).decode()}"/>'

# --- pictogramme au centre du QR
picto = f'<path fill="{BLANC}" d="M441.300 838.400h8.200L492 895h-7.900zM484.800 860h6.100L463.400 895H457z"/>'

# --- logo du recto
l = cv2.imread(str(ici/'../logo-white.png'), cv2.IMREAD_UNCHANGED)[373:590, 124:932]
l = cv2.resize(l, None, fx=6, fy=6, interpolation=cv2.INTER_CUBIC).astype(int)
al = l[..., 3] > 127; o = al & (l[..., 2] - l[..., 0] > 90)
kl = 6*808/1360
logo = trace((al).astype('uint8'), BLANC, 302-70, 427-16, kl, .8) + trace(o.astype('uint8'), OR, 302-70, 427-16, kl, .8)

# --- QR code (points ronds, repères arrondis)
q0, pas = 316.5, 301.5/29; r0 = 716.5
ga = cv2.cvtColor(v, cv2.COLOR_BGR2GRAY)
ech = np.array([[ga[int(r0+(j+.5)*pas), int(q0+(i+.5)*pas)] < 120 for i in range(29)] for j in range(29)])
def ecart(c):
    M = np.array([list(x) for x in c.matrix], bool); d = M != ech
    d[9:20, 9:20] = False; d[:8, :8] = d[:8, -8:] = d[-8:, :8] = False
    return d.sum()
codes = [segno.make('HTTPS://WWW.ONECONNEXION.COM', version=3, error='h', mask=i, boost_error=False) for i in range(8)]
code = min(codes, key=ecart); print('QR : modules différents de la capture =', ecart(code))
M = [list(x) for x in code.matrix]
qr = f'<rect x="284" y="684" width="366" height="366" rx="30" fill="{BLANC}"/><g fill="{NOIR}">'
cx, cy = 467, 867
for j in range(29):
    for i in range(29):
        if (j < 7 and (i < 7 or i > 21)) or (j > 21 and i < 7): continue
        x, y = q0+(i+.5)*pas, r0+(j+.5)*pas
        if M[j][i] and ((x-cx)**2+(y-cy)**2 > 60**2 or (ech[j][i] and (x-cx)**2+(y-cy)**2 > 50**2)): qr += f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{pas*.48:.2f}"/>'
for i, j in ((0, 0), (22, 0), (0, 22)):
    x, y = q0+i*pas, r0+j*pas
    qr += f'<rect x="{x+pas/2:.2f}" y="{y+pas/2:.2f}" width="{6*pas:.2f}" height="{6*pas:.2f}" rx="16" fill="none" stroke="{NOIR}" stroke-width="{pas:.2f}"/><rect x="{x+2*pas:.2f}" y="{y+2*pas:.2f}" width="{3*pas:.2f}" height="{3*pas:.2f}" rx="8"/>'
qr += f'</g><circle cx="{cx}" cy="{cy}" r="46.5" fill="{OR}"/>' + picto

# --- textes : hauteur de capitale et largeur relevées sur la capture
F = {n: TTFont(src/f) for n, f in {**{f'A{w}': f'archivo-latin-{w}-normal.woff2' for w in (400, 500, 600, 700)}}.items()}
def texte(t, f, x, xfin, base, cap, coul, morceaux=None):
    T = F[f]; s = cap*T['head'].unitsPerEm/T['OS/2'].sCapHeight
    return f'<text x="{x}" y="{base}" data-l="{xfin-x}" data-n="{len(t)}" font-family="{f}" font-size="{s:.2f}" word-spacing="{dict(A700=5 if cap > 40 else 0, A400=1.5).get(f, 0)}" fill="{coul}">{morceaux or t}</text>'
def titre(t, x, base, cap, coul, f='A600', esp=.08, ancre='start', morceaux=None):
    """Petit titre en capitales, espacement libre (en em)."""
    T = F[f]; s = cap*T['head'].unitsPerEm/T['OS/2'].sCapHeight
    return f'<text x="{x}" y="{base}" font-family="{f}" font-size="{s:.2f}" letter-spacing="{esp*s:.2f}" text-anchor="{ancre}" fill="{coul}">{morceaux or t}</text>'
textes = ''.join([
 texte('COURSIER B2B IDF', 'A700', 284, 697, 98, 29, BLANC, f'COURSIER B2B <tspan fill="{OR}">IDF</tspan>'),
 titre('COMMANDER UNE COURSE', 284, 185, 26, OR),
 texte('Nicolas Cherki', 'A700', 283, 752, 280, 47.5, BLANC),
 texte('06 66 02 67 07', 'A400', 284, 670, 367, 42, BLANC),
 titre('COMMERCIAL', 284, 434, 26, OR),
 texte('Keisha Khoto-Thinu', 'A700', 283, 916, 529, 47.5, BLANC),
 texte('06 73 53 50 83', 'A400', 284, 671, 616, 42, BLANC),
 titre('VOTRE PRIX EN LIGNE', 713, 904.5, 30, OR),
 texte('ONECONNEXION.COM', 'A500', 786, 1219, 971, 27, BLANC),
 texte('CONTACT@ONECONNEXION.COM', 'A500', 786, 1447, 1044, 27, BLANC)])
slogan = titre('VOS ENVOIS EN 1 CLIC', 911.5, 897, 40, BLANC, 'A700', .05, 'middle', f'VOS ENVOIS EN <tspan fill="{OR}">1 CLIC</tspan>')
icones = f'''<g fill="none" stroke="{OR}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
<circle cx="738" cy="958" r="20"/><ellipse cx="738" cy="958" rx="8.5" ry="20"/><path d="M718 958h40M722.500 946.500q15.500 4 31 0M722.500 969.500q15.500-4 31 0"/>
<rect x="718" y="1016" width="41" height="30" rx="3"/><path d="M719 1019l19.500 14.500 19.500-14.500"/></g>'''

B = 3*MM; W, H = 85*MM, 55*MM
def page(x, y, c): return f'<svg viewBox="{x-B} {y-B} {W+2*B} {H+2*B}"><rect x="{x-B-5}" y="{y-B-5}" width="{W+2*B+10}" height="{H+2*B+10}" fill="{NOIR}"/>{c}</svg>'
faces = ''.join(f'@font-face{{font-family:{n};src:url(data:font/woff2;base64,{base64.b64encode((src/T.reader.file.name.split("/")[-1]).read_bytes()).decode()})}}' for n, T in F.items())
(tmp/'c.html').write_text(f'<!doctype html><meta charset=utf-8><style>{faces}@page{{size:91mm 61mm;margin:0}}*{{margin:0}}svg{{display:block;width:91mm;height:61mm;break-after:page}}svg:last-child{{break-after:auto}}text{{white-space:pre}}</style>'
  + page(0, 0, logo+slogan) + page(135, -1.6, plan+textes+qr+icones), encoding='utf-8')
subprocess.run(['node', '-e', f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://{tmp}/c.html');await p.evaluate(async()=>{{await document.fonts.ready;for(const t of document.querySelectorAll('text[data-l]')){{const d=t.dataset;t.style.letterSpacing=((d.l-t.getComputedTextLength())/(d.n-1))+'px'}}}});await p.pdf({{path:'{tmp}/c.pdf',width:'91mm',height:'61mm',printBackground:true,preferCSSPageSize:true}});await b.close()}})()"], check=True)
pdf = ici/'carte-de-visite-vistaprint.pdf'
subprocess.run(['gs', '-q', '-o', pdf, '-sDEVICE=pdfwrite', '-dNoOutputFonts', '-dAutoFilterColorImages=false', '-dColorImageFilter=/FlateEncode', '-dDownsampleColorImages=false', tmp/'c.pdf'], check=True)
subprocess.run(['pdftoppm', '-r', '600', '-png', pdf, tmp/'p'], check=True)
for a, b in (('p-1', 'recto'), ('p-2', 'verso')): (ici/f'{b}.png').write_bytes((tmp/f'{a}.png').read_bytes())
