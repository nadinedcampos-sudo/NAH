/* ===== gráficos interativos (todos consultam a mesma base e usam nomes completos) ===== */
const byDate=(a,b)=>a.date.localeCompare(b.date)||a.titulo.localeCompare(b.titulo);
const PRED={
 fn:(c,v)=>c.fn===v,fn2:(c,v)=>c.fn2===v,fnAny:(c,v)=>c.fn===v||c.fn2===v,serie:(c,v)=>c.serie===v,aud:(c,v)=>c.aud===v,audAny:(c,v)=>c.aud===v||c.aud2===v,
 nivel:(c,v)=>c.nivel===v,terr:(c,v)=>c.terr===v,fmt:(c,v)=>c.fmt===v,status:(c,v)=>c.status===v,prio:(c,v)=>c.prio===v,
 week:(c,v)=>semOf(c.date)===+v,stage:(c,v)=>stageOf(c)===+v,
 ad:(c,v)=>v==='com'?!!(c.ad&&c.ad.arg):v==='sem'?!(c.ad&&c.ad.arg):(c.ad&&c.ad.arg)===v,
 blocked:(c,v)=>isBlocked(c)===(v==='1'),capt:(c,v)=>needsCapture(c)===(v==='1'),
 lote:(c,v)=>c.lote===v,pend:(c,v)=>(c.prereq||[]).includes(v),day:(c,v)=>c.date===v,
 aprov:(c,v)=>(c.aprov||'')===v,story:(c,v)=>storiesOf(c.id).length>0===(v==='1')};
const drillSpec=s=>String(s).split('&').map(x=>{const i=x.indexOf(':');return [x.slice(0,i),x.slice(i+1)]});
function drillList(spec){const ps=drillSpec(spec);return live().filter(c=>ps.every(([k,v])=>(PRED[k]||(()=>true))(c,v))).sort(byDate)}
function drillName(k,v){
 switch(k){case'fn':case'fn2':case'fnAny':case'serie':case'aud':case'audAny':case'nivel':case'terr':return nm(v);
  case'fmt':return v==='Arte'?'Artes':v==='Reel'?'Reels':v==='Motion'?'Motions':'Carrosséis';
  case'status':return 'Status: '+v;case'prio':return 'Prioridade '+v.toLowerCase();
  case'week':return 'Semana '+v+' ('+fmtS(SEMANAS[v-1][0])+' a '+fmtS(SEMANAS[v-1][1])+')';
  case'stage':return STAGES[v][0];
  case'ad':return v==='com'?'Com anúncio planejado':v==='sem'?'Somente orgânico':'Anúncio: '+nm(v);
  case'blocked':return v==='1'?'Bloqueados por pendência':'Liberados';case'capt':return v==='1'?'Aguardando gravação':'Sem gravação pendente';
  case'lote':return nm(v);case'pend':return 'Dependem de: '+nm(v);case'day':return fmtD(v);case'aprov':return 'Aprovação: '+v;case'story':return v==='1'?'Com Stories':'Sem Stories';case'ids':return (U.drill&&U.drill.title)||'Conteúdos selecionados'}
 return v}
const drillTitle=spec=>drillSpec(spec).map(([k,v])=>drillName(k,v)).join(' · ');
const dr=(spec)=>`data-drill="${esc(spec)}"`;

function barsH(items,o={}){const max=Math.max(1,...items.map(i=>i.value));
 return `<div class="bars">${items.map(i=>`<button class="bar${i.value?'':' zero'}" ${i.k?dr(i.k):''} style="--c:${i.color||'var(--blue)'}" title="${esc(i.label)}: ${i.value}"><span class="bl">${esc(i.label)}</span><span class="bt"><i style="width:${i.value/max*100}%"></i></span><b>${i.value}</b></button>`).join('')}</div>`}
function stackBar(items,o={}){const tot=items.reduce((a,i)=>a+i.value,0)||1;
 return `<div class="stack">${items.filter(i=>i.value).map(i=>`<button ${i.k?dr(i.k):''} style="--c:${i.color};flex:${i.value}" title="${esc(i.label)}: ${i.value}"><b>${i.value}</b><span>${esc(i.label)}</span></button>`).join('')}</div>`}
