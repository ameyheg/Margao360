# Packs the 3D scene into scene/offline.js, which is what opens when someone
# double-clicks index.html. Run this again after changing anything in scene/,
# alive.js or media/city.webp:   python3 tools/build-offline.py
import base64,json,re,os
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'');A=R+'scene/assets/'
rd=lambda p:open(p,encoding='utf-8').read();b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
html=rd(R+'scene/index.html')
html=re.sub(r'<img[^>]*src="\.\./media/[^"]*"[^>]*>','',html)
safe=lambda t:re.sub(r'</(script)',r'<\\/\1',t,flags=re.I)
data=''
for i,p in(('three-src','three.js'),('orbit-src','orbit.js'),('street-data','street-data.txt'),('head-asset','head-asset.txt')):
    t=rd(A+p);assert '</script' not in t.lower(),p
    data+=f'<script type="text/plain" id="{i}">{t}</script>\n'
for p in('council-kit.bin','ambient-lite.bin','ambient.bin','narkasur.bin','shigmo.bin','gods.bin','carnival.bin','sea.bin','sets.bin'):
    data+=f'<script type="text/plain" id="asset:{p}">{b64(A+p)}</script>\n'
audio={n[:-4]:b64(A+'audio/'+n) for n in sorted(os.listdir(A+'audio')) if n!='promo.mp3'}
data+=f'<script type="application/json" id="audio-assets">{json.dumps(audio)}</script>\n'
a,b='<script src="../alive.js?v=44"></script>','<script src="scene.js?v=44"></script>'
assert html.count(a)==1 and html.count(b)==1
html=html.replace(a,data+'<script>'+safe(rd(R+'alive.js'))+'</script>').replace(b,'<script>'+safe(rd(R+'scene/scene.js'))+'</script>')
out=json.dumps(html,ensure_ascii=False).replace('\u2028','\\u2028').replace('\u2029','\\u2029')
pics={'media/city.webp?v=44':'data:image/webp;base64,'+b64(R+'media/city.webp')}
open(R+'scene/offline.js','w',encoding='utf-8').write('// Offline copy of the 3D scene. Used only when index.html is opened by double-click.\nwindow.MargaoOfflineAssets='+json.dumps(pics)[:-1]+',"scene":'+out+'};\n')
print(round(os.path.getsize(R+'scene/offline.js')/1e6,1),'MB')
