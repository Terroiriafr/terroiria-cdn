# Génère les images de partage (1200 x 630) de Terroiria avec Chromium.
# Usage : python3 generer.py  -> écrit dans /home/claude/terroiria-cdn/og/
import json, os, re, sys, asyncio, base64
from playwright.async_api import async_playwright

CDN = '/home/claude/terroiria-cdn'
SORTIE = os.path.join(CDN, 'og')
os.makedirs(os.path.join(SORTIE, 'zones'), exist_ok=True)
F500 = 'data:font/woff2;base64,' + base64.b64encode(open('/home/claude/og/package/files/bricolage-grotesque-latin-500-normal.woff2','rb').read()).decode()
F800 = 'data:font/woff2;base64,' + base64.b64encode(open('/home/claude/og/package/files/bricolage-grotesque-latin-800-normal.woff2','rb').read()).decode()

LOGO = ('<svg width="56" height="56" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#2F7A3D"/>'
        '<path d="M11 22a9 9 0 0 1 18 0Z" fill="#F5B800"/><path d="M8 26c7-3 17-3 24 0M10 30c6-2 14-2 20 0" '
        'fill="none" stroke="#FBF7EC" stroke-width="2" stroke-linecap="round"/></svg>')


def forme(slug):
    s = open(os.path.join(CDN, 'formes', slug + '.svg'), encoding='utf-8').read()
    s = re.sub(r'<svg ', '<svg preserveAspectRatio="xMidYMid meet" width="100%" height="100%" ', s, count=1)
    return s


def page(titre, sous, slug_forme):
    t = len(titre)
    taille = 76 if t <= 22 else 66 if t <= 32 else 58 if t <= 44 else 50
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;font-weight:500;src:url({F500}) format("woff2")}}
@font-face{{font-family:B;font-weight:800;src:url({F800}) format("woff2")}}
*{{box-sizing:border-box;margin:0}}
body{{width:1200px;height:630px;background:#FBF7EC;font-family:B,sans-serif;color:#1D2A20;overflow:hidden;position:relative}}
.g{{position:absolute;left:72px;top:64px;bottom:64px;width:610px;display:flex;flex-direction:column}}
.logo{{display:flex;align-items:center;gap:14px;font-weight:800;font-size:34px;letter-spacing:-.02em}}
h1{{margin-top:auto;font-weight:800;font-size:{taille}px;line-height:1.04;letter-spacing:-.03em}}
p{{margin-top:22px;font-weight:500;font-size:28px;line-height:1.3;color:#5C6B5F;max-width:30ch}}
.pied{{margin-top:auto;padding-top:22px;border-top:2px solid #E6DFCB;font-weight:500;font-size:24px;color:#1F5A2C}}
.d{{position:absolute;right:56px;top:56px;width:440px;height:518px;display:flex;align-items:center;justify-content:center}}
.d svg path:not([fill]){{fill:#2F7A3D;fill-opacity:.10;stroke:#2F7A3D;stroke-width:2.5;stroke-opacity:.55;stroke-linejoin:round}}
.d .pt{{position:absolute;width:26px;height:26px;border-radius:50%;background:#F5B800;box-shadow:0 0 0 6px #FBF7EC}}
</style></head><body>
<div class="g"><div class="logo">{LOGO}<span>terroiria</span></div><h1>{titre}</h1><p>{sous}</p>
<div class="pied">terroiria.fr · la carte gratuite du circuit court</div></div>
<div class="d">{forme(slug_forme)}</div>
</body></html>'''


async def main():
    zones = json.load(open('/home/claude/og/zones.json', encoding='utf-8'))
    travaux = [('terroiria.png', 'Bien manger, près de chez toi',
                'Épiceries, fermes, marchés, magasins bio et AMAP qui travaillent en direct avec les producteurs.',
                'ile-de-france')]
    for z in zones:
        sous = {
            'commune': 'Épiceries, fermes, marchés et AMAP en circuit court près de chez toi.',
            'departement': 'Les lieux où acheter en direct des producteurs, commune par commune.',
            'type': 'Les adresses en circuit court, avec leurs horaires et ce qu’on y trouve.',
        }.get(z['niveau'], '')
        travaux.append(('zones/' + z['slug'] + '.png', z['fil'], sous, z['slug']))
    seul = sys.argv[1:] and set(sys.argv[1:])
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for nom, titre, sous, f in travaux:
            if seul and nom not in seul:
                continue
            await pg.set_content(page(titre, sous, f), wait_until='load')
            await pg.evaluate('document.fonts.ready')
            # point jaune au centre de la forme
            await pg.screenshot(path=os.path.join(SORTIE, nom), type='png')
        await b.close()
    print('ok', len(travaux))

asyncio.run(main())
