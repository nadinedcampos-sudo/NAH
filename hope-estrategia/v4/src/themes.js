/* ===== sistema de estilos: 14 estilos completos, mistura de características, temas salvos ===== */
const FONTS={serif:'"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif',sans:'Inter,"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif',mono:'ui-monospace,"SF Mono",Menlo,Consolas,monospace',condensed:'"Arial Narrow","Helvetica Neue",Arial,sans-serif',geo:'"Avenir Next","Century Gothic","Trebuchet MS",Verdana,sans-serif',humanist:'Optima,"Gill Sans","Segoe UI",Candara,sans-serif'};
const FONTNAME={serif:'Serifada clássica',sans:'Sem serifa neutra',mono:'Monoespaçada',condensed:'Condensada',geo:'Geométrica',humanist:'Humanista'};
/* cada estilo tem cinco grupos que podem ser combinados com os de outro estilo */
const GROUPS=[['pal','Paleta de cores'],['tipo','Tipografia'],['sup','Superfícies e bordas'],['comp','Composição e densidade'],['menu','Menu lateral']];
const P0={bg:'#F4F1EB',paper:'#FFFDF9',card:'#FFFFFF',sunk:'#F1EDE4',sunk2:'#EFEBE2',sand:'#EFE6D4',line:'#D6D3CD',line2:'#ECE8DF',ink:'#25282C',mut:'#565B61',onink:'#FFFFFF',gold:'#C5A575',brown:'#884421',blue:'#356780',green:'#28634E',purple:'#70518C',dark:'#1E2023',dark2:'#2A2D31',tintb:'#E3ECEF',tintg:'#E2F0E9',tinto:'#FBF0E4',teal:'#287778',red:'#A43C37',link:'#286772'};
const T0={ft:'serif',fx:'sans',fm:'mono',tt:'none',ls:'-.01em',h1s:2,lbl:'none',kw:600};
const S0={r:14,bw:1,shadow:'none',surf:'outline'};
const C0={gap:18,pad:18,base:14,dens:'normal',tabs:'under',kpis:1};
const M0={sideBg:'#1E2023',sideInk:'#EFEBE2',sideMut:'#B9B4A8',sideLine:'#ffffff22',sideHl:'#ffffff1f',sideW:228,side:'dark'};
const mk=(o,b)=>Object.assign({},b,o);
const STY={
hope:{nome:'HOPE executivo',desc:'Identidade própria da HOPE: fundo frio claro, menu azul-noite, champagne, petróleo e ametista. Painéis adultos e sóbrios.',
 pal:mk({bg:'#F3F3F7',paper:'#FFFFFF',card:'#FFFFFF',sunk:'#ECECF2',sunk2:'#E4E4EC',sand:'#F1EBDD',line:'#DDDDE5',line2:'#E9E9EF',ink:'#292A3C',mut:'#5B6070',onink:'#FFFFFF',gold:'#B79A62',brown:'#A86645',blue:'#356C95',green:'#357553',purple:'#7258A1',dark:'#292B42',dark2:'#363859',tintb:'#E4ECF3',tintg:'#E3EFE8',tinto:'#F6ECE4',teal:'#287778',red:'#A43C37',link:'#286772'},P0),
 tipo:mk({ft:'serif',fx:'sans',tt:'none',ls:'-.015em',h1s:2.2,lbl:'uppercase',kw:600},T0),sup:mk({r:14,bw:1,shadow:'sutil',surf:'outline'},S0),comp:mk({gap:20,pad:20,base:14,dens:'normal',tabs:'under'},C0),
 menu:mk({sideBg:'#292B42',sideInk:'#ECECF2',sideMut:'#A9ABC2',sideLine:'#ffffff22',sideHl:'#ffffff1f',sideW:232,side:'dark'},M0)},
executivo:{nome:'Executivo contemporâneo',desc:'Faixas escuras, números grandes e leitura em um relance. O estilo original da central.',pal:P0,tipo:T0,sup:S0,comp:C0,menu:M0},
editorial:{nome:'Editorial premium',desc:'Papel quente, títulos serifados grandes, filetes finos e muito respiro, como uma revista.',
 pal:mk({bg:'#F5F0E6',paper:'#FBF7EE',card:'#FFFFFF',sunk:'#EEE7D8',sunk2:'#E6DECB',sand:'#EADFC7',line:'#CFC4AE',line2:'#E3DAC6',ink:'#1F1B16',mut:'#5E564A',gold:'#B08D4A',brown:'#7A2E1D',blue:'#2F4B5C',green:'#3E5B3F',purple:'#5B3A57',dark:'#231D17',dark2:'#33291F',tintb:'#E5EAEA',tintg:'#E4EBDD',tinto:'#F4E7D4'},P0),
 tipo:mk({ft:'serif',fx:'sans',tt:'none',ls:'-.02em',h1s:2.7,lbl:'uppercase',kw:500},T0),sup:mk({r:2,bw:1,shadow:'none',surf:'outline'},S0),comp:mk({gap:26,pad:26,base:15,dens:'ampla',tabs:'line'},C0),
 menu:mk({sideBg:'#F5F0E6',sideInk:'#1F1B16',sideMut:'#6B6254',sideLine:'#CFC4AE',sideHl:'#E6DECB',side:'light'},M0)},
cientifico_claro:{nome:'Científico claro',desc:'Painel analítico de laboratório: grade fina, rótulos em caixa alta, números tabulares e alta densidade.',
 pal:mk({bg:'#EEF2F6',paper:'#FFFFFF',card:'#FFFFFF',sunk:'#F3F6FA',sunk2:'#E4EAF1',sand:'#E8F0F8',line:'#C9D3DE',line2:'#E3E9F0',ink:'#0F1D2B',mut:'#4B5C6E',gold:'#D98E04',brown:'#C2410C',blue:'#1D5FA6',green:'#0F7B6C',purple:'#6B4FBB',dark:'#0F1D2B',dark2:'#1B2E42',tintb:'#E3EEF9',tintg:'#DDF1EC',tinto:'#FDEBDD'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'-.005em',h1s:1.6,lbl:'uppercase',kw:650},T0),sup:mk({r:3,bw:1,shadow:'none',surf:'outline'},S0),comp:mk({gap:12,pad:14,base:13,dens:'compacta',tabs:'box'},C0),
 menu:mk({sideBg:'#FFFFFF',sideInk:'#0F1D2B',sideMut:'#4B5C6E',sideLine:'#C9D3DE',sideHl:'#E3EEF9',sideW:212,side:'light'},M0)},
cientifico_escuro:{nome:'Científico escuro',desc:'Console de análise noturno: superfícies azul-petróleo, ciano e âmbar para destacar dados.',
 pal:mk({bg:'#0C1219',paper:'#121B25',card:'#172230',sunk:'#0F1822',sunk2:'#1D2A3A',sand:'#1C2A3A',line:'#2A3B4F',line2:'#1F2E40',ink:'#E4ECF4',mut:'#8FA3B8',onink:'#0C1219',gold:'#E3B04B',brown:'#E8825A',blue:'#4DA8DA',green:'#3CC4A1',purple:'#9B8CFF',dark:'#080D13',dark2:'#101A25',tintb:'#12293A',tintg:'#10302A',tinto:'#3A2418'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'0',h1s:1.6,lbl:'uppercase',kw:600},T0),sup:mk({r:3,bw:1,shadow:'none',surf:'outline'},S0),comp:mk({gap:12,pad:14,base:13,dens:'compacta',tabs:'box'},C0),
 menu:mk({sideBg:'#080D13',sideInk:'#E4ECF4',sideMut:'#8FA3B8',sideLine:'#1F2E40',sideHl:'#172230',sideW:212,side:'dark'},M0)},
tecnologico:{nome:'Tecnológico',desc:'Interface de produto digital: azul profundo, brilho suave nas bordas e abas em cápsula.',
 pal:mk({bg:'#0A0E1A',paper:'#10162A',card:'#151C34',sunk:'#0D1224',sunk2:'#1B2340',sand:'#1E2650',line:'#2B3560',line2:'#1D2547',ink:'#E8ECFF',mut:'#98A2D0',onink:'#0A0E1A',gold:'#FFC857',brown:'#FF6B6B',blue:'#4CC9F0',green:'#34D399',purple:'#8B7BFF',dark:'#060913',dark2:'#0E1430',tintb:'#12284A',tintg:'#0F3330',tinto:'#3B1F2A'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'-.01em',h1s:1.9,lbl:'uppercase',kw:650},T0),sup:mk({r:12,bw:1,shadow:'0 8px 30px #4CC9F01f',surf:'glow'},S0),comp:mk({gap:16,pad:18,base:14,dens:'normal',tabs:'pill'},C0),
 menu:mk({sideBg:'linear-gradient(180deg,#0E1430,#060913)',sideInk:'#E8ECFF',sideMut:'#98A2D0',sideLine:'#2B3560',sideHl:'#1B2340',side:'dark'},M0)},
analitico:{nome:'Analítico colorido',desc:'Painéis brancos com cores vivas por categoria e filete colorido no topo de cada bloco.',
 pal:mk({bg:'#F6F3EE',paper:'#FFFFFF',card:'#FFFFFF',sunk:'#F3EFE8',sunk2:'#ECE6DB',sand:'#FFF1D6',line:'#DDD6C8',line2:'#EFEAE0',ink:'#1E2430',mut:'#5B6475',gold:'#F2A900',brown:'#E4572E',blue:'#2E86AB',green:'#2BA84A',purple:'#7E57C2',dark:'#1E2430',dark2:'#2D3646',tintb:'#E0EFF6',tintg:'#E0F4E5',tinto:'#FDE9E2'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'-.01em',h1s:1.9,lbl:'uppercase',kw:700},T0),sup:mk({r:12,bw:1,shadow:'0 1px 2px #1e243014',surf:'tile'},S0),comp:mk({gap:16,pad:16,base:14,dens:'normal',tabs:'pill'},C0),
 menu:mk({sideBg:'#FFFFFF',sideInk:'#1E2430',sideMut:'#5B6475',sideLine:'#DDD6C8',sideHl:'#FDE9E2',sideW:220,side:'light'},M0)},
minimalista:{nome:'Minimalista',desc:'Sem caixas: só tipografia, filetes e espaço. Uma única cor de destaque.',
 pal:mk({bg:'#FBFAF7',paper:'#FBFAF7',card:'#FFFFFF',sunk:'#F3F1EC',sunk2:'#ECE9E2',sand:'#F1EEE6',line:'#E2DFD7',line2:'#EEEBE4',ink:'#141414',mut:'#6A6A66',gold:'#A89C84',brown:'#B4532A',blue:'#5B6670',green:'#6B7A6E',purple:'#777082',dark:'#141414',dark2:'#2A2A28',tintb:'#EEF0F1',tintg:'#EEF1EE',tinto:'#F6EEE8'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'-.02em',h1s:2.1,lbl:'none',kw:500},T0),sup:mk({r:2,bw:0,shadow:'none',surf:'flat'},S0),comp:mk({gap:28,pad:20,base:14,dens:'ampla',tabs:'line'},C0),
 menu:mk({sideBg:'#FBFAF7',sideInk:'#141414',sideMut:'#6A6A66',sideLine:'#E2DFD7',sideHl:'#F1EEE6',sideW:208,side:'ghost'},M0)},
automotivo:{nome:'Automotivo sofisticado',desc:'Grafite e bronze: filetes dourados, títulos serifados e ar de showroom noturno.',
 pal:mk({bg:'#121212',paper:'#1A1A1B',card:'#202021',sunk:'#161617',sunk2:'#262628',sand:'#2B2620',line:'#3A352C',line2:'#26231F',ink:'#EFE9DD',mut:'#A39B8C',onink:'#121212',gold:'#C9A66B',brown:'#C27A3C',blue:'#6F93A8',green:'#5E9C84',purple:'#8F7AA8',dark:'#0A0A0A',dark2:'#161616',tintb:'#1B262D',tintg:'#18271F',tinto:'#2E2118'},P0),
 tipo:mk({ft:'serif',fx:'sans',tt:'none',ls:'.01em',h1s:2.2,lbl:'uppercase',kw:500},T0),sup:mk({r:6,bw:1,shadow:'0 12px 30px #0009',surf:'raised'},S0),comp:mk({gap:20,pad:22,base:14,dens:'normal',tabs:'line'},C0),
 menu:mk({sideBg:'#0A0A0A',sideInk:'#EFE9DD',sideMut:'#A39B8C',sideLine:'#3A352C',sideHl:'#1E1B16',side:'dark'},M0)},
mono:{nome:'Monocromático',desc:'Uma única matiz azul-ardósia em vários tons. Foco total na forma e na hierarquia.',
 pal:mk({bg:'#E9EDF2',paper:'#F6F8FB',card:'#FFFFFF',sunk:'#E1E7EF',sunk2:'#D5DDE8',sand:'#DCE5F0',line:'#B7C3D3',line2:'#D0D9E4',ink:'#14253A',mut:'#4A5E78',gold:'#B9D0EA',brown:'#0F2A4A',blue:'#2E5C8F',green:'#5B8BC0',purple:'#8FB3DC',dark:'#0F2A4A',dark2:'#1D3C61',tintb:'#DCE7F3',tintg:'#E3ECF6',tinto:'#D9E3EF'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'-.015em',h1s:2,lbl:'none',kw:600},T0),sup:mk({r:8,bw:1,shadow:'none',surf:'outline'},S0),comp:mk({gap:18,pad:18,base:14,dens:'normal',tabs:'under'},C0),
 menu:mk({sideBg:'#14253A',sideInk:'#E1E7EF',sideMut:'#9DB0C7',sideLine:'#ffffff22',sideHl:'#2E5C8F',side:'dark'},M0)},
multicolor:{nome:'Multicolorido',desc:'Cores saturadas, sombras deslocadas e cantos generosos para uma leitura enérgica.',
 pal:mk({bg:'#FFF9F0',paper:'#FFFFFF',card:'#FFFFFF',sunk:'#FFF1DE',sunk2:'#FBE5C8',sand:'#FFE9B8',line:'#F0D9B5',line2:'#F7E8CF',ink:'#231942',mut:'#5E548E',gold:'#FFB703',brown:'#FB5607',blue:'#118AB2',green:'#06A77D',purple:'#8338EC',dark:'#231942',dark2:'#3A2B66',tintb:'#DDF1F8',tintg:'#D9F5EC',tinto:'#FFE3D6'},P0),
 tipo:mk({ft:'geo',fx:'geo',tt:'none',ls:'-.01em',h1s:2,lbl:'none',kw:800},T0),sup:mk({r:18,bw:2,shadow:'4px 4px 0 #23194226',surf:'raised'},S0),comp:mk({gap:18,pad:18,base:14,dens:'normal',tabs:'pill'},C0),
 menu:mk({sideBg:'#231942',sideInk:'#FFF9F0',sideMut:'#C9BEF0',sideLine:'#ffffff2a',sideHl:'#8338EC',side:'dark'},M0)},
organico:{nome:'Orgânico',desc:'Tons de folha, terra e areia, cantos suaves e sombras difusas.',
 pal:mk({bg:'#F1EEE3',paper:'#FAF7EC',card:'#FFFDF5',sunk:'#E9E5D5',sunk2:'#DFDAC5',sand:'#E5DDBF',line:'#CFC8AE',line2:'#E2DCC6',ink:'#2B3320',mut:'#5F6850',gold:'#B08A3E',brown:'#A4561F',blue:'#4F6F6B',green:'#5C7A3A',purple:'#7B5E6B',dark:'#2F3A22',dark2:'#3E4B2E',tintb:'#E1E9E4',tintg:'#E3EBD3',tinto:'#F1E2CC'},P0),
 tipo:mk({ft:'serif',fx:'humanist',tt:'none',ls:'0',h1s:2.2,lbl:'none',kw:500},T0),sup:mk({r:22,bw:1,shadow:'0 8px 24px #4a3f1a14',surf:'raised'},S0),comp:mk({gap:22,pad:22,base:14.5,dens:'ampla',tabs:'pill'},C0),
 menu:mk({sideBg:'#2F3A22',sideInk:'#F1EEE3',sideMut:'#C2C9AE',sideLine:'#ffffff22',sideHl:'#4A5A36',side:'dark'},M0)},
futurista:{nome:'Futurista',desc:'Preto profundo, ciano e magenta neon, caixa alta e tipografia técnica.',
 pal:mk({bg:'#05060B',paper:'#0A0D18',card:'#0F1322',sunk:'#070912',sunk2:'#151A30',sand:'#121733',line:'#1F2A55',line2:'#151D3F',ink:'#EAF4FF',mut:'#8AA0C8',onink:'#05060B',gold:'#FFE600',brown:'#FF2E93',blue:'#00E5FF',green:'#39FF88',purple:'#B26BFF',dark:'#02030A',dark2:'#0A0E20',tintb:'#07263A',tintg:'#0A3322',tinto:'#3A0F26'},P0),
 tipo:mk({ft:'mono',fx:'sans',fm:'mono',tt:'uppercase',ls:'.06em',h1s:1.55,lbl:'uppercase',kw:600},T0),sup:mk({r:2,bw:1,shadow:'0 0 22px #00E5FF1c',surf:'glow'},S0),comp:mk({gap:14,pad:16,base:13.5,dens:'normal',tabs:'box'},C0),
 menu:mk({sideBg:'#02030A',sideInk:'#EAF4FF',sideMut:'#8AA0C8',sideLine:'#00E5FF44',sideHl:'#0A2A3A',sideW:216,side:'dark'},M0)},
bento:{nome:'Bento modular',desc:'Blocos arredondados e coloridos, como uma grade bento: cada módulo é um ladrilho.',
 pal:mk({bg:'#E9E6F0',paper:'#FFFFFF',card:'#FFFFFF',sunk:'#F4F2F8',sunk2:'#E4E0EE',sand:'#FFF0D9',line:'#DAD5E6',line2:'#ECE8F4',ink:'#1D1B2B',mut:'#615C78',gold:'#F5A524',brown:'#E5484D',blue:'#3E63DD',green:'#30A46C',purple:'#8E4EC6',dark:'#1D1B2B',dark2:'#2F2C47',tintb:'#E3EAFB',tintg:'#DDF3E7',tinto:'#FDE3E4'},P0),
 tipo:mk({ft:'geo',fx:'sans',tt:'none',ls:'-.02em',h1s:2,lbl:'none',kw:700},T0),sup:mk({r:26,bw:0,shadow:'none',surf:'bento'},S0),comp:mk({gap:14,pad:20,base:14,dens:'normal',tabs:'pill'},C0),
 menu:mk({sideBg:'#FFFFFF',sideInk:'#1D1B2B',sideMut:'#615C78',sideLine:'#DAD5E6',sideHl:'#E3EAFB',sideW:224,side:'float'},M0)},
contraste:{nome:'Alto contraste',desc:'Preto sobre branco, bordas grossas e cores acessíveis. Máxima legibilidade.',
 pal:mk({bg:'#FFFFFF',paper:'#FFFFFF',card:'#FFFFFF',sunk:'#F0F0F0',sunk2:'#E0E0E0',sand:'#FFF4C2',line:'#000000',line2:'#444444',ink:'#000000',mut:'#222222',onink:'#FFFFFF',gold:'#7A5C00',brown:'#A00000',blue:'#0033CC',green:'#006B2D',purple:'#5A1FA8',dark:'#000000',dark2:'#222222',tintb:'#DCE6FF',tintg:'#D7F2DF',tinto:'#FFE0D0'},P0),
 tipo:mk({ft:'sans',fx:'sans',tt:'none',ls:'0',h1s:2,lbl:'none',kw:800},T0),sup:mk({r:4,bw:2,shadow:'none',surf:'outline'},S0),comp:mk({gap:18,pad:18,base:15,dens:'normal',tabs:'box'},C0),
 menu:mk({sideBg:'#000000',sideInk:'#FFFFFF',sideMut:'#E0E0E0',sideLine:'#ffffff66',sideHl:'#0033CC',side:'dark'},M0)}
};
const STYORDER=Object.keys(STY);
const SHADOWS={nenhuma:'none',sutil:'0 1px 3px #0000001a',media:'0 6px 18px #0000001f',forte:'0 14px 34px #0000003d',deslocada:'4px 4px 0 #00000026',brilho:'0 0 22px #4CC9F033'};
/* ---- tema salvo no estado: { base, mix:{grupo:estiloId}, ov:{variável:valor}, nome } ---- */
const defaultTheme=()=>({base:'hope',mix:{},ov:{}});
function resolveTheme(th){th=th||defaultTheme();const b=STY[th.base]||STY.executivo;const g=k=>(STY[(th.mix||{})[k]]||b)[k];
  const v=Object.assign({},g('pal'),g('tipo'),g('sup'),g('comp'),g('menu'),th.ov||{});return v}