function donut(items,o={}){const size=o.size||170,r=size/2-18,Cc=2*Math.PI*r,tot=items.reduce((a,i)=>a+i.value,0);let off=0;
 const segs=items.filter(i=>i.value).map(i=>{const len=i.value/tot*Cc;const s=`<circle class="seg" ${i.k?dr(i.k):''} r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="${i.color}" stroke-width="${o.w||26}" stroke-dasharray="${Math.max(0,len-2)} ${Cc-Math.max(0,len-2)}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size/2} ${size/2})" tabindex="0" role="button" aria-label="${esc(i.label)}: ${i.value}"><title>${esc(i.label)}: ${i.value}</title></circle>`;off+=len;return s}).join('');
 return `<div class="donut"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(o.label||'Gráfico de rosca')}"><circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="var(--line)" stroke-width="${o.w||26}" opacity=".5"/>${segs}<text x="50%" y="${o.small?'47%':'52%'}" text-anchor="middle" class="dbig">${o.big??tot}</text>${o.small?`<text x="50%" y="62%" text-anchor="middle" class="dsm">${esc(o.small)}</text>`:''}</svg>
 <ul class="dleg">${items.map(i=>`<li><button ${i.k?dr(i.k):''} style="--c:${i.color}"><i></i>${esc(i.label)}<b>${i.value}</b></button></li>`).join('')}</ul></div>`}
