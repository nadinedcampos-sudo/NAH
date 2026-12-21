/* ===== átomos de interface, motor de módulos (layout personalizável), gavetas e modais ===== */
const U={page:'central',tab:{},itab:'estilo',sel:null,ptab:'resumo',filters:{},gf:{},mode:'trabalho',insp:null,drill:null,view:'galeria',cal:'2026-12',calMode:'mes',week:1,showStories:true,sel2:{},treeOpen:{},kan:'status',aba:{}};
const chipFmt=f=>{const x=FMT(f);return `<span class="chip fmt" style="--c:${x.cor}"><i aria-hidden="true">${x.sig}</i>${esc(f)}</span>`};
const chipFn=id=>{const x=FN(id);return `<span class="chip fn" style="--c:${x.cor}"><i></i>${esc(x.nome)}</span>`};
const chipSt=s=>`<span class="chip st" style="--c:${STCOR[s]||'#565B61'}"><i></i>${esc(s)}</span>`;
const chipSer=id=>`<span class="chip ser" style="--c:${serCor(id)}"><i></i>${esc(nm(id))}</span>`;
const chipAud=id=>`<span class="chip aud" style="--c:${AUDCOR[id]||'#565B61'}"><i></i>${esc(short(id))}</span>`;
const lnk=(id,label)=>`<a href="#" class="ref" data-open="${esc(id)}">${esc(label||nm(id))}</a>`;
const empty=(t,s)=>`<div class="empty"><b>${esc(t)}</b>${s?`<p>${esc(s)}</p>`:''}</div>`;
const inp=(arr,id,path,v,o={})=>{const t=o.t||'text',b=`data-b="${arr}|${id}|${path}"`;
  if(t==='area')return `<textarea ${b} rows="${o.rows||3}">${esc(v??'')}</textarea>`;
  if(t==='sel')return `<select ${b}>${o.opts.map(x=>{const[val,l]=Array.isArray(x)?x:[x,x];return `<option value="${esc(val)}"${String(v)===String(val)?' selected':''}>${esc(l)}</option>`}).join('')}</select>`;
  if(t==='chk')return `<input type="checkbox" ${b} data-t="chk"${v?' checked':''}>`;
  return `<input type="${t==='num'?'number':t}" ${b} ${t==='num'?'data-t="num" step="any"':''} value="${esc(v??'')}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.min!=null?`min="${o.min}"`:''} ${o.max!=null?`max="${o.max}"`:''}>`};
const fld=(label,html,w)=>`<label class="fld${w?' w'+w:''}"><span>${label}</span>${html}</label>`;

/* miniatura de conteúdo (galeria, calendário, listas) */
function thumb(c,cls){const th=thumbOf(c);const r={Reel:'9/16',Motion:'9/16',Carrossel:'4/5',Arte:'4/5'}[c.fmt];return `<span class="thumb ${cls||''}" style="--ar:${r};--c:${FMT(c.fmt).cor}">${img(th,'',c.titulo)}<span class="tfmt">${FMT(c.fmt).sig} ${esc(c.fmt)}</span></span>`}
function card(c,o={}){const b=isBlocked(c);return `<button class="ccard${c.arquivado?' arq':''}" data-open="${c.id}" ${o.drag?`draggable="true" data-drag="${c.id}"`:''} style="--c:${FMT(c.fmt).cor}">${thumb(c)}<span class="cb"><strong>${esc(c.titulo)}</strong><span class="cm">${fmtD(c.date)} · ${chipFn(c.fn)}</span><span class="cm">${chipSt(c.status)}${b?'<span class="chip warn">Aguarda confirmação</span>':''}</span></span></button>`}
function miniCard(c){return `<button class="mini" data-open="${c.id}" style="--c:${FMT(c.fmt).cor}"><span class="thumb sm" style="--ar:1/1">${img(thumbOf(c),'',c.titulo)}</span><span class="mt"><strong>${esc(trunc(c.titulo,46))}</strong><small>${fmtD(c.date)} · ${esc(c.fmt)} · ${esc(c.status)}</small></span></button>`}

/* ===== registros do módulo: cada página declara MODS['pagina.aba'] = [{id,title,span,html,viz?}] ===== */
const MODS={};
const mcfg=(key,id)=>((S.ui.layout[key]||{})[id])||{};
const PAGEKEY=()=>U.page+'.'+(U.tab[U.page]||'');
function modsOf(key){const cu=((S.ui.custom||{})[key]||[]).map(b=>customMod(b,key));const base=baseMods(key).concat(cu).map((m,i)=>Object.assign({_i:i},m));const ord=(S.ui.layout[key]||{}).__order;if(ord){base.sort((a,b)=>{const ia=ord.indexOf(a.id),ib=ord.indexOf(b.id);return (ia<0?999:ia)-(ib<0?999:ib)||a._i-b._i})}return base}
const mTitle=(key,m)=>mcfg(key,m.id).title??(typeof m.title==='function'?m.title():m.title);
function modsHtml(key){const pers=U.mode==='personalizar';const all=modsOf(key);let h='<div class="grid">';
  all.forEach((m,idx)=>{const c=mcfg(key,m.id);if(c.hidden&&!pers)return;const span=c.span||m.span||12,tone=m.tone?' '+m.tone:'',vz=c.viz||(m.viz&&m.viz[0]);
    let body;try{body=m.html(vz)}catch(e){body=`<p class="warnt">Não foi possível exibir este bloco (${esc(e.message)}).</p>`}
    const head=(m.title===false||c.notitle)?'':`<header><h3>${esc(mTitle(key,m))}</h3>${m.sub?`<span class="sub">${esc(typeof m.sub==='function'?m.sub():m.sub)}</span>`:''}${typeof m.act==='function'?m.act():(m.act||'')}</header>`;
    h+=`<section class="mod span${span}${tone}${c.hidden?' hid':''}${U.insp&&U.insp.key===key&&U.insp.m===m.id?' sel':''}" data-mod="${m.id}" style="${c.h?`min-height:${c.h}px;`:''}${c.bg?`--mbg:${c.bg};`:''}">${pers?modBar(key,m,idx,all.length,c,span):''}${head}${c.note?`<p class="modnote">${esc(c.note)}</p>`:''}<div class="mbody">${body}</div></section>`});
  return h+'</div>'}
