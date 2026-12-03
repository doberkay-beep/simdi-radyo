import json, html, subprocess, os
d = json.load(open('adlar.json'))
def akis(L, cls):
    return ' '.join(f'<span class="{cls}">{html.escape(a)}' + ('' if i == len(L)-1 else '<span class="ay"> ·</span>') + '</span>' for i, a in enumerate(L))
F = os.path.expanduser('~/Library/Fonts/')
sayfa = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: News; src: url('file://{F}Newsreader[opsz,wght].ttf'); font-weight: 200 800; }}
@font-face {{ font-family: News; font-style: italic; src: url('file://{F}Newsreader-Italic[opsz,wght].ttf'); font-weight: 200 800; }}
html,body {{ margin:0; width:1080px; height:1920px; background:#0b0908; color:#efe6da; }}
body {{ background: radial-gradient(120% 55% at 50% 0%, #2a120e 0%, #0b0908 60%); font-family: News, serif; }}
.k {{ position:absolute; left:84px; right:84px; top:200px; }}
.ust {{ font-family:'Bodoni 72'; font-size:46px; letter-spacing:.5px; }}
.ust b {{ color:#e5392b; font-weight:normal; }}
h1 {{ font-family:'Bodoni 72'; font-weight:normal; font-size:84px; line-height:1.0; margin:26px 0 12px; }}
.alt {{ font-style:italic; font-size:34px; color:#cbbfb2; margin:0 0 36px; }}
.bas {{ font-family:'Bodoni 72 Smallcaps','Bodoni 72'; font-size:24px; letter-spacing:4px; color:#e5392b; margin:0 0 12px; text-transform:lowercase; }}
.l {{ font-size:25px; line-height:1.47; text-align:left; margin:0 0 28px; }}
.tr {{ color:#efe6da; white-space:nowrap; }} .in {{ color:#d9cec1; white-space:nowrap; }}
.ay {{ color:#e5392b; }}
.alt2 {{ position:absolute; left:84px; right:84px; bottom:220px; display:flex; justify-content:space-between; align-items:baseline; border-top:1px solid #3a2f2a; padding-top:26px; }}
.alt2 .s {{ font-family:'Bodoni 72'; font-size:40px; }} .alt2 .s b {{ color:#e5392b; font-weight:normal; }}
.alt2 .i {{ font-style:italic; font-size:28px; color:#cbbfb2; }}
</style></head><body><div class="k">
<div class="ust">nowby<b>.</b></div>
<h1>Bu radyolar<br>nowby<span style="margin-left:-6px">’</span>da.</h1>
<p class="alt">Her biri yazılı izinle. Türkiye'den Japonya'ya.</p>
<p class="bas">türkiye</p><p class="l">{akis(d['tr'],'tr')}</p>
<p class="bas">dünya</p><p class="l">{akis(d['int'],'in')}</p>
</div>
<div class="alt2"><span class="s">nowby<b>.</b>co</span><span class="i">App Store'da ücretsiz, reklamsız</span></div>
</body></html>"""
open('kart.html','w',encoding='utf8').write(sayfa)
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files',
  '--window-size=1080,1920','--force-device-scale-factor=1','--screenshot='+os.path.abspath('radyolar-story-3ara.png'),'file://'+os.path.abspath('kart.html')],capture_output=True)
print('ok')