function viz(kind,items,o){return kind==='barras'?barsH(items,o):donut(items,o)}
function ring(v,t,o={}){const size=o.size||120,r=size/2-12,Cc=2*Math.PI*r,p=t?Math.min(1,v/t):0;
 return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(o.label||'')} ${v} de ${t}"><circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="${o.track||'var(--line)'}" stroke-width="12" opacity=".6"/><circle r="${r}" cx="${size/2}" cy="${size/2}" fill="none" stroke="${o.color||'var(--green)'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${p*Cc} ${Cc}" transform="rotate(-90 ${size/2} ${size/2})"/><text x="50%" y="${o.sub?'50%':'55%'}" text-anchor="middle" class="rbig" fill="${o.fg||'currentColor'}">${o.txt??v}</text>${o.sub?`<text x="50%" y="66%" text-anchor="middle" class="rsm" fill="${o.fg||'currentColor'}">${esc(o.sub)}</text>`:''}</svg>`}
function heat(rows,cols,val,o={}){const vals=rows.map(r=>cols.map(c=>val(r,c)));const max=Math.max(1,...vals.flat());
 return `<div class="heat" style="grid-template-columns:${o.first||'minmax(120px,1.2fr)'} repeat(${cols.length},minmax(48px,1fr))"><span class="hc"></span>${cols.map(c=>`<span class="hc" title="${esc(c.label)}">${esc(c.short||c.label)}</span>`).join('')}${rows.map((r,i)=>`<span class="hr" title="${esc(r.label)}">${esc(r.short||r.label)}</span>${cols.map((c,j)=>{const v=vals[i][j];const a=v?(.14+.86*v/max):0;return `<button class="hcell${v?'':' z'}" ${v&&o.drill?dr(o.drill(r,c)):'disabled'} style="--a:${a.toFixed(2)};--c:${o.color||'var(--blue)'}" title="${esc(r.label)} × ${esc(c.label)}: ${v}">${v||'·'}</button>`}).join('')}`).join('')}</div>`}
function funnelV(steps){const max=Math.max(1,steps[0].value);return `<div class="funnel">${steps.map((s,i)=>`<div class="fstep" style="--w:${Math.max(18,s.value/max*100)}%;--c:${s.color||'var(--blue)'}"><div class="fbar"><b>${s.value}</b></div><div class="flab"><strong>${esc(s.label)}</strong>${i&&steps[i-1].value?`<small>${Math.round(s.value/steps[i-1].value*100)}% da etapa anterior</small>`:''}</div></div>`).join('')}</div>`}
function sankey(L,R,links,o={}){const W=o.w||900,H=o.h||Math.max(300,Math.max(L.length,R.length)*54),gap=8,tot=Math.max(1,links.reduce((a,l)=>a+l.n,0)),nodeW=14,lx=190,rx=W-190-nodeW;
 const lsum=L.map(n=>links.filter(l=>l.l===n.id).reduce((a,l)=>a+l.n,0)),rsum=R.map(n=>links.filter(l=>l.r===n.id).reduce((a,l)=>a+l.n,0));
 const k=(H-gap*(Math.max(L.length,R.length)))/tot;let y=0;const lp=L.map((n,i)=>{const h=Math.max(4,lsum[i]*k);const p={y,h,off:0};y+=h+gap;return p});y=0;const rp=R.map((n,i)=>{const h=Math.max(4,rsum[i]*k);const p={y,h,off:0};y+=h+gap;return p});
 let out=`<svg class="sankey" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label||'Fluxo entre camadas')}">`;
 links.filter(l=>l.n>0).forEach(l=>{const li=L.findIndex(n=>n.id===l.l),ri=R.findIndex(n=>n.id===l.r);if(li<0||ri<0)return;const h=l.n*k,y1=lp[li].y+lp[li].off+h/2,y2=rp[ri].y+rp[ri].off+h/2;lp[li].off+=h;rp[ri].off+=h;const x1=lx+nodeW,x2=rx,mx=(x1+x2)/2;
  out+=`<path class="ribbon" ${dr(o.lk+':'+l.l+'&'+o.rk+':'+l.r)} d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}" stroke="${L[li].color}" stroke-width="${Math.max(2,h)}" fill="none" tabindex="0" role="button" aria-label="${esc(L[li].label)} para ${esc(R[ri].label)}: ${l.n}"><title>${esc(L[li].label)} → ${esc(R[ri].label)}: ${l.n}</title></path>`});
 L.forEach((n,i)=>{out+=`<g class="snode" ${dr(o.lk+':'+n.id)} tabindex="0" role="button"><rect x="${lx}" y="${lp[i].y}" width="${nodeW}" height="${lp[i].h}" fill="${n.color}" rx="3"/><text x="${lx-10}" y="${lp[i].y+lp[i].h/2+4}" text-anchor="end">${esc(trunc(n.label,30))} · ${lsum[i]}</text></g>`});
 R.forEach((n,i)=>{out+=`<g class="snode" ${dr(o.rk+':'+n.id)} tabindex="0" role="button"><rect x="${rx}" y="${rp[i].y}" width="${nodeW}" height="${rp[i].h}" fill="${n.color}" rx="3"/><text x="${rx+nodeW+10}" y="${rp[i].y+rp[i].h/2+4}">${esc(trunc(n.label,30))} · ${rsum[i]}</text></g>`});
 return out+'</svg>'}
function gantt(cs){const a=SEMANAS[0][0],b=S.cfg.fim,span=Math.round((D(b)-D(a))/864e5)+1;const pos=d=>Math.max(0,Math.min(100,(Math.round((D(d)-D(a))/864e5))/span*100));
 return `<div class="gantt"><div class="gh">${SEMANAS.map((w,i)=>`<span style="left:${pos(w[0])}%;width:${(Math.round((D(w[1])-D(w[0]))/864e5)+1)/span*100}%">Semana ${i+1}</span>`).join('')}</div>${cs.map(c=>{const [i,f]=prodWindow(c);const x1=pos(i),x2=pos(f);return `<div class="gr"><button class="gl" data-open="${c.id}" style="--c:${FMT(c.fmt).cor}" title="${esc(c.titulo)}"><i>${FMT(c.fmt).sig}</i>${esc(trunc(c.titulo,34))}</button><div class="gt"><span class="gb" style="left:${x1}%;width:${Math.max(1.2,x2-x1)}%;--c:${FMT(c.fmt).cor}" title="Produção sugerida: ${fmtD(i)} a ${fmtD(f)}"></span><span class="gp" style="left:${x2}%;--c:${FN(c.fn).cor}" title="Publicação: ${fmtD(c.date)}"></span>${hoje()>=a&&hoje()<=b?`<span class="gn" style="left:${pos(hoje())}%"></span>`:''}</div></div>`}).join('')}</div>`}
