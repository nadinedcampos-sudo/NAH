#!/usr/bin/env python3
"""Monta HOPE_v6.10_FINAL.html, na raiz do repositório, a partir de v4/src (CSS + JS em um único arquivo)."""
import os,re
d=os.path.dirname(os.path.abspath(__file__));s=os.path.join(d,'src')
order=['seed_core','seed_c1','seed_c2','seed_misc','seed_v10','imgs','themes','core','charts','viz2','ui','rules','nav4','shell','pg_central','pg_estrategia','pg_editorial','pg_studio','ficha','studio4','pg_pub','pg_com','pg_bib','pg_style','pg_v10','refimgs','arq','ig4','pg_show','v5','v6','v7','v8','cria8','com9','cfg9','bib9','prod9','vid_c01','mot9','v9','events']
js='\n'.join(open(os.path.join(s,n+'.js'),encoding='utf8').read() for n in order).replace('</script>','<\\/script>')
css=open(os.path.join(s,'style.css'),encoding='utf8').read()
html=f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HOPE Autodetail · Central Estratégica v6.10</title>
<style>
{css}
</style>
</head>
<body>
<a class="skip" href="#main">Ir para o conteúdo</a>
<div id="app"></div>
<script>
{js}
</script>
</body>
</html>
'''
out=os.path.join(d,'..','..','HOPE_v6.10_FINAL.html')
open(out,'w',encoding='utf8').write(html)
print('ok',os.path.normpath(out),round(len(html)/1024),'KB')
