/* ===== v5: identidade por ambiente, filtros recolhidos, player de cenas ===== */
const PGRAD={central:['#12303f','#1f6b5a'],estrategia:['#12303f','#5b4a8a'],editorial:['#2a2c33','#b46a45'],studio:['#4a3a7a','#b8573e'],showroom:['#22262e','#1f8a8a'],publicidade:['#8a4a2c','#c9a066'],comercial:['#1d6a52','#1f8a8a'],resultados:['#12303f','#b8935a'],biblioteca:['#2a2c33','#1f5a6b'],config:['#4a3a7a','#12303f']};
function pstats(id){const cs=S.contents.filter(c=>!c.arquivado),n=f=>cs.filter(c=>c.fmt===f).length,K=S.com;
 const k=(typeof contratosAtivos==='function'?contratosAtivos().length:0);
 const M={central:[[k+'/'+S.cfg.metaContratos,'contratos'],[cs.length,'conteúdos'],[K.contatos.length,'conversas'],[cs.filter(c=>c.status==='Publicado').length,'publicados']],
 estrategia:[[S.funcoes.length,'funções'],[S.publicos.length,'públicos'],[S.series.length,'séries'],[cs.length,'conteúdos']],
 editorial:[[SEMANAS.length,'semanas'],[cs.length,'peças'],[S.cfg.maxPorDia,'principal por dia'],[(S.stories||[]).length,'Stories']],
 studio:[[n('Reel'),'Reels'],[n('Motion'),'Motions'],[n('Carrossel'),'carrosséis'],[n('Arte'),'artes']],
 showroom:[[2,'coberturas'],['Frontal','e Full'],['Direct','orçamento'],['—','sem preço']],
 publicidade:[[S.ads.length,'argumentos'],[brl(num(S.cfg.verbaRef)||1500).replace(',00',''),'teto de referência'],['0','campanhas ativas'],[(num(S.cfg.pctAq)||70)+'/'+(100-(num(S.cfg.pctAq)||70)),'cenário']],
 comercial:[[K.contatos.length,'conversas'],[K.contratos.length,'contratos'],[K.agenda.length,'instalações'],[S.cfg.metaContratos,'meta']],
 resultados:[[S.metricas.length,'registros'],[K.contatos.length,'conversas'],[k,'contratos'],['real','só dados digitados']],
 biblioteca:[[cs.length,'fichas'],['68','imagens de referência'],['só direção','visual'],['direitos','não liberados']],
 config:[['4','níveis de edição'],['10','ambientes'],['undo','60 passos'],['JSON','backup']]};return M[id]||[]}
function orientHtml(){const k=curKey(),o=ORIENT[k];if(!o)return'';const p=pg(U.page),g=PGRAD[U.page]||PGRAD.central;
 return `<section class="pban" style="--g1:${g[0]};--g2:${g[1]}" aria-label="${esc(pgName(p))}"><div class="pbt"><small>${esc(pgName(p))}</small><h1>${esc(o[0])}</h1><p><b>Observe:</b> ${esc(o[1])} <b>Depois:</b> ${esc(o[2])}</p></div><div class="pbs">${pstats(U.page).map(s=>`<div><b>${esc(String(s[0]))}</b><span>${esc(s[1])}</span></div>`).join('')}</div></section>`}
function filterBar(opts){const f=U.filters,n=Object.entries(f).filter(([k,v])=>v&&k!=='arq'&&k!=='q').length;
 return `<div class="fbar" role="search"><input type="search" data-flt="q" value="${esc(f.q||'')}" placeholder="Buscar título, mensagem ou dor"><details class="fmore"><summary>Filtros${n?` (${n} ativos)`:''}</summary><div class="fmbody">${filterBarFull(opts)}</div></details><span class="gfn">${filtered().length} conteúdo(s)</span>${Object.values(f).some(Boolean)?'<button class="btn sm ghost" data-act="clearflt">Limpar</button>':''}</div>`}