function themeCss(v){const m={};const px=k=>v[k]+'px';
  ['bg','paper','card','sunk','sunk2','sand','line','line2','ink','mut','onink','gold','brown','blue','green','purple','dark','dark2','tintb','tintg','tinto','teal','red','link'].forEach(k=>m['--'+k]=v[k]);
  m['--ft']=FONTS[v.ft]||v.ft;m['--fx']=FONTS[v.fx]||v.fx;m['--fm']=FONTS[v.fm]||v.fm;m['--tt']=v.tt;m['--ls']=v.ls;m['--h1s']=v.h1s+'rem';m['--lbl']=v.lbl;m['--kw']=v.kw;
  m['--r']=px('r');m['--rs']=Math.max(2,Math.round(v.r*.6))+'px';m['--bw']=px('bw');m['--shadow']=SHADOWS[v.shadow]||v.shadow;m['--gap']=px('gap');m['--pad']=px('pad');m['--base']=px('base');
  m['--side-bg']=v.sideBg;m['--side-ink']=v.sideInk;m['--side-mut']=v.sideMut;m['--side-line']=v.sideLine;m['--side-hl']=v.sideHl;m['--side']=v.sideW+'px';return m}
function applyTheme(){const v=resolveTheme(S.ui.theme),r=document.documentElement;const m=themeCss(v);Object.entries(m).forEach(([k,x])=>r.style.setProperty(k,x));
  r.dataset.style=(S.ui.theme||{}).base||'executivo';r.dataset.tabs=v.tabs;r.dataset.surf=v.surf;r.dataset.side=v.side;r.dataset.dens=v.dens;THEMEV=v;applyRules()}
