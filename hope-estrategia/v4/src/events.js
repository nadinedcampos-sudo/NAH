/* ===== dados auxiliares, exportação, eventos e inicialização ===== */
const FIELDL={titulo:'Título',msg:'Mensagem principal',dor:'Dor',prova:'Prova',obj:'Objetivo',cta:'Chamada para ação',just:'Justificativa',aud:'Público principal',aud2:'Público secundário',nivel:'Nível de consciência',fn:'Função principal',fn2:'Função secundária',serie:'Série',terr:'Território',briefing:'Briefing',caption:'Legenda',resp:'Responsável',recursos:'Recursos',disp:'Disponibilidade',lote:'Sessão de gravação',status:'Situação',aprov:'Aprovação',versao:'Versão',notas:'Observações',prio:'Prioridade',hora:'Horário'};
const fieldLabel=p=>{const k=p.split('.')[0];if(k==='prod')return 'Produção';if(k==='rev')return 'Revisão';if(k==='ad')return 'Anúncio vinculado';return FIELDL[k]||k};
const readFile=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)});
const dataUrlToBlob=async u=>await (await fetch(u)).blob();
let PLAY=null;const stopPlay=()=>{if(PLAY){clearTimeout(PLAY);PLAY=null}};
const _render=render;render=function(){stopPlay();_render()};

function fichaMd(c){const p=c.prod||{},aud=byId('publicos',c.aud),niv=byId('niveis',c.nivel);return `# ${c.titulo}\n\n- Formato: ${c.fmt}\n- Função: ${nm(c.fn)}${c.fn2?' / '+nm(c.fn2):''}\n- Série: ${nm(c.serie)}\n- Público: ${aud.nome||''}\n- Nível de consciência: ${niv.nome||''}\n- Data: ${fmtDL(c.date)} ${c.hora}\n- Situação: ${c.status}\n\n${fichaText(c,false)}\n`}
function newContentBase(fmt,titulo){const id=uid('C',S.contents);return {id,titulo,fmt,fn:S.funcoes[0].id,fn2:S.funcoes[2].id,serie:S.series[0].id,aud:S.publicos[0].id,aud2:S.publicos[3].id,nivel:S.niveis[1].id,terr:S.territorios[0].id,date:S.cfg.lancamento,dor:'',just:'',msg:'',prova:'',obj:'',cta:'Mande modelo e ano no Direct.',prereq:[],recom:[],ad:{arg:'',origem:'orgânico'},resp:'',prio:'Média',recursos:'',disp:'',lote:'',status:'Briefing pronto',briefing:'',caption:'',hora:S.cfg.horaPadrao,versao:'v0.1',aprov:'Pendente',origem:'Nova ficha',arquivado:false,media:[],notas:'',rev:{roteiro:false,texto:false,claims:false,visual:false,acess:false},hist:[{t:nowStamp(),m:'Ficha criada'}],
  prod:fmt==='Reel'?{equip:'',ritmo:'',scenes:[[5,'','','','','','','','']]}:fmt==='Motion'?{scenes:[['0–5 s','','','','','','','','','']]}:fmt==='Carrossel'?{slides:[['Capa','','',''],['Fechamento','','','']],layout:''}:{mensagem:'',texto:'',composicao:'',referencia:''}}}
function addContent(fmt,titulo,from){const base=newContentBase(fmt,titulo);let c=base;
  if(from){c=Object.assign(clone(from),{id:base.id,titulo:from.titulo+' (cópia)',origem:'Duplicada de “'+from.titulo+'”',status:'Briefing pronto',versao:'v0.1',aprov:'Pendente',arquivado:false,media:[],recom:[from.id].concat(from.recom||[]),hist:[{t:nowStamp(),m:'Duplicada de “'+from.titulo+'” (vínculos preservados)'}],rev:{roteiro:false,texto:false,claims:false,visual:false,acess:false}})}
  else c.thumb=autoThumb(c,S.contents.length);
  c.thumb=c.thumb||autoThumb(c,S.contents.length);S.contents.push(c);return c.id}

/* ---------- backup ---------- */
async function exportAll(withMedia){const out=clone(S);out._media={};const ids=[];S.contents.forEach(c=>(c.media||[]).forEach(m=>ids.push([m.id,m.name,m.type])));S.assets.forEach(a=>ids.push([a.id,a.name,a.type||'image/jpeg']));
  if(withMedia)for(const[id,name,type]of ids){const b=await MEDIA.get(id);if(b)out._media[id]={name,type,data:await readFile(b)}}else delete out._media;
  download(`hope-central-backup-${iso(new Date())}${withMedia?'-com-arquivos':''}.json`,JSON.stringify(out),'application/json');toast('Backup exportado.')}
