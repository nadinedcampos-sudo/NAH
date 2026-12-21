/* ===== regras de estilo por escopo, inspetor contextual único e blocos próprios ===== */
/* alvos que podem ser estilizados; "in" é o seletor relativo dentro do bloco ou da página */
const TG={
 modulo:{n:'Bloco',in:'',sc:'mtpg'},
 titulo:{n:'Título do bloco',in:'header>h3',sc:'mtpg'},
 texto:{n:'Textos corridos',in:'.mbody p,.mbody li,.modnote',sc:'mtpg'},
 botao:{n:'Botões',in:'.btn',sc:'mtpg'},
 cartao:{n:'Cartões de conteúdo',in:'.ccard,.gcard,.mini,.pit,.swp,.sessao,.pf,.gref',sc:'mtpg'},
 indicador:{n:'Indicadores',in:'.k,.kpis>div,.f6s,.kcard.ct,.kpi',sc:'kmtpg'},
 chip:{n:'Etiquetas',in:'.chip',sc:'mtpg'},
 tabela:{n:'Tabelas e listas',in:'table,.declist,.plain',sc:'mtpg'},
 grafico:{n:'Gráficos',in:'.bars,.stack,svg',sc:'mtpg'},
 aba:{n:'Abas',in:'.tabs button',sc:'pg',abs:true},
 menu:{n:'Navegação superior',abs:'.topnav',sc:'g'},
 menuitem:{n:'Itens do menu',abs:'.topnav .nv',sc:'g'},
 fundo:{n:'Fundo da página',abs:'main#main',sc:'tpg'}};
