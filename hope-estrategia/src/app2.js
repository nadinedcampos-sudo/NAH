/* ===== páginas, módulos e estrutura de personalização ===== */
const PAGES=[
{id:'central',nome:'Central Executiva',ic:'◧',desc:'Hoje, semana, prioridades e bloqueios.'},
{id:'estrategia',nome:'Estratégia',ic:'◎',desc:'Arquitetura, públicos e relações.',tabs:[['mapa','Mapa de conexões'],['publicos','Públicos'],['jornada','Níveis e jornada'],['matriz','Público × mensagem'],['series','Séries'],['exemplo','Exemplo: carro novo'],['stories','Stories, Destaques e Direct']]},
{id:'planejamento',nome:'Planejamento',ic:'▦',desc:'Calendário, filtros, status e dependências.',tabs:[['mes','Calendário mensal'],['semana','Semana'],['frentes','Frentes por semana'],['lista','Lista']]},
{id:'studio',nome:'Studio Criativo',ic:'✎',desc:'Fichas, roteiros, captação e visualização.',tabs:[['fichas','Fichas'],['captacao','Captação'],['formatos','Por formato']]},
{id:'publicidade',nome:'Publicidade',ic:'◈',desc:'Criativos, plano de mídia e decisões.',tabs:[['estrutura','Estrutura'],['argumentos','Argumentos'],['verba','Verba'],['testes','Testes e decisões']]},
{id:'comercial',nome:'Comercial',ic:'◉',desc:'Funil, oportunidades, propostas e agenda.',tabs:[['funil','Funil'],['oportunidades','Oportunidades'],['propostas','Propostas'],['contratos','Contratos e agenda'],['meta','Meta e capacidade']]},
{id:'resultados',nome:'Resultados',ic:'▲',desc:'Métricas e decisões, quando houver dados.'},
{id:'biblioteca',nome:'Biblioteca',ic:'❏',desc:'Anexos, ativos e referências.',tabs:[['fontes','Matriz de fontes'],['refs','Referências'],['diverg','Divergências'],['pend','Pendências'],['assets','Ativos'],['glos','Glossário']]},
{id:'config',nome:'Configurações',ic:'⚙',desc:'Personalização e backup.'}];
const MODS={};
const hoje=()=>TODAY_REAL;
const pgName=p=>S.ui.labels[p.id]||p.nome;
function pcfg(key){return S.ui.pages[key]||(S.ui.pages[key]={order:[],m:{}})}
function modsHtml(key,mods){
  const cfg=S.ui.pages[key]||{order:[],m:{}},order=cfg.order||[];
  const list=mods.slice().sort((a,b)=>{const ia=order.indexOf(a.id),ib=order.indexOf(b.id);return (ia<0?99:ia)-(ib<0?99:ib)||mods.indexOf(a)-mods.indexOf(b)});
  return '<div class="grid">'+list.map(m=>{const mc=(cfg.m&&cfg.m[m.id])||{};
    if(mc.hidden&&U.mode!=='personalizar')return'';
    const title=mc.title!=null&&mc.title!==''?mc.title:m.title,span=mc.span||m.span||12;
    return `<section class="mod span${span}${mc.hidden?' hid':''}${U.insp&&U.insp.key===key&&U.insp.m===m.id?' sel':''}" id="mod-${key.replace(/\./g,'-')}-${m.id}">
    <header><h3>${esc(title)}</h3>${m.hint?`<span class="hint">${esc(m.hint)}</span>`:''}${U.mode==='personalizar'?`<button class="btn sm" data-act="inspmod" data-key="${key}" data-m="${m.id}">Editar módulo${mc.hidden?' (oculto)':''}</button>`:''}</header>
    ${mc.note?`<p class="modnote">${rich(mc.note)}</p>`:''}<div class="modbody">${m.html()}</div></section>`}).join('')+'</div>'}