function modBar(key,m,i,n,c,span){return `<div class="mbar" role="toolbar" aria-label="Personalizar bloco"><span class="grip" draggable="true" data-mdrag="${m.id}" title="Arraste para mudar de posição">⠿</span><button data-minsp="${m.id}" title="Editar bloco">Editar</button><button data-mmove="${m.id}|-1" ${i?'':'disabled'} title="Mover para antes">←</button><button data-mmove="${m.id}|1" ${i<n-1?'':'disabled'} title="Mover para depois">→</button><button data-mspan="${m.id}|-1" title="Mais estreito">−</button><b>${span}/12</b><button data-mspan="${m.id}|1" title="Mais largo">+</button><button data-mhide="${m.id}">${c.hidden?'Mostrar':'Ocultar'}</button></div>`}
function setModCfg(key,id,patch,msg){mutateUI(()=>{const l=S.ui.layout[key]=S.ui.layout[key]||{};l[id]=Object.assign(l[id]||{},patch)},msg||'Bloco personalizado')}
function moveMod(key,id,dir){mutateUI(()=>{const l=S.ui.layout[key]=S.ui.layout[key]||{};const ids=modsOf(key).map(m=>m.id);const i=ids.indexOf(id),j=i+dir;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];l.__order=ids},'Bloco reposicionado')}
function dropMod(key,from,to){if(from===to)return;mutateUI(()=>{const l=S.ui.layout[key]=S.ui.layout[key]||{};const ids=modsOf(key).map(m=>m.id);ids.splice(ids.indexOf(from),1);ids.splice(ids.indexOf(to),0,from);l.__order=ids},'Bloco reposicionado')}

/* ===== gaveta de registros (exploração dos gráficos) ===== */
function drillPanel(){const d=U.drill;if(!d)return'';const list=drillList(d.spec);
  return `<aside class="drawer" role="dialog" aria-label="Registros"><div class="dhead"><div><small>${list.length} conteúdo(s)</small><h3>${esc(d.title||drillTitle(d.spec))}</h3></div><button class="btn sm" data-act="closedrill">Fechar</button></div>
  <div class="dbody">${list.length?list.map(c=>card(c)).join(''):empty('Nenhum conteúdo nesta categoria')}</div>
  <div class="dfoot"><button class="btn sm" data-act="gfset" data-spec="${esc(d.spec)}">Filtrar os painéis por isto</button><button class="btn sm ghost" data-act="gotostudio" data-spec="${esc(d.spec)}">Abrir no Studio</button></div></aside>`}
const GFK={fn:'Função',serie:'Série',fmt:'Formato',aud:'Público',nivel:'Nível de consciência',status:'Status'};
const scope=()=>live().filter(c=>Object.entries(U.gf).every(([k,v])=>!v||(PRED[k]||(()=>true))(c,v)));
function gfBar(){const opt=(k,items)=>`<label class="f"><span>${GFK[k]}</span><select data-gf="${k}"><option value="">Todos</option>${items.map(([v,l])=>`<option value="${esc(v)}"${U.gf[k]===v?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
  const on=Object.values(U.gf).some(Boolean);
  return `<div class="gfbar" role="search"><b>Filtrar os painéis</b>${opt('fn',S.funcoes.map(x=>[x.id,x.nome]))}${opt('serie',S.series.map(x=>[x.id,x.nome]))}${opt('fmt',FMTS.map(x=>[x,x]))}${opt('aud',S.publicos.map(x=>[x.id,x.nome]))}${opt('nivel',S.niveis.map(x=>[x.id,x.nome]))}${opt('status',SEED_CORE.status.filter(x=>x!=='Bloqueado').map(x=>[x,x]))}${on?'<button class="btn sm ghost" data-act="gfclear">Limpar filtros</button>':''}<span class="gfn">${scope().length} de ${live().length} conteúdos</span></div>`}

/* ===== modal ===== */
function modal(title,body,okLabel,onok,wide){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="mbox${wide?' wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="mcont">${body}</div><div class="btns"><button class="btn ghost" data-mc>${okLabel?'Cancelar':'Fechar'}</button>${okLabel?`<button class="btn" data-mok>${esc(okLabel)}</button>`:''}</div></div>`;document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-mc]'))m.remove();else if(e.target.closest('[data-mok]')){const r=onok&&onok(m);if(r!==false)m.remove()}});const f=m.querySelector('input,textarea,select,button.btn:not(.ghost)');f&&f.focus();return m}
function copyText(t,msg){const done=()=>toast(msg||'Pedido copiado. Cole na conversa com o Claude.');if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,()=>fallbackCopy(t,done));else fallbackCopy(t,done)}
function fallbackCopy(t,done){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){toast('Não foi possível copiar automaticamente: selecione o texto na caixa e copie.','warn')}a.remove()}
function download(name,text,mime){const b=new Blob([text],{type:mime||'text/plain'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
