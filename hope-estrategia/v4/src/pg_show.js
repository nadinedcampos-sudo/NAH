/* ===== v4: Showroom PPF e galeria de referências ===== */
const GCATS={cine:['Cinematografia','Luz, enquadramento e movimento de câmera'],eng:['Engenharia e camadas','Como mostrar a estrutura da película'],motion:['Movimento','Ritmo, transições e texto animado'],mapas:['Mapas de cobertura','Carro visto de cima com zonas'],demo:['Demonstração','Antes, depois e comparação'],cromatica:['Identidade cromática','Paletas e atmosferas'],analise:['Análises e esquemas','Wireframes e leitura de layout']};
const GUSO={cine:'Direção de luz e plano dos Reels e Motions.',eng:'Carrosséis e Motions que explicam camadas.',motion:'Transições, texto e ritmo dos Motions.',mapas:'Artes de cobertura Frontal e Full.',demo:'Peças de demonstração e comparação.',cromatica:'Ajuste de atmosfera e cor das peças.',analise:'Estrutura de layout dos carrosséis.'};
NEWM.galref={id:'galref',title:'Galeria de referências visuais',sub:'Direção de arte. Não são peças da HOPE.',span:12,html:()=>{
 const cat=U.gcat||'todas',n=k=>REFIMG.filter(r=>k==='todas'||r.c===k).length;
 const chips=['todas',...Object.keys(GCATS)].map(k=>`<button class="chip ${cat===k?'on':''}" data-gcat="${k}">${k==='todas'?'Todas':GCATS[k][0]} · ${n(k)}</button>`).join('');
 const list=REFIMG.filter(r=>cat==='todas'||r.c===cat);
 return `<div class="warnbox" role="note"><b>Somente referência de direção.</b> Estas imagens vieram dos anexos do projeto e incluem marcas de terceiros. Os direitos não foram liberados: não publicar, não usar como arte final. Servem para orientar luz, composição e ritmo.</div>
 <div class="chips gcats">${chips}</div>
 ${cat!=='todas'?`<p class="gnote"><b>${GCATS[cat][0]}.</b> ${GCATS[cat][1]}. Uso na campanha: ${GUSO[cat]}</p>`:''}
 <div class="gref">${list.map((r,i)=>`<figure class="gref-i"><img loading="lazy" src="${r.u}" alt="Referência ${esc(GCATS[r.c][0])}: ${esc(r.f)}"><figcaption><b>${esc(GCATS[r.c][0])}</b><span>${esc(r.f.replace(/\.[a-z]+$/i,''))}</span></figcaption></figure>`).join('')}</div>`}};
document.addEventListener('click',e=>{const g=e.target.closest('[data-gcat]');if(g){U.gcat=g.dataset.gcat;render();return}
 const c=e.target.closest('[data-cptxt]');if(c){copyText(c.dataset.cptxt,c.dataset.cplabel||'Mensagem copiada. Cole no Direct.')}
 const z=e.target.closest('[data-cob]');if(z){U.cob=z.dataset.cob;render()}
 const o=e.target.closest('[data-orcgen]');if(o){U.orc={pk:(document.getElementById('orc_pk')||{}).value||'duvida',md:(document.getElementById('orc_md')||{}).value||'',an:(document.getElementById('orc_an')||{}).value||'',us:(document.getElementById('orc_us')||{}).value||''};render()}});
