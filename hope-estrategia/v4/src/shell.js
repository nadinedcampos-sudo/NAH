/* ===== estrutura: páginas, navegação, tema, render ===== */
const IC={central:'M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10',estrategia:'M12 3v5M12 8H5v5M12 8h7v5M5 13v3a2 2 0 002 2h0M19 13v3a2 2 0 01-2 2h0M12 8v10',editorial:'M4 6h16M4 10h16M4 14h10M4 18h7',studio:'M4 5h16v14H4zM9 9l6 3-6 3z',publicidade:'M4 14V10l12-5v14L4 14zM16 8c2 1 3 2.5 3 4s-1 3-3 4M7 14l1 5h3l-1-5',comercial:'M4 19V9M10 19V5M16 19v-7M22 19H2',resultados:'M4 19l5-6 4 3 7-9',biblioteca:'M5 4h4v16H5zM11 4h4v16h-4zM17 6l3 1-3 13-3-1z',config:'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2l-1-2-3 1 .5 2L6 8.5 4 8l-1 3 2 1v2l-2 1 1 3 2-.5L7.5 19l-.5 2 3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3-2-1z'};
const PAGES=[
 {id:'central',nome:'Central Executiva',desc:'O que importa hoje, o que fazer e como a campanha está andando.'},
 {id:'estrategia',nome:'Estratégia',desc:'Como posicionamento, públicos, mensagens, conteúdos e anúncios se conectam.',tabs:[['mapa','Visão integrada'],['hier','Hierarquia'],['fluxo','Fluxos'],['jornada','Jornada do cliente'],['msg','Públicos e mensagens'],['alav','Alavancas de aquisição'],['obj','Objeções e respostas'],['explorar','Explorar em mapas'],['dash','Painel estratégico']]},
 {id:'editorial',nome:'Editorial',desc:'Calendário, frentes simultâneas, cronograma e dependências.',tabs:[['cal','Calendário'],['frentes','Frentes e cronograma'],['dep','Dependências e prioridades'],['perfil','Perfil do Instagram']]},
 {id:'studio',nome:'Studio Criativo',desc:'Galeria de conteúdos, fichas de produção e sessões de gravação.',tabs:[['conteudos','Conteúdos'],['painel','Painel de produção'],['sessoes','Sessões de gravação']]},
 {id:'publicidade',nome:'Publicidade',desc:'Argumentos, estrutura de campanha, verba (cenário) e critérios de decisão.',tabs:[['painel','Anúncios'],['verba','Verba'],['estrutura','Estrutura e critérios'],['teste','Protocolo de teste e decisão']]},
 {id:'comercial',nome:'Comercial',desc:'Do interesse no Instagram ao contrato e à agenda de instalação.',tabs:[['painel','Painel comercial'],['contatos','Contatos e propostas'],['contratos','Contratos e agenda'],['atend','Atendimento']]},
 {id:'resultados',nome:'Resultados',desc:'Somente dados digitados por você. Nada é simulado.'},
 {id:'biblioteca',nome:'Biblioteca',desc:'Pendências, divergências, fontes, referências e imagens.',tabs:[['pend','Pendências'],['diverg','Divergências e fontes'],['refs','Referências'],['imgs','Imagens e logotipo']]},
 {id:'config',nome:'Configurações',desc:'Estúdio de estilos, páginas e menu, backup e dados.',tabs:[['aparencia','Estúdio de estilos'],['estrutura','Páginas e menu'],['dados','Dados e backup']]}];
