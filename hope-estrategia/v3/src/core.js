/* ===== HOPE Central Estratégica v2 — núcleo: estado, nomes, persistência, mídia ===== */
const KEY='hope_central_v3',KEY_V2='hope_central_v2',KEY_V1='hope_estrategia_v1',IDB='hope_central_v2_media';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const pad=n=>String(n).padStart(2,'0');
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const DOW=['dom','seg','ter','qua','qui','sex','sáb'],DOWL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],MESL=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const fmtD=s=>{if(!s)return'—';const d=D(s);return DOW[d.getDay()]+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const fmtS=s=>{if(!s)return'—';const d=D(s);return pad(d.getDate())+' '+MES[d.getMonth()]};
const fmtDL=s=>{if(!s)return'—';const[y,m,d]=s.split('-');return d+'/'+m+'/'+y};
const brl=n=>(n===''||n==null||isNaN(n))?'—':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const uid=(p,list)=>{let n=list.length+1,id;do{id=p+pad(n++)}while(list.some(x=>x.id===id));return id};
const SEMANAS=[['2026-12-19','2026-12-25'],['2026-12-26','2027-01-01'],['2027-01-02','2027-01-08'],['2027-01-09','2027-01-15'],['2027-01-16','2027-01-22'],['2027-01-23','2027-01-31']];
const semOf=d=>{const i=SEMANAS.findIndex(w=>d>=w[0]&&d<=w[1]);return i<0?(d<SEMANAS[0][0]?0:7):i+1};
const nowStamp=()=>new Date().toLocaleString('pt-BR');
const TODAY=(()=>{const d=new Date();return iso(d)})();
const hoje=()=>(window.__TODAY||TODAY);
const pct=(a,b)=>b?Math.round(a/b*100):0;
const trunc=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};

