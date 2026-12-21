/* ===== v6.9: Showroom "Frontal ou Full", celular, valores não confirmados e correções ===== */
/* ---- valores de referência antigos saem da plataforma: até a HOPE confirmar, o texto é [valor confirmado] ---- */
const VREF=/R\$\s?(?:4\.990|9\.990)(?:,00)?/g;
function applyPreco9(){if(S.ui.pr9===1)return false;
 const walk=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){const v=o[k];if(typeof v==='string'){if(VREF.test(v))o[k]=v.replace(VREF,'[valor confirmado]');VREF.lastIndex=0}else walk(v)}};
 ['contents','pend','diverg','kit','ads','stories','fontes'].forEach(k=>walk(S[k]));
 if(+S.cfg.precoFrontalRef===4990)S.cfg.precoFrontalRef='';if(+S.cfg.precoFullRef===9990)S.cfg.precoFullRef='';
 S.ui.pr9=1;return true}
const load13=load;load=function(){const r=load13.apply(this,arguments);try{if(applyPreco9())save()}catch(e){}return r};

/* ---- Showroom: as duas coberturas lado a lado, escolha guiada e mensagem ao vivo ---- */
const PK9={frontal:['Frontal','A parte que recebe pedriscos, insetos e sujeira primeiro.'],full:['Full','A carroceria inteira, com a lista de peças definida no orçamento.']};
const Q9=[['uso','Onde o carro roda mais?',[['Estrada e rodovia','frontal'],['Cidade e estacionamento','full'],['Um pouco de tudo','full']]],['alvo','O que você quer proteger?',[['A frente, que é a mais atingida','frontal'],['O carro inteiro','full'],['Ainda não sei','']]]];
const orc9=()=>U.orc=Object.assign({pk:'duvida',md:'',an:'',us:'',alvo:''},U.orc||{});
function dica9(o){const v=Q9.map(q=>(q[2].find(x=>x[0]===(q[0]==='uso'?o.us:o.alvo))||[])[1]).filter(Boolean);
 if(!v.length)return ['','Responda às duas perguntas para ver um ponto de partida. A indicação final é da HOPE, depois de avaliar o carro.'];
 if(v.length>1&&v[0]!==v[1])return ['','As respostas apontam para caminhos diferentes. Peça a comparação das duas coberturas no Direct.'];
 return v[0]==='frontal'?['frontal','Vale começar a conversa pela Frontal: ela concentra a proteção onde o carro é mais atingido.']:['full','Vale começar a conversa pela Full: a exposição está no carro inteiro, não só na frente.']}
function msg9(o){const pk={frontal:'na cobertura Frontal',full:'na cobertura Full',duvida:'entender qual cobertura faz sentido para o meu carro'}[o.pk];
 return `Olá, HOPE! Quero um orçamento de película de proteção (PPF). ${o.pk==='duvida'?'Quero':'Tenho interesse'} ${pk}.\nCarro: ${o.md.trim()||'[modelo]'}, ${String(o.an).trim()||'[ano]'}\nUso: ${o.us?o.us.toLowerCase():'[rotina do carro]'}${o.alvo&&o.alvo!=='Ainda não sei'?`\nQuero proteger: ${o.alvo.toLowerCase()}`:''}\nPodem me dizer o valor, o prazo e o próximo passo?`}
const car9=m=>`<svg viewBox="50 14 180 352" aria-hidden="true"><path d="M70 50 Q140 14 210 50 L222 140 L222 270 L206 346 Q140 372 74 346 L58 270 L58 140Z" fill="#171c22" stroke="#3a444f" stroke-width="2"/>${ZON.map(z=>{const s=shSt(z.k,m);return `<path d="${z.d}" fill="${s==='i'?'#c9a066':s==='a'?'#7b68b0':'#2a3139'}" stroke="#0008"/>`}).join('')}</svg>`;
NEWM.show9={id:'show9',title:false,span:12,html:()=>{const o=orc9(),d=dica9(o),ks=Object.keys(SHP),tem=k=>o.pk===k,lst=(m,s)=>ks.filter(k=>shSt(k,m)===s).map(k=>SHP[k][0]),frs=a=>a.map((x,i)=>i?x[0].toLowerCase()+x.slice(1):x).join(', ');
 const card=m=>{const f=lst(m,'f');return `<button class="s9c${tem(m)?' on':''}" data-pk9="${m}" aria-pressed="${tem(m)}"><span class="s9m">${car9(m)}</span><span class="s9x"><strong>${PK9[m][0]}</strong><span>${PK9[m][1]}</span><b>Incluído</b><span>${esc(frs(lst(m,'i')))}</span>${f.length?`<b>Fora da cobertura</b><span>${esc(frs(f))}</span>`:''}<b>Sujeito à avaliação</b><span>${esc(frs(lst(m,'a').concat(SHX.map(x=>x[0]))))}</span><em>${tem(m)?'Escolhida para o pedido':'Escolher '+PK9[m][0]}</em></span></button>`};
 return `<div class="s9"><div class="s9h"><h2>Frontal ou Full: o que muda no carro</h2><p>Toque na cobertura que faz sentido. Ela entra no pedido de orçamento logo abaixo.</p></div><div class="s9g">${card('frontal')}${card('full')}</div>
 <dl class="s9f"><div><dt>Valor</dt><dd>[valor confirmado]</dd><small>Só no orçamento pelo Direct</small></div><div><dt>Prazo de instalação</dt><dd>[prazo confirmado]</dd><small>Depende da avaliação do carro</small></div><div><dt>Lista oficial de peças</dt><dd>[lista confirmada]</dd><small>A HOPE confirma antes de publicar</small></div></dl></div>`}};