const empty=(t,s)=>`<div class="empty"><b>${esc(t)}</b><span>${esc(s||'')}</span></div>`;
const bar=(v,max,c)=>`<div class="bar" role="img" aria-label="${v} de ${max}"><i style="width:${max?Math.min(100,v/max*100):0}%;background:${c||'var(--cobre)'}"></i></div>`;

/* ---------- CENTRAL ---------- */
function prioridades(){const h=hoje(),a=[];
  live().filter(c=>c.status!=='Publicado'&&c.date<=addDays(h<SEMANAS[0][0]?SEMANAS[0][0]:h,10)).forEach(c=>{
    const b=blockedBy(c);if(b.length)a.push({d:c.date,t:`Resolver ${b.join(', ')} para liberar ${c.id}`,k:'pend',id:c.id});
    if(c.fmt==='Reel'&&c.lote&&c.status==='Aguardando captação')a.push({d:c.date,t:`Captar ${c.lote} para ${c.id} (${c.titulo})`,k:'cap',id:c.id});
    if(c.fmt!=='Reel'&&['Briefing pronto','Em criação'].includes(c.status)&&!b.length)a.push({d:c.date,t:`Pedir a criação final de ${c.id} (${c.fmt})`,k:'cri',id:c.id});
  });
  if(S.cfg.verbaAprovada==='')a.push({d:SEMANAS[0][0],t:'Aprovar (ou não) a verba do novo período: R$ 1.500 é só referência histórica',k:'verba',id:'P-11'});
  if(P('P-15')&&P('P-15').status!=='Resolvida')a.push({d:SEMANAS[0][0],t:'Reenviar o PDF do projeto executivo e os demais anexos para conciliar',k:'pend',id:'P-15'});
  return a.sort((x,y)=>x.d.localeCompare(y.d)).slice(0,9)}
MODS.central=[
{id:'hoje',title:'Hoje',span:6,html:()=>{const h=hoje(),pre=h<SEMANAS[0][0];
  const hojeC=live().filter(c=>c.date===h),hojeS=S.stories.filter(s=>s.date===h);
  const prox=live().filter(c=>c.date>=h&&c.status!=='Publicado').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
  return `<p class="big">${fmtD(h)}${pre?` <span class="chip">pré-lançamento · faltam ${Math.round((D(S.cfg.lancamento)-D(h))/864e5)} dia(s) para ${fmtDL(S.cfg.lancamento)}</span>`:''}</p>
  ${hojeC.length?hojeC.map(cardRef).join(''):'<p class="mut">Nenhuma publicação principal hoje.</p>'}${hojeS.length?'<p class="mut">Stories hoje: '+hojeS.map(s=>lnk(s.id)+' ('+esc(s.tipo)+')').join(', ')+'</p>':''}
  <h4>Próximas publicações</h4>${prox.map(cardRef).join('')||empty('Sem peças futuras')}`}},
{id:'semana',title:'Semana',span:6,html:()=>{const h=hoje();let w=semOf(h);if(w<1)w=1;if(w>6)w=6;const[a,b]=SEMANAS[w-1];
  const cs=live().filter(c=>c.date>=a&&c.date<=b);return `<p class="mut">Semana ${w}: ${fmtDL(a)} a ${fmtDL(b)} · ${cs.length} conteúdo(s) principal(is), ${S.stories.filter(s=>s.date>=a&&s.date<=b).length} Story(ies) complementar(es).</p>${cs.map(cardRef).join('')||empty('Sem conteúdos nesta semana')}`}},
{id:'prior',title:'Ações prioritárias',span:7,html:()=>{const a=prioridades();return a.length?`<ol class="acts">${a.map(x=>`<li><button data-open="${x.id}"><b>${fmtD(x.d)}</b> ${esc(x.t)}</button></li>`).join('')}</ol>`:empty('Nada urgente','Sem bloqueios nem capturas pendentes nos próximos 10 dias.')}},
{id:'bloq',title:'Bloqueios',span:5,html:()=>{const ps=S.pend.filter(p=>p.status!=='Resolvida'&&p.bloqueia.length);return ps.length?ps.map(p=>`<div class="row"><button class="ref" data-open="${p.id}"><b>${p.id}</b> ${esc(p.titulo)}</button><span class="mut small">bloqueia ${p.bloqueia.map(i=>lnk(i)).join(', ')}</span></div>`).join(''):empty('Sem bloqueios abertos')}},
{id:'contagem',title:'Contagem do plano (ao vivo)',span:7,html:()=>{const c=counts(),t=live().length;
  return `<p class="mut small">Conteúdos principais únicos. Stories, adaptações e anúncios derivados não entram.</p>`+Object.entries(SEED_CORE.formatos).map(([f,x])=>`<div class="line"><span>${chipFmt(f)}</span>${bar(c[f],x.alvo,x.cor)}<b>${c[f]}/${x.alvo}</b>${c[f]!==x.alvo?'<span class="chip warn">fora do alvo</span>':''}</div>`).join('')+
  `<div class="line"><span><b>Total</b></span>${bar(t,30)}<b>${t}/30</b></div>`+S.funcoes.map(f=>`<span class="chip fn" style="--c:${f.cor}"><i>${f.sig}</i>${f.nome} ${live().filter(c=>c.fn===f.id).length}</span> `).join('')}},
{id:'meta',title:'Meta (discreta)',span:5,html:()=>{const k=S.com.contratos.filter(x=>x.status!=='Cancelado').length,dias=Math.max(0,Math.round((D(S.cfg.fim)-D(hoje()))/864e5));
  return `<p><b>${k}</b> de ${S.cfg.metaContratos} contratos <span class="mut">(só dados inseridos)</span></p>${bar(k,S.cfg.metaContratos,'var(--verde)')}<p class="mut small">${S.com.contatos.length} conversa(s) registrada(s) · ${dias} dia(s) até ${fmtDL(S.cfg.fim)}</p>`}}];