const SCN={k:'Somente este indicador',m:'Somente este bloco',t:'Todos os blocos desta aba',p:'Todas as abas desta página',g:'Toda a plataforma'};
const hex2rgb=h=>{h=String(h||'').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');if(h.length!==6)return null;const n=parseInt(h,16);return isNaN(n)?null:[(n>>16)&255,(n>>8)&255,n&255]};
const rgba=(h,op)=>{const c=hex2rgb(h);if(!c)return h;const a=op==null||op===''?1:Math.max(0,Math.min(100,+op))/100;return a>=1?h:`rgba(${c[0]},${c[1]},${c[2]},${a})`};
function ruleSel(r){const t=TG[r.target];if(!t)return'';const sc=r.scope||'g';
  if(r.target==='menu'||r.target==='menuitem')return t.abs;
  if(r.target==='fundo')return sc==='g'?'main#main':sc[0]==='p'?`main#main[data-pg="${sc.slice(2)}"]`:`main#main[data-key="${sc.slice(2)}"]`;
  let pre='main#main ';if(sc[0]==='p')pre=`main#main[data-pg="${sc.slice(2)}"] `;else if(sc[0]==='t')pre=`main#main[data-key="${sc.slice(2)}"] `;
  if(r.target==='aba')return pre+t.in;
  if(sc[0]==='k'){const[k,m,x]=sc.slice(2).split('|');return `main#main[data-key="${k}"] .mod[data-mod="${m}"] [data-ki="${x}"]`}
  if(sc[0]==='m'){const[k,m]=sc.slice(2).split('|');const mod=`main#main[data-key="${k}"] .mod[data-mod="${m}"]`;return r.target==='modulo'?mod:t.in.split(',').map(s=>mod+' '+s.trim()).join(',')}
  return r.target==='modulo'?pre+'.mod':t.in.split(',').map(s=>pre+'.page '+s.trim()).join(',')}
function ruleCss(p,target){const o=[],add=(k,v)=>o.push(k+':'+v+'!important'),px=v=>v+'px';
  if(p.bgt==='solid'&&p.c1)add('background',rgba(p.c1,p.op));
  else if(p.bgt==='grad'&&p.c1){const cs=[p.c1,p.c2||p.c1].concat(p.c3?[p.c3]:[]).map(c=>rgba(c,p.op)).join(',');add('background',p.gt==='radial'?`radial-gradient(circle at ${p.gp||'center'},${cs})`:`linear-gradient(${p.ang==null||p.ang===''?135:p.ang}deg,${cs})`)}
  else if(p.bgt==='img'&&p.img)add('background',`url(${p.img}) center/cover no-repeat`);
  if(p.color)add('color',p.color);if(p.ff)add('font-family',FONTS[p.ff]||p.ff);if(p.fs!=null&&p.fs!=='')add('font-size',px(p.fs));if(p.fw)add('font-weight',p.fw);if(p.ls!=null&&p.ls!=='')add('letter-spacing',px(p.ls));if(p.ta)add('text-align',p.ta);if(p.tt)add('text-transform',p.tt);
  if(p.bw!=null&&p.bw!==''){add('border',`${p.bw}px ${p.bs||'solid'} ${p.bc||'currentColor'}`)}else if(p.bc)add('border-color',p.bc);
  if(p.r!=null&&p.r!=='')add('border-radius',px(p.r));if(p.shadow)add('box-shadow',SHADOWS[p.shadow]||p.shadow);
  if(p.pad!=null&&p.pad!=='')add('padding',px(p.pad));if(p.mg!=null&&p.mg!=='')add('margin',px(p.mg));
  if(p.w!=null&&p.w!=='')add('width',px(p.w));if(p.h!=null&&p.h!=='')add(target==='modulo'||target==='fundo'?'min-height':'height',px(p.h));
  if(p.opacity!=null&&p.opacity!=='')add('opacity',p.opacity/100);if(p.hid)add('display','none');if(p.sw!=null&&p.sw!=='')add('stroke-width',p.sw);if(p.stk)add('stroke',p.stk);return o.join(';')}
function applyRules(){let st=document.getElementById('userRules');if(!st){st=document.createElement('style');st.id='userRules';document.head.appendChild(st)}
  const ord={g:0,p:1,t:2,m:3,k:4},rs=((S.ui&&S.ui.rules)||[]).slice().sort((a,b)=>ord[(a.scope||'g')[0]]-ord[(b.scope||'g')[0]]);
  const HV={lift:'transform:translateY(-3px)!important;box-shadow:0 12px 26px #0003!important',glow:'box-shadow:0 0 0 2px #C5A575,0 8px 24px #c5a57566!important',zoom:'transform:scale(1.025)!important',dim:'filter:brightness(.85)!important'};
  st.textContent=rs.map(r=>{const s=ruleSel(r),p=r.p||{},c=ruleCss(p,r.target);let x=s&&c?`${s}{${c}}`:'';if(s&&p.hv&&HV[p.hv])x+=`\n${s}{transition:all ${p.tr||180}ms ease!important}\n${s}:hover{${HV[p.hv]}}`;else if(s&&p.tr!=null&&p.tr!=='')x+=`\n${s}{transition:all ${p.tr}ms ease!important}`;return x}).join('\n');applySel()}
function applySel(){let st=document.getElementById('selHl');if(!st){st=document.createElement('style');st.id='selHl';document.head.appendChild(st)}
  const i=U.insp;st.textContent=(U.mode==='personalizar'&&i&&i.kind==='el')?`${ruleSel({target:i.target,scope:scopeOf(i)})}{outline:2px dashed var(--gold)!important;outline-offset:2px!important}`:''}
/* ---- escopo da seleção ---- */
function scopeOf(i){if(!i||i.kind!=='el')return'g';const t=TG[i.target];let sc=i.sc||(i.m?'m':'t');if(!t.sc.includes(sc))sc=t.sc[0];
  if(sc==='k'&&(i.ki==null||!i.m))sc='m';if(sc==='g')return'g';if(sc==='p')return'p:'+U.page;if(sc==='t')return't:'+(i.key||curKey());return sc==='k'?'k:'+i.key+'|'+i.m+'|'+i.ki:'m:'+i.key+'|'+i.m}
const findRule=(scope,target,mk)=>{S.ui.rules=S.ui.rules||[];let r=S.ui.rules.find(x=>x.scope===scope&&x.target===target);if(!r&&mk){r={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),scope,target,p:{}};S.ui.rules.push(r)}return r};
const rpv=p=>{const i=U.insp;if(!i||i.kind!=='el')return'';const r=findRule(scopeOf(i),i.target);return r&&r.p[p]!=null?r.p[p]:''};
/* ---- edição ao vivo: um gesto vira um único passo de desfazer ---- */
let GEST=null,SVT=null;
function liveEdit(fn,msg){if(!GEST){UNDO.push(JSON.stringify(S));if(UNDO.length>60)UNDO.shift();REDO=[];S.ui.hist.unshift({t:nowStamp(),ui:JSON.stringify(Object.assign({},S.ui,{hist:[]})),m:msg||'Ajuste visual'});S.ui.hist.length=Math.min(S.ui.hist.length,12);S.log.unshift({t:nowStamp(),m:msg||'Ajuste visual'})}
  clearTimeout(GEST);GEST=setTimeout(()=>{GEST=null},900);fn();clearTimeout(SVT);SVT=setTimeout(()=>{save();const sv=$('#savedst');if(sv)sv.textContent=SAVEERR?'⚠ não salvo':'✔ salvo';undoBtns()},200)}
function undoBtns(){$$('[data-act=undo]').forEach(b=>b.disabled=!UNDO.length);$$('[data-act=redo]').forEach(b=>b.disabled=!REDO.length)}
function setRP(p,v){const i=U.insp;if(!i||i.kind!=='el')return;const scope=scopeOf(i);liveEdit(()=>{const r=findRule(scope,i.target,true);if(v===''||v==null||v===false)delete r.p[p];else r.p[p]=v;if(!Object.keys(r.p).length)S.ui.rules=S.ui.rules.filter(x=>x!==r)},'Estilo de '+TG[i.target].n.toLowerCase());applyRules()}
const NUMTV=['r','bw','gap','pad','base','h1s','sideW','kw'];
function setTV(p,v){liveEdit(()=>{S.ui.theme=S.ui.theme||defaultTheme();S.ui.theme.ov=S.ui.theme.ov||{};if(v===''||v==null)delete S.ui.theme.ov[p];else S.ui.theme.ov[p]=NUMTV.includes(p)?+v:v;if(p==='gap'||p==='pad'){S.ui.theme.ov.dens=undefined;delete S.ui.theme.ov.dens}},'Aparência da plataforma');applyTheme()}
const RECOLK=['blue','green','brown','purple','gold','mut','ink'];
/* ---- campos do inspetor ---- */
const tvv=k=>THEMEV[k];
function cw(label,bind,val,fb){const ok=/^#[0-9a-f]{6}$/i.test(val||'')?String(val).toUpperCase():'',base=ok||(/^#[0-9a-f]{6}$/i.test(fb||'')?fb:'#888888'),c=hex2rgb(base);
  return `<div class="cw" data-cw="${bind}"><span class="cwl">${label}</span><div class="cwr"><input type="color" data-cwi="pick" value="${base}" aria-label="${esc(label)}: seletor de cor"><input class="hex" data-cwi="hex" value="${ok}" placeholder="padrão" maxlength="7" aria-label="${esc(label)}: HEX"><span class="rgb">${['r','g','b'].map((k,j)=>`<input type="number" min="0" max="255" data-cwi="${k}" value="${ok?c[j]:''}" placeholder="${k.toUpperCase()}" aria-label="${esc(label)}: ${k.toUpperCase()}">`).join('')}</span><button class="btn sm ghost" data-cwclear title="Voltar ao padrão" aria-label="Limpar ${esc(label)}">×</button></div></div>`}