/* cobertura: zonas do carro visto de cima. A composição exata de cada cobertura depende da lista oficial de peças da HOPE */
const ZON=[
 {k:'para-choque',n:'Para-choque dianteiro',d:'M92 40 Q140 22 188 40 L184 58 Q140 48 96 58Z',f:1},
 {k:'capo',n:'Capô',d:'M100 60 Q140 52 180 60 L176 130 Q140 138 104 130Z',f:1},
 {k:'paralamas',n:'Para-lamas dianteiros',d:'M82 62 L98 62 L102 128 L84 124Z M182 62 L198 62 L196 124 L178 128Z',f:1},
 {k:'farois',n:'Faróis',d:'M88 44 L108 46 L106 56 L90 56Z M172 46 L192 44 L190 56 L174 56Z',f:1},
 {k:'retrovisores',n:'Retrovisores',d:'M72 132 L84 128 L86 142 L72 142Z M196 128 L208 132 L208 142 L194 142Z',f:1},
 {k:'portas',n:'Portas',d:'M84 150 L102 150 L102 238 L84 238Z M178 150 L196 150 L196 238 L178 238Z',f:0},
 {k:'teto',n:'Teto',d:'M106 160 Q140 152 174 160 L172 232 Q140 240 108 232Z',f:0},
 {k:'colunas',n:'Colunas e soleiras',d:'M84 240 L102 240 L104 262 L86 262Z M178 240 L196 240 L194 262 L176 262Z',f:0},
 {k:'tampa',n:'Tampa traseira',d:'M104 266 Q140 272 176 266 L172 316 Q140 324 108 316Z',f:0},
 {k:'para-choque-t',n:'Para-choque traseiro',d:'M96 322 Q140 332 184 322 L188 340 Q140 354 92 340Z',f:0}];
NEWM.show_cob={id:'cob',title:'Mapa de cobertura',sub:'Escolha Frontal ou Full e veja o que fica coberto',span:7,html:()=>{
 const m=U.cob||'frontal',on=z=>m==='full'||z.f;
 const svg=`<svg viewBox="0 0 280 370" class="cobmap" role="img" aria-label="Carro visto de cima, cobertura ${m==='full'?'Full':'Frontal'}"><path d="M70 50 Q140 14 210 50 L222 140 L222 270 L206 346 Q140 372 74 346 L58 270 L58 140Z" fill="var(--sunk)" stroke="var(--line2)" stroke-width="2"/>${ZON.map(z=>`<path d="${z.d}" fill="${on(z)?'var(--teal)':'var(--paper)'}" fill-opacity="${on(z)?.78:.5}" stroke="${on(z)?'var(--teal)':'var(--line2)'}" stroke-width="1.5"><title>${esc(z.n)}: ${on(z)?'coberta':'não coberta'}</title></path>`).join('')}</svg>`;
 return `<div class="cobbox"><div><div class="seg" role="group" aria-label="Cobertura"><button class="chip ${m==='frontal'?'on':''}" data-cob="frontal">Frontal</button><button class="chip ${m==='full'?'on':''}" data-cob="full">Full</button></div>${svg}<p class="mut sm">Mapa ilustrativo. A lista oficial de peças de cada cobertura precisa ser confirmada pela HOPE antes da publicação.</p></div>
 <div><h4>${m==='full'?'Full: carro todo':'Frontal: áreas mais expostas'}</h4><ul class="zl">${ZON.map(z=>`<li class="${on(z)?'on':''}"><i></i>${esc(z.n)}<em>${on(z)?'coberta':'fora'}</em></li>`).join('')}</ul></div></div>`}};
NEWM.show_cam={id:'cam',title:'Camadas da película',sub:'O que existe entre a pintura e o ambiente',span:5,html:()=>{
 const L=[['Camada superior','Superfície de proteção. É o que recebe o sol, a sujeira e os microrriscos.','var(--teal)'],['Filme principal','Corpo da película: absorve pequenos impactos.','var(--blue)'],['Adesivo','Fixa a película na pintura. Deve ser removível com técnica.','var(--gold)'],['Pintura e verniz do carro','O que a película protege. Mantém o acabamento original.','var(--brown)']];
 return `<div class="camst">${L.map((l,i)=>`<div class="cam" style="--c:${l[2]};margin-left:${i*6}px"><b>${l[0]}</b><span>${esc(l[1])}</span></div>`).join('')}</div>
 <div class="pdn"><div><h4>O que ajuda a proteger</h4><ul><li>Riscos leves do dia a dia</li><li>Pequenas pedras e brita na estrada</li><li>Manchas e sujeira difícil</li></ul></div><div><h4>O que não promete</h4><ul><li>Não deixa o carro à prova de dano</li><li>Não corrige riscos ou amassados que já existem</li><li>Espessura e garantia só com dado confirmado pela HOPE</li></ul></div></div>
 <p class="mut sm">Esquema ilustrativo. Espessuras, marca e garantia não foram informadas: <b>[dado técnico confirmado]</b> antes de qualquer peça citar números.</p>`}};