function validateImport(o){if(!o||typeof o!=='object'||Array.isArray(o))return'o arquivo não é um backup da central.';if(!Array.isArray(o.contents))return'faltam os conteúdos.';const ids=new Set();for(const c of o.contents){if(!c||!c.id||!c.titulo||!SEED_CORE.formatos[c.fmt])return'há um conteúdo inválido ('+((c&&c.titulo)||'sem nome')+').';if(!/^\d{4}-\d{2}-\d{2}$/.test(c.date||''))return'data inválida em “'+c.titulo+'”.';if(ids.has(c.id))return'conteúdo repetido: “'+c.titulo+'”.';ids.add(c.id)}
  if(!o.cfg||!Array.isArray(o.pend)||!Array.isArray(o.ads))return'estrutura incompleta (configurações, pendências ou anúncios ausentes).';return''}
async function importAll(file){try{const o=JSON.parse(await file.text()),err=validateImport(o);if(err){toast('Importação recusada: '+err,'bad');return}
  const media=o._media;delete o._media;mutate(()=>{S=o;S.v=2;migrate()},'Backup importado');if(media){for(const[id,m]of Object.entries(media)){try{await MEDIA.put(id,await dataUrlToBlob(m.data))}catch(e){}}render()}toast('Backup importado com '+o.contents.length+' conteúdos.')}catch(e){toast('Arquivo inválido: '+e.message,'bad')}}

/* ---------- player do storyboard ---------- */
function secsOf(s){const m=String(s).match(/(\d+)\s*[–-]\s*(\d+)/);return m?+m[2]-+m[1]:Number(s)||3}
function playMotion(){const c=C(U.sel);if(!c)return;const sc=(c.prod&&c.prod.scenes)||[];if(!sc.length)return;stopPlay();let i=0;
  const step=()=>{if(i>=sc.length){stopPlay();return}U.sc=i;const v=$('#vwr');if(v)v.outerHTML=viewerHtml(c);$$('.sbf').forEach((b,j)=>b.classList.toggle('on',j===i));const d=secsOf(sc[i][0]);i++;PLAY=setTimeout(step,Math.max(1100,d*550))};step()}
function applyImgPick(kind,val){const c=C(U.sel),m=$('.modal');if(!c||!m)return;const tg=m.dataset.target||'thumb',[k,v]=[kind,val];
  mutate(()=>{if(tg==='thumb'){c.thumb=k==='media'?{k:'media',v,t:(S.assets.find(a=>a.id===v)||{}).tipo||'Foto real da HOPE'}:{k:'ref',v,t:'Referência visual'}}else{const i=+tg.split('|')[1];c.prod.imgs=c.prod.imgs||[];c.prod.imgs[i]=k==='media'?'media:'+v:v}c.hist.unshift({t:nowStamp(),m:'Imagem de apoio alterada'})},'Imagem alterada');m.remove()}
const clampSpan=n=>Math.max(2,Math.min(12,n));
function movePage(id,dir){mutateUI(()=>{const ids=orderedPages().map(p=>p.id),i=ids.indexOf(id),j=i+dir;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];S.ui.order=ids},'Ordem dos ambientes alterada')}
const calShift=(ym,n)=>{const[y,m]=ym.split('-').map(Number),d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};

