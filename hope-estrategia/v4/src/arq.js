/* ===== v4: arquitetura integrada (no máximo três abas por ambiente) ===== */
const NEWM={};
const SEC=(si,t,sub)=>({id:'sec'+si,title:false,span:12,html:()=>`<div class="sech2"><h2>${esc(t)}</h2>${sub?`<p>${esc(sub)}</p>`:''}</div>`});
/* cada aba nova reúne blocos existentes por finalidade; 'chave:id' pega um bloco, 'chave:*' pega todos, 'N:id' é bloco novo */
const MERGE={
 'central.visao':[{it:['central.:cad','central.:hero','N:funil6','N:reg','central.:semana','central.:producao','central.:distrib']}],
 'central.prior':[{it:['central.:acoes','central.:bloqueios','central.:proximas','central.:gravacoes','central.:pub']}],
 'estrategia.arq':[{t:'Posicionamento e arquitetura',s:'Do posicionamento ao conteúdo: o que sustenta cada camada.',it:['estrategia.mapa:*','estrategia.hier:*']},{t:'Públicos e mensagens',s:'Quem a campanha procura e o que dizer a cada pessoa.',it:['estrategia.msg:*']}],
 'estrategia.aq':[{t:'Aquisição',s:'Como cada estratégia se transforma em contrato.',it:['estrategia.alav:*']}],
 'estrategia.jornada':[{t:'Jornada e níveis de consciência',s:'O que a pessoa pergunta, o que precisa ouvir e qual conteúdo responde.',it:['estrategia.jornada:*','estrategia.obj:niv']},{t:'Objeções',s:'Cada objeção, a resposta e o conteúdo que a enfrenta.',it:['estrategia.obj:obj','estrategia.obj:regra']},{t:'Como tudo se alimenta',it:['estrategia.fluxo:*']}],
 'estrategia.mapas':[{it:['estrategia.explorar:*','estrategia.dash:*']}],
 'editorial.cal':[{it:['editorial.cal:*','editorial.frentes:sem']}],
 'editorial.cron':[{t:'Frentes e cronograma',it:['editorial.frentes:fr','editorial.frentes:mf','editorial.frentes:gantt']},{t:'Dependências e prioridades',it:['editorial.dep:*']}],
 'editorial.dist':[{t:'Perfil e destaques',s:'O que a pessoa encontra ao abrir o perfil da HOPE.',it:['editorial.perfil:*']},{t:'Orgânico e anúncio',s:'Qual conteúdo permanece orgânico e qual pode receber investimento.',it:['publicidade.painel:rel','publicidade.estrutura:orig']}],
 'studio.galeria':[{it:['studio.conteudos:*']}],
 'studio.perfil':[{it:['N:insta']}],
 'studio.producao':[{t:'Painel de produção',it:['studio.painel:*']},{t:'Stories: quadros 1080 × 1920',s:'Cada Story com a interação, a posição e a peça que ele aprofunda.',it:['N:stories']},{t:'Sessões de gravação',it:['studio.sessoes:*']}],
 'publicidade.camp':[{t:'Argumentos e campanhas',it:['publicidade.painel:topo','publicidade.painel:args','publicidade.painel:comp','publicidade.estrutura:arv']},{t:'Quando ajustar',it:['publicidade.painel:cri']}],
 'publicidade.desemp':[{t:'Resultados reais',it:['publicidade.painel:res']},{t:'Verba (teto de referência, não é gasto)',it:['publicidade.verba:*']},{t:'Decisão',it:['publicidade.estrutura:crit','publicidade.estrutura:dec','publicidade.teste:*']}],
 'comercial.painel':[{t:'Situação das conversas',it:['comercial.painel:meta','N:funil6','comercial.painel:funil','comercial.painel:orig','comercial.painel:perd']},{t:'Registro e acompanhamento',it:['comercial.contatos:novo','comercial.contatos:quadro','comercial.painel:prop']}],
 'comercial.contratos':[{t:'Contratos',it:['comercial.contratos:*']},{t:'Agenda e capacidade de instalação',it:['comercial.painel:agenda','comercial.painel:cap','comercial.painel:cen']}],
 'comercial.atend':[{it:['comercial.atend:*','comercial.contatos:ref','comercial.contatos:kit']}],
 'resultados.ind':[{it:['resultados.:res','resultados.:fml']}],
 'resultados.diag':[{it:['resultados.:nov','N:diag']}],
 'biblioteca.mat':[{t:'Pendências',it:['biblioteca.pend:*']},{t:'Divergências e fontes',it:['biblioteca.diverg:*']},{t:'Logotipo e imagens',it:['biblioteca.imgs:logo','biblioteca.imgs:up']}],
 'biblioteca.refs':[{t:'Referências visuais do projeto',it:['N:galref']},{t:'Referências de mercado',it:['biblioteca.refs:*']}],
 'showroom.cobertura':[{it:['N:show_cob','N:show_cam']}],
 'showroom.pacote':[{it:['N:show_cmp','N:show_orc']}],
 'config.pers':[{it:['config.aparencia:*']}],
 'config.dados':[{it:['config.estrutura:*','config.dados:*']}]
};
const SPANS={'central.visao':{funil6:8,reg:4,'central_~producao':6,'central_~distrib':6},'estrategia.aq':{'estrategia_alav~mix':6,'estrategia_alav~seg':6}};
function baseMods(key){const o=baseMods0(key),sp=SPANS[key];if(sp)o.forEach((m,i)=>{if(sp[m.id])o[i]=Object.assign({},m,{span:sp[m.id]})});return o}
function baseMods0(key){const M=MERGE[key];if(!M)return MODS[key]||[];const out=[];
  M.forEach((s,si)=>{if(s.t)out.push(SEC(si,s.t,s.s));s.it.forEach(r=>{const[k,id]=r.split(':');if(k==='N'){if(NEWM[id])out.push(NEWM[id]);return}
    (MODS[k]||[]).forEach(m=>{if(id==='*'||id===m.id)out.push(Object.assign({},m,{id:k.replace(/\./,'_')+'~'+m.id}))})})});return out}
