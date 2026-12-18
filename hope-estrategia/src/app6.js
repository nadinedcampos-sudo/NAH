/* ===== shell, render, eventos, inicialização ===== */
let U={page:'central',tab:{},sel:null,ptab:'Estratégia',filters:{q:'',serie:'',fn:'',fmt:'',prio:'',status:'',origem:'',ad:'',data:'',arq:'0'},mode:'trabalho',insp:null,cal:'2026-12',week:1,showStories:true,mapSel:null,modIds:{}};
let PLAY=null;
const curPage=()=>PAGES.find(p=>p.id===U.page)||PAGES[0];
const curTab=()=>{const p=curPage();return p.tabs?(U.tab[p.id]||p.tabs[0][0]):null};
const modKey=()=>{const p=curPage(),t=curTab();return t?p.id+'.'+t:p.id};
function route(){const p=curPage(),t=curTab();let h='#'+p.id+(t?'/'+t:'');if(U.sel)h+='?c='+encodeURIComponent(U.sel)+'&p='+encodeURIComponent(U.ptab);if(location.hash!==h)history.replaceState(null,'',h)}
function parseHash(){const h=location.hash.slice(1);if(!h)return;const[a,q]=h.split('?'),[pg,tb]=a.split('/');if(PAGES.find(p=>p.id===pg)){U.page=pg;if(tb)U.tab[pg]=tb}if(q){const sp=new URLSearchParams(q);if(sp.get('c'))U.sel=sp.get('c');if(sp.get('p'))U.ptab=sp.get('p')}}
function applyTheme(){const r=document.documentElement,ui=S.ui;r.style.setProperty('--accent',ui.accent||'#884421');r.style.setProperty('--base',(ui.base||14)+'px');r.dataset.dens=ui.densidade||'normal';r.dataset.font=ui.fonte||'Inter'}
function sidebar(){return `<nav class="side" aria-label="Menu principal"><div class="brand">${S.ui.logo?`<img src="${S.ui.logo}" alt="Logotipo" class="logo">`:'<span class="mark">H</span>'}<div><b>HOPE Autodetail</b><small>Central estratégica</small></div></div>${PAGES.map(p=>{const bl=p.id==='biblioteca'?S.pend.filter(x=>x.status!=='Resolvida').length:0;return `<a href="#${p.id}" class="${U.page===p.id?'on':''}" data-nav="${p.id}"><i aria-hidden="true">${p.ic}</i><span>${esc(pgName(p))}</span>${bl?`<em title="Pendências abertas">${bl}</em>`:''}</a>`}).join('')}<div class="sidefoot"><small>Dados só neste navegador. Nenhuma publicação nem gasto é feito por esta central.</small></div></nav>`}
function topbar(){const p=curPage();return `<header class="top"><div><h1>${esc(pgName(p))}</h1><p class="mut">${esc(p.desc)}</p></div><div class="tools"><label class="gs"><span class="sr">Busca global</span><input type="search" id="gsearch" placeholder="Buscar conteúdos (ID, título, dor…)" value="${esc(U.filters.q||'')}"></label><button class="btn ghost" data-act="undo" ${UNDO.length?'':'disabled'} title="Desfazer (Ctrl+Z)">↶ Desfazer</button><button class="btn ghost" data-act="redo" ${REDO.length?'':'disabled'} title="Refazer (Ctrl+Y)">↷ Refazer</button><div class="seg" role="group" aria-label="Modo"><button class="${U.mode==='trabalho'?'on':''}" data-act="modetrab">Trabalho</button><button class="${U.mode==='personalizar'?'on':''}" data-act="modepers">Personalizar</button></div><span class="saved" id="savedst">${SAVEERR?'⚠ não salvo':'✔ salvo local'}</span></div></header>`}
function tabsBar(){const p=curPage();if(!p.tabs)return'';const t=curTab();return `<div class="tabs" role="tablist">${p.tabs.map(x=>`<button role="tab" aria-selected="${t===x[0]}" class="${t===x[0]?'on':''}" data-tab="${x[0]}">${esc(x[1])}</button>`).join('')}</div>`}
function mainHtml(){const key=modKey(),mods=MODS[key]||[];U.modIds[key]=mods.map(m=>m.id);return (U.mode==='personalizar'?`<div class="persbar">Modo Personalizar: clique em “Editar módulo” para ajustar título, nota, largura, ordem e visibilidade. Os dados não mudam.</div>`:'')+(SAVEERR?`<div class="persbar bad">${esc(SAVEERR)}</div>`:'')+tabsBar()+(mods.length?modsHtml(key,mods):empty('Página sem módulos'))}
function inspectorHtml(){const i=U.insp;const head=`<div class="phead"><h3>Inspetor de personalização</h3><button class="btn sm" data-act="closepanel">Fechar</button></div>`;
  if(!i)return head+'<p class="mut">Selecione um módulo com “Editar módulo”.</p>';
  const cfg=pcfg(i.key),mc=(cfg.m[i.m]=cfg.m[i.m]||{}),def=(MODS[i.key]||[]).find(m=>m.id===i.m)||{},order=U.modIds[i.key]||[];
  return head+`<p class="mut small">${esc(i.key)} › ${esc(i.m)}</p><div class="form">${fld('Título do módulo',`<input data-ib="title" value="${esc(mc.title??def.title??'')}">`,12)}${fld('Nota exibida no módulo',`<textarea data-ib="note" rows="3">${esc(mc.note||'')}</textarea>`,12)}${fld('Largura (colunas de 12)',`<select data-ib="span">${[4,5,6,7,8,12].map(n=>`<option${(mc.span||def.span)==n?' selected':''}>${n}</option>`)}</select>`,6)}<label class="chk"><input type="checkbox" data-ib="hidden"${mc.hidden?' checked':''}> Ocultar módulo</label></div><div class="btns"><button class="btn sm" data-act="modup">↑ Subir</button><button class="btn sm" data-act="moddown">↓ Descer</button><button class="btn sm ghost" data-act="modreset">Restaurar módulo</button></div><hr><h4>Página</h4><div class="form">${fld('Nome no menu',`<input data-ib-page="${U.page}" value="${esc(S.ui.labels[U.page]||curPage().nome)}">`,12)}</div><p class="mut small">Aparência global (cores, fonte, densidade, logotipo) está em Configurações.</p>`}
