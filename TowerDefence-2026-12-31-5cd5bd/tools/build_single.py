"""Bundles the game into one self-contained page: python tools/build_single.py -> dist/bug-defense.html"""
import re,base64,json,glob,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
rd=lambda p:open(p,encoding='utf8').read();b=lambda p,m:f'data:{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
h=rd('index.html');css=rd('css/game.css').replace('../assets/fonts/GardenRound.ttf',b('assets/fonts/GardenRound.ttf','font/ttf'))
art={p.replace(os.sep,'/'):b(p,'image/webp') for p in glob.glob('assets/*/*.webp') if 'ic_hand' not in p}
h=re.sub(r'<link rel="stylesheet"[^>]*>',lambda m:'<style>'+css+'</style>',h);h=h.replace('href="assets/ui/ic_heart.webp"','href="'+art['assets/ui/ic_heart.webp']+'"')
js='\n'.join(f'/* ==== {p} ==== */\n'+rd(p) for p in re.findall(r'<script src="([^"]+)"',h));h=re.sub(r'<script src="[^"]+"></script>\n','',h)
h=h.replace('</body>','<script>'+js+'</script>\n<script>/* art */globalThis.BD=globalThis.BD||{};</script>\n</body>').replace('<script>/* ====','<script>globalThis.BD={inline:'+json.dumps(art)+'};</script>\n<script>/* ====',1).replace('<script>/* art */globalThis.BD=globalThis.BD||{};</script>\n','')
os.makedirs('dist',exist_ok=True);open('dist/bug-defense.html','w',encoding='utf8').write(h);print(round(len(h)/1e6,1),'MB',len(art),'images')