/* ===== páginas ===== */
(function(){const T=(id,nome,desc,tabs)=>({id,nome,desc,tabs});
 const P=[
  T('central','Central de comando','Situação real da campanha, o que fazer agora e o que bloqueia a execução.',[['visao','Visão executiva'],['prior','Prioridades']]),
  T('estrategia','Estratégia','Posicionamento, públicos, mensagens e jornada: tudo o que orienta os conteúdos.',[['arq','Posicionamento e públicos'],['aq','Aquisição'],['jornada','Jornada do consumidor'],['mapas','Mapas e análises']]),
  T('editorial','Planejamento','Calendário, cronograma, dependências e distribuição das 30 peças.',[['cal','Calendário integrado'],['cron','Cronograma'],['dist','Distribuição']]),
  T('studio','Estúdio de conteúdo','Galeria das peças, fichas completas e produção.',[['galeria','Galeria'],['perfil','Perfil do Instagram'],['producao','Produção']]),
  T('showroom','Showroom PPF','Ferramenta para explicar o PPF ao cliente: coberturas, camadas e pedido de orçamento.',[['cobertura','Cobertura e camadas'],['pacote','Frontal ou Full e orçamento']]),
  T('publicidade','Publicidade','Argumentos, campanhas, verba de referência e critérios de decisão.',[['camp','Campanhas'],['desemp','Desempenho e decisão']]),
  T('comercial','Comercial','Do primeiro contato ao contrato e à instalação.',[['painel','Conversas e funil'],['contratos','Contratos e instalações'],['atend','Atendimento']]),
  T('resultados','Resultados','Somente dados digitados por você. Nada é simulado.',[['ind','Indicadores'],['diag','Registro e diagnóstico']]),
  T('biblioteca','Biblioteca','Pendências, fontes, referências visuais e materiais de apoio.',[['mat','Materiais'],['refs','Referências']]),
  T('config','Configurações','Personalização da plataforma e gestão de dados.',[['pers','Personalização'],['dados','Gestão de dados']])];
 PAGES.length=0;P.forEach(p=>PAGES.push(p))})();