function panelHtml(){if(U.mode==='personalizar'&&!U.sel)return `<aside class="panel open" id="panel" aria-label="Inspetor">${inspectorHtml()}</aside>`;
  if(!U.sel)return'<aside class="panel" id="panel" aria-hidden="true"></aside>';
  const k=recKind(U.sel);let body;if(k==='content'){const c=C(U.sel);body=c?contentPanel(c):`<div class="phead"><h3>${esc(U.sel)}</h3><button class="btn sm" data-act="closepanel">Fechar</button></div><p>Ficha não encontrada.</p>`}else body=recPanel(U.sel);
  return `<aside class="panel open" id="panel" aria-label="Detalhe">${body}</aside>`}
function render(){const mainEl=$('#main'),pEl=$('#panel'),ms=mainEl?mainEl.scrollTop:0,ps=pEl?pEl.scrollTop:0,ae=document.activeElement,ref=ae&&ae.dataset&&ae.dataset.flt==='q'?{k:'q',s:ae.selectionStart}:ae&&ae.id==='gsearch'?{k:'g',s:ae.selectionStart}:null;
  applyTheme();stopPlay();
  $('#app').innerHTML=sidebar()+`<div class="wrap"><div class="mainw" id="main">${topbar()}<div class="content">${mainHtml()}</div></div></div>`+panelHtml();
  const m2=$('#main'),p2=$('#panel');if(m2)m2.scrollTop=ms;if(p2)p2.scrollTop=ps;route();hydrateMedia();
  if(ref){const el=ref.k==='q'?$('[data-flt="q"]'):$('#gsearch');if(el){el.focus();try{el.setSelectionRange(ref.s,ref.s)}catch(e){}}}
  document.title='HOPE Central Estratégica · '+pgName(curPage())}
async function hydrateMedia(){for(const el of $$('.media')){const id=el.dataset.mid,t=el.dataset.mt,u=await MEDIA.url(id),pv=$('.mprev',el);if(!u){pv.textContent='Arquivo não encontrado neste navegador (importe de novo).';continue}
  pv.innerHTML=t.startsWith('image')?`<img src="${u}" alt="Mídia anexada">`:t.startsWith('video')?`<video src="${u}" controls preload="metadata"></video>`:`<a href="${u}" target="_blank" rel="noopener">Abrir arquivo</a>`}}
