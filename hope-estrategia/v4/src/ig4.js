/* ===== v4.1: galeria visual, coleções e simulação do perfil do Instagram ===== */
const IGGRP={'Planejado':['Briefing pronto','Bloqueado'],'Em produção':['Aguardando captação','Em captação','Em edição','Em criação','Em revisão'],'Aprovado':['Aprovado'],'Agendado':['Agendado'],'Publicado':['Publicado']};
const igOf=c=>Object.keys(IGGRP).find(k=>IGGRP[k].includes(c.status))||'Planejado';
const IGCOR={'Planejado':'#8a8f95','Em produção':'#B79A62','Aprovado':'#357553','Agendado':'#356C95','Publicado':'#287778'};
function gtile(c,o={}){const vert=c.fmt==='Reel'||c.fmt==='Motion',g=igOf(c),b=isBlocked(c);
 return `<button class="gtl${vert?' v':''}${c.arquivado?' arq':''}" data-open="${c.id}" style="--c:${FMT(c.fmt).cor};--s:${IGCOR[g]}" title="${esc(c.titulo)}"><span class="gtp">${img(thumbOf(c),'',c.titulo)}<i class="gtf">${vert?'▶':c.fmt==='Carrossel'?'▣':'◼'} ${esc(c.fmt)}${vert?' · '+durTxt(c):''}</i><i class="gts">${esc(g)}</i>${thumbOf(c).k==='ref'?'<i class="gtr">referência</i>':''}<span class="gtt"><small>${fmtD(c.date)} · ${esc(nm(c.serie))}</small><b>${esc(c.titulo)}</b>${b?'<em>aguarda confirmação</em>':''}</span></span></button>`}
const GDIM={serie:['Série',c=>nm(c.serie)],fmt:['Formato',c=>c.fmt],sem:['Semana',c=>{const w=semOf(c.date);return w?'Semana '+w+' · '+fmtS(SEMANAS[w-1][0])+' a '+fmtS(SEMANAS[w-1][1]):'Fora da campanha'}],aud:['Público',c=>nm(c.aud)],fn:['Finalidade',c=>nm(c.fn)],sit:['Situação de produção',igOf],anu:['Anúncio',c=>c.ad&&c.ad.arg?'Com anúncio: '+nm(c.ad.arg):'Somente orgânico']};
function colecoes(cs){const d=U.grp||'serie',f=GDIM[d][1],m={};cs.forEach(c=>{(m[f(c)]=m[f(c)]||[]).push(c)});const keys=Object.keys(m).sort();
 return `<div class="colbar"><label>Agrupar por <select data-grp>${Object.entries(GDIM).map(([k,v])=>`<option value="${k}"${d===k?' selected':''}>${v[0]}</option>`).join('')}</select></label><span class="mut small">${keys.length} coleções · ${cs.length} peças</span></div>`+keys.map(k=>{const L=m[k],pr=Math.round(L.reduce((a,c)=>a+stageOf(c),0)/(L.length*5)*100);return `<section class="col"><header><h3>${esc(k)}</h3><span>${L.length} peça(s)</span><i class="colp" title="Avanço de produção ${pr}%"><b style="width:${pr}%"></b></i></header><div class="colr">${L.map(c=>gtile(c)).join('')}</div></section>`}).join('')}
MODS['studio.conteudos']=[
{id:'filtros',title:false,span:12,html:()=>`${filterBar()}<div class="vbar"><div class="seg" role="group" aria-label="Forma de visualização">${[['galeria','Galeria'],['colecoes','Coleções'],['lista','Lista'],['calendario','Calendário'],['quadro','Quadro de produção']].map(([v,l])=>`<button class="${U.view===v?'on':''}" data-view="${v}">${l}</button>`).join('')}</div>${newBar()}</div>`},
{id:'vista',title:false,span:12,html:()=>{const cs=filtered();
  if(U.view==='lista')return listView(cs);
  if(U.view==='calendario')return `<div class="calbar"><span class="wnav"><button class="btn sm" data-act="calprev">‹</button><button class="btn sm" data-act="calnext">›</button></span><b>${MESL[+U.cal.split('-')[1]-1]} de ${U.cal.split('-')[0]}</b></div>`+calMonth(U.cal);
  if(U.view==='quadro')return kanban(cs,U.kan);
  if(!cs.length)return empty('Nenhum conteúdo encontrado','Ajuste ou limpe os filtros.');
  if(U.view==='colecoes')return colecoes(cs);
  return `<div class="gmas">${cs.map(c=>gtile(c)).join('')}</div>`}}];