NEWM.show_cmp={id:'cmp',title:'Frontal ou Full: qual faz sentido',sub:'Comparação sem preço',span:7,html:()=>{
 const R=[['Áreas cobertas','Frente do carro: para-choque, capô, para-lamas, faróis e retrovisores','Carro todo, com a lista de peças definida no orçamento'],['Para quem faz sentido','Quem roda em estrada, quer proteger a parte mais atingida e começar por ela','Quem quer proteção completa e manter o carro igual por mais tempo'],['Uso e rotina','Mais pedras e insetos na frente','Garagem, rua, viagem: exposição em todo o carro'],['Valor','Sob orçamento pelo Direct','Sob orçamento pelo Direct'],['Prazo de instalação','[prazo confirmado]','[prazo confirmado]'],['Como decidir','Mande modelo e ano','Mande modelo, ano e rotina']];
 return `<div class="tw"><table class="tbl"><thead><tr><th></th><th>Frontal</th><th>Full</th></tr></thead><tbody>${R.map(r=>`<tr><th>${r[0]}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div><p class="mut sm">Conteúdo base das peças “Frontal ou Full” e “Escolha sua proteção”. Nenhum valor é publicado: o preço sai só no atendimento.</p>`}};
NEWM.show_orc={id:'orc',title:'Montar o pedido de orçamento',sub:'Gera a mensagem para o Direct',span:5,html:()=>{
 const o=U.orc||{pk:'duvida',md:'',an:'',us:''};
 const pk={frontal:'a cobertura Frontal',full:'a cobertura Full',duvida:'a cobertura que faz sentido para o meu carro'}[o.pk]||'';
 const msg=`Olá, HOPE! Quero um orçamento de película de proteção (PPF). Tenho interesse em ${pk}.\nCarro: ${o.md||'[modelo]'} ${o.an||'[ano]'}\nUso: ${o.us||'[rotina do carro]'}\nPode me indicar a melhor opção e o próximo passo?`;
 return `<div class="orcf"><label>Cobertura<select id="orc_pk"><option value="duvida"${o.pk==='duvida'?' selected':''}>Ainda não sei</option><option value="frontal"${o.pk==='frontal'?' selected':''}>Frontal</option><option value="full"${o.pk==='full'?' selected':''}>Full</option></select></label>
 <label>Modelo<input id="orc_md" value="${esc(o.md)}" placeholder="Ex.: modelo do carro"></label><label>Ano<input id="orc_an" value="${esc(o.an)}" placeholder="Ex.: ano"></label><label>Uso<input id="orc_us" value="${esc(o.us)}" placeholder="Estrada, cidade, garagem"></label>
 <button class="btn" data-orcgen="1">Montar mensagem</button></div>
 <pre class="orcm">${esc(msg)}</pre><button class="btn primary" data-cptxt="${esc(msg)}">Copiar para o Direct</button>
 <p class="mut sm">Chamada: Peça seu orçamento pelo Direct. A HOPE responde com valor e prazo depois de avaliar o carro.</p>`}};

/* v4: numera os indicadores de cada bloco para personalização individual */
function stampKpis(){document.querySelectorAll('.page .mod').forEach(m=>{let i=0;m.querySelectorAll('.k,.kpis>div,.f6s,.kcard.ct,.kpi').forEach(k=>{k.dataset.ki=i++})})}
const _render4=render;render=function(){_render4.apply(this,arguments);stampKpis()};