/* player do storyboard */
function stopPlay(){if(PLAY){clearTimeout(PLAY.t);PLAY=null}}
function playMotion(){const c=C(U.sel);if(!c)return;const sc=(c.prod&&c.prod.scenes)||[],fr=$('#frame');if(!fr||!sc.length)return;stopPlay();const total=sc.reduce((a,s)=>a+secs(s[0]),0);let i=0,el=0;const cols=['#3a4a52','#4b3a30','#2f4a3f','#443856','#4a4430','#2f3f55'];
  const step=()=>{if(i>=sc.length){stopPlay();$('#pb').style.width='100%';return}const s=sc[i],d=secs(s[0]);fr.style.background=`linear-gradient(160deg,${cols[i%cols.length]},#1d2024)`;fr.innerHTML=`<div class="fs">Cena ${i+1} · ${esc(s[0])}<br><small>${esc(s[1])}</small></div><div class="ft">${esc(String(s[9]).replace(/\[\[|\]\]/g,''))}</div><div class="fc">${esc(s[5])}</div>`;$('#pb').style.width=(el/total*100)+'%';el+=d;PLAY={t:setTimeout(()=>{i++;step()},Math.max(900,d*500))}};step()}
function readFile(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)})}
const dataUrlToBlob=async u=>await (await fetch(u)).blob();
async function exportAll(withMedia){const out=clone(S);if(withMedia){out._media={};for(const c of S.contents)for(const m of(c.media||[])){const b=await MEDIA.get(m.id);if(b)out._media[m.id]={name:m.name,type:m.type,data:await readFile(b)}}}
  download(`hope-central-backup-${iso(new Date())}${withMedia?'-com-midia':''}.json`,JSON.stringify(out),'application/json');toast('Backup exportado.')}
function validateImport(o){if(!o||typeof o!=='object')return'Arquivo não é um JSON de backup.';if(!Array.isArray(o.contents))return'Faltam os conteúdos.';const ids=new Set();for(const c of o.contents){if(!c.id||!c.titulo||!SEED_CORE.formatos[c.fmt])return'Conteúdo inválido: '+(c.id||'sem id');if(!/^\d{4}-\d{2}-\d{2}$/.test(c.date))return'Data inválida em '+c.id;if(ids.has(c.id))return'ID duplicado: '+c.id;ids.add(c.id)}
  if(!o.cfg||!o.pend||!o.ads)return'Estrutura incompleta (cfg, pend ou ads ausentes).';return''}
async function importAll(file){try{const o=JSON.parse(await file.text()),err=validateImport(o);if(err){toast('Importação recusada: '+err,'bad');return}
  const media=o._media;delete o._media;mutate(()=>{S=o;migrate()},'Backup importado');if(media){for(const[id,m]of Object.entries(media)){try{await MEDIA.put(id,await dataUrlToBlob(m.data))}catch(e){}}render()}toast('Backup importado com '+o.contents.length+' conteúdos.')}catch(e){toast('Arquivo inválido: '+e.message,'bad')}}
function addContent(fmt,titulo,from){const id=uid('C',S.contents),base={id,titulo,fmt,fn:'EDU',fn2:'CON',serie:'S1',aud:'A1',aud2:'A4',nivel:'N2',terr:'T1',date:S.cfg.lancamento,dor:'',just:'',msg:'',prova:'',obj:'',cta:'Mande modelo e ano no Direct.',prereq:[],recom:[],ad:{arg:'',origem:'orgânico'},resp:'',prio:'Média',recursos:'',disp:'',lote:'',status:'Briefing pronto',briefing:'',caption:'',hora:S.cfg.horaPadrao,versao:'v0.1',aprov:'Pendente',origem:'Nova',arquivado:false,media:[],notas:'',rev:{roteiro:false,texto:false,claims:false,visual:false,acess:false},hist:[{t:nowStamp(),m:'Ficha criada'}],
   prod:fmt==='Reel'?{equip:'',ritmo:'',scenes:[[5,'','','','','','','','']]}:fmt==='Motion'?{scenes:[['0–5 s','','','','','','','','','']]}:fmt==='Carrossel'?{slides:[['Capa','','','']],layout:''}:{mensagem:'',texto:'',composicao:'',referencia:''}};
  const c=from?Object.assign(clone(from),{id,titulo:from.titulo+' (cópia)',origem:'Duplicada de '+from.id,status:'Briefing pronto',versao:'v0.1',aprov:'Pendente',arquivado:false,media:[],recom:[from.id].concat(from.recom||[]),hist:[{t:nowStamp(),m:'Duplicada de '+from.id+' (vínculos preservados)'}],rev:{roteiro:false,texto:false,claims:false,visual:false,acess:false}}):base;
  if(from)delete c.derivadoDe;S.contents.push(c);return id}