/* ===== nomes legíveis: toda referência visível usa o nome completo ===== */
const CODE_RE=/\b(C\d{2}|ST\d{2}|P-\d{2}|D-\d{2}|F\d{2}|RF\d|AR\d|CR-\d{2}|DM-\d{2}|DT\d|L\d|R-\d{2}|A[1-4]|N[1-5]|S[1-6]|T[1-7]|EDU|DES|CON|CVT|CP-\d{2}|CJ-\d{2})\b/g;
const EXACT_RE=/^(C\d{2}|ST\d{2}|P-\d{2}|D-\d{2}|F\d{2}|RF\d|AR\d|CR-\d{2}|DM-\d{2}|DT\d|L\d|R-\d{2}|A[1-4]|N[1-5]|S[1-6]|T[1-7]|EDU|DES|CON|CVT|CP-\d{2}|CJ-\d{2}|M-\d+|T-.+)$/;
const SIGLAS=[[/\bCTA\b/g,'chamada para ação'],[/\bCPC\b/g,'custo por clique'],[/\bCPM\b/g,'custo por mil exibições'],[/\bCTR\b/g,'taxa de cliques'],[/\bMSI\b/g,'plataforma anterior']];
function sessaoNome(l){const i=S.lotes.findIndex(x=>x.id===l.id)+1;return `Sessão de gravação ${i} (${l.janela.replace(/\/20(26|27)$/,'')})`}
function nm(id){if(!id)return'';const s=S;
  let r;const g=(a,f)=>{const x=s[a].find(o=>o.id===id);return x?f(x):null};
  if(/^C\d/.test(id))r=g('contents',x=>x.titulo);
  else if(/^ST/.test(id))r=g('stories',x=>'Story: '+trunc(String(x.texto).replace(/[“”"]/g,''),44));
  else if(/^P-/.test(id))r=g('pend',x=>x.titulo);
  else if(/^D-/.test(id))r=g('diverg',x=>x.tema);
  else if(/^F\d/.test(id))r=g('fontes',x=>x.arquivo);
  else if(/^RF/.test(id))r=g('refs',x=>x.fonte);
  else if(/^AR/.test(id))r=g('ads',x=>x.nome);
  else if(/^DM/.test(id))r=g('kit',x=>x.nome);
  else if(/^DT/.test(id))r=g('destaques',x=>'Destaque: '+x.nome);
  else if(/^L\d/.test(id))r=g('lotes',sessaoNome);
  else if(/^R-/.test(id))r=g('grava',x=>x.item);
  else if(/^A\d$/.test(id))r=g('publicos',x=>x.nome);
  else if(/^N\d$/.test(id))r=g('niveis',x=>x.nome);
  else if(/^S\d$/.test(id))r=g('series',x=>x.nome);
  else if(/^T\d$/.test(id))r=g('territorios',x=>x.nome);
  else if(/^(EDU|DES|CON|CVT)$/.test(id))r=g('funcoes',x=>x.nome);
  else if(id===s.campanha.id)r=s.campanha.nome;
  else if(/^CJ-/.test(id)){const j=s.campanha.conjuntos.find(x=>x.id===id);r=j&&j.nome}
  else if(/^CR-/.test(id))r='Anúncio do exemplo “Carro novo”';
  return r||id}
const short=id=>{const n=nm(id);return /^(EDU|DES|CON|CVT)$/.test(id)||/^A\d$/.test(id)?(S.publicos.find(p=>p.id===id)||{}).curto||n:n};
function humanize(t){if(typeof t!=='string'||!t)return t;
  t=t.replace(CODE_RE,m=>{const n=nm(m);if(n===m)return m;return /^(EDU|DES|CON|CVT|L\d)$/.test(m)?(m[0]==='L'?n.toLowerCase().replace('sessão','sessão'):n):'“'+n+'”'});
  SIGLAS.forEach(([r,v])=>t=t.replace(r,v));return t}
function sanitizeAll(){const walk=(o,k)=>{if(Array.isArray(o)){o.forEach((v,i)=>{if(typeof v==='string'){if(!EXACT_RE.test(v))o[i]=humanize(v)}else if(v&&typeof v==='object')walk(v)})}
  else if(o&&typeof o==='object'){for(const key of Object.keys(o)){if(key==='id'||key==='hist'||key==='log')continue;const v=o[key];if(typeof v==='string'){if(!EXACT_RE.test(v)&&!/^data:/.test(v)&&!/^\d{4}-\d{2}-\d{2}$/.test(v))o[key]=humanize(v)}else if(v&&typeof v==='object')walk(v)}}};
  ['contents','stories','destaques','kit','pend','diverg','fontes','refs','ads','lotes','grava'].forEach(a=>walk(S[a]));walk(S.campanha);walk(S.matriz);walk(S.exemplo);walk(S.publicos);walk(S.niveis);walk(S.series);walk(S.funcoes);walk(S.territorios);
  S.contents.forEach(c=>{c.hist=(c.hist||[]).map(h=>({t:h.t,m:humanize(h.m)}))});S.sanit=2}
const rich=s=>esc(humanize(String(s??''))).replace(/\[\[(.*?)\]\]/g,'<mark class="conf" title="Dado a confirmar pela HOPE">$1</mark>').replace(/\n/g,'<br>');

/* ===== imagens: pools de referência e miniaturas ===== */
const THUMB_POOL={T1:'estudio',T2:'estrada',T3:'detalhe',T4:'camadas',T5:'aplicacao',T6:'cobertura',T7:'detalhe'};
function autoThumb(c,i){const pool=IMG_POOLS[THUMB_POOL[c.terr]||'estudio'];return {k:'ref',v:pool[(i*3+(c.fmt==='Arte'?1:0))%pool.length],t:'Referência visual'}}
const imgSrc=th=>th&&th.k==='ref'&&IMGS[th.v]?IMGS[th.v].src:'';
function thumbOf(c){return c.thumb||{k:'ref',v:IMG_POOLS.estudio[0],t:'Referência visual'}}
function img(th,cls,alt){th=th||{};if(th.k==='media')return `<img class="${cls||''}" data-mid="${esc(th.v)}" alt="${esc(alt||'')}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">`;return `<img class="${cls||''}" src="${imgSrc(th)}" alt="${esc(alt||'')}" loading="lazy">`}
function sceneImg(c,i){const pool=IMG_POOLS[THUMB_POOL[c.terr]||'estudio'];const k=(c.prod&&c.prod.imgs&&c.prod.imgs[i])||pool[(S.contents.indexOf(c)*3+i*2+1)%pool.length];if(String(k).startsWith('media:'))return {k:'media',v:k.slice(6),t:'Foto real da HOPE'};return {k:'ref',v:k,t:'Referência visual'}}

/* ===== estado ===== */
function defaultUI(){return {theme:defaultTheme(),rules:[],themes:[],labels:{},layout:{},order:null,logo:null,hist:[],tree:{},kanbanBy:'status',custom:{},hiddenPages:[],hiddenTabs:{},icons:{},chartStyle:'solido'}}
function buildInitial(){
  const cfg=clone(SEED_CORE.cfg);
  const contents=SEED_C1.concat(SEED_C2).map((c,i)=>{c=clone(c);
    c.hora=cfg.horaPadrao;c.versao='v0.1';c.aprov='Pendente';c.origem='Banco dos slides 20–24 (reconstruído a partir da solicitação)';c.arquivado=false;c.media=[];c.notas='';
    if(c.status==='Bloqueado')c.status='Briefing pronto';
    c.rev={roteiro:false,texto:false,claims:false,visual:false,acess:false};
    c.hist=[{t:nowStamp(),m:'Ficha criada na entrega inicial (versão 0.1)'}];c.dataOriginal=c.date;c.thumb=autoThumb(c,i);return c});
  const sc=SEED_CORE,sm=SEED_MISC;
  S={v:2,cfg,funcoes:clone(sc.funcoes),series:clone(sc.series),publicos:clone(sc.publicos),niveis:clone(sc.niveis),territorios:clone(sc.territorios),
    contents,stories:clone(sm.stories),destaques:clone(sm.destaques),kit:clone(sm.kit),pend:clone(sm.pend),diverg:clone(sm.diverg),fontes:clone(sm.fontes),refs:clone(sm.refs),
    ads:clone(sm.ads),campanha:clone(sm.campanha),lotes:clone(sm.lotes),grava:clone(sm.grava),matriz:clone(sm.matriz),exemplo:clone(sm.exemplo),
    com:{contatos:[],contratos:[],instalacoes:[],agenda:[]},metricas:[],decisoes:[],assets:[],ui:defaultUI(),log:[{t:nowStamp(),m:'Dados iniciais carregados'}]};
  sanitizeAll();patchSeeds();patchV10();return S}
function patchSeeds(){
  const p=S.pend.find(x=>x.id==='P-15');if(p&&!p.v2){p.v2=1;p.desc='Os anexos citados no pedido original não puderam ser abertos nas duas tentativas (entrega inicial e esta nova versão): o Projeto Executivo, os arquivos compactados, o material de referência do painel gerencial e o logotipo oficial não estavam disponíveis para leitura. Reenvie para conferir as 30 peças e substituir o logotipo provisório.'}
  const d=S.diverg.find(x=>x.id==='D-12');if(d&&!d.v2){d.v2=1;d.conflito='Os anexos citados (Projeto Executivo, slides 20–24, referências, arquivos compactados e logotipo oficial) não estavam acessíveis nesta sessão, nem na entrega inicial nem na nova versão.';d.decisao='Os 30 conteúdos foram reconstruídos a partir do texto do pedido. Nada foi afirmado como lido. Reenviar os anexos para conferência.'}}
let S,UNDO=[],REDO=[],SAVEERR='';
function load(){
  try{const raw=localStorage.getItem(KEY);if(raw){S=JSON.parse(raw);if(!S||!S.contents)throw 0;migrate();return 'carregado'}}catch(e){try{const p=localStorage.getItem(KEY+'_prev');if(p){S=JSON.parse(p);migrate();return 'recuperado'}}catch(_){}}
  try{const raw=localStorage.getItem(KEY_V2);if(raw){const o=JSON.parse(raw);if(o&&o.contents){S=o;migrate();S.log.unshift({t:nowStamp(),m:'Dados da versão 2 importados para a versão 3'});save();return 'importado'}}}catch(e){}
  try{const raw=localStorage.getItem(KEY_V1);if(raw){const o=JSON.parse(raw);if(o&&o.contents){S=o;S.v=2;migrate();S.log.unshift({t:nowStamp(),m:'Dados da versão anterior importados para a nova versão'});save();return 'importado'}}}catch(e){}
  buildInitial();return 'novo'}
function migrate(){const lg=S.ui||{};const d=defaultUI();S.ui=Object.assign(d,lg);S.ui.layout=S.ui.layout||{};S.ui.hist=S.ui.hist||[];S.ui.tree=S.ui.tree||{};S.ui.rules=S.ui.rules||[];S.ui.themes=S.ui.themes||[];S.ui.custom=S.ui.custom||{};S.ui.hiddenPages=S.ui.hiddenPages||[];S.ui.hiddenTabs=S.ui.hiddenTabs||{};S.ui.icons=S.ui.icons||{};
  if(!lg.theme||!STY[lg.theme.base]){const th=defaultTheme();if(lg.preset==='editorial')th.base='editorial';
    if(lg.cores){Object.entries(lg.cores).forEach(([k,v])=>{if(v&&P0[k]&&String(v).toUpperCase()!==String(STY[th.base].pal[k]||P0[k]).toUpperCase())th.ov[k]=v})}
    if(lg.raio!=null&&lg.raio!==STY[th.base].sup.r)th.ov.r=lg.raio;if(lg.base&&lg.base!==STY[th.base].comp.base)th.ov.base=lg.base;
    if(lg.fonteTitulo&&lg.fonteTitulo!==STY[th.base].tipo.ft)th.ov.ft=lg.fonteTitulo;if(lg.fonteTexto&&lg.fonteTexto!==STY[th.base].tipo.fx)th.ov.fx=lg.fonteTexto;
    if(lg.densidade==='compacta'){th.ov.gap=12;th.ov.pad=12;th.ov.dens='compacta'}if(lg.densidade==='ampla'){th.ov.gap=26;th.ov.pad=26;th.ov.dens='ampla'}
    S.ui.theme=th}
  ['cores','preset','densidade','base','raio','fonteTitulo','fonteTexto'].forEach(k=>delete S.ui[k]);
  if(S.ui.fonte){delete S.ui.fonte;delete S.ui.accent}
  S.com=S.com||{contatos:[],contratos:[],instalacoes:[],agenda:[]};S.metricas=S.metricas||[];S.decisoes=S.decisoes||[];S.assets=S.assets||[];S.log=S.log||[];
  S.contents.forEach((c,i)=>{if(!c.thumb)c.thumb=autoThumb(c,i);c.rev=c.rev||{};c.media=c.media||[];c.hist=c.hist||[]});
  if((S.sanit||0)<2)sanitizeAll();patchSeeds();patchV10();S.v=3}
function save(){try{const cur=localStorage.getItem(KEY);if(cur)localStorage.setItem(KEY+'_prev',cur);localStorage.setItem(KEY,JSON.stringify(S));SAVEERR='';return true}catch(e){SAVEERR='Não foi possível salvar: o armazenamento do navegador está cheio ou bloqueado. Exporte um backup.';return false}}
function mutate(fn,msg,opt={}){UNDO.push(JSON.stringify(S));if(UNDO.length>60)UNDO.shift();REDO=[];fn();if(msg)S.log.unshift({t:nowStamp(),m:msg});if(S.log.length>300)S.log.length=300;save();if(!opt.quiet)render()}
function mutateUI(fn,msg){mutate(()=>{S.ui.hist.unshift({t:nowStamp(),ui:JSON.stringify(Object.assign({},S.ui,{hist:[]})),m:msg||'Ajuste de aparência'});S.ui.hist.length=Math.min(S.ui.hist.length,12);fn()},msg||'Aparência alterada')}
function undo(){if(!UNDO.length)return;REDO.push(JSON.stringify(S));S=JSON.parse(UNDO.pop());save();render()}
function redo(){if(!REDO.length)return;UNDO.push(JSON.stringify(S));S=JSON.parse(REDO.pop());save();render()}
function toast(m,k){const t=document.createElement('div');t.className='toast '+(k||'');t.textContent=m;t.setAttribute('role','status');document.body.appendChild(t);setTimeout(()=>t.remove(),4200)}

/* ===== mídia (IndexedDB) ===== */
const MEDIA={db:null,urls:{},
 open(){return new Promise(res=>{try{const r=indexedDB.open(IDB,1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>{MEDIA.db=r.result;res(true)};r.onerror=()=>res(false)}catch(e){res(false)}})},
 put(id,blob){return new Promise((res,rej)=>{if(!MEDIA.db)return rej('IndexedDB indisponível');const t=MEDIA.db.transaction('f','readwrite');t.objectStore('f').put(blob,id);t.oncomplete=()=>{delete MEDIA.urls[id];res()};t.onerror=()=>rej(t.error)})},
 get(id){return new Promise(res=>{if(!MEDIA.db)return res(null);const r=MEDIA.db.transaction('f').objectStore('f').get(id);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)})},
 del(id){return new Promise(res=>{if(!MEDIA.db)return res();const t=MEDIA.db.transaction('f','readwrite');t.objectStore('f').delete(id);t.oncomplete=()=>{delete MEDIA.urls[id];res()}})},
 async url(id){if(MEDIA.urls[id])return MEDIA.urls[id];const b=await MEDIA.get(id);if(!b)return null;return MEDIA.urls[id]=URL.createObjectURL(b)}};
function shrinkImage(file,max){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);res(b)},'image/jpeg',.82)};im.onerror=()=>rej('Imagem inválida');im.src=u})}