(function(){const m=(MODS['editorial.cal']||[]).find(x=>x.id==='lanc');if(m&&!m._w){const h=m.html;m._w=1;m.title=false;m.html=()=>`<details class="fmore"><summary>Reprogramar a partir de outra data de lançamento</summary>${h()}</details>`}})();
/* player de storyboard */
function fwRows(c){const sc=(c.prod&&c.prod.scenes)||[];let t=0;return sc.map((s,i)=>{let a,b;if(c.fmt==='Reel'){const d=Number(s[0])||1;a=t;b=t+d}else{const m=MINS(s[0]);if(m){a=m[0];b=m[1]}else{a=t;b=t+4}}t=b;return {s,i,a,b,d:Math.max(1,b-a)}})}
function fwPreview(c){const vert=c.fmt==='Reel'||c.fmt==='Motion',th=thumbOf(c),rows=vert?fwRows(c):[];
 if(!rows.length)return `<figure class="fwprev ${vert?'v':'h'}" style="--c:${FMT(c.fmt).cor}"><div class="fwfr">${img(th,'',c.titulo)}<span class="fwtag">${esc(c.fmt)} · ${durTxt(c)}</span></div><figcaption>${th.k==='ref'?'Prévia: <b>referência visual</b>. Não é a peça final.':'Prévia'}</figcaption></figure>`;
 U.fsc=U.fsc||{};let i=Math.min(U.fsc[c.id]||0,rows.length-1);const r=rows[i],s=r.s,txt=String(s[c.fmt==='Reel'?5:9]||'').replace(/\[\[|\]\]/g,'');
 return `<figure class="fwprev v" data-fwprev="${c.id}" style="--c:${FMT(c.fmt).cor}"><div class="fwfr">${img(sceneImg(c,i),'',s[1])}<i class="m1"></i><i class="m2"></i><span class="fwtag">Cena ${i+1} de ${rows.length} · ${r.a}–${r.b} s</span>${txt&&txt!=='—'?`<span class="fwot">${esc(txt)}</span>`:''}</div><div class="fwpl"><button data-fwstep="-1" aria-label="Cena anterior">‹</button><button data-fwplay="${c.id}" aria-label="Reproduzir storyboard">▶ Reproduzir</button><button data-fwstep="1" aria-label="Próxima cena">›</button></div><figcaption><b>${esc(s[1]||'')}</b><br>${esc(s[c.fmt==='Reel'?3:3]||'')} · ${esc(s[c.fmt==='Reel'?6:5]||'')}<br><em>Reprodução do storyboard, não é vídeo renderizado. Imagens de referência.</em></figcaption></figure>`}
function fwStage(c){const rows=fwRows(c);if(!rows.length)return'';const i=Math.min(((U.fsc||{})[c.id])||0,rows.length-1),r=rows[i],s=r.s,reel=c.fmt==='Reel';
 const L=reel?[['Ação',1],['Locução / fala',2],['Enquadramento',3],['Asset',4],['Texto na tela',5],['Movimento',6],['Elementos gráficos',7],['Transição',8]]:[['Objetivo',1],['Carro / objeto',2],['Enquadramento',3],['Camadas',4],['Movimento de câmera',5],['Luz',6],['Tipografia',7],['Transição',8],['Texto na tela',9]];
 return `<div class="fwstage">${fwPreview(c)}<div class="fwsd"><h4>Cena ${i+1} de ${rows.length} · ${r.a}–${r.b} s <small>${r.d} s</small></h4><dl>${L.map(([k,j])=>`<dt>${k}</dt><dd>${esc(String(s[j]||'—').replace(/\[\[|\]\]/g,''))}</dd>`).join('')}</dl></div></div>`}
let fwTimer=null;
function fwGo(i){const c=C(U.sel);if(!c)return;const rows=fwRows(c);if(!rows.length)return;i=(i+rows.length)%rows.length;U.fsc=U.fsc||{};U.fsc[c.id]=i;
 document.querySelectorAll('.fwprev').forEach(f=>{f.outerHTML=fwPreview(c)});const stg=document.querySelector('.fwstage');if(stg)stg.outerHTML=fwStage(c);
 document.querySelectorAll('.fwsc').forEach((el,k)=>el.classList.toggle('on',k===i));document.querySelectorAll('.fwtl button').forEach((el,k)=>el.classList.toggle('on',k===i));
 return rows}
function fwStop(){if(fwTimer){clearTimeout(fwTimer);fwTimer=null}}
function fwPlay(){const c=C(U.sel);if(!c)return;const rows=fwRows(c);let i=((U.fsc||{})[c.id]||0);const step=()=>{if(!document.querySelector('.fwprev')){fwStop();return}const rr=fwGo(i);fwTimer=setTimeout(()=>{i++;if(i>=rows.length){fwStop();return}step()},Math.min(2500,Math.max(900,rr[i].d*350)))};step()}
document.addEventListener('click',e=>{const s=e.target.closest('[data-fwsc]');if(s){e.stopPropagation();fwStop();fwGo(+s.dataset.fwsc);return}
 const st=e.target.closest('[data-fwstep]');if(st){e.stopPropagation();fwStop();const c=C(U.sel);fwGo(((U.fsc||{})[c.id]||0)+(+st.dataset.fwstep));return}
 const pl=e.target.closest('[data-fwplay]');if(pl){e.stopPropagation();if(fwTimer){fwStop()}else{const c=C(U.sel);U.fsc=U.fsc||{};U.fsc[c.id]=0;fwPlay()}}},true);
const render5=render;render=function(){fwStop();render5.apply(this,arguments);const c=U.sel&&C(U.sel);if(c){const tl=document.querySelector('.fwtl');if(tl&&!document.querySelector('.fwstage')&&(c.fmt==='Reel'||c.fmt==='Motion'))tl.insertAdjacentHTML('beforebegin',fwStage(c));const i=(U.fsc||{})[c.id]||0;document.querySelectorAll('.fwsc').forEach((el,k)=>el.classList.toggle('on',k===i));document.querySelectorAll('.fwtl button').forEach((el,k)=>el.classList.toggle('on',k===i))}};
