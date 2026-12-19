/* ===== núcleo: estado, persistência, desfazer, utilidades ===== */
const KEY='hope_estrategia_v1',IDB='hope_estrategia_media';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rich=s=>esc(s).replace(/\[\[(.*?)\]\]/g,'<mark class="conf" title="Dado a confirmar pela HOPE">$1</mark>').replace(/\n/g,'<br>');
const clone=o=>JSON.parse(JSON.stringify(o));
const pad=n=>String(n).padStart(2,'0');
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const DOW=['dom','seg','ter','qua','qui','sex','sáb'];
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const fmtD=s=>{if(!s)return'—';const d=D(s);return DOW[d.getDay()]+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const fmtDL=s=>{if(!s)return'—';const[y,m,d]=s.split('-');return d+'/'+m+'/'+y};
const brl=n=>(n===''||n==null||isNaN(n))?'—':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const uid=(p,list)=>{let n=list.length+1,id;do{id=p+pad(n++)}while(list.some(x=>x.id===id));return id};
const SEMANAS=[['2026-12-19','2026-12-25'],['2026-12-26','2027-01-01'],['2027-01-02','2027-01-08'],['2027-01-09','2027-01-15'],['2027-01-16','2027-01-22'],['2027-01-23','2027-01-31']];
const semOf=d=>{const i=SEMANAS.findIndex(w=>d>=w[0]&&d<=w[1]);return i<0?(d<SEMANAS[0][0]?0:6):i+1};
const nowStamp=()=>new Date().toLocaleString('pt-BR');

function buildInitial(){
  const cfg=clone(SEED_CORE.cfg);
  const contents=SEED_C1.concat(SEED_C2).map(c=>{c=clone(c);
    c.hora=cfg.horaPadrao;c.versao='v0.1';c.aprov='Pendente';c.origem='Banco dos slides 20–24 (reconstruído da solicitação)';c.arquivado=false;c.media=[];c.notas='';
    if(c.status==='Bloqueado')c.status='Briefing pronto';
    c.rev={roteiro:false,texto:false,claims:false,visual:false,acess:false};
    c.hist=[{t:nowStamp(),m:'Ficha criada na entrega inicial (versão 0.1)'}];
    c.dataOriginal=c.date;return c});
  const sc=SEED_CORE,sm=SEED_MISC;
  return {v:1,cfg,funcoes:clone(sc.funcoes),series:clone(sc.series),publicos:clone(sc.publicos),niveis:clone(sc.niveis),territorios:clone(sc.territorios),
    contents,stories:clone(sm.stories),destaques:clone(sm.destaques),kit:clone(sm.kit),pend:clone(sm.pend),diverg:clone(sm.diverg),fontes:clone(sm.fontes),refs:clone(sm.refs),
    ads:clone(sm.ads),campanha:clone(sm.campanha),lotes:clone(sm.lotes),grava:clone(sm.grava),matriz:clone(sm.matriz),exemplo:clone(sm.exemplo),
    com:{contatos:[],contratos:[],instalacoes:[],agenda:[]},metricas:[],decisoes:[],assets:[],
    ui:{densidade:'normal',accent:'#884421',fonte:'Inter',base:14,labels:{},pages:{},logo:null},log:[{t:nowStamp(),m:'Dados iniciais carregados'}]};
}
let S,UNDO=[],REDO=[],SAVEERR='';
function load(){
  try{const raw=localStorage.getItem(KEY);if(raw){S=JSON.parse(raw);if(!S||!S.contents)throw 0;migrate();return 'carregado'}}catch(e){try{const p=localStorage.getItem(KEY+'_prev');if(p){S=JSON.parse(p);migrate();return 'recuperado'}}catch(_){}}
  S=buildInitial();return 'novo'}
function migrate(){S.ui=S.ui||{densidade:'normal',accent:'#884421',fonte:'Inter',base:14,labels:{},pages:{}};S.com=S.com||{contatos:[],contratos:[],instalacoes:[],agenda:[]};S.metricas=S.metricas||[];S.decisoes=S.decisoes||[];S.assets=S.assets||[];S.log=S.log||[]}
function save(){try{const cur=localStorage.getItem(KEY);if(cur)localStorage.setItem(KEY+'_prev',cur);localStorage.setItem(KEY,JSON.stringify(S));SAVEERR='';return true}catch(e){SAVEERR='Não foi possível salvar: armazenamento local cheio ou bloqueado. Exporte um backup.';return false}}
function mutate(fn,msg,opt={}){UNDO.push(JSON.stringify(S));if(UNDO.length>60)UNDO.shift();REDO=[];fn();if(msg)S.log.unshift({t:nowStamp(),m:msg});if(S.log.length>300)S.log.length=300;save();if(!opt.quiet)render()}
function undo(){if(!UNDO.length)return;REDO.push(JSON.stringify(S));S=JSON.parse(UNDO.pop());save();render()}
function redo(){if(!REDO.length)return;UNDO.push(JSON.stringify(S));S=JSON.parse(REDO.pop());save();render()}
function toast(m,k){const t=document.createElement('div');t.className='toast '+(k||'');t.textContent=m;t.setAttribute('role','status');document.body.appendChild(t);setTimeout(()=>t.remove(),3800)}

/* ===== mídia (IndexedDB) ===== */
const MEDIA={db:null,urls:{},
 open(){return new Promise(res=>{try{const r=indexedDB.open(IDB,1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>{MEDIA.db=r.result;res(true)};r.onerror=()=>res(false)}catch(e){res(false)}})},
 put(id,blob){return new Promise((res,rej)=>{if(!MEDIA.db)return rej('IndexedDB indisponível');const t=MEDIA.db.transaction('f','readwrite');t.objectStore('f').put(blob,id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})},
 get(id){return new Promise(res=>{if(!MEDIA.db)return res(null);const r=MEDIA.db.transaction('f').objectStore('f').get(id);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)})},
 del(id){return new Promise(res=>{if(!MEDIA.db)return res();const t=MEDIA.db.transaction('f','readwrite');t.objectStore('f').delete(id);t.oncomplete=()=>res()})},
 async url(id){if(MEDIA.urls[id])return MEDIA.urls[id];const b=await MEDIA.get(id);if(!b)return null;return MEDIA.urls[id]=URL.createObjectURL(b)}};

/* ===== consultas derivadas ===== */
const C=id=>S.contents.find(c=>c.id===id);
const byId=(arr,id)=>S[arr].find(x=>x.id===id)||{};
const nome=(arr,id)=>byId(arr,id).nome||id;
const P=id=>S.pend.find(p=>p.id===id);
const live=()=>S.contents.filter(c=>!c.arquivado);
const blockedBy=c=>(c.prereq||[]).filter(r=>/^P-/.test(r)&&P(r)&&P(r).status!=='Resolvida');
const isBlocked=c=>c.status!=='Publicado'&&blockedBy(c).length>0;
function counts(){const r={};Object.keys(SEED_CORE.formatos).forEach(f=>r[f]=0);live().forEach(c=>r[c.fmt]=(r[c.fmt]||0)+1);return r}
const storiesOf=cid=>S.stories.filter(s=>s.aprofunda===cid);
const adsOf=cid=>S.ads.filter(a=>a.apoio.includes(cid)||a.origemRef===cid);
const FIDX=id=>S.funcoes.find(f=>f.id===id)||{nome:id,cor:'#565B61',sig:'?'};
const FMT=f=>SEED_CORE.formatos[f]||{cor:'#565B61',sig:'?'};
const SER=id=>S.series.find(s=>s.id===id)||{nome:id};
function chipFmt(f){const x=FMT(f);return `<span class="chip fmt" style="--c:${x.cor}"><i aria-hidden="true">${x.sig}</i>${esc(f)}</span>`}
function chipFn(id){const x=FIDX(id);return `<span class="chip fn" style="--c:${x.cor}"><i aria-hidden="true">${x.sig}</i>${esc(x.nome)}</span>`}
function chipSt(s){return `<span class="chip st st-${(s||'').toLowerCase().replace(/[^a-z]/g,'')}">${esc(s)}</span>`}
function lnk(id,label){return `<a href="#" class="ref" data-open="${esc(id)}">${esc(label||id)}</a>`}
function cardRef(c){const b=isBlocked(c);return `<button class="pcard${c.arquivado?' arq':''}" data-open="${c.id}" style="--c:${FMT(c.fmt).cor}"><b>${c.id}</b> ${esc(c.titulo)}<span class="meta">${fmtD(c.date)} · ${chipFmt(c.fmt)} ${chipFn(c.fn)}${b?' <span class="chip warn">🔒 '+blockedBy(c).join(', ')+'</span>':''}</span></button>`}

/* filtros */
function filtered(extra){const f=U.filters,q=(f.q||'').toLowerCase();
  return S.contents.filter(c=>{
    if(f.arq==='0'&&c.arquivado)return false;if(f.arq==='1'&&!c.arquivado)return false;
    if(f.serie&&c.serie!==f.serie)return false;if(f.fn&&c.fn!==f.fn)return false;if(f.fmt&&c.fmt!==f.fmt)return false;
    if(f.prio&&c.prio!==f.prio)return false;if(f.status&&c.status!==f.status)return false;
    if(f.origem&&!c.origem.startsWith(f.origem))return false;
    if(f.ad==='sim'&&!(c.ad&&c.ad.arg))return false;if(f.ad==='nao'&&c.ad&&c.ad.arg)return false;if(/^AR/.test(f.ad||'')&&!(c.ad&&c.ad.arg===f.ad))return false;
    if(f.data&&c.date!==f.data)return false;
    if(q){const hay=[c.id,c.titulo,c.msg,c.dor,c.briefing,c.just,c.caption,c.fmt,nome('series',c.serie)].join(' ').toLowerCase();if(!hay.includes(q))return false}
    return true}).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id))}