let THEMEV=resolveTheme(defaultTheme());
/* recolorir as cores de categoria gravadas nos dados conforme a paleta ativa */
const RECOL={'#356780':'blue','#28634E':'green','#884421':'brown','#70518C':'purple','#C5A575':'gold','#565B61':'mut','#25282C':'ink'};
function recolor(html){const v=THEMEV;return html.replace(/#(356780|28634E|884421|70518C|C5A575|565B61|25282C)\b/gi,(m)=>{const k=RECOL[m.toUpperCase()];return k&&v[k]?v[k]:m})}
/* ---- miniatura de um painel completo com as variáveis de um tema ---- */
function miniDash(th){const v=resolveTheme(th),m=themeCss(v);const st=Object.entries(m).map(([k,x])=>k+':'+String(x).replace(/"/g,"'")).join(';');
  const bars=[.55,.8,.4,.95,.65].map((h,i)=>`<i style="height:${Math.round(h*100)}%;background:${[v.blue,v.green,v.brown,v.purple,v.gold][i]}"></i>`).join('');
  const don=`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="none" stroke="${v.line2}" stroke-width="7"/><circle cx="18" cy="18" r="13" fill="none" stroke="${v.blue}" stroke-width="7" stroke-dasharray="34 82" transform="rotate(-90 18 18)"/><circle cx="18" cy="18" r="13" fill="none" stroke="${v.brown}" stroke-width="7" stroke-dasharray="20 82" stroke-dashoffset="-34" transform="rotate(-90 18 18)"/><circle cx="18" cy="18" r="13" fill="none" stroke="${v.green}" stroke-width="7" stroke-dasharray="14 82" stroke-dashoffset="-54" transform="rotate(-90 18 18)"/></svg>`;
  return `<div class="mn" data-tabs="${v.tabs}" data-surf="${v.surf}" data-side="${v.side}" style="${st}"><div class="mn-side"><b></b><i class="on"></i><i></i><i></i><i></i></div><div class="mn-main"><div class="mn-h"><strong>Painel</strong><span class="mn-t"><em class="on"></em><em></em><em></em></span></div><div class="mn-k"><div class="mn-c"><b>30</b><small></small></div><div class="mn-c"><b>12</b><small></small></div><div class="mn-c dk"><b>20</b><small></small></div></div><div class="mn-g"><div class="mn-c mn-bars">${bars}</div><div class="mn-c mn-don">${don}</div></div><div class="mn-c mn-l"><u></u><u></u><u></u></div></div></div>`}
function setTheme(fn,msg){mutateUI(()=>{S.ui.theme=S.ui.theme||defaultTheme();fn(S.ui.theme)},msg||'Estilo atualizado')}
function themeSnapshot(nome){const t=clone(S.ui.theme||defaultTheme());return {id:'tm'+Date.now().toString(36),nome:nome||'Meu tema',base:t.base,mix:t.mix||{},ov:t.ov||{},rules:clone(S.ui.rules||[]),fav:false}}