/* ---------- eventos ---------- */
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-open],[data-act],[data-nav],[data-tab],[data-ptab],[data-week],[data-node],[data-dl],[data-flt]');if(!t)return;
  if(t.dataset.flt!==undefined&&t.tagName!=='BUTTON')return;
  if(t.dataset.open){e.preventDefault();if(U.mode==='personalizar'&&!/^C\d/.test(t.dataset.open)&&false)return;U.sel=t.dataset.open;if(!/^C\d/.test(U.sel))U.ptab='Estratégia';U.insp=null;render();return}
  if(t.dataset.nav){e.preventDefault();U.page=t.dataset.nav;U.sel=null;U.insp=null;render();return}
  if(t.dataset.tab){U.tab[U.page]=t.dataset.tab;U.insp=null;render();return}
  if(t.dataset.ptab){U.ptab=t.dataset.ptab;render();return}
  if(t.dataset.week){U.week=+t.dataset.week;render();return}
  if(t.dataset.node){const[col,id]=t.dataset.node.split(':');U.mapSel=(U.mapSel&&U.mapSel[0]===col&&U.mapSel[1]===id)?null:[col,id];render();return}
  if(t.dataset.dl){const b=await MEDIA.get(t.dataset.dl);if(b)download(t.dataset.name,b);else toast('Arquivo não encontrado neste navegador.','bad');return}
  const a=t.dataset.act;if(!a)return;const id=t.dataset.id,c=C(U.sel);
  switch(a){
   case'closepanel':U.sel=null;U.insp=null;render();break;
   case'clearflt':U.filters={q:'',serie:'',fn:'',fmt:'',prio:'',status:'',origem:'',ad:'',data:'',arq:'0'};render();break;
   case'calprev':U.cal=U.cal==='2027-01'?'2026-12':'2026-11';render();break;
   case'calnext':U.cal=U.cal==='2026-12'?'2027-01':'2027-02';render();break;
   case'togstories':U.showStories=e.target.checked;render();break;
   case'mapclear':U.mapSel=null;render();break;
   case'undo':undo();break;case'redo':redo();break;
   case'modetrab':U.mode='trabalho';U.insp=null;render();break;
   case'modepers':U.mode='personalizar';U.sel=null;render();break;
   case'togmode':U.mode=U.mode==='personalizar'?'trabalho':'personalizar';U.insp=null;render();break;
   case'inspmod':U.insp={key:t.dataset.key,m:t.dataset.m};U.sel=null;render();break;
   case'modup':case'moddown':{const key=U.insp.key,ord=(U.modIds[key]||[]).slice(),i=ord.indexOf(U.insp.m),j=a==='modup'?i-1:i+1;if(i<0||j<0||j>=ord.length)break;mutate(()=>{[ord[i],ord[j]]=[ord[j],ord[i]];pcfg(key).order=ord},'Módulo reordenado');break}
   case'modreset':mutate(()=>{delete pcfg(U.insp.key).m[U.insp.m]},'Módulo restaurado');break;
   case'reflow':{const d=$('#newstart').value;if(!d||d<'2026-12-18'){toast('Data inválida.','bad');break}let n=0;mutate(()=>{S.cfg.lancamento=d;n=reflow(d)},'Lançamento reprogramado para '+fmtDL(d));toast(n?n+' peça(s) reprogramada(s) sem retroagir.':'Nenhuma peça precisou mudar.');break}
   case'newcontent':modal('Nova ficha',`<div class="form">${fld('Formato',`<select id="nf">${Object.keys(SEED_CORE.formatos).map(x=>`<option>${x}</option>`)}</select>`,4)}${fld('Título *',`<input id="nt">`,8)}</div>`,'Criar',m=>{const t=$('#nt',m).value.trim();if(t.length<3){toast('Informe um título.','bad');return false}let nid;mutate(()=>{nid=addContent($('#nf',m).value,t)},'Ficha criada');U.sel=nid;render()});break;
   case'dup':if(c){let nid;mutate(()=>{nid=addContent(c.fmt,c.titulo,c)},`${c.id} duplicado`);U.sel=nid;render();toast('Ficha duplicada com os vínculos. Ajuste a data.')}break;
   case'archive':if(c)mutate(()=>{c.arquivado=!c.arquivado;c.hist.unshift({t:nowStamp(),m:c.arquivado?'Arquivada (sai das contagens, mantém vínculos)':'Restaurada'})},c.arquivado?`${c.id} restaurada`:`${c.id} arquivada`);break;
   case'move':if(c){const d=$('#mvdate').value;if(!d){toast('Escolha uma data.','bad');break}moveContent(c.id,d)}break;
   case'addscene':if(c){mutate(()=>{const s=c.prod.scenes;s.push(c.fmt==='Reel'?[5,'','','','','','','','']:['','','','','','','','','','']);c.hist.unshift({t:nowStamp(),m:'Cena adicionada'})})}break;
   case'delscene':if(c&&c.prod.scenes.length>1)mutate(()=>{c.prod.scenes.pop();c.hist.unshift({t:nowStamp(),m:'Última cena removida'})});break;
   case'addslide':if(c)mutate(()=>{c.prod.slides.splice(c.prod.slides.length-1,0,['Desenvolvimento','','','']);c.hist.unshift({t:nowStamp(),m:'Slide adicionado antes do fechamento'})});break;
   case'delslide':if(c&&c.prod.slides.length>2)mutate(()=>{c.prod.slides.splice(c.prod.slides.length-2,1);c.hist.unshift({t:nowStamp(),m:'Slide removido'})});break;
   case'play':playMotion();break;
   case'exportficha':if(c)download(c.id+'.md',fichaMd(c),'text/markdown');break;
   case'exportfichajson':if(c)download(c.id+'.json',JSON.stringify(c,null,1),'application/json');break;
   case'delmedia':if(c){await MEDIA.del(id);mutate(()=>{c.media=c.media.filter(m=>m.id!==id);c.hist.unshift({t:nowStamp(),m:'Mídia removida'})})}break;
   case'adddec':{const n=num($('#d_n').value),d=$('#d_d').value;if(n==null||n<0){toast('Informe o número de conversas.','bad');break}let dec=d,warn='';if(n<S.cfg.limiarConversas&&d!=='Inconclusivo'){dec='Inconclusivo';warn=` (convertido: abaixo do limiar de ${S.cfg.limiarConversas} conversas)`}mutate(()=>{S.decisoes.unshift({t:fmtDL(hoje()),ad:$('#d_ad').value,n,dec,j:($('#d_j').value||'')+warn})},'Decisão registrada');if(warn)toast('Amostra pequena: registrada como Inconclusivo.','warn');break}
   case'addcontato':{const mo=$('#o_m').value.trim(),dt=$('#o_d').value,an=$('#o_y').value,v=$('#o_v').value,est=$('#o_e').value;if(!mo||!dt){toast('Modelo e data são obrigatórios.','bad');break}if(an&&(an<1990||an>2030)){toast('Ano inválido.','bad');break}if(v!==''&&num(v)<0){toast('Valor inválido.','bad');break}if(est==='Perdido'&&!$('#o_p').value){toast('Informe o motivo de perda.','bad');break}
    mutate(()=>{S.com.contatos.push({id:uid('OP-',S.com.contatos),data:dt,origem:$('#o_o').value,conteudo:$('#o_c').value,ad:$('#o_a').value,modelo:mo,ano:an,interesse:$('#o_i').value,estagio:est,valor:v===''?'':num(v),proposta:v!=='',motivo:$('#o_p').value,notas:$('#o_n').value,qualificado:est!=='Contato'})},'Contato registrado');break}
   case'delcontato':mutate(()=>{S.com.contatos=S.com.contatos.filter(x=>x.id!==id)},'Contato removido');break;
   case'addcontrato':{const dt=$('#k_d').value,v=num($('#k_v').value);if(!dt){toast('Informe a data.','bad');break}if(v!=null&&v<0){toast('Valor inválido.','bad');break}mutate(()=>{S.com.contratos.push({id:uid('K-',S.com.contratos),contato:$('#k_c').value,data:dt,cobertura:$('#k_k').value,valor:v==null?'':v,instalacao:$('#k_i').value,status:'Ativo'});const ct=S.com.contatos.find(x=>x.id===$('#k_c').value);if(ct)ct.estagio='Contrato formalizado'},'Contrato registrado');break}
   case'addagenda':{const k=S.com.contratos.find(x=>x.id===$('#g_k').value),d=$('#g_d').value;if(!k||!d){toast('Escolha contrato e data.','bad');break}const dias=k.cobertura==='Full'?S.cfg.capFull:S.cfg.capFrontal,fim=addBiz(d,dias,S.cfg.feriados);if(S.com.agenda.some(a=>d<a.fim&&a.inicio<fim)){toast('Conflito: um carro por vez. Há outra instalação nesse período.','bad');break}mutate(()=>{S.com.agenda.push({id:uid('AG-',S.com.agenda),contrato:k.id,inicio:d,fim,dias})},'Agenda reservada');break}
   case'delagenda':mutate(()=>{S.com.agenda=S.com.agenda.filter(x=>x.id!==id)},'Reserva removida');break;
   case'addmetric':{const g=k=>{const v=$('#m_'+k).value;return v===''?0:num(v)};const vals=['a','s','h','v','q','p','k','g'].map(g);if(vals.some(x=>x<0)){toast('Valores não podem ser negativos.','bad');break}if(g('q')>g('v')){toast('Qualificadas não podem superar as conversas.','bad');break}mutate(()=>{S.metricas.push({id:uid('M',S.metricas),c:$('#m_c').value,t:fmtDL(hoje()),a:g('a'),s:g('s'),h:g('h'),v:g('v'),q:g('q'),p:g('p'),k:g('k'),g:g('g')})},'Métrica registrada');break}
   case'delmetric':mutate(()=>{S.metricas=S.metricas.filter(x=>x.id!==id)},'Métrica removida');break;
   case'export':exportAll(false);break;case'exportmedia':exportAll(true);break;
   case'recover':{const p=localStorage.getItem(KEY+'_prev');if(!p){toast('Nenhuma versão anterior disponível.','bad');break}modal('Recuperar versão anterior','<p>Isto substitui os dados atuais pela penúltima gravação. Dá para desfazer nesta sessão.</p>','Recuperar',()=>{mutate(()=>{S=JSON.parse(p);migrate()},'Versão anterior recuperada')});break}
   case'reset':modal('Restaurar dados iniciais','<p>Apaga as alterações, os registros comerciais e as métricas, e volta aos 30 conteúdos originais. Exporte um backup antes. Para confirmar, digite <b>RESTAURAR</b>.</p><input id="rtxt" autocomplete="off">','Restaurar',m=>{if($('#rtxt',m).value.trim()!=='RESTAURAR'){toast('Digite RESTAURAR para confirmar.','bad');return false}mutate(()=>{S=buildInitial()},'Dados iniciais restaurados');toast('Dados iniciais restaurados.')});break;
   case'dellogo':mutate(()=>{S.ui.logo=null},'Logotipo removido');break;
  }});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.dataset.flt!==undefined){U.filters[t.dataset.flt]=t.value;render();return}
  if(t.dataset.ib!==undefined&&U.insp){const key=U.insp.key,mid=U.insp.m,k=t.dataset.ib;mutate(()=>{const mc=(pcfg(key).m[mid]=pcfg(key).m[mid]||{});mc[k]=k==='hidden'?t.checked:k==='span'?+t.value:t.value},'Módulo personalizado');return}
  if(t.dataset.ibPage){mutate(()=>{S.ui.labels[t.dataset.ibPage]=t.value},'Menu renomeado');return}
  if(t.dataset.b){const[arr,id,path]=t.dataset.b.split('|'),rec=getRec(arr,id);if(!rec)return;let v=t.value;
    if(t.dataset.t==='num'){v=v===''?'':num(v)}else if(t.dataset.t==='chk')v=t.checked;else if(t.dataset.t==='list')v=v.split(',').map(x=>x.trim()).filter(Boolean);
    if(path==='date'&&arr==='contents'){if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){toast('Data inválida.','bad');render();return}moveContent(id,v);return}
    if(path==='lancamento'){if(!v){render();return}}
    if((path==='pctAq')&&(v<0||v>100)){toast('Percentual entre 0 e 100.','bad');render();return}
    if(['verbaRef','verbaAprovada','saldoConfirmado','precoFrontalRef','precoFullRef','publicoReimpacto','publicoMinimo'].includes(path)&&v!==''&&v<0){toast('Valor não pode ser negativo.','bad');render();return}
    const old=getPath(rec,path);if(JSON.stringify(old)===JSON.stringify(v))return;
    mutate(()=>{setPath(rec,path,v);if(arr==='contents'){rec.hist=rec.hist||[];rec.hist.unshift({t:nowStamp(),m:`${path} alterado`});if(path==='serie'||path==='fn'||path==='nivel'||path==='aud')toast('Vínculos e mapa atualizados.')}if(arr==='pend'&&path==='status'&&v==='Resolvida')toast('Pendência resolvida: peças vinculadas liberadas.')},arr==='cfg'?null:`${arr}:${id} ${path}`);return}
  if(t.id==='impfile'&&t.files[0]){importAll(t.files[0]);t.value='';return}
  if(t.id==='logofile'&&t.files[0]){const f=t.files[0];if(f.size>800*1024){toast('Logotipo acima de 800 KB. Use imagem menor.','bad');return}const u=await readFile(f);mutate(()=>{S.ui.logo=u},'Logotipo definido');return}
  if(t.id==='mediafile'&&t.files[0]){const f=t.files[0],c=C(t.dataset.cid);if(f.size>80*1024*1024){toast('Arquivo acima de 80 MB. Reduza antes de anexar.','bad');return}const mid='M-'+Date.now();try{await MEDIA.put(mid,f)}catch(err){toast('Não foi possível guardar o arquivo: '+err,'bad');return}mutate(()=>{c.media.push({id:mid,name:f.name,type:f.type||'application/octet-stream',size:f.size});c.hist.unshift({t:nowStamp(),m:'Mídia anexada: '+f.name})},'Mídia anexada');toast('Arquivo anexado.');return}
  if(t.id==='impficha'&&t.files[0]){const c=C(U.sel);try{const o=JSON.parse(await t.files[0].text());if(o.fmt!==c.fmt||!o.titulo){toast('Ficha incompatível: formato diferente.','bad');return}modal('Importar ficha','<p>Substitui os campos desta ficha pelos do arquivo (id e data preservados). Dá para desfazer.</p>','Importar',()=>{mutate(()=>{const keep={id:c.id,date:c.date,media:c.media,hist:c.hist};Object.assign(c,o,keep);c.hist.unshift({t:nowStamp(),m:'Ficha importada de arquivo'})},'Ficha importada')})}catch(err){toast('JSON inválido.','bad')}t.value='';return}
  if(t.dataset.act==='togstories'){U.showStories=t.checked;render()}});