/* ===== consultas derivadas ===== */
const C=id=>S.contents.find(c=>c.id===id);
const byId=(arr,id)=>S[arr].find(x=>x.id===id)||{};
const P=id=>S.pend.find(p=>p.id===id);
const live=()=>S.contents.filter(c=>!c.arquivado);
const blockedBy=c=>(c.prereq||[]).filter(r=>/^P-/.test(r)&&P(r)&&P(r).status!=='Resolvida');
const isBlocked=c=>c.status!=='Publicado'&&blockedBy(c).length>0;
const FMTS=Object.keys(SEED_CORE.formatos);
const FMT=f=>SEED_CORE.formatos[f]||{cor:'#565B61',sig:'?'};
const FN=id=>S.funcoes.find(f=>f.id===id)||{nome:id,cor:'#565B61'};
const SERCOR={S1:'#356780',S2:'#C5A575',S3:'#70518C',S4:'#28634E',S5:'#884421',S6:'#25282C'};
const serCor=id=>SERCOR[id]||'#565B61';
const AUDCOR={A1:'#356780',A2:'#884421',A3:'#70518C',A4:'#28634E'};
const NIVCOR=['#9aa6ad','#6d97ab','#356780','#2c5a6e','#25282C'];
const STCOR={'Briefing pronto':'#8a8f95','Aguardando captação':'#C5A575','Em captação':'#B3873A','Em edição':'#70518C','Em criação':'#70518C','Em revisão':'#356780','Aprovado':'#28634E','Agendado':'#1f7a6b','Publicado':'#1a3d2f','Bloqueado':'#884421'};
const STAGES=[['Planejamento',['Briefing pronto']],['Captação',['Aguardando captação','Em captação']],['Criação e edição',['Em edição','Em criação']],['Revisão',['Em revisão']],['Pronto',['Aprovado','Agendado']],['No ar',['Publicado']]];
const storiesOf=cid=>S.stories.filter(s=>s.aprofunda===cid);
const adsOf=cid=>S.ads.filter(a=>(a.apoio||[]).includes(cid)||a.origemRef===cid);
const pendOpen=()=>S.pend.filter(p=>p.status!=='Resolvida');
const pendReal=()=>pendOpen().filter(p=>(p.bloqueia||[]).some(id=>C(id)&&!C(id).arquivado));
function counts(){const r={};FMTS.forEach(f=>r[f]=0);live().forEach(c=>r[c.fmt]=(r[c.fmt]||0)+1);return r}
function sceneList(c){const p=c.prod||{};return p.scenes||p.slides||[]}
function totalSecs(c){const p=c.prod||{};if(c.fmt==='Reel')return(p.scenes||[]).reduce((a,s)=>a+(Number(s[0])||0),0);if(c.fmt==='Motion')return(p.scenes||[]).reduce((a,s)=>{const m=String(s[0]).match(/(\d+)\s*[–-]\s*(\d+)/);return a+(m?+m[2]-+m[1]:Number(s[0])||0)},0);return 0}
function prodWindow(c){const l=c.lote?S.lotes.find(x=>x.id===c.lote):null;let ini=addDays(c.date,c.fmt==='Reel'?-5:c.fmt==='Motion'?-4:-3);if(l){const m=l.janela.match(/^(\d{2})(?:[–-](\d{2}))?\/(\d{2})\/(\d{4})$/);if(m)ini=`${m[4]}-${m[3]}-${m[1]}`}return [ini<=c.date?ini:addDays(c.date,-2),c.date]}
function needsCapture(c){return c.fmt==='Reel'&&!['Em edição','Em revisão','Aprovado','Agendado','Publicado'].includes(c.status)}
function stageOf(c){const s=STAGES.findIndex(x=>x[1].includes(c.status));return s<0?0:s}
function dayN(){const a=S.cfg.lancamento,t=hoje();const n=Math.round((D(t)-D(a))/864e5);return n}