IC.showroom='M4 15l2-5h12l2 5M6 15v3M18 15v3M3 15h18M8 10l1.5-3h5L16 10';
/* nomes antigos de abas continuam funcionando em links e endereços salvos */
const ALIAS={'central.':'visao','estrategia.mapa':'arq','estrategia.hier':'arq','estrategia.msg':'arq','estrategia.alav':'aq','estrategia.fluxo':'jornada','estrategia.jornada':'jornada','estrategia.obj':'jornada','estrategia.explorar':'mapas','estrategia.dash':'mapas',
 'editorial.cal':'cal','editorial.frentes':'cron','editorial.dep':'cron','editorial.perfil':'dist','studio.conteudos':'galeria','studio.painel':'producao','studio.sessoes':'producao',
 'publicidade.painel':'camp','publicidade.verba':'desemp','publicidade.estrutura':'camp','publicidade.teste':'desemp','comercial.painel':'painel','comercial.contatos':'painel','comercial.contratos':'contratos','comercial.atend':'atend',
 'resultados.':'ind','biblioteca.pend':'mat','biblioteca.diverg':'mat','biblioteca.refs':'refs','biblioteca.imgs':'mat','config.aparencia':'pers','config.estrutura':'dados','config.dados':'dados'};
const fixTab=(p,t)=>{const pp=PAGES.find(x=>x.id===p);if(!pp)return t;if(pp.tabs&&pp.tabs.some(x=>x[0]===t))return t;return ALIAS[p+'.'+(t||'')]||(pp.tabs?pp.tabs[0][0]:'')};
/* ===== orientação de cada tela: onde estou, o que olhar, o que fazer ===== */
const ORIENT={
 'central.visao':['Mostra a situação real da campanha e o caminho até os 20 contratos.','O progresso de contratos e as seis etapas do funil.','Registre a conversa do dia ou abra a próxima publicação.'],
 'central.prior':['Reúne o que precisa de ação, a decisão ou a confirmação que trava conteúdos.','A primeira ação da lista e as pendências que bloqueiam peças.','Resolva uma pendência ou abra a ficha da próxima peça.'],
 'estrategia.aq':['Dez estratégias, nove alavancas e três motores de contrato.','A proporção entre plano e realidade.','Abra a estratégia para ver as peças ligadas.'],
 'estrategia.arq':['Liga posicionamento, públicos, mensagens e estratégias de aquisição.','Como cada público recebe uma mensagem diferente.','Selecione um público para ver conteúdos, objeções e anúncios ligados a ele.'],
 'estrategia.jornada':['Mostra o caminho da pessoa, da descoberta ao contrato.','A pergunta de cada nível de consciência e o conteúdo que responde.','Abra uma objeção para ver a resposta e as peças que a enfrentam.'],
 'estrategia.mapas':['Visualizações para enxergar concentração, falta e prioridade.','Onde há muito conteúdo e onde falta.','Clique em um bloco do mapa para listar as peças.'],
 'editorial.cal':['Calendário de 19/12 a 31/01 com publicações, Stories e Destaques.','A semana atual e os dias com mais de uma publicação principal.','Arraste uma peça para outro dia ou abra a ficha.'],
 'editorial.cron':['Mostra o que acontece ao mesmo tempo e o que depende de quê.','Frentes simultâneas e dependências bloqueadas.','Ajuste a prioridade das peças no quadro.'],
 'editorial.dist':['Define o que a pessoa vê no perfil e o que é orgânico ou anúncio.','As três publicações fixadas e a origem de cada anúncio.','Confirme o que permanece orgânico.'],
 'studio.galeria':['Galeria das 30 peças com capa, finalidade, data e próxima ação.','A situação e a próxima ação de cada peça.','Abra uma peça: estratégia, criação, produção e publicação estão na mesma ficha.'],
 'studio.perfil':['Simulação do perfil da HOPE com as capas planejadas.','A harmonia do feed e a distribuição dos temas ao longo das semanas.','Clique em uma publicação para abrir a ficha criativa.'],
 'studio.producao':['Quadro de produção e sessões de gravação.','O que aguarda gravação e o que está em revisão.','Defina a sessão de gravação das peças pendentes.'],
 'showroom.cobertura':['Explica ao cliente o que o PPF protege, em camadas e por região do carro.','O mapa de cobertura e as camadas do filme.','Toque em uma região para ver o que ela protege.'],
 'showroom.pacote':['Compara Frontal e Full sem publicar preço e monta o pedido de orçamento.','As áreas incluídas em cada pacote.','Escolha o pacote e copie a mensagem para o Direct.'],
 'publicidade.camp':['Liga cada argumento a um anúncio, a um público e a um conteúdo orgânico.','Os quatro argumentos e o que nasce de cada publicação.','Confirme o argumento antes de produzir o criativo.'],
 'publicidade.desemp':['Resultados reais, teto de referência e regras de decisão. Nada é ativado aqui.','Os números reais por anúncio, quando existirem.','Registre dados reais ou marque o sinal observado.'],
 'comercial.painel':['Acompanha cada conversa do primeiro contato à instalação.','Conversas, propostas, contratos e instalações, separados.','Registre o contato e atualize a etapa.'],
 'comercial.contratos':['Registra contratos e reserva instalações. Contrato não é instalação.','A agenda de instalação e a capacidade.','Registre o contrato e reserve a data.'],
 'comercial.atend':['Material de apoio para atender no Direct.','O fluxo de atendimento e as mensagens prontas.','Copie a mensagem certa e registre o contato.'],
 'resultados.ind':['Indicadores calculados somente de dados registrados.','Os números reais e as fórmulas.','Registre as métricas da semana.'],
 'resultados.diag':['Registro manual de métricas e leitura dos números.','O que foi registrado e o que ainda falta.','Digite os dados reais do período.'],
 'biblioteca.mat':['Pendências, divergências entre fontes e imagens.','Pendências que bloqueiam conteúdos.','Resolva uma pendência para liberar peças.'],
 'biblioteca.refs':['Referências visuais do projeto e referências de mercado.','As imagens por categoria e o uso previsto em cada peça.','Abra uma imagem para ver onde ela será usada.'],
 'config.pers':['Estilos, temas e regras visuais da plataforma.','A galeria de estilos.','Escolha um estilo ou clique em Personalizar para editar um elemento.'],
 'config.dados':['Menu, abas, backup, importação e dados da campanha.','O backup mais recente.','Exporte um backup antes de mudanças grandes.']};