function filterBar(){const f=U.filters;
  const sel=(k,label,opts)=>`<label class="f"><span>${label}</span><select data-flt="${k}"><option value="">Todos</option>${opts.map(o=>`<option value="${esc(o[0])}"${f[k]===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
  return `<div class="filters" role="search"><label class="f grow"><span>Buscar</span><input type="search" data-flt="q" value="${esc(f.q||'')}" placeholder="ID, título, mensagem, dor"></label>
  ${sel('serie','Série',S.series.map(s=>[s.id,s.nome]))}${sel('fn','Função',S.funcoes.map(s=>[s.id,s.nome]))}${sel('fmt','Formato',Object.keys(SEED_CORE.formatos).map(x=>[x,x]))}
  ${sel('prio','Prioridade',['Alta','Média','Baixa'].map(x=>[x,x]))}${sel('status','Status',SEED_CORE.status.map(x=>[x,x]))}
  ${sel('origem','Origem',[['Banco','Banco slides 20–24'],['Novo','Nova / replanejada'],['Duplicada','Duplicada']])}
  ${sel('ad','Anúncio',[['sim','Com anúncio'],['nao','Sem anúncio']].concat(S.ads.map(a=>[a.id,a.nome])))}
  <label class="f"><span>Data</span><input type="date" data-flt="data" value="${esc(f.data||'')}" min="2026-12-01" max="2027-02-28"></label>
  ${sel('arq','Arquivo',[['0','Ativos'],['1','Arquivados']]).replace('<option value="">Todos</option>','<option value="">Todos</option>')}
  <button class="btn ghost" data-act="clearflt">Limpar</button></div>`}