const rNum=(label,p,o={})=>`<label class="fld w${o.w||6}"><span>${label}</span><input type="number" data-rp="${p}" min="${o.min??0}" max="${o.max??400}" step="${o.step||1}" value="${esc(rpv(p))}" placeholder="padrão"></label>`;
const rSel=(label,p,opts,w)=>{const v=rpv(p);return `<label class="fld w${w||6}"><span>${label}</span><select data-rp="${p}"><option value="">Padrão</option>${opts.map(([a,b])=>`<option value="${a}"${String(v)===String(a)?' selected':''}>${b}</option>`).join('')}</select></label>`};
const tvNum=(label,k,o={})=>`<label class="fld w${o.w||6}"><span>${label}</span><input type="number" data-tv="${k}" min="${o.min??0}" max="${o.max??60}" step="${o.step||1}" value="${esc(tvv(k))}"></label>`;
const tvSel=(label,k,opts,w)=>`<label class="fld w${w||6}"><span>${label}</span><select data-tv="${k}">${opts.map(([a,b])=>`<option value="${a}"${String(tvv(k))===String(a)?' selected':''}>${b}</option>`).join('')}</select></label>`;
const FONTOPTS=Object.entries(FONTNAME);
const PALN={bg:'Fundo da página',paper:'Painéis',card:'Cartões',ink:'Texto principal',mut:'Texto secundário',line:'Linhas',gold:'Destaque dourado',brown:'Terracota',teal:'Petróleo',red:'Alerta',link:'Links internos',blue:'Azul',green:'Verde',purple:'Roxo',dark:'Faixas escuras',sideBg:'Fundo do menu',sideInk:'Texto do menu'};
function platForm(){const cur=(S.ui.theme||{}).base||'executivo';
  return `<div class="form">${fld('Estilo base',`<select data-sbase>${STYORDER.map(k=>`<option value="${k}"${cur===k?' selected':''}>${STY[k].nome}</option>`).join('')}</select>`,12)}
  <h5 class="w12">Cores</h5>${Object.entries(PALN).map(([k,l])=>`<div class="w12">${cw(l,'tv:'+k,(S.ui.theme.ov||{})[k]&&/^#/.test((S.ui.theme.ov||{})[k])?S.ui.theme.ov[k]:'',/^#/.test(tvv(k))?tvv(k):'#888888')}</div>`).join('')}
  <h5 class="w12">Tipografia</h5>${tvSel('Fonte dos títulos','ft',FONTOPTS)}${tvSel('Fonte do texto','fx',FONTOPTS)}${tvNum('Tamanho base (px)','base',{min:12,max:18,step:.5,w:4})}${tvNum('Títulos da página (rem)','h1s',{min:1.2,max:3.4,step:.1,w:4})}${tvSel('Caixa dos rótulos','lbl',[['none','Normal'],['uppercase','MAIÚSCULAS']],4)}${tvNum('Peso dos títulos','kw',{min:400,max:900,step:100,w:6})}${tvNum('Espaçamento entre letras','ls',{min:-2,max:6,step:.01,w:6})}
  <h5 class="w12">Superfícies</h5>${tvNum('Arredondamento (px)','r',{max:40,w:4})}${tvNum('Espessura da borda (px)','bw',{max:6,w:4})}${tvSel('Sombra','shadow',Object.keys(SHADOWS).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),4)}${tvSel('Superfície dos painéis','surf',[['sheet','Superfície única'],['outline','Contorno'],['flat','Chapado'],['raised','Elevado'],['glow','Brilho'],['tile','Filete colorido'],['bento','Ladrilhos coloridos']],6)}${tvSel('Estilo das abas','tabs',[['under','Sublinhado'],['line','Filete'],['pill','Cápsula'],['box','Caixa']],6)}
  <h5 class="w12">Composição</h5>${tvNum('Espaço entre blocos (px)','gap',{max:48,w:4})}${tvNum('Respiro interno (px)','pad',{max:48,w:4})}${tvNum('Largura do menu (px)','sideW',{min:180,max:300,w:4})}${tvSel('Menu lateral','side',[['dark','Escuro'],['light','Claro'],['ghost','Sem caixa'],['float','Flutuante']],6)}</div>`}
/* ---- inspetor ---- */
const ICOUNT=()=>Object.keys(IC);
function inspector(){const i=U.insp;if(U.mode!=='personalizar'||!i)return'';const tab=U.itab||'estilo';
  let title,sub,tabs;
  if(i.kind==='plat'){title='Plataforma inteira';sub='Vale para todas as páginas';tabs=['estilo','conteudo']}
  else{const t=TG[i.target];title=t.n+(i.target==='modulo'||i.target==='titulo'?(i.m?': '+esc(mTitleOf(i)):''):'');sub=i.m?'Bloco selecionado nesta aba':'Selecionado';tabs=['estilo','conteudo','posicao']}
  let body='';
  if(i.kind==='plat')body=tab==='estilo'?platForm():platContent();
  else{const sc=TG[i.target].sc,cur=(i.sc&&sc.includes(i.sc)?i.sc:i.m&&sc.includes('m')?'m':sc[0]);
    const nAff=(()=>{try{return document.querySelectorAll(ruleSel({target:i.target,scope:scopeOf(i)})).length}catch(e){return 0}})();const aff=`<p class="mut small w12 affn">Afeta <b>${nAff}</b> elemento(s) agora. Eles aparecem com contorno tracejado antes de qualquer ajuste.</p><div class="w12 btns"><button class="btn sm" data-act="cpstyle">Copiar estilo</button><button class="btn sm" data-act="pastestyle"${U.cpStyle?'':' disabled'}>Colar estilo${U.cpStyle?'':' (nada copiado)'}</button></div>`;const scSel=sc.length>1?fld('Aplicar a',`<select data-iscope>${sc.split('').map(s=>`<option value="${s}"${cur===s?' selected':''}>${SCN[s]}</option>`).join('')}</select>`,12):'';
    body=`<div class="form">${scSel}${aff}</div>`+(tab==='estilo'?elStyle(i):tab==='conteudo'?elContent(i):elPos(i))}
  return `<aside class="drawer insp" aria-label="Inspetor"><div class="dhead"><div><small>${esc(sub)}</small><h3>${title}</h3></div><button class="btn sm" data-act="closeinsp" title="Voltar para a plataforma">Plataforma</button></div>
  <div class="itabs" role="tablist">${tabs.map(x=>`<button role="tab" class="${tab===x?'on':''}" data-itab="${x}">${{estilo:'Estilo',conteudo:'Conteúdo',posicao:'Posição'}[x]}</button>`).join('')}</div>
  <div class="dbody insbody">${body}</div><div class="dfoot">${i.kind==='plat'?'<button class="btn sm" data-act="resetstyle">Restaurar estilo da plataforma</button>':'<button class="btn sm" data-act="resetel">Restaurar este elemento</button>'}<span class="mut small">Alterações aplicadas e salvas na hora</span></div></aside>`}
function mTitleOf(i){const m=modsOf(i.key).find(x=>x.id===i.m);return m?mTitle(i.key,m):''}
function elStyle(i){const t=i.target,txt=!['grafico','fundo'].includes(t),bgt=rpv('bgt');
  return `<div class="form"><h5 class="w12">Fundo</h5>${rSel('Tipo de fundo','bgt',[['solid','Cor sólida'],['grad','Degradê'],['img','Imagem']],6)}${rNum('Opacidade (%)','op',{max:100,w:6})}
  ${bgt==='solid'||bgt==='grad'?`<div class="w12">${cw('Cor 1','rp:c1',rpv('c1'),'#FFFFFF')}</div>`:''}${bgt==='grad'?`<div class="w12">${cw('Cor 2','rp:c2',rpv('c2'),'#CCCCCC')}</div>${rNum('Ângulo (graus)','ang',{max:360,w:6})}`:''}
  ${bgt==='img'?`<div class="w12"><label class="btn sm">Enviar imagem de fundo<input type="file" accept="image/*" id="rpimg" hidden></label>${rpv('img')?' <span class="chip ok">imagem aplicada</span>':''}<p class="mut small">Até 400 KB; fica salva no navegador e no backup.</p></div>`:''}
  ${txt?`<h5 class="w12">Texto</h5><div class="w12">${cw('Cor do texto','rp:color',rpv('color'),THEMEV.ink)}</div>${rSel('Fonte','ff',FONTOPTS,6)}${rNum('Tamanho (px)','fs',{min:8,max:64,w:6})}${rSel('Peso','fw',[['400','Normal'],['500','Médio'],['600','Seminegrito'],['700','Negrito'],['800','Extranegrito']],4)}${rNum('Entre letras (px)','ls',{min:-2,max:12,step:.1,w:4})}${rSel('Caixa','tt',[['none','Normal'],['uppercase','MAIÚSCULAS'],['capitalize','Capitalizado']],4)}${rSel('Alinhamento','ta',[['left','Esquerda'],['center','Centro'],['right','Direita'],['justify','Justificado']],12)}`:''}
  <h5 class="w12">Borda e sombra</h5>${rNum('Espessura (px)','bw',{max:12,w:4})}${rSel('Linha','bs',[['solid','Contínua'],['dashed','Tracejada'],['dotted','Pontilhada'],['double','Dupla']],4)}${rNum('Raio (px)','r',{max:60,w:4})}<div class="w12">${cw('Cor da borda','rp:bc',rpv('bc'),THEMEV.line)}</div>${rSel('Sombra','shadow',Object.keys(SHADOWS).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),12)}</div>`}
function elPos(i){const t=i.target,m=i.m&&modsOf(i.key).find(x=>x.id===i.m),c=m?mcfg(i.key,m.id):{},idx=m?modsOf(i.key).findIndex(x=>x.id===m.id):0,n=m?modsOf(i.key).length:0;
  const mod=(t==='modulo'&&m)?`<h5 class="w12">Posição na grade</h5>${fld('Largura (de 12 colunas)',`<select data-ib="span">${[2,3,4,5,6,7,8,9,10,12].map(k=>`<option${(c.span||m.span||12)==k?' selected':''}>${k}</option>`)}</select>`,6)}${fld('Altura mínima (px)',`<input type="number" data-ib="h" min="0" step="20" value="${c.h||''}" placeholder="automática">`,6)}
  <div class="w12 btns"><button class="btn sm" data-mmove="${m.id}|-1" ${idx?'':'disabled'}>← Mover antes</button><button class="btn sm" data-mmove="${m.id}|1" ${idx<n-1?'':'disabled'}>Mover depois →</button><button class="btn sm" data-act="dupmod">Duplicar</button><button class="btn sm" data-mhide="${m.id}">${c.hidden?'Mostrar':'Ocultar'}</button>${m.custom?'<button class="btn sm danger" data-act="delmod">Excluir</button>':''}</div>`:'';
  return `<div class="form">${mod}<h5 class="w12">Dimensões e espaço</h5>${rNum('Largura (px)','w',{max:1600,w:6})}${rNum('Altura (px)','h',{max:1200,w:6})}${rNum('Respiro interno (px)','pad',{max:80,w:6})}${rNum('Margem (px)','mg',{max:80,w:6})}${rNum('Opacidade (%)','opacity',{max:100,w:6})}<label class="chk w6"><input type="checkbox" data-rpchk="hid"${rpv('hid')?' checked':''}> Ocultar estes elementos</label></div>`}
function elContent(i){const t=i.target,m=i.m&&modsOf(i.key).find(x=>x.id===i.m);
  if((t==='modulo'||t==='titulo'||t==='texto')&&m){const c=mcfg(i.key,m.id);
    return `<div class="form">${fld('Título do bloco',`<input data-ib="title" value="${esc(mTitle(i.key,m))}">`,12)}${fld('Nota exibida no bloco',`<textarea data-ib="note" rows="3">${esc(c.note||'')}</textarea>`,12)}
    ${m.viz?fld('Tipo de gráfico',`<select data-ib="viz">${m.viz.map(v=>`<option value="${v}"${(c.viz||m.viz[0])===v?' selected':''}>${Object.assign({rosca:'Rosca',barras:'Barras'},TVIZ)[v]||v}</option>`)}</select>`,6):''}
    ${m.custom?customForm(i.key,m.id):''}<label class="chk w12"><input type="checkbox" data-ib="hidden"${c.hidden?' checked':''}> Ocultar este bloco</label></div><div class="dfoot2"><button class="btn sm" data-act="modreset">Restaurar bloco</button></div>`}
  if(t==='aba')return pagesForm('tabs');if(t==='menu'||t==='menuitem')return pagesForm('pages');
  if(t==='fundo'){const p=curPage();return `<div class="form">${fld('Nome desta página no menu',`<input data-ibpage="${p.id}" value="${esc(pgName(p))}">`,12)}</div><p class="mut small">Para trocar o fundo, use a aba Estilo: cor, degradê ou imagem.</p>`}
  return `<p class="mut small pad">Este elemento mostra dados da central, por isso o texto vem dos registros. Altere o aspecto na aba Estilo.</p>`}
function platContent(){return `<div class="form"><h5 class="w12">Estilos</h5><p class="mut small w12">Escolha um dos 14 estilos completos, misture características de estilos diferentes e salve seus temas.</p><div class="w12 btns"><button class="btn sm" data-go="config|aparencia">Abrir o Estúdio de estilos</button><button class="btn sm ghost" data-act="saveth">Salvar tema atual…</button></div><h5 class="w12">Menu e páginas</h5></div>${pagesForm('pages')}`}
function pagesForm(kind){if(kind==='tabs'){const p=curPage();if(!p.tabs)return `<p class="mut small pad">Esta página não tem abas.</p>`;const hid=(S.ui.hiddenTabs[p.id]||[]);
  return `<div class="ordl pad">${p.tabs.map((t,i)=>`<div class="ordr"><input data-ibtab="${p.id}.${t[0]}" value="${esc(tabName(p,t))}" aria-label="Nome da aba"><label class="chk"><input type="checkbox" data-tabvis="${p.id}.${t[0]}"${hid.includes(t[0])?'':' checked'}> visível</label></div>`).join('')}</div>`}
  return `<div class="ordl pad">${orderedPages(true).map((p,i,a)=>`<div class="ordr"><input data-ibpage="${p.id}" value="${esc(pgName(p))}" aria-label="Nome do ambiente"><select data-icon="${p.id}" aria-label="Ícone">${ICOUNT().map(k=>`<option value="${k}"${(S.ui.icons[p.id]||p.id)===k?' selected':''}>${esc(pg(k).nome)}</option>`)}</select><label class="chk"><input type="checkbox" data-pagevis="${p.id}"${(S.ui.hiddenPages||[]).includes(p.id)?'':' checked'}${p.id==='config'?' disabled':''}> visível</label><button class="btn sm" data-pmove="${p.id}|-1" ${i?'':'disabled'} aria-label="Subir">↑</button><button class="btn sm" data-pmove="${p.id}|1" ${i<a.length-1?'':'disabled'} aria-label="Descer">↓</button></div>`).join('')}</div>`}
/* ===== blocos próprios ===== */
const CKIND={texto:'Texto livre',indicador:'Indicador (número)',lista:'Lista',imagem:'Imagem',barras:'Barras com seus valores',grafico:'Gráfico com os dados da central',divisor:'Divisor com título'};
const CDATA={fn:['Função estratégica',()=>S.funcoes.map(x=>({id:x.id,label:x.nome,color:x.cor})),'fn'],serie:['Série editorial',()=>S.series.map(x=>({id:x.id,label:x.nome,color:serCor(x.id)})),'serie'],fmt:['Formato',()=>FMTS.map(f=>({id:f,label:f,color:FMT(f).cor})),'fmt'],aud:['Público',()=>S.publicos.map(x=>({id:x.id,label:x.nome,color:AUDCOR[x.id]||'#565B61'})),'audAny'],nivel:['Nível de consciência',()=>S.niveis.map((x,i)=>({id:x.id,label:x.nome,color:NIVCOR[i]})),'nivel'],terr:['Território',()=>S.territorios.map((x,i)=>({id:x.id,label:x.nome,color:TERC[i%7]})),'terr'],status:['Situação',()=>SEED_CORE.status.filter(x=>x!=='Bloqueado').map(x=>({id:x,label:x,color:STCOR[x]||'#565B61'})),'status']};
function customMod(b,key){const base={id:b.id,title:b.title||CKIND[b.kind],span:b.span||6,custom:true,tone:b.tone||''};
  if(b.kind==='copia'){const o=(MODS[key]||[]).find(x=>x.id===b.d.of);if(!o)return Object.assign(base,{html:()=>'<p class="mut">O bloco original não existe mais.</p>'});return Object.assign(base,{title:b.title||(typeof o.title==='function'?o.title():o.title)+' (cópia)',viz:o.viz,sub:o.sub,act:o.act,tone:o.tone,html:o.html})}
  if(b.kind==='grafico')return Object.assign(base,{viz:['rosca','barras'],html:v=>{const D=CDATA[b.d.set]||CDATA.fn,items=D[1]().map(x=>({label:x.label,color:x.color,value:live().filter(c=>PRED[D[2]](c,x.id)).length,k:D[2]+':'+x.id}));return v==='barras'?barsH(items):donut(items,{center:live().length,sub:'conteúdos'})}});
  return Object.assign(base,{html:()=>customHtml(b)})}
function customHtml(b){const d=b.d||{};
  switch(b.kind){
   case'texto':return d.text?`<div class="ctext">${esc(d.text).replace(/\n/g,'<br>')}</div>`:empty('Bloco de texto vazio','Abra Conteúdo no inspetor e escreva.');
   case'indicador':return `<div class="k cust"><b>${esc(d.value||'—')}</b><span>${esc(d.label||'Indicador')}</span>${d.note?`<small>${esc(d.note)}</small>`:''}</div>`;
   case'lista':{const l=String(d.items||'').split('\n').map(x=>x.trim()).filter(Boolean);return l.length?`<ul class="plain">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:empty('Lista vazia','Escreva um item por linha no inspetor.')}
   case'imagem':return d.src?`<figure class="cimg"><img src="${d.src}" alt="${esc(d.cap||'Imagem')}">${d.cap?`<figcaption>${esc(d.cap)}</figcaption>`:''}</figure>`:empty('Sem imagem','Envie uma imagem no inspetor.');
   case'barras':{const it=String(d.rows||'').split('\n').map(x=>x.split(':')).filter(a=>a[0]&&a[1]!=null&&!isNaN(+a[1])).map((a,i)=>({label:a[0].trim(),value:+a[1],color:[THEMEV.blue,THEMEV.green,THEMEV.brown,THEMEV.purple,THEMEV.gold][i%5]}));return it.length?barsH(it):empty('Sem valores','Use uma linha por barra no formato Nome: número.')}
   case'divisor':return `<div class="cdiv"><b>${esc(d.text||'')}</b></div>`}
  return''}