NEWM.guia9={id:'guia9',title:'Ajude a pessoa a decidir',sub:'Duas perguntas para fazer no atendimento',span:6,html:()=>{const o=orc9(),d=dica9(o);
 return Q9.map(q=>{const cur=q[0]==='uso'?o.us:o.alvo;return `<fieldset class="g9"><legend>${q[1]}</legend>${q[2].map(x=>`<button data-q9="${q[0]}" data-v9="${esc(x[0])}" class="${cur===x[0]?'on':''}" aria-pressed="${cur===x[0]}">${x[0]}</button>`).join('')}</fieldset>`}).join('')+`<div class="g9r"><p>${d[1]}</p>${d[0]&&o.pk!==d[0]?`<button class="btn sm" data-pk9="${d[0]}">Usar ${PK9[d[0]][0]} no pedido</button>`:''}</div>`}};
NEWM.orc9={id:'orc9',title:'Pedido de orçamento',sub:'A mensagem muda enquanto você preenche',span:6,html:()=>{const o=orc9(),h=String(S.cfg.ig||'').replace(/^@/,'');
 return `<div class="orcf"><label>Cobertura<select data-o9="pk">${[['duvida','Ainda não sei'],['frontal','Frontal'],['full','Full']].map(x=>`<option value="${x[0]}"${o.pk===x[0]?' selected':''}>${x[1]}</option>`).join('')}</select></label><label>Ano<input data-o9="an" inputmode="numeric" maxlength="4" value="${esc(o.an)}"></label><label class="w2">Modelo do carro<input data-o9="md" value="${esc(o.md)}"></label></div>
 <pre class="orcm" id="msg9" aria-live="polite">${esc(msg9(o))}</pre><div class="btns"><button class="btn primary" data-cp9="1">Copiar mensagem</button>${/^[\w.]+$/.test(h)?`<a class="btn" href="https://ig.me/m/${h}" target="_blank" rel="noopener">Abrir o Direct da HOPE</a>`:''}<button class="btn ghost" data-act="regmodal">Registrar conversa</button></div><p class="mut small">Nenhum valor aparece aqui. A HOPE responde com valor e prazo depois de avaliar o carro.</p>`}};
MERGE['showroom.pacote']=[{it:['N:show9','N:guia9','N:orc9']}];
document.addEventListener('click',e=>{const p=e.target.closest('[data-pk9]');if(p){const o=orc9();o.pk=o.pk===p.dataset.pk9&&p.classList.contains('s9c')?'duvida':p.dataset.pk9;render();return}
 const q=e.target.closest('[data-q9]');if(q){const o=orc9(),k=q.dataset.q9==='uso'?'us':'alvo';o[k]=o[k]===q.dataset.v9?'':q.dataset.v9;render();return}
 if(e.target.closest('[data-cp9]'))copyText(msg9(orc9()),'Mensagem copiada. Cole no Direct.')});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.o9;if(!k)return;orc9()[k]=e.target.value;if(k==='pk'){render();return}const m=document.getElementById('msg9');if(m)m.textContent=msg9(orc9())});

/* ---- camadas e regras de anúncio usam a largura toda ---- */
NEWM.show_cam.span=12;
const cri9=MODS['publicidade.painel'].find(m=>m.id==='cri');if(cri9)cri9.span=12;
/* ---- cena: o que falta confirmar continua marcado ---- */
const fwStage9=fwStage;fwStage=function(c){return fwStage9(c).replace(/(<dd>)([^<]*?)CONFIRMAR([^<]*)(<\/dd>)/g,'$1$2<mark class="conf">[[CONFIRMAR]]</mark>$3$4')};
/* ---- celular: ambiente e aba atuais sempre visíveis; dias vazios saem da lista ---- */
const render14=render;render=function(){render14.apply(this,arguments);
 document.querySelectorAll('.tnav .on,.tn2 .tabs .on,.fwan .on').forEach(b=>{const p=b.parentElement;if(p.scrollWidth>p.clientWidth)p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2});
 document.querySelectorAll('.c6c .day').forEach(d=>{d.classList.toggle('vazio',d.children.length<2);if(d.dataset.day)d.dataset.dl=fmtD(d.dataset.day)+(S.cfg.feriados.includes(d.dataset.day)?' · feriado':'')})};