/* ---------- cliques ---------- */
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-pick-img],[data-drill],[data-open],[data-act],[data-nav],[data-tab],[data-ptab],[data-go],[data-pick],[data-tree],[data-view],[data-aba-set],[data-copyreq],[data-copyad],[data-minsp],[data-mmove],[data-mspan],[data-mhide],[data-sc],[data-pickimg],[data-dl],[data-pmove],[data-homemove]');if(!t)return;
  const d=t.dataset;
  if(d.pickImg!==undefined){const[k,v]=d.pickImg.split('|');applyImgPick(k,v.includes('|')?v:v);return}
  if(d.drill!==undefined){U.drill={spec:d.drill};render();return}
  if(d.open){e.preventDefault();if(!(U.sel===d.open))U.sc=0;U.sel=d.open;if(/^C\d/.test(d.open)&&!d.keepTab)U.ptab=U.ptab&&U.sel===d.open?U.ptab:'resumo';U.insp=null;render();return}
  if(d.nav){e.preventDefault();go(d.nav);return}
  if(d.tab){go(U.page,d.tab);return}
  if(d.go){const[p,tb]=d.go.split('|');go(p,tb||undefined);return}
  if(d.ptab){U.ptab=d.ptab;render();return}
  if(d.pick){const[dim,id]=d.pick.split('|');U.sel2[dim]=U.sel2[dim]===id?'':id;render();return}
  if(d.tree){U.treeOpen[d.tree]=!U.treeOpen[d.tree];render();return}
  if(d.view){U.view=d.view;render();return}
  if(d.abaSet!==undefined){const[k,v]=d.abaSet.split('|');U.aba[k]=v;render();return}
  if(d.copyreq){const c=C(d.copyreq);if(c)copyText(fichaText(c,true));return}
  if(d.copyad){copyText(adBriefing(byId('ads',d.copyad)));return}
  if(d.minsp){U.insp={kind:'el',target:'modulo',key:curKey(),m:d.minsp,sc:'m'};U.itab='estilo';render();return}
  if(d.mmove){const[id,n]=d.mmove.split('|');moveMod(curKey(),id,+n);return}
  if(d.mspan){const[id,n]=d.mspan.split('|'),m=modsOf(curKey()).find(x=>x.id===id),cur=mcfg(curKey(),id).span||m.span||12;setModCfg(curKey(),id,{span:clampSpan(cur+ +n)},'Largura do bloco alterada');return}
  if(d.mhide){const k=curKey();setModCfg(k,d.mhide,{hidden:!mcfg(k,d.mhide).hidden},'Visibilidade do bloco alterada');return}
  if(d.homemove){const[id,n]=d.homemove.split('|');moveMod('central.',id,+n);return}
  if(d.sc!==undefined){U.sc=+d.sc;render();const c=C(U.sel);if(c&&c.fmt==='Reel'){const el=$$('.reelgrid .rc.l')[U.sc];el&&el.scrollIntoView({block:'center',behavior:'smooth'})}return}
  if(d.pickimg){imgPicker(d.pickimg);return}
  if(d.dl){const b=await MEDIA.get(d.dl);const c=C(U.sel),m=c&&c.media.find(x=>x.id===d.dl);if(b)download(m?m.name:'arquivo',b,m&&m.type);else toast('Arquivo não encontrado neste navegador.','bad');return}
  if(d.pmove){const[id,n]=d.pmove.split('|');movePage(id,+n);return}
  const a=d.act;if(!a)return;const id=d.id,c=C(U.sel);
  switch(a){
   case'closepanel':U.sel=null;U.insp=null;render();break;
   case'closedrill':U.drill=null;render();break;
   case'closeinsp':U.insp={kind:'plat'};render();break;
   case'undo':undo();break;case'redo':redo();break;
   case'modetrab':U.mode='trabalho';U.insp=null;render();break;
   case'modepers':U.mode='personalizar';U.sel=null;U.drill=null;U.insp={kind:'plat'};render();break;
   case'gotoaparencia':go('config','aparencia');break;
   case'resetpage':mutateUI(()=>{delete S.ui.layout[curKey()]},'Página restaurada');break;
   case'modreset':if(U.insp)mutateUI(()=>{const l=S.ui.layout[U.insp.key];if(l)delete l[U.insp.m]},'Bloco restaurado');break;
   case'drillids':U.drill={spec:'ids:'+d.ids,title:d.title};render();break;
   case'drillsel':{const sp=Object.entries(U.sel2).filter(([,v])=>v).map(([k,v])=>DIMS[k].k+':'+v).join('&');if(sp){U.drill={spec:sp};render()}break}
   case'gfset':{drillSpec(d.spec).forEach(([k,v])=>{const kk={audAny:'aud',fnAny:'fn'}[k]||k;if(GFK[kk])U.gf[kk]=v});U.drill=null;render();break}
   case'gfclear':U.gf={};render();break;
   case'gotostudio':{const f={q:'',serie:'',fn:'',fmt:'',prio:'',status:'',origem:'',ad:'',data:'',arq:'0',aud:''};drillSpec(d.spec).forEach(([k,v])=>{const kk={audAny:'aud',fnAny:'fn'}[k]||k;if(kk in f&&kk!=='ad')f[kk]=v;if(k==='ad')f.ad=v==='com'?'sim':v==='sem'?'nao':v});U.filters=f;U.drill=null;go('studio','conteudos');break}
   case'clearflt':U.filters={q:'',serie:'',fn:'',fmt:'',prio:'',status:'',origem:'',ad:'',data:'',arq:'0'};render();break;
   case'wprev':U.week=Math.max(1,U.week-1);render();break;case'wnext':U.week=Math.min(6,U.week+1);render();break;
   case'calprev':U.cal=calShift(U.cal,-1);render();break;case'calnext':U.cal=calShift(U.cal,1);render();break;
   case'calmode':U.calMode=d.v;render();break;
   case'togstories':U.showStories=e.target.checked;render();break;
   case'pickclear':U.sel2={};render();break;
   case'treeexp':{const first=U.aba.tree||'aud',out={};treeIds(TREE_ORD[first],0,'',live(),+d.n,out);U.treeOpen=out;render();break}
   case'treecol':U.treeOpen={};render();break;
   case'reflow':{const v=$('#newstart')&&$('#newstart').value;if(!v||v<'2026-12-18'){toast('Data inválida.','bad');break}let n=0;mutate(()=>{S.cfg.lancamento=v;n=reflow(v)},'Lançamento reprogramado para '+fmtDL(v));toast(n?n+' conteúdo(s) reprogramado(s), sem voltar no tempo.':'Nenhum conteúdo precisou mudar.');break}
   case'newcontent':modal('Nova ficha',`<div class="form">${fld('Formato',`<select id="nf">${FMTS.map(x=>`<option>${x}</option>`).join('')}</select>`,4)}${fld('Nome do conteúdo *',`<input id="nt">`,8)}</div>`,'Criar',m=>{const t=$('#nt',m).value.trim();if(t.length<3){toast('Informe um nome.','bad');return false}let nid;mutate(()=>{nid=addContent($('#nf',m).value,t)},'Ficha criada: '+t);U.sel=nid;U.ptab='resumo';render()});break;
   case'dup':if(c){let nid;mutate(()=>{nid=addContent(c.fmt,c.titulo,c)},'Ficha duplicada: '+c.titulo);U.sel=nid;render();toast('Ficha duplicada com os vínculos. Ajuste a data.')}break;
   case'archive':if(c)mutate(()=>{c.arquivado=!c.arquivado;c.hist.unshift({t:nowStamp(),m:c.arquivado?'Arquivada (sai das contagens e mantém os vínculos)':'Restaurada'})},(c.arquivado?'Ficha restaurada: ':'Ficha arquivada: ')+c.titulo);break;
   case'move':if(c){const v=$('#mvdate').value;if(!v){toast('Escolha uma data.','bad');break}moveContent(c.id,v)}break;
   case'addscene':if(c)mutate(()=>{c.prod.scenes.push(c.fmt==='Reel'?[5,'','','','','','','','']:['','','','','','','','','','']);c.hist.unshift({t:nowStamp(),m:'Cena adicionada'})});break;
   case'delscene':if(c&&c.prod.scenes.length>1)mutate(()=>{c.prod.scenes.pop();c.hist.unshift({t:nowStamp(),m:'Última cena removida'})});break;
   case'addslide':if(c)mutate(()=>{c.prod.slides.splice(c.prod.slides.length-1,0,['Desenvolvimento','','','']);c.hist.unshift({t:nowStamp(),m:'Tela adicionada antes do fechamento'})});break;
   case'delslide':if(c&&c.prod.slides.length>2)mutate(()=>{c.prod.slides.splice(c.prod.slides.length-2,1);c.hist.unshift({t:nowStamp(),m:'Tela removida'})});break;
   case'mprev':case'mnext':if(c){const n=sceneList(c).length;U.sc=Math.max(0,Math.min(n-1,(U.sc||0)+(a==='mnext'?1:-1)));render()}break;
   case'mplay':playMotion();break;
   case'cprev':case'cnext':if(c){const n=sceneList(c).length;U.sc=Math.max(0,Math.min(n-1,(U.sc||0)+(a==='cnext'?1:-1)));render()}break;
   case'czoom':if(c){const m=modal('Tela '+((U.sc||0)+1)+' do carrossel',`<div class="carbig zoom">${slideHtml(c,U.sc||0,true)}</div>`,null,null,true);m.classList.add('zoomm')}break;
   case'exportficha':if(c)download(c.titulo.replace(/[^\wÀ-ú]+/g,'-').slice(0,40)+'.md',fichaMd(c),'text/markdown');break;
   case'exportfichajson':if(c)download(c.titulo.replace(/[^\wÀ-ú]+/g,'-').slice(0,40)+'.json',JSON.stringify(c,null,1),'application/json');break;
   case'delmedia':if(c){const mid=d.mid;await MEDIA.del(mid);mutate(()=>{c.media=c.media.filter(m=>m.id!==mid);c.hist.unshift({t:nowStamp(),m:'Arquivo removido'})})}break;
   case'delasset':await MEDIA.del(id);mutate(()=>{S.assets=S.assets.filter(x=>x.id!==id)},'Imagem removida');break;
   case'adddec':{const n=num($('#d_n').value),dc=$('#d_d').value;if(n==null||n<0){toast('Informe o número de conversas.','bad');break}let dec=dc,warn='';if(n<S.cfg.limiarConversas&&dc!=='Inconclusivo'){dec='Inconclusivo';warn=` (convertido: abaixo do mínimo de ${S.cfg.limiarConversas} conversas)`}mutate(()=>{S.decisoes.unshift({t:fmtDL(hoje()),ad:$('#d_ad').value,n,dec,j:($('#d_j').value||'')+warn})},'Decisão registrada');if(warn)toast('Amostra pequena: registrada como Inconclusivo.','warn');break}
   case'addcontato':{const mo=$('#o_m').value.trim(),dt=$('#o_d').value,an=$('#o_y').value,v=$('#o_v').value,est=$('#o_e').value;if(!mo||!dt){toast('Modelo e data são obrigatórios.','bad');break}if(an&&(an<1990||an>2030)){toast('Ano inválido.','bad');break}if(v!==''&&num(v)<0){toast('Valor inválido.','bad');break}if(est==='Perdido'&&!$('#o_p').value){toast('Informe o motivo da perda.','bad');break}
    mutate(()=>{S.com.contatos.push({id:uid('OP-',S.com.contatos),data:dt,origem:$('#o_o').value,conteudo:$('#o_c').value,ad:$('#o_a').value,modelo:mo,ano:an,interesse:$('#o_i').value,estagio:est,valor:v===''?'':num(v),proposta:v!=='',motivo:$('#o_p').value,notas:$('#o_n').value,qualificado:est!=='Contato'})},'Contato registrado');break}
   case'delcontato':mutate(()=>{S.com.contatos=S.com.contatos.filter(x=>x.id!==id)},'Contato removido');break;
   case'addcontrato':{const dt=$('#k_d').value,v=num($('#k_v').value);if(!dt){toast('Informe a data.','bad');break}if(v!=null&&v<0){toast('Valor inválido.','bad');break}mutate(()=>{S.com.contratos.push({id:uid('K-',S.com.contratos),contato:$('#k_c').value,data:dt,cobertura:$('#k_k').value,valor:v==null?'':v,instalacao:$('#k_i').value,status:'Ativo'});const ct=S.com.contatos.find(x=>x.id===$('#k_c').value);if(ct)ct.estagio='Contrato formalizado'},'Contrato registrado');break}
   case'addagenda':{const k=S.com.contratos.find(x=>x.id===($('#g_k')||{}).value),dt=$('#g_d').value;if(!k||!dt){toast('Escolha o contrato e a data.','bad');break}const dias=k.cobertura==='Full'?S.cfg.capFull:S.cfg.capFrontal,fim=addBiz(dt,dias,S.cfg.feriados);if(S.com.agenda.some(x=>dt<x.fim&&x.inicio<fim)){toast('Conflito: um carro por vez. Já há instalação nesse período.','bad');break}mutate(()=>{S.com.agenda.push({id:uid('AG-',S.com.agenda),contrato:k.id,inicio:dt,fim,dias})},'Instalação reservada');break}
   case'delagenda':mutate(()=>{S.com.agenda=S.com.agenda.filter(x=>x.id!==id)},'Reserva removida');break;
   case'addmetric':{const g=k=>{const v=$('#m_'+k).value;return v===''?0:num(v)};const vals=['a','s','h','v','q','p','k','g'].map(g);if(vals.some(x=>x<0)){toast('Valores não podem ser negativos.','bad');break}if(g('q')>g('v')){toast('Qualificadas não podem superar as conversas.','bad');break}mutate(()=>{S.metricas.push({id:uid('M',S.metricas),c:$('#m_c').value,t:fmtDL(hoje()),a:g('a'),s:g('s'),h:g('h'),v:g('v'),q:g('q'),p:g('p'),k:g('k'),g:g('g')})},'Métrica registrada');break}
   case'delmetric':mutate(()=>{S.metricas=S.metricas.filter(x=>x.id!==id)},'Métrica removida');break;
   case'export':exportAll(false);break;case'exportmedia':exportAll(true);break;
   case'recover':{const p=localStorage.getItem(KEY+'_prev');if(!p){toast('Nenhuma versão anterior disponível.','bad');break}modal('Recuperar versão anterior','<p>Isto substitui os dados atuais pela penúltima gravação. Dá para desfazer nesta sessão.</p>','Recuperar',()=>{mutate(()=>{S=JSON.parse(p);migrate()},'Versão anterior recuperada')});break}
   case'reset':modal('Restaurar dados iniciais','<p>Apaga as alterações, os registros comerciais e as métricas, e volta aos 30 conteúdos originais. Exporte um backup antes. Para confirmar, digite <b>RESTAURAR</b>.</p><input id="rtxt" autocomplete="off">','Restaurar',m=>{if($('#rtxt',m).value.trim()!=='RESTAURAR'){toast('Digite RESTAURAR para confirmar.','bad');return false}mutate(()=>{S=buildInitial()},'Dados iniciais restaurados');toast('Dados iniciais restaurados.')});break;
   case'dellogo':mutateUI(()=>{S.ui.logo=null},'Logotipo removido');break;
      case'selplat':U.insp={kind:'plat'};U.itab='estilo';render();break;
   case'selmenu':U.insp={kind:'el',target:'menu',key:curKey(),sc:'g'};U.itab='estilo';render();break;
   case'seltabs':U.insp={kind:'el',target:'aba',key:curKey(),sc:'p'};U.itab='estilo';render();break;
   case'selfundo':U.insp={kind:'el',target:'fundo',key:curKey(),sc:'p'};U.itab='estilo';render();break;
   case'addblock':addBlockModal();break;
   case'dupmod':dupMod();break;
   case'delmod':modal('Excluir bloco','<p>Este bloco criado por você será removido desta aba. Dá para desfazer.</p>','Excluir',()=>{delMod()});break;
   case'resetstyle':modal('Restaurar estilo','<p>Volta ao estilo Executivo e remove ajustes de cor, fonte e superfície da plataforma. As regras por elemento são mantidas.</p>','Restaurar',()=>{mutateUI(()=>{S.ui.theme=defaultTheme()},'Estilo restaurado')});break;
   case'cpstyle':if(U.insp&&U.insp.kind==='el'){const r=findRule(scopeOf(U.insp),U.insp.target);if(r&&Object.keys(r.p).length){U.cpStyle=JSON.parse(JSON.stringify(r.p));toast('Estilo copiado. Selecione outro componente e use Colar estilo.')}else toast('Este elemento ainda não tem estilo próprio para copiar.','warn');render()}break;
   case'pastestyle':if(U.insp&&U.insp.kind==='el'&&U.cpStyle){const sc=scopeOf(U.insp),tg=U.insp.target,cp=U.cpStyle;mutateUI(()=>{S.ui.rules=S.ui.rules||[];let r=S.ui.rules.find(x=>x.scope===sc&&x.target===tg);if(!r){r={id:'r'+Date.now().toString(36),scope:sc,target:tg,p:{}};S.ui.rules.push(r)}Object.assign(r.p,JSON.parse(JSON.stringify(cp)))},'Estilo colado')}break;
   case'resetel':if(U.insp&&U.insp.kind==='el'){const sc=scopeOf(U.insp),tg=U.insp.target;mutateUI(()=>{S.ui.rules=S.ui.rules.filter(r=>!(r.scope===sc&&r.target===tg))},'Elemento restaurado')}break;
   case'resetnames':mutateUI(()=>{S.ui.labels={};S.ui.order=null},'Nomes e ordem restaurados');break;
   case'resethome':mutateUI(()=>{delete S.ui.layout['central.']},'Tela inicial restaurada');break;
   case'restoreui':{const i=+d.i,h=S.ui.hist[i];if(!h)break;mutate(()=>{const snap=JSON.parse(h.ui),keep=S.ui.hist.slice(i+1);S.ui=Object.assign(defaultUI(),snap,{hist:keep})},'Configurações anteriores restauradas');toast('Configurações restauradas.');break}
  }});