let qT;document.addEventListener('input',e=>{const t=e.target;if(t.dataset.flt==='q'||t.id==='gsearch'){clearTimeout(qT);qT=setTimeout(()=>{U.filters.q=t.value;if(t.id==='gsearch'&&!['studio','planejamento'].includes(U.page)){U.page='studio';U.tab.studio='fichas'}render()},250)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&U.sel){U.sel=null;render();return}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-node]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
  if(e.key==='Enter'&&e.target.matches('tr[data-open]')){U.sel=e.target.dataset.open;render();return}
  if((e.ctrlKey||e.metaKey)&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(e.key==='z'){e.preventDefault();undo()}if(e.key==='y'){e.preventDefault();redo()}}});
/* arrastar e soltar no calendário */
document.addEventListener('dragstart',e=>{const d=e.target.closest('[data-drag]');if(d){e.dataTransfer.setData('text/plain',d.dataset.drag);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{if(e.target.closest('[data-day]'))e.preventDefault()});
document.addEventListener('drop',e=>{const d=e.target.closest('[data-day]');if(!d)return;e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(id&&C(id))moveContent(id,d.dataset.day)});
window.addEventListener('hashchange',()=>{parseHash();render()});
(async function init(){await MEDIA.open();const st=load();parseHash();U.week=Math.min(6,Math.max(1,semOf(TODAY_REAL)||1));
  if(st==='recuperado')setTimeout(()=>toast('Os dados principais estavam corrompidos; recuperei a gravação anterior.','warn'),300);
  if(!S.ui.pages)S.ui.pages={};render();window.__S=()=>S;window.__U=()=>U})();
