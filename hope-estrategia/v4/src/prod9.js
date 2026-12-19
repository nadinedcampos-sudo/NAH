/* Produção v6.6: mesa de trabalho audiovisual (gravar, montar, revisar) + quadro compacto + blocos recolhidos */
const pm=(k,id)=>MODS[k].find(m=>m.id===id);
const mrow=c=>`<button class="pmr" data-open="${c.id}" style="--c:${FMT(c.fmt).cor}"><span class="pmt">${img(thumbOf(c),'',c.titulo)}</span><span class="pmx"><b>${esc(trunc(c.titulo,52))}</b><small>${fmtD(c.date)} · ${esc(c.fmt)} · ${esc(c.status)}</small></span></button>`;
NEWM.mesa={id:'mesa',title:false,span:12,html:()=>{const cs=S.contents.filter(c=>!c.arquivado).sort(byDate),
 grav=cs.filter(needsCapture),mont=cs.filter(c=>!needsCapture(c)&&stageOf(c)===2),rev=cs.filter(c=>stageOf(c)===3);
 const lane=(t,s,l,cor)=>`<div class="pml" style="--c:${cor}"><header><b>${t}</b><span>${l.length}</span></header><p>${s}</p><div class="pmb">${l.slice(0,4).map(mrow).join('')||'<span class="mut small">Nada nesta etapa.</span>'}</div>${l.length>4?`<small class="mut">+ ${l.length-4} na fila (veja o quadro abaixo)</small>`:''}</div>`;
 const ses=S.lotes.map(l=>{const its=l.itens.map(id=>byId('grava',id)),ok=its.filter(i=>i.ok).length;return `<div class="pms"><b>${esc(sessaoNome(l))}</b><small>${esc(l.local)} · ${esc(l.dur)}</small><u><i style="width:${its.length?ok/its.length*100:0}%"></i></u><span>${ok} de ${its.length} itens gravados</span></div>`}).join('');
 return `<div class="pmesa"><div class="pmh"><div><small>Mesa de trabalho audiovisual</small><h2>O que gravar, montar e revisar agora</h2></div></div><div class="pml3">${lane('Gravar','Peças em vídeo que dependem de captação.',grav,'#C5A575')}${lane('Montar','Em edição ou criação: roteiro, arte, motion.',mont,'#70518C')}${lane('Revisar','Esperando conferência antes de aprovar.',rev,'#356780')}</div><div class="pmsr">${ses||''}</div></div>`}};
const pdet=(id,t,s,fs)=>{NEWM['pd_'+id]={id:'pd_'+id,title:false,span:12,html:()=>`<details class="cfd" data-cfgd="pd_${id}"${U.cfgo['pd_'+id]?' open':''}><summary><b>${t}</b><span>${s}</span></summary><div class="cfdb">${fs.map(f=>f()).join('')}</div></details>`}};
pdet('ses','Sessões de gravação','Roteiro de cada sessão e o que gravar',[()=>pm('studio.sessoes','resumo').html(),()=>pm('studio.sessoes','ses').html()]);
pdet('ped','Peças criadas por pedido e revisão','Pedidos para o Claude produzir e peças em revisão, aprovadas ou publicadas',[()=>pm('studio.painel','claude').html(),()=>pm('studio.painel','rev').html()]);
pdet('fil','Filtros e distribuição','Filtrar painéis, formatos e situação',[()=>pm('studio.painel','gf').html(),()=>pm('studio.painel','fmt').html(),()=>pm('studio.painel','sit').html()]);
MERGE['studio.producao']=[{it:['N:mesa']},{t:'Quadro de produção',it:['studio.painel:kan']},{t:'Stories: quadros 1080 × 1920',s:'Cada Story com a interação, a posição e a peça que ele aprofunda.',it:['N:stories']},{it:['N:pd_ses','N:pd_ped','N:pd_fil']}];
/* v6.7: cada peça com uma imagem de capa diferente (referência de direção); fotos reais enviadas não são tocadas */
function applyThumb9(){if(S.ui.th9===1)return false;const used=new Set();S.contents.forEach(c=>{if(c.thumb&&c.thumb.k==='media')used.add('media:'+c.thumb.v)});
 const allk=Object.keys(IMGS);let n=0;
 S.contents.forEach(c=>{if(c.thumb&&c.thumb.k==='media')return;const pool=(IMG_POOLS[THUMB_POOL[c.terr]||'estudio']||[]).filter(k=>IMGS[k]);
  let k=pool.find(x=>!used.has(x))||allk.find(x=>!used.has(x))||pool[n%Math.max(1,pool.length)];used.add(k);c.thumb={k:'ref',v:k,t:'Referência visual'};n++});
 S.ui.th9=1;return true}
const load12=load;load=function(){const r=load12.apply(this,arguments);try{if(applyThumb9())save()}catch(e){}return r};