/* ---------- campos, filtros, arquivos ---------- */
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
  if(d.flt!==undefined&&d.flt!=='q'){U.filters[d.flt]=t.value;render();return}
  if(d.gf!==undefined){U.gf[d.gf]=t.value;render();return}
  if(d.aba!==undefined){U.aba[d.aba]=t.value;render();return}
  if(d.kan!==undefined){U.kan=t.value;render();return}
  if(d.ib!==undefined&&U.insp){const k=d.ib,key=U.insp.key,mid=U.insp.m;setModCfg(key,mid,{[k]:k==='hidden'?t.checked:(k==='span'||k==='h')?(+t.value||0):t.value},'Bloco personalizado');return}
  if(d.ibpage){mutateUI(()=>{S.ui.labels[d.ibpage]=t.value.trim()||undefined;if(!t.value.trim())delete S.ui.labels[d.ibpage]},'Ambiente renomeado');return}
  if(d.ibtab){mutateUI(()=>{S.ui.labels[d.ibtab]=t.value.trim();if(!t.value.trim())delete S.ui.labels[d.ibtab]},'Aba renomeada');return}
  if(d.homevis){setModCfg('central.',d.homevis,{hidden:!t.checked},'Tela inicial personalizada');return}
    if(d.b){const[arr,id,path]=d.b.split('|'),rec=getRec(arr,id);if(!rec)return;let v=t.value;
    if(d.t==='num')v=v===''?'':num(v);else if(d.t==='chk')v=t.checked;else if(d.t==='list')v=v.split(',').map(x=>x.trim()).filter(Boolean);
    if(path==='date'&&arr==='contents'){if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){toast('Data inválida.','bad');render();return}moveContent(id,v);return}
    if(path==='lancamento'&&!v){render();return}
    if(path==='pctAq'&&(v<0||v>100)){toast('Percentual entre 0 e 100.','bad');render();return}
    if(['verbaRef','verbaAprovada','saldoConfirmado','precoFrontalRef','precoFullRef','publicoReimpacto','publicoMinimo'].includes(path)&&v!==''&&v<0){toast('Valor não pode ser negativo.','bad');render();return}
    if(JSON.stringify(getPath(rec,path))===JSON.stringify(v))return;
    const label=arr==='contents'?`${rec.titulo}: ${fieldLabel(path)} alterado`:arr==='cfg'?null:`${nm(id)||arr}: ${path} alterado`;
    mutate(()=>{setPath(rec,path,v);if(arr==='contents'){rec.hist=rec.hist||[];rec.hist.unshift({t:nowStamp(),m:`${fieldLabel(path)} alterado`})}if(arr==='pend'&&path==='status'&&v==='Resolvida')toast('Pendência resolvida: os conteúdos ligados a ela foram liberados.')},label);return}
  if(t.id==='impfile'&&t.files[0]){importAll(t.files[0]);t.value='';return}
  if(t.id==='logofile'&&t.files[0]){const f=t.files[0];if(f.size>800*1024){toast('Logotipo acima de 800 KB. Use uma imagem menor.','bad');return}const u=await readFile(f);mutateUI(()=>{S.ui.logo=u},'Logotipo enviado');return}
  if(t.id==='assetfile'&&t.files.length){const tipo=$('#assettipo').value;for(const f of t.files){try{const b=await shrinkImage(f,1600),aid='A-'+Date.now()+Math.random().toString(36).slice(2,6);await MEDIA.put(aid,b);mutate(()=>{S.assets.push({id:aid,name:f.name,tipo,type:'image/jpeg',size:b.size})},'Imagem enviada',{quiet:true})}catch(err){toast('Não foi possível usar “'+f.name+'”: '+err,'bad')}}t.value='';render();return}
  if(t.id==='mediafile'&&t.files[0]){const f=t.files[0],c=C(d.cid);if(f.size>80*1024*1024){toast('Arquivo acima de 80 MB. Reduza antes de anexar.','bad');return}const mid='M-'+Date.now(),tipo=($('#mediatipo')||{}).value||'Arquivo finalizado';try{await MEDIA.put(mid,f)}catch(err){toast('Não foi possível guardar o arquivo: '+err,'bad');return}mutate(()=>{c.media.push({id:mid,name:f.name,type:f.type||'application/octet-stream',size:f.size,tipo});c.hist.unshift({t:nowStamp(),m:'Arquivo anexado ('+tipo+'): '+f.name})},'Arquivo anexado');toast('Arquivo anexado.');return}
  if(t.id==='impficha'&&t.files[0]){const c=C(U.sel);try{const o=JSON.parse(await t.files[0].text());if(!c||o.fmt!==c.fmt||!o.titulo){toast('Ficha incompatível: o formato é diferente.','bad');return}modal('Importar ficha','<p>Substitui os campos desta ficha pelos do arquivo (a identificação, a data e os anexos são mantidos). Dá para desfazer.</p>','Importar',()=>{mutate(()=>{const keep={id:c.id,date:c.date,media:c.media,hist:c.hist};Object.assign(c,o,keep);c.hist.unshift({t:nowStamp(),m:'Ficha importada de arquivo'})},'Ficha importada')})}catch(err){toast('Arquivo inválido.','bad')}t.value='';return}
  if(d.act==='togstories'){U.showStories=t.checked;render()}});