const orderedPages=all=>{const o=S.ui.order;let l=PAGES.slice();if(!all)l=l.filter(p=>!(S.ui.hiddenPages||[]).includes(p.id)||p.id==='config');if(o)l.sort((a,b)=>(o.indexOf(a.id)<0?99:o.indexOf(a.id))-(o.indexOf(b.id)<0?99:o.indexOf(b.id)));return l};
const pg=id=>PAGES.find(p=>p.id===id)||PAGES[0];
const pgName=p=>S.ui.labels[p.id]||p.nome;
const tabName=(p,t)=>S.ui.labels[p.id+'.'+t[0]]||t[1];
const curPage=()=>pg(U.page);
const visTabs=p=>p.tabs?p.tabs.filter(t=>!((S.ui.hiddenTabs||{})[p.id]||[]).includes(t[0])):[];
const curTab=()=>{const p=curPage();if(!p.tabs)return'';const v=visTabs(p);return U.tab[p.id]&&v.some(t=>t[0]===U.tab[p.id])?U.tab[p.id]:(v[0]||p.tabs[0])[0]};
const curKey=()=>U.page+'.'+curTab();
function go(page,tab,extra){U.page=page;if(tab)U.tab[page]=fixTab(page,tab);U.sel=null;U.drill=null;if(extra)Object.assign(U,extra);render();const m=$('#main');if(m)m.scrollTop=0}
function setHash(){const h='#'+U.page+(curTab()?'/'+curTab():'')+(U.sel?'?c='+U.sel:'');if(location.hash!==h)history.replaceState(null,'',h)}
function parseHash(){const m=location.hash.match(/^#([a-z]+)(?:\/([a-z]+))?(?:\?c=([\w-]+))?/);if(!m)return;if(PAGES.some(p=>p.id===m[1])){U.page=m[1];if(m[2])U.tab[m[1]]=fixTab(m[1],m[2])}if(m[3]&&S&&byId('contents',m[3]).id)U.sel=m[3]}

/* ===== tema ===== */
/* ===== peças da tela ===== */
function logoHtml(){return S.ui.logo?`<img class="logo" src="${S.ui.logo}" alt="Logotipo HOPE Autodetail">`:`<span class="logo mark" aria-label="Logotipo provisório"><b>H</b></span>`}
function sidebar(){const pend=pendReal().length;return `<nav class="side" aria-label="Ambientes"><div class="brand">${logoHtml()}<div><b>HOPE Autodetail</b><small>Central · v4</small></div></div>
 <ul>${orderedPages().map(p=>`<li><button class="nv${U.page===p.id?' on':''}" data-nav="${p.id}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[S.ui.icons[p.id]]||IC[p.id]}"/></svg><span>${esc(pgName(p))}</span>${p.id==='biblioteca'&&pend?`<em title="Pendências que bloqueiam conteúdos">${pend}</em>`:''}</button></li>`).join('')}</ul>
 <div class="sidefoot"><p>Dados somente neste navegador. Nada é publicado, nenhum anúncio é ativado e nenhum gasto é autorizado por esta central.</p></div></nav>`}
function topbar(){const p=curPage();return `<header class="top"><div class="ttl"><h1>${esc(pgName(p))}</h1><p>${esc(p.desc)}</p></div>
 <div class="tools"><label class="gs"><span class="sr">Buscar</span><input type="search" id="gsearch" placeholder="Buscar conteúdo ou dor" value="${esc(U.filters.q||'')}"></label>
 <button class="btn ghost ic" data-act="undo" ${UNDO.length?'':'disabled'} title="Desfazer (Ctrl+Z)">↶</button><button class="btn ghost ic" data-act="redo" ${REDO.length?'':'disabled'} title="Refazer (Ctrl+Y)">↷</button>
 <div class="seg" role="group" aria-label="Modo"><button class="${U.mode==='trabalho'?'on':''}" data-act="modetrab">Trabalhar</button><button class="${U.mode==='personalizar'?'on':''}" data-act="modepers">Personalizar</button></div>
 <span class="saved" id="savedst">${SAVEERR?'⚠ não salvo':'✔ salvo'}</span></div></header>`}
function tabsBar(){const p=curPage();if(!p.tabs)return'';return `<div class="tabs" role="tablist">${visTabs(p).map(t=>`<button role="tab" class="${curTab()===t[0]?'on':''}" data-tab="${t[0]}" aria-selected="${curTab()===t[0]}">${esc(tabName(p,t))}</button>`).join('')}</div>`}
/* ===== render ===== */
function render(){
  const main=$('#main'),work=$('.work .wbody'),ms=main?main.scrollTop:0,ws=work?work.scrollTop:0,fo=document.activeElement;
  const fkey=fo&&(fo.id||fo.dataset&&(fo.dataset.b||fo.dataset.flt||fo.dataset.gf));const fsel=fo&&fo.selectionStart!=null?[fo.selectionStart,fo.selectionEnd]:null;
  applyTheme();
  let content;try{content=recolor(PAGE_RENDER[U.page]?PAGE_RENDER[U.page]():modsHtml(curKey()))}catch(e){content=`<p class="warnt">Esta tela encontrou um erro: ${esc(e.message)}</p>`;console.error(e)}
  $('#app').innerHTML=`<div class="app" data-mode="${U.mode}" data-insp="${U.mode==='personalizar'&&U.insp?1:0}">${sidebar()}<main id="main" tabindex="-1" data-pg="${U.page}" data-key="${curKey()}">${topbar()}${tabsBar()}${orientHtml()}${persBanner()}<div class="page" data-page="${U.page}">${content}</div></main>${U.mode==='trabalho'&&U.drill?drillPanel():''}${inspector()}${U.sel?workspace():''}</div>`;
  const m2=$('#main');if(m2)m2.scrollTop=ms;const w2=$('.work .wbody');if(w2&&work)w2.scrollTop=ws;
  if(fkey){const el=[...document.querySelectorAll('[id],[data-b],[data-flt],[data-gf]')].find(e=>(e.id||e.dataset.b||e.dataset.flt||e.dataset.gf)===fkey&&/INPUT|TEXTAREA|SELECT/.test(e.tagName));if(el){el.focus();if(fsel&&el.setSelectionRange)try{el.setSelectionRange(fsel[0],fsel[1])}catch(_){}}}
  hydrateMedia();setHash();const sv=$('#savedst');if(sv&&SAVEERR)sv.title=SAVEERR}
function hydrateMedia(){$$('img[data-mid]').forEach(async el=>{const u=await MEDIA.url(el.dataset.mid);if(u)el.src=u;else el.classList.add('nomedia')})}
const PAGE_RENDER={};