function customForm(key,id){const b=((S.ui.custom||{})[key]||[]).find(x=>x.id===id);if(!b)return'';const f=(l,k,type,w)=>fld(l,type==='area'?`<textarea data-cb="${k}" rows="5">${esc(b.d[k]||'')}</textarea>`:`<input data-cb="${k}" value="${esc(b.d[k]||'')}">`,w||12);
  switch(b.kind){case'texto':return f('Texto','text','area');case'indicador':return f('Valor','value','',6)+f('Rótulo','label','',6)+f('Nota','note');case'lista':return f('Itens (um por linha)','items','area');
   case'barras':return f('Linhas (Nome: número)','rows','area');case'divisor':return f('Título','text');
   case'imagem':return `<div class="w12"><label class="btn sm">Enviar imagem<input type="file" accept="image/*" id="cbimg" hidden></label></div>`+f('Legenda','cap');
   case'grafico':return fld('Dados',`<select data-cb="set">${Object.entries(CDATA).map(([k,v])=>`<option value="${k}"${b.d.set===k?' selected':''}>${v[0]}</option>`)}</select>`,12)}
  return''}
function addBlock(kind,set){const key=curKey(),id='u'+Date.now().toString(36);mutateUI(()=>{(S.ui.custom[key]=S.ui.custom[key]||[]).push({id,kind,title:CKIND[kind],span:kind==='indicador'?3:kind==='divisor'?12:6,d:kind==='grafico'?{set:set||'fn'}:kind==='indicador'?{value:'0',label:'Meu indicador'}:{}});const l=S.ui.layout[key]=S.ui.layout[key]||{};if(l.__order)l.__order.push(id)},'Bloco adicionado');
  U.insp={kind:'el',target:'modulo',key,m:id,sc:'m'};U.itab='conteudo';render()}