/* ---------- ESTRATÉGIA ---------- */
const MAPCOLS=[['aud','Públicos'],['nivel','Níveis de consciência'],['serie','Séries / linhas'],['fn','Funções'],['dist','Distribuição'],['dest','Contratação']];
function nodesOf(col){switch(col){
 case'aud':return S.publicos.map(x=>({id:x.id,label:x.curto,sub:x.nome}));
 case'nivel':return S.niveis.map(x=>({id:x.id,label:x.id+' '+x.curto,sub:x.desc}));
 case'serie':return S.series.map(x=>({id:x.id,label:x.nome,sub:x.tipo}));
 case'fn':return S.funcoes.map(x=>({id:x.id,label:x.nome,sub:x.desc,c:x.cor}));
 case'dist':return[{id:'org',label:'Orgânico',sub:'Publicação no feed'},{id:'ads',label:'Apoia anúncio',sub:'Vira ou sustenta um criativo'}];
 default:return[{id:'dm',label:'Direct → contrato',sub:'Proposta, contrato e agenda'}]}}
const valOf=(c,col)=>col==='aud'?c.aud:col==='nivel'?c.nivel:col==='serie'?c.serie:col==='fn'?c.fn:col==='dist'?(c.ad&&c.ad.arg?'ads':'org'):'dm';
function mapSvg(){const W=1180,H=560,cw=150,gap=(W-cw*6-20)/5,sel=U.mapSel;
  const cs=live();let selSet=null;if(sel)selSet=new Set(cs.filter(c=>valOf(c,sel[0])===sel[1]).map(c=>c.id));
  const pos={};MAPCOLS.forEach(([col],ci)=>{const n=nodesOf(col),nh=48,tot=H-70,step=n.length>1?Math.min(78,(tot-nh)/(n.length-1)):0,y0=45+(tot-nh-step*(n.length-1))/2;n.forEach((nd,i)=>pos[col+':'+nd.id]={x:10+ci*(cw+gap),y:y0+i*step,nd,col})});
  let edges='';for(let ci=0;ci<5;ci++){const a=MAPCOLS[ci][0],b=MAPCOLS[ci+1][0],m={};cs.forEach(c=>{const k=valOf(c,a)+'>'+valOf(c,b);(m[k]=m[k]||[]).push(c.id)});
    Object.entries(m).forEach(([k,ids])=>{const[x,y]=k.split('>'),p1=pos[a+':'+x],p2=pos[b+':'+y];if(!p1||!p2)return;
      const on=selSet?ids.some(i=>selSet.has(i)):false,x1=p1.x+cw,y1=p1.y+24,x2=p2.x,y2=p2.y+24,mx=(x1+x2)/2;
      edges+=`<path d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}" fill="none" stroke="${on?'#884421':'#565B61'}" stroke-opacity="${selSet?(on?.85:.07):.22}" stroke-width="${(on?1.5:1)+ids.length*.9}"/>`})}
  let nodes='';Object.values(pos).forEach(({x,y,nd,col})=>{const n=cs.filter(c=>valOf(c,col)===nd.id).length,on=sel&&sel[0]===col&&sel[1]===nd.id,rel=selSet?cs.some(c=>selSet.has(c.id)&&valOf(c,col)===nd.id):true;
    nodes+=`<g class="node${on?' on':''}" tabindex="0" role="button" data-node="${col}:${nd.id}" aria-label="${esc(nd.label)}, ${n} conteúdos" opacity="${rel?1:.28}"><rect x="${x}" y="${y}" width="${cw}" height="48" rx="9" fill="${on?'#25282C':'#FFFDF9'}" stroke="${nd.c||'#D6D3CD'}" stroke-width="${nd.c?2:1}"/>
    <text x="${x+10}" y="${y+20}" font-size="12.5" font-weight="650" fill="${on?'#fff':'#242629'}">${esc(nd.label.length>21?nd.label.slice(0,20)+'…':nd.label)}</text><text x="${x+10}" y="${y+38}" font-size="11" fill="${on?'#ddd':'#565B61'}">${n} conteúdo(s)</text></g>`});
  const heads=MAPCOLS.map(([col,l],ci)=>`<text x="${10+ci*(cw+gap)}" y="24" font-size="12" font-weight="700" fill="#565B61" letter-spacing=".06em">${l.toUpperCase()}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="map" role="group" aria-label="Mapa de conexões estratégicas">${heads}${edges}${nodes}</svg>`}
function mapDetail(){const s=U.mapSel;if(!s)return `<p class="mut">Clique em qualquer nó para ver os conteúdos conectados e as ligações destacadas. Visão geral primeiro; detalhe sob demanda.</p>`;
  const[col,id]=s,nd=nodesOf(col).find(n=>n.id===id)||{label:id,sub:''},cs=live().filter(c=>valOf(c,col)===id);
  let ex='';if(col==='aud'){const p=byId('publicos',id);ex=`<p><b>Dor:</b> ${esc(p.dor)}</p><p><b>Motivação:</b> ${esc(p.motivacao)}</p>`}
  if(col==='nivel'){const n=byId('niveis',id);ex=`<p>${esc(n.desc)}</p><p><b>Precisa:</b> ${esc(n.precisa)}</p><p><b>Evitar:</b> ${esc(n.evitar)}</p>`}
  if(col==='fn'){ex=`<p>${esc(byId('funcoes',id).desc)}</p>`}if(col==='serie'){ex=`<p>${esc(byId('series',id).desc)}</p>`}
  return `<h4>${esc(nd.label)} <button class="btn sm ghost" data-act="mapclear">Limpar seleção</button></h4>${ex}<p class="mut small">${cs.length} conteúdo(s) conectado(s). Clique para abrir a ficha.</p><div class="cards">${cs.map(cardRef).join('')}</div>`}
MODS['estrategia.mapa']=[
{id:'pos',title:'Posicionamento e as quatro funções simultâneas',span:12,html:()=>`<div class="pos"><p class="big">HOPE Autodetail: proteção de pintura com critério, prova e transparência.</p><p class="mut">As quatro funções ocorrem ao mesmo tempo, na mesma semana. Elas classificam cada peça; não são posts extras. As seis séries são a linha editorial; também classificam, não somam peças.</p></div><div class="fn4">${S.funcoes.map(f=>`<div class="fnbox" style="--c:${f.cor}"><b><i>${f.sig}</i> ${f.nome}</b><span>${esc(f.desc)}</span><em>${live().filter(c=>c.fn===f.id).length} peças</em></div>`).join('')}</div>`},
{id:'mapa',title:'Mapa de conexões (clicável)',span:12,hint:'Públicos → níveis → séries → funções → orgânico/anúncio → Direct',html:()=>`<div class="mapwrap">${mapSvg()}</div><div id="mapdet" class="mapdet">${mapDetail()}</div>`},
{id:'como',title:'Como ler o mapa',span:12,html:()=>`<ul class="plain"><li><b>Linhas mais grossas:</b> mais conteúdos passam por aquela ligação.</li><li><b>Relação, não ordem:</b> a pessoa pode entrar em qualquer nível e voltar; o mapa mostra onde cada peça atua.</li><li><b>Todo nó abre registros:</b> cada conteúdo tem justificativa, dependências e vínculos na ficha.</li><li><b>Dados:</b> ligações vêm das fichas (sem cópia). Alterou público, nível, série, função ou anúncio na ficha, o mapa muda.</li></ul>`}];
MODS['estrategia.publicos']=[{id:'pub',title:'Quatro públicos prioritários',span:12,html:()=>`<div class="cols2">${S.publicos.map(p=>{const cs=live().filter(c=>c.aud===p.id),lv=S.niveis.map(n=>[n.id,cs.filter(c=>c.nivel===n.id).length]).filter(x=>x[1]);
 return `<article class="card"><h4>${p.id} · ${esc(p.nome)}</h4><p><b>Dor:</b> ${esc(p.dor)}</p><p><b>Motivação:</b> ${esc(p.motivacao)}</p><p><b>Sinais no Direct:</b> ${esc(p.sinais)}</p><p class="note"><b>Segmentação:</b> ${esc(p.nao_e)}</p><p class="mut small">${cs.length} conteúdos como público primário · níveis: ${lv.map(x=>x[0]+' ('+x[1]+')').join(', ')||'—'}</p><div class="cards">${cs.map(cardRef).join('')}</div></article>`}).join('')}</div>`}];
MODS['estrategia.jornada']=[
{id:'niv',title:'Cinco níveis de consciência e o que cada um significa',span:12,html:()=>`<div class="steps">${S.niveis.map(n=>`<div class="step"><b>${n.id} · ${esc(n.nome)}</b><small>Etapa da jornada: ${esc(n.jornada)}</small><p>${esc(n.desc)}</p><p><b>Precisa:</b> ${esc(n.precisa)}</p><p><b>Evitar:</b> ${esc(n.evitar)}</p><p class="mut small">${live().filter(c=>c.nivel===n.id).length} conteúdos</p></div>`).join('')}</div>`},
{id:'nl',title:'Caminhos não lineares',span:12,html:()=>`<ul class="plain"><li><b>Indicação:</b> quem chega por um amigo pode entrar direto em N4 ou N5 sem ter visto nada de N1.</li><li><b>Volta:</b> quem comparou orçamentos (N4) pode voltar a N3 para entender melhor “o que o PPF não faz”.</li><li><b>Salto por Story:</b> uma enquete (N2) pode levar ao Direct sem passar por conteúdo longo.</li><li><b>Cada peça trabalha um nível principal.</b> Por isso os níveis não são fases do calendário: todas as semanas têm peças de níveis diferentes.</li></ul>
 <table class="tbl"><thead><tr><th>Nível</th>${S.series.map(s=>`<th>${esc(s.nome)}</th>`).join('')}</tr></thead><tbody>${S.niveis.map(n=>`<tr><th>${n.id} ${esc(n.curto)}</th>${S.series.map(s=>`<td>${live().filter(c=>c.nivel===n.id&&c.serie===s.id).map(c=>lnk(c.id)).join(' ')||'<span class="mut">·</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`}];
MODS['estrategia.matriz']=[{id:'mx',title:'Matriz público × mensagem (por função)',span:12,html:()=>`<table class="tbl mx"><thead><tr><th>Público</th>${S.funcoes.map(f=>`<th>${chipFn(f.id)}</th>`).join('')}</tr></thead><tbody>${S.publicos.map(p=>`<tr><th>${p.id} ${esc(p.curto)}</th>${S.funcoes.map(f=>`<td><p>${esc((S.matriz[p.id]||{})[f.id]||'')}</p><div>${live().filter(c=>c.aud===p.id&&c.fn===f.id).map(c=>lnk(c.id)).join(' ')}</div></td>`).join('')}</tr>`).join('')}</tbody></table><p class="mut small">Cada célula mostra a mensagem do público naquela função e as peças que a entregam (público primário e função principal).</p>`}];
MODS['estrategia.series']=[{id:'arv',title:'Árvore de séries e vínculos por conteúdo',span:12,html:()=>`<div class="tree">${S.series.map(s=>{const cs=live().filter(c=>c.serie===s.id);return `<details open><summary><b>${esc(s.nome)}</b> <span class="mut">${esc(s.tipo)} · ${cs.length}</span></summary><p class="mut small">${esc(s.desc)}</p>${cs.map(c=>`<div class="leaf" style="--c:${FMT(c.fmt).cor}"><button class="ref" data-open="${c.id}"><b>${c.id}</b> ${esc(c.titulo)}</button> ${chipFmt(c.fmt)} ${chipFn(c.fn)} <span class="mut small">${fmtD(c.date)}</span><div class="links small">${(c.recom||[]).length?'complementa: '+c.recom.map(i=>lnk(i)).join(', '):''}${(c.prereq||[]).length?' · pré-requisito: '+c.prereq.map(i=>lnk(i)).join(', '):''}${storiesOf(c.id).length?' · Stories: '+storiesOf(c.id).map(x=>lnk(x.id)).join(', '):''}${c.ad&&c.ad.arg?' · anúncio: '+lnk(c.ad.arg):''}</div></div>`).join('')}</details>`}).join('')}</div>`}];
MODS['estrategia.exemplo']=[
{id:'ex',title:'Exemplo completo: o tema “Carro novo” em quatro peças',span:12,html:()=>{const ex=S.exemplo;return `<div class="ex4">${ex.pecas.map((p,i)=>{const isCR=/^CR/.test(p.ref),c=isCR?null:C(p.ref),ad=S.ads.find(a=>a.id==='AR1');
 return `<article class="card ex" ${c?`style="--c:${FMT(c.fmt).cor}"`:''}><small>${i+1}. ${esc(p.papel)}</small>${c?`<h4>${lnk(c.id,c.id+' · '+c.titulo)}</h4>${chipFmt(c.fmt)} ${chipFn(c.fn)}<p>${esc(c.msg)}</p><p class="mut small"><b>Nível:</b> ${c.nivel} · <b>CTA:</b> ${esc(c.cta)}</p>`:`<h4>CR-01 · Criativo de “${esc(ad.nome)}”</h4><span class="chip fn" style="--c:#884421"><i>V</i>Converter</span><p>${esc(ad.argumento)}</p><p class="mut small"><b>Gancho:</b> ${esc(ad.gancho)} · <b>CTA:</b> ${esc(ad.cta)}</p>`}<p class="why"><b>Por que existe:</b> ${esc(p.por)}</p></article>`}).join('')}</div>`}},
{id:'dif',title:'Por que as quatro peças são diferentes',span:7,html:()=>`<table class="tbl"><thead><tr><th></th><th>Motion educativo</th><th>Arte de desejo</th><th>Reel de prova</th><th>Anúncio</th></tr></thead><tbody>
<tr><th>Pergunta que responde</th><td>O que é PPF?</td><td>Por que eu cuidaria disso?</td><td>Essa gente sabe fazer?</td><td>Como peço?</td></tr>
<tr><th>Nível</th><td>N1</td><td>N2</td><td>N2 e N3</td><td>N2 a N4</td></tr>
<tr><th>Prova</th><td>Definição</td><td>Imagem do acabamento</td><td>Pessoa e carro reais</td><td>A mesma prova em corte curto</td></tr>
<tr><th>CTA</th><td>Salvar</td><td>Salvar ou Direct</td><td>Direct</td><td>Direct com modelo e ano</td></tr>
<tr><th>Vida útil</th><td>Referência permanente</td><td>Impacto curto</td><td>Reaproveitável</td><td>Enquanto o teste durar</td></tr>
<tr><th>Medida</th><td>Salvamentos</td><td>Alcance</td><td>Respostas ao Reel</td><td>Conversa qualificada</td></tr></tbody></table>`},
{id:'rel',title:'Stories, Destaque e Direct do tema',span:5,html:()=>`<p><b>Stories:</b> ${storiesOf('C08').concat(storiesOf('C01')).map(s=>lnk(s.id)+' ('+s.tipo+')').join(', ')||'—'}</p><p><b>Destaque:</b> ${lnk('DT2','Carro novo')} reúne C08, C13, C15.</p><p><b>Direct:</b> ${lnk('DM-01','Boas-vindas e qualificação')} recebe o contato; ${lnk('DM-02','Mapa Frontal × Full')} responde à dúvida de cobertura.</p><p class="mut small">O criativo CR-01 <b>nasce de uma publicação</b> (C08, editada para mídia). O criativo de AR2 é <b>específico para mídia</b>.</p>`}];
MODS['estrategia.stories']=[
{id:'st',title:'Stories complementares (não contam como posts principais)',span:12,html:()=>`<table class="tbl"><thead><tr><th>ID</th><th>Data</th><th>Tipo</th><th>Texto</th><th>Propósito</th><th>Aprofunda</th><th>Destaque</th><th>Direct</th></tr></thead><tbody>${S.stories.map(s=>`<tr><td><button class="ref" data-open="${s.id}">${s.id}</button></td><td>${fmtD(s.date)}</td><td>${esc(s.tipo)}</td><td>${esc(s.texto)}</td><td>${esc(s.proposito)}</td><td>${s.aprofunda?lnk(s.aprofunda):'—'}</td><td>${esc(s.destaque)}</td><td>${s.direct&&s.direct!=='—'?lnk(s.direct):'—'}</td></tr>`).join('')}</tbody></table>`},
{id:'dt',title:'Destaques',span:5,html:()=>S.destaques.map(d=>`<div class="row"><b>${esc(d.nome)}</b> <span class="mut small">${esc(d.desc)}</span><div>${d.pecas.map(i=>lnk(i)).join(' ')}</div></div>`).join('')},
{id:'kit',title:'Materiais enviados no Direct',span:7,html:()=>S.kit.map(k=>`<div class="row"><button class="ref" data-open="${k.id}"><b>${k.id}</b> ${esc(k.nome)}</button><div class="mut small">${esc(k.quando)}</div><div class="small">${esc(k.conteudo)}</div><div class="small">Base: ${lnk(k.peca)}</div></div>`).join('')}];