function orientHtml(){const k=curKey(),o=ORIENT[k];if(!o)return'';return `<div class="orient" aria-label="Orientação da tela"><div><small>Para que serve</small><p>${esc(o[0])}</p></div><div><small>Observe primeiro</small><p>${esc(o[1])}</p></div><div><small>Próximo passo</small><p>${esc(o[2])}</p></div></div>`}
/* ===== blocos novos da central e do comercial ===== */
const semAtual=()=>{const t=hoje();for(let i=0;i<SEMANAS.length;i++)if(t<=SEMANAS[i][1])return i;return SEMANAS.length-1};
const instConcl=()=>S.com.contratos.filter(k=>k.status!=='Cancelado'&&k.instalacao==='Realizada').length;
NEWM.funil6={id:'funil6',title:'Do primeiro contato à instalação',sub:'Somente dados registrados. Contrato e instalação são etapas separadas.',span:12,html:()=>{
 const f=funil(),k=contratosAtivos().length,m=S.cfg.metaContratos,ag=S.com.agenda.length,ic=instConcl(),cs=S.com.contatos;
 const st=[['Conversas iniciadas',f[0].value,'#8a8f95'],['Qualificadas',f[1].value,'#C5A575'],['Propostas enviadas',f[2].value,'#356C95'],['Contratos formalizados',k,'#357553'],['Instalações agendadas',ag,'#7258A1'],['Instalações concluídas',ic,'#287778']];
 const mx=Math.max(1,...st.map(x=>x[1]));
 const wk=SEMANAS.map((w,i)=>{const fut=w[0]>hoje(),c=cs.filter(x=>x.data>=w[0]&&x.data<=w[1]).length,ct=S.com.contratos.filter(x=>x.status!=='Cancelado'&&x.data>=w[0]&&x.data<=w[1]).length;return {i,fut,c,ct}});
 const wm=Math.max(1,...wk.map(x=>x.c));
 return `<div class="f6"><div class="f6g">${st.map((x,i)=>`<div class="f6s" style="--c:${x[2]}"><small>${i+1}</small><b>${x[1]}</b><span>${x[0]}</span><i style="width:${Math.round(x[1]/mx*100)}%"></i></div>`).join('')}</div>
 <div class="f6b"><div class="f6r">${ring(k,m,{size:118,color:'var(--green)',txt:k+'/'+m,sub:'contratos',label:'Contratos formalizados'})}<div><p>${k?`Faltam <b>${Math.max(0,m-k)}</b> contratos para a meta de ${m} até ${fmtDL(S.cfg.fim)}.`:`Meta: <b>${m} contratos</b> até ${fmtDL(S.cfg.fim)}. Nenhum contrato registrado ainda.`}</p><p class="small mut">${cs.length?`Conversão real: ${(k/cs.length*100).toFixed(1).replace('.',',')}% (${k} de ${cs.length} conversas).`:'Sem conversas registradas, nenhuma taxa real é calculada.'} Os cenários de 10%, 15% e 20% ficam em Comercial e são hipóteses.</p></div></div>
 <div class="f6w" role="img" aria-label="Conversas registradas por semana"><small>Conversas por semana · semanas futuras aparecem como “a registrar”, não como queda</small><div>${wk.map(x=>`<div class="${x.fut?'fut':''}"><span style="height:${x.fut?0:Math.round(x.c/wm*100)}%"></span><b>${x.fut?'—':x.c}</b><em>Sem. ${x.i+1}</em></div>`).join('')}</div></div></div></div>`}};