function dupMod(){const i=U.insp,key=i.key,m=modsOf(key).find(x=>x.id===i.m);if(!m)return;const id='u'+Date.now().toString(36);
  mutateUI(()=>{const arr=S.ui.custom[key]=S.ui.custom[key]||[];const src=arr.find(x=>x.id===m.id);const nb=src?Object.assign(clone(src),{id,title:(src.title||'')+' (cópia)'}):{id,kind:'copia',title:'',span:mcfg(key,m.id).span||m.span||6,d:{of:m.id}};arr.push(nb);
    const l=S.ui.layout[key]=S.ui.layout[key]||{};const ids=modsOf(key).map(x=>x.id);if(!ids.includes(id))ids.push(id);const at=ids.indexOf(m.id);ids.splice(ids.indexOf(id),1);ids.splice(at+1,0,id);l.__order=ids},'Bloco duplicado');
  U.insp.m=id;render()}
function delMod(){const i=U.insp,key=i.key;mutateUI(()=>{S.ui.custom[key]=(S.ui.custom[key]||[]).filter(x=>x.id!==i.m);const l=S.ui.layout[key];if(l){delete l[i.m];if(l.__order)l.__order=l.__order.filter(x=>x!==i.m)}},'Bloco excluído');U.insp={kind:'plat'};render()}
/* ===== seleção direta no modo Personalizar ===== */
function pickTarget(el){const order=['botao','chip','indicador','cartao','grafico','tabela','titulo'];for(const k of order){const h=el.closest(TG[k].in);if(h&&h.closest('.page'))return k}return el.closest('.mbody p,.mbody li,.modnote')?'texto':'modulo'}
document.addEventListener('click',e=>{if(U.mode!=='personalizar')return;const pgEl=e.target.closest&&e.target.closest('.page');if(!pgEl)return;if(e.target.closest('.mbar,.cw'))return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const mod=e.target.closest('.mod'),tg=mod?pickTarget(e.target):'fundo',key=curKey();
  const kel=mod&&tg==='indicador'?e.target.closest('[data-ki]'):null;U.insp={kind:'el',target:tg,key,m:mod?mod.dataset.mod:null,sc:kel?'k':mod?'m':'p',ki:kel?kel.dataset.ki:null};U.itab=U.itab||'estilo';render()},true);