/* ---- simulação do perfil ---- */
NEWM.insta={id:'insta',title:false,span:12,html:()=>{
 const st=U.igst||'Todos',fm=U.igfm||'Todos',wk=U.igwk||6,lim=SEMANAS[wk-1][1],pin=(V10.pinned||[]).map(p=>p.id);
 const all=S.contents.filter(c=>!c.arquivado&&c.date<=lim),cnt=k=>all.filter(c=>k==='Todos'||igOf(c)===k).length;
 const vis=all.filter(c=>(st==='Todos'||igOf(c)===st)&&(fm==='Todos'||(fm==='Vídeos'?['Reel','Motion'].includes(c.fmt):c.fmt===fm))).sort((a,b)=>a.date<b.date?1:-1);
 const fixed=vis.filter(c=>pin.includes(c.id)),rest=vis.filter(c=>!pin.includes(c.id));
 const tile=(c,p)=>{const g=igOf(c),real=g==='Publicado';return `<button class="igt ${real?'real':'plan'}" data-open="${c.id}" style="--s:${IGCOR[g]}" title="${esc(c.titulo)} · ${g}">${img(thumbOf(c),'',c.titulo)}${['Reel','Motion'].includes(c.fmt)?'<i class="igi">▶</i>':c.fmt==='Carrossel'?'<i class="igi">▣</i>':''}${p?'<i class="igp2">📌</i>':''}<span class="igs">${real?'Publicado':'Prévia · '+g}</span></button>`};
 const seqs=vis.slice().reverse().map(c=>`<i style="background:${serCor(c.serie)}" title="${esc(c.titulo)} · ${esc(nm(c.serie))}"></i>`).join('');
 const bySer={};vis.forEach(c=>{bySer[c.serie]=(bySer[c.serie]||0)+1});
 const dt=S.destaques||[],stw=(S.stories||[]).filter(s=>s.date<=lim);
 const chips=(arr,cur,k)=>arr.map(x=>`<button class="chip${cur===x?' on':''}" ${k}="${x}">${x}${k==='data-igst'?' · '+cnt(x):''}</button>`).join('');
 return `<div class="igw"><div class="igphone" aria-label="Simulação do perfil"><div class="igph"><span class="logo mark"><b>H</b></span><div class="igst"><div><b>—</b><small>publicações</small></div><div><b>—</b><small>seguidores</small></div><div><b>—</b><small>seguindo</small></div></div></div>
  <div class="igbio"><b>${esc(S.cfg.ig||'@hopedetailbr')}</b><small>HOPE Autodetail | PPF Campinas</small>${(typeof V10!=='undefined'?V10.bio:[]).map(l=>`<p>${esc(l)}</p>`).join('')}<p class="mut small">Texto sugerido. Confirme antes de publicar. Números reais do perfil não foram informados: nada é simulado.</p></div>
  <div class="igdt">${dt.map(d=>{const c=C((d.pecas||[])[0]);return `<div><span>${c&&c.id?img(thumbOf(c),'',d.nome):''}</span><small>${esc(d.nome)}</small></div>`}).join('')}</div>
  <div class="igtabs"><b>▦ Feed</b><span>▶ Reels</span></div>
  <div class="iggrid">${fixed.map(c=>tile(c,true)).join('')}${rest.map(c=>tile(c,false)).join('')}${vis.length?'':'<p class="mut small igem">Nenhuma peça neste filtro.</p>'}</div></div>
 <div class="igctl"><h3>Como o perfil vai ficar</h3><p class="mut small">Prévia do feed com as capas das peças planejadas. Prévias tracejadas ainda não existem no Instagram. Só aparece como “Publicado” o que você marcar como publicado na ficha.</p>
  <h4>Situação</h4><div class="chips">${chips(['Todos',...Object.keys(IGGRP)],st,'data-igst')}</div>
  <h4>Formato</h4><div class="chips">${chips(['Todos','Reel','Motion','Carrossel','Arte','Vídeos'].filter((x,i,a)=>a.indexOf(x)===i),fm,'data-igfm')}</div>
  <h4>Evolução do feed por semana</h4><div class="igwk"><input type="range" min="1" max="6" value="${wk}" data-igwk aria-label="Feed até a semana"><span>Feed até a <b>semana ${wk}</b> (${fmtS(SEMANAS[wk-1][0])} a ${fmtS(SEMANAS[wk-1][1])}) · ${all.length} peças</span></div>
  <h4>Harmonia e distribuição dos temas</h4><div class="igseq" title="Sequência do feed, da mais antiga à mais nova">${seqs}</div><div class="igleg">${Object.entries(bySer).map(([k,n])=>`<span><i style="background:${serCor(k)}"></i>${esc(nm(k))} · ${n}</span>`).join('')}</div>
  <h4>Stories planejados até a semana ${wk}</h4><div class="igsto">${stw.slice(-8).map(s=>`<div title="${esc(s.texto)}"><b>${esc(s.tipo)}</b><small>${fmtD(s.date)}</small></div>`).join('')||'<span class="mut small">Nenhum Story até esta semana.</span>'}</div>
  <p class="mut small">Clique em qualquer publicação para abrir a ficha criativa.</p></div></div>`}};
document.addEventListener('click',e=>{const a=e.target.closest('[data-igst],[data-igfm]');if(a){if(a.dataset.igst)U.igst=a.dataset.igst;if(a.dataset.igfm)U.igfm=a.dataset.igfm;render()}});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.igwk!==undefined){U.igwk=+e.target.value;render()}});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.grp!==undefined){U.grp=e.target.value;render()}});
