import os,re,sys
d=os.path.dirname(os.path.abspath(__file__));s=os.path.join(d,'src')
rd=lambda f:open(os.path.join(s,f),encoding='utf-8').read()
js=''.join(rd(f)+'\n' for f in ['seed_core.js','seed_c1.js','seed_c2.js','seed_misc.js','app1.js','app2.js','app3.js','app4.js','app5.js','app6.js'])
js=js.replace('</script>','<\\/script>')
html=f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HOPE Central Estratégica</title>
<style>{rd('style.css')}</style></head>
<body><div id="app"></div><noscript>Esta central precisa de JavaScript ativado.</noscript>
<script>{js}</script></body></html>'''
out=os.path.join(d,'HOPE_Central_Estrategica.html');open(out,'w',encoding='utf-8').write(html);print(out,len(html))