document.addEventListener('click',e=>{if(U.mode!=='personalizar'||!e.target.closest)return;
  const nv=e.target.closest('.topnav .nv'),tb=e.target.closest('.tabs button'),sd=e.target.closest('.tn1,.tn2');
  let tg=null,sc='g';if(nv){tg='menuitem'}else if(tb){tg='aba';sc='p'}else if(sd&&!e.target.closest('button,a,input,select')){tg='menu'}
  if(!tg)return;setTimeout(()=>{U.insp={kind:'el',target:tg,key:curKey(),sc};U.itab='estilo';render()},0)},true);
/* ===== entradas do inspetor (ao vivo) ===== */
function cwApply(bind,hex){const[k,p]=bind.split(':');if(k==='rp')setRP(p,hex);else if(k==='tv')setTV(p,hex)}
function cwInput(w,t){const k=t.dataset.cwi,q=s=>w.querySelector('[data-cwi="'+s+'"]');let hex;
  if(k==='pick')hex=t.value;else if(k==='hex'){let v=t.value.trim();if(/^[0-9a-f]{6}$/i.test(v))v='#'+v;if(/^#[0-9a-f]{3}$/i.test(v))v='#'+v.slice(1).split('').map(x=>x+x).join('');if(!/^#[0-9a-f]{6}$/i.test(v))return;hex=v}
  else{hex='#'+['r','g','b'].map(s=>Math.max(0,Math.min(255,Math.round(+q(s).value||0))).toString(16).padStart(2,'0')).join('')}
  hex=hex.toUpperCase();const c=hex2rgb(hex);if(k!=='pick')q('pick').value=hex;if(k!=='hex')q('hex').value=hex;if(k==='pick'||k==='hex')['r','g','b'].forEach((s,j)=>q(s).value=c[j]);cwApply(w.dataset.cw,hex)}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset)return;const w=t.closest('[data-cw]');
  if(w&&t.dataset.cwi){cwInput(w,t);return}
  if(t.dataset.rp!==undefined){const p=t.dataset.rp;let v=t.value;if(t.type==='number')v=v===''?'':+v;setRP(p,v);return}
  if(t.dataset.tv!==undefined){setTV(t.dataset.tv,t.value);return}
  if(t.dataset.ib==='title'&&U.insp&&U.insp.m){const key=U.insp.key,mid=U.insp.m;liveEdit(()=>{const l=S.ui.layout[key]=S.ui.layout[key]||{};l[mid]=Object.assign(l[mid]||{},{title:t.value})},'Título do bloco');const el=$('.mod[data-mod="'+mid+'"]>header>h3');if(el)el.textContent=t.value}});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset||{};
  if(d.rpchk){setRP(d.rpchk,t.checked?true:'');return}
  if(d.iscope!==undefined&&U.insp){U.insp.sc=t.value;render();return}
  if(d.sbase){mutateUI(()=>{S.ui.theme={base:t.value,mix:{},ov:{}}},'Estilo aplicado: '+STY[t.value].nome);return}
  if(d.cb!==undefined&&U.insp){const key=U.insp.key,b=(S.ui.custom[key]||[]).find(x=>x.id===U.insp.m);if(b){mutateUI(()=>{b.d[d.cb]=t.value},'Bloco editado')}return}
  if(d.tv!==undefined&&RECOLK.includes(d.tv)){render();return}
  if(d.icon){mutateUI(()=>{S.ui.icons[d.icon]=t.value},'Ícone alterado');return}
  if(d.pagevis){mutateUI(()=>{const a=S.ui.hiddenPages=S.ui.hiddenPages||[];if(t.checked)S.ui.hiddenPages=a.filter(x=>x!==d.pagevis);else if(!a.includes(d.pagevis))a.push(d.pagevis)},'Visibilidade do ambiente');return}
  if(d.tabvis){const[p,tb]=d.tabvis.split('.');mutateUI(()=>{const a=S.ui.hiddenTabs[p]=S.ui.hiddenTabs[p]||[];const pgd=pg(p);if(t.checked)S.ui.hiddenTabs[p]=a.filter(x=>x!==tb);else if(!a.includes(tb)&&pgd.tabs.length-a.length>1)a.push(tb);else toast('Mantenha ao menos uma aba visível.','bad')},'Visibilidade da aba');return}
  if(t.id==='rpimg'&&t.files[0]){const f=t.files[0];if(f.size>400*1024){toast('Imagem acima de 400 KB.','bad');return}const u=await readFile(f);setRP('img',u);render();return}
  if(t.id==='cbimg'&&t.files[0]&&U.insp){const f=t.files[0];if(f.size>500*1024){toast('Imagem acima de 500 KB.','bad');return}const u=await readFile(f),b=(S.ui.custom[U.insp.key]||[]).find(x=>x.id===U.insp.m);if(b)mutateUI(()=>{b.d.src=u},'Imagem do bloco');return}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-cwclear]');if(t){const w=t.closest('[data-cw]');cwApply(w.dataset.cw,'');render();return}
  const it=e.target.closest('[data-itab]');if(it){U.itab=it.dataset.itab;render()}},false);