NEWM.reg={id:'reg',title:'Registrar conversa',sub:'Registro rápido do Direct, sem sair da Central',span:12,html:()=>`<div class="form">${fld('Modelo do carro *','<input id="o_m" placeholder="Ex.: Corolla">',3)}${fld('Ano','<input id="o_y" type="number" min="1990" max="2030">',2)}${fld('Origem',`<select id="o_o">${ORIGENS.map(x=>`<option>${x}</option>`).join('')}</select>`,3)}${fld('Conteúdo de origem',`<select id="o_c"><option value="">—</option>${S.contents.map(c=>`<option value="${c.id}">${esc(trunc(c.titulo,40))}</option>`).join('')}</select>`,4)}${fld('Interesse','<select id="o_i"><option>Indefinido</option><option>Frontal</option><option>Full</option></select>',2)}${fld('Etapa',`<select id="o_e">${ESTAGIOS.map(x=>`<option>${x}</option>`).join('')}</select>`,3)}${fld('Motivo (se perdida)',`<select id="o_p"><option value="">—</option>${MOTIVOS.map(x=>`<option>${x}</option>`).join('')}</select>`,4)}<input type="hidden" id="o_d" value="${hoje()}"><input type="hidden" id="o_a" value=""><input type="hidden" id="o_v" value=""><input type="hidden" id="o_n" value=""><div class="w3"><button class="btn primary" data-act="addcontato">Registrar conversa</button></div></div><p class="mut small">Registrada hoje (${fmtD(hoje())}). Valor, motivo de perda e notas se completam em Comercial › Conversas e funil.</p>`};
NEWM.diag={id:'diag',title:'Diagnóstico',sub:'O que os dados registrados já permitem afirmar',span:12,html:()=>{const cs=S.com.contatos,k=contratosAtivos().length,ms=S.metricas.length,ads=S.ads.length;const l=[];
 l.push(ms?`${ms} registro(s) de métricas digitados.`:'Nenhuma métrica registrada: os indicadores ficam em branco em vez de estimados.');
 l.push(cs.length?`${cs.length} conversa(s) e ${k} contrato(s) registrados.`:'Nenhuma conversa registrada: a conversão real ainda não existe.');
 l.push(`${ads} argumentos publicitários prontos; nenhum anúncio ativado por esta central.`);
 return `<ul class="plain">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}};

NEWM.stories={id:'stories',title:false,span:12,html:()=>{const L=S.stories.slice().sort((x,y)=>x.date<y.date?-1:1);
 const ICON={'Caixa de perguntas':'Pergunta','Enquete':'Enquete','Chamada para o Direct':'Link para o Direct'};
 return `<p class="mut small">Quadros ilustrativos em 9:16. Faixas tracejadas: margens seguras (250 px no topo, 340 px embaixo). O texto é o exato previsto; a arte final ainda precisa ser montada.</p><div class="stg">${L.map(s=>{const c=byId('contents',s.aprofunda);return `<div class="stf"><div class="stp"><i class="m1"></i><i class="m2"></i><div class="stt">“${esc((s.texto||'').replace(/[“”"]/g,''))}”</div><div class="sts">${esc(ICON[s.tipo]||s.tipo)}</div></div><b>${esc(s.tipo)}</b><small>${fmtD(s.date)} · destaque: ${esc(s.destaque)}</small><small>Conversa no Direct: ${esc(s.direct==='—'?'não abre conversa':s.direct)}</small>${c&&c.id?`<button class="btn sm" data-open="${c.id}">Aprofunda: ${esc(trunc(c.titulo,26))}</button>`:''}<small class="mut">${esc(trunc(s.proposito,70))}</small></div>`}).join('')}</div>`}};
