"""Carte de visite ONE CONNEXION : 85 x 55 mm + fond perdu. Usage : python3 generer.py [fond_perdu_mm]"""
import base64, io, subprocess, sys, pathlib
import segno
from PIL import Image
B = float(sys.argv[1]) if len(sys.argv) > 1 else 3
W, H = 85 + 2*B, 55 + 2*B
ici = pathlib.Path(__file__).resolve().parent
im = Image.open(ici/'../logo-white.png').convert('RGBA')
im = im.crop(im.getchannel('A').getbbox())
buf = io.BytesIO(); im.save(buf, 'PNG')
logo = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
qr = segno.make('https://www.oneconnexion.com', error='m', micro=False).svg_inline(border=0, dark='#0E0F10', omitsize=True)
html = f"""<!doctype html><meta charset=utf-8><style>
@page{{size:{W}mm {H}mm;margin:0}}*{{box-sizing:border-box;margin:0}}
body{{font-family:Inter,Arial,sans-serif;-webkit-print-color-adjust:exact}}
.p{{position:relative;width:{W}mm;height:{H}mm;overflow:hidden;break-after:page}}.p:last-child{{break-after:auto}}
.t{{position:absolute;left:{B}mm;top:{B}mm;width:85mm;height:55mm}}
.r{{background:#0E0F10;color:#fff}}.v{{background:#fff;color:#0E0F10}}
.r .t{{display:flex;flex-direction:column;align-items:center;justify-content:center}}
.r img{{width:56mm}}.r p{{margin-top:5mm;font-size:7.5pt;font-weight:500;color:#F4F2EE}}
.bar{{position:absolute;left:0;top:0;bottom:0;width:{B+3}mm;background:#ed5518}}
.a{{position:absolute;left:9mm}}
h1{{font-size:12pt;font-weight:800;letter-spacing:-.01em}}.s{{font-size:7.5pt;color:#4A4845;margin-top:1mm;line-height:1.4}}
.tel{{font-size:14pt;font-weight:800;color:#c94410;font-variant-numeric:tabular-nums}}
.c{{font-size:8pt;line-height:1.6;margin-top:1mm;font-weight:500}}
.q{{position:absolute;right:7mm;bottom:7.5mm;width:19mm}}.q svg{{display:block;width:19mm;height:19mm}}
</style><div class="p r"><div class=t><img src="{logo}"><p>Coursier express pour les professionnels</p></div></div>
<div class="p v"><div class=bar></div><div class=t>
<div class=a style="top:7mm"><h1>ONE CONNEXION</h1><p class=s>Coursier moto et scooter<br>Paris et Île-de-France</p></div>
<div class=a style="bottom:6.7mm"><p class=tel>06 66 02 67 07</p><p class=c>contact@oneconnexion.com<br>www.oneconnexion.com</p></div>
<div class=q>{qr}</div></div></div>"""
(ici/'carte.html').write_text(html, encoding='utf-8')
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://{ici}/carte.html');await p.pdf({{path:'{ici}/carte-de-visite-vistaprint.pdf',width:'{W}mm',height:'{H}mm',printBackground:true,preferCSSPageSize:true}});await b.close()}})()"""
subprocess.run(['node', '-e', js], check=True)