/* ===== barra do modo Personalizar ===== */
function persBanner(){if(U.mode!=='personalizar')return'';const key=curKey(),hid=modsOf(key).filter(m=>mcfg(key,m.id).hidden);
  return `<div class="pbanner"><div class="pbh"><b>Personalizar</b><span>Clique em qualquer elemento da página para editá-lo no painel à direita. Arraste o ⠿ para reordenar blocos.</span></div>
  <div class="pbchips"><button class="chip sel" data-act="selplat">Plataforma</button><button class="chip sel" data-act="selmenu">Menu lateral</button><button class="chip sel" data-act="seltabs">Abas</button><button class="chip sel" data-act="selfundo">Fundo da página</button><button class="btn sm" data-act="addblock">＋ Adicionar bloco</button><button class="btn sm ghost" data-act="resetpage">Restaurar esta página</button><button class="btn sm" data-act="modetrab">Concluir</button></div>
  ${hid.length?`<div class="hidden-tray"><small>Ocultos nesta página:</small>${hid.map(m=>`<button class="chip" data-mhide="${m.id}">＋ ${esc(mTitle(key,m))}</button>`).join('')}</div>`:''}</div>`}
function addBlockModal(){modal('Adicionar bloco a esta aba',`<div class="form">${fld('Tipo de bloco',`<select id="abk">${Object.entries(CKIND).map(([k,v])=>`<option value="${k}">${v}</option>`)}</select>`,6)}${fld('Dados (só para gráfico)',`<select id="abs">${Object.entries(CDATA).map(([k,v])=>`<option value="${k}">${v[0]}</option>`)}</select>`,6)}</div><p class="mut small">O bloco entra no fim da aba. Depois arraste, redimensione e edite no painel à direita. Gráficos usam os mesmos registros da central.</p>`,'Adicionar',m=>{addBlock($('#abk',m).value,$('#abs',m).value)})}