let qT;document.addEventListener('input',e=>{const t=e.target;if(t.dataset.flt==='q'||t.id==='gsearch'){clearTimeout(qT);qT=setTimeout(()=>{U.filters.q=t.value;if(t.id==='gsearch'&&!['studio','editorial'].includes(U.page)){U.page='studio';U.tab.studio='conteudos'}render()},260)}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){const m=$('.modal');if(m){m.remove();return}if(U.drill){U.drill=null;render();return}if(U.sel){U.sel=null;render();return}}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('circle[data-drill]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
  if((e.ctrlKey||e.metaKey)&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(e.key==='z'){e.preventDefault();undo()}if(e.key==='y'){e.preventDefault();redo()}}});

/* ---------- arrastar e soltar ---------- */
const DZ='[data-day],[data-kdrop],[data-pdrop],[data-mod]';
document.addEventListener('dragstart',e=>{const x=e.target.closest('[data-drag],[data-kdrag],[data-pdrag],[data-mdrag]');if(!x)return;const v=x.dataset.drag?'cal:'+x.dataset.drag:x.dataset.kdrag?'kan:'+x.dataset.kdrag:x.dataset.pdrag?'pri:'+x.dataset.pdrag:'mod:'+x.dataset.mdrag;e.dataTransfer.setData('text/plain',v);e.dataTransfer.effectAllowed='move';document.body.classList.add('dragging')});
document.addEventListener('dragend',()=>{document.body.classList.remove('dragging');$$('.dov').forEach(x=>x.classList.remove('dov'))});
document.addEventListener('dragover',e=>{const z=e.target.closest(DZ);if(z){e.preventDefault();$$('.dov').forEach(x=>x!==z&&x.classList.remove('dov'));z.classList.add('dov')}});
document.addEventListener('drop',e=>{const z=e.target.closest(DZ);if(!z)return;e.preventDefault();$$('.dov').forEach(x=>x.classList.remove('dov'));const raw=e.dataTransfer.getData('text/plain')||'',i=raw.indexOf(':'),kind=raw.slice(0,i),id=raw.slice(i+1);
  if(kind==='cal'&&z.dataset.day&&C(id))moveContent(id,z.dataset.day);
  else if(kind==='kan'&&z.dataset.kdrop&&C(id)){const c=C(id),[k,v]=z.dataset.kdrop.split(':');let st=k==='stage'?STAGE_TO_STATUS[+v]:v;if(k==='stage'&&c.fmt!=='Reel'){if(st==='Em edição')st='Em criação';if(st==='Aguardando captação')st='Briefing pronto'}if(c.status!==st)mutate(()=>{c.hist.unshift({t:nowStamp(),m:`Situação: ${c.status} → ${st}`});c.status=st},`${c.titulo}: situação alterada para ${st}`)}
  else if(kind==='pri'&&z.dataset.pdrop&&C(id)){const c=C(id);if(c.prio!==z.dataset.pdrop)mutate(()=>{c.hist.unshift({t:nowStamp(),m:`Prioridade: ${c.prio} → ${z.dataset.pdrop}`});c.prio=z.dataset.pdrop},`${c.titulo}: prioridade ${z.dataset.pdrop.toLowerCase()}`)}
  else if(kind==='mod'&&z.dataset.mod&&U.mode==='personalizar')dropMod(curKey(),id,z.dataset.mod)});
window.addEventListener('hashchange',()=>{const a=U.page,b=U.sel;parseHash();if(a!==U.page||b!==U.sel)render()});
(async function init(){await MEDIA.open();adoptEmbedded();const st=load();parseHash();U.week=Math.min(6,Math.max(1,semOf(hoje())||1));if(U.week>6)U.week=6;
  if(st==='recuperado')setTimeout(()=>toast('Os dados principais estavam corrompidos; recuperei a gravação anterior.','warn'),300);
  if(st==='importado')setTimeout(()=>toast('Seus dados da versão anterior foram trazidos para esta versão.'),300);
  render();window.__S=()=>S;window.__U=()=>U})();
