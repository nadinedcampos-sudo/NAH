/* HOPE · favoritos, histórico, comparação de períodos, contexto dos gráficos e orientação de dados ausentes */

/* ---------- favoritos e histórico ---------- */
const REC_T = {
  task: { n: 'Tarefa', get: id => taskById(id), lb: x => `${fd(x.date)} ${x.hora} · ${x.titulo}`, open: id => taskDrawer(id) },
  ev: { n: 'Peça/evento', get: id => evById(id), lb: x => `${fd(x.data)} · ${x.titulo}`, open: id => evDrawer(id) },
  opp: { n: 'Oportunidade', get: id => S.opps.find(o => o.id === id), lb: x => `${x.nome || 'Sem nome'} · ${x.modelo || ''} · ${x.etapa}`, open: id => oppDrawer(id) },
  ad: { n: 'Anúncio', get: id => S.ads.find(a => a.id === id), lb: x => `${x.codigo} · ${x.tipo || ''}`, open: id => adDrawer(id) },
  tema: { n: 'Tema', get: id => temaById(id), lb: x => `Tema ${x.id} · ${x.titulo}`, open: id => go('estudio', u => { u.st.tema = id; }) }
};
function favList() { return (S.fav = S.fav || []); }
function isFav(t, id) { return favList().some(f => f.t === t && f.id === id); }
function toggleFav(t, id) { const L = favList(); const i = L.findIndex(f => f.t === t && f.id === id); if (i >= 0) L.splice(i, 1); else L.unshift({ t, id }); save(i >= 0 ? 'Removido dos favoritos' : 'Adicionado aos favoritos'); }
function recordHist(t, id) { if (!id || !REC_T[t] || !REC_T[t].get(id)) return; if (S.hist && S.hist[0] && S.hist[0].t === t && S.hist[0].id === id) return; const H = S.hist = (S.hist || []).filter(h => !(h.t === t && h.id === id)); H.unshift({ t, id, at: new Date().toISOString() }); S.hist = H.slice(0, 25); save(); }
const STAR = on => `<svg viewBox="0 0 24 24" width="16" height="16" style="fill:${on ? '#ECD29D' : 'none'};stroke:${on ? '#A37A42' : 'currentColor'};stroke-width:1.8"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8-4.3-4.1 5.9-.8z"/></svg>`;
function starBtn(t, id) { return `<button type="button" class="btn ghost sm favb" data-fav="${t}:${id}" aria-pressed="${isFav(t, id)}" title="${isFav(t, id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">${STAR(isFav(t, id))}</button>`; }
['taskDrawer:task', 'evDrawer:ev', 'oppDrawer:opp', 'adDrawer:ad'].forEach(p => {
  const [fn, t] = p.split(':'); const orig = window[fn]; if (typeof orig !== 'function') return;
  window[fn] = function (id, ...a) { const r = orig.call(this, id, ...a); const rid = typeof id === 'object' && id ? id.id : id; if (rid && REC_T[t].get(rid)) { recordHist(t, rid); const h = $('#dwh'); if (h && !h.querySelector('.favb')) { const x = h.querySelector('.x'); if (x) x.insertAdjacentHTML('beforebegin', starBtn(t, rid)); } } return r; };
});
function favPanel() {
  const row = (r, k) => { const T = REC_T[r.t]; const x = T && T.get(r.id); if (!x) return ''; return `<button type="button" class="favrow" data-fopen="${r.t}:${r.id}"><span class="xs mut" style="width:86px;flex:none">${T.n}</span><span class="small">${esc(T.lb(x))}</span>${k === 'h' ? `<span class="xs mut" style="margin-left:auto;white-space:nowrap">${new Date(r.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>` : ''}</button>`; };
  const F = favList().map(r => row(r, 'f')).join(''), H = (S.hist || []).slice(0, 12).map(r => row(r, 'h')).join('');
  return `<h3>Favoritos</h3>${F || '<p class="small mut">Marque a estrela em uma tarefa, peça, oportunidade, anúncio ou tema para guardá-lo aqui.</p>'}<h3 style="margin-top:14px">Abertos recentemente</h3>${H || '<p class="small mut">Os registros que você abrir aparecem aqui.</p>'}`;
}

/* ---------- comparação de períodos ---------- */
function prevRange() { const r = range(); const len = diffD(r[0], r[1]) + 1; return [addD(r[0], -len), addD(r[0], -1)]; }
function cmpTxt(cur, prev, fmt = v => nf(v)) {
  if (!UI.cmp) return ''; if (prev == null || isNaN(prev)) return '<span class="cmp na">anterior sem registros</span>';
  if (cur == null || isNaN(cur)) return `<span class="cmp na">anterior ${fmt(prev)}</span>`;
  const d = cur - prev; const cls = d > 0 ? 'up' : d < 0 ? 'down' : 'eq';
  return `<span class="cmp ${cls}">${d > 0 ? '▲' : d < 0 ? '▼' : '='} ${d > 0 ? '+' : ''}${fmt(d)} vs anterior</span>`;
}

/* ---------- contexto de cada gráfico ---------- */
const CHART_INFO = {
  'Meta comercial': { fin: 'Mostrar quanto da meta de fechamentos já foi conquistado e se o ritmo atual chega lá.', fonte: 'Oportunidades na etapa Venda (Vendas) e meta em Configurações.', calc: 'Cada segmento é um fechamento. Contam vendas pela data de fechamento dentro do período. O anel interno é a fração do período da campanha já decorrida; segmentos claros são a projeção no ritmo atual.', inter: 'Se o anel interno avança mais rápido que os segmentos preenchidos, o ritmo está abaixo do necessário.', rel: 'Vendas (registros), Aquisição (origem das vendas), Minha Operação (rotina comercial).', dec: 'Reforçar captação ou retornos quando a projeção fica abaixo do mínimo.' },
  'Evolução comercial por semana': { fin: 'Comparar volume de conversas e orçamentos com o acumulado de vendas e o ritmo ideal.', fonte: 'Oportunidades: data de entrada, data de orçamento e data de fechamento.', calc: 'Barras: oportunidades que entraram e orçamentos enviados em cada semana. Linha: vendas acumuladas pela data de fechamento. Pontilhado: ritmo linear até a meta.', inter: 'Barras altas com linha parada indicam conversão travada; linha abaixo do pontilhado indica atraso na meta.', rel: 'Vendas, Aquisição.', dec: 'Escolher se o problema é volume (captação) ou conversão (atendimento e proposta).' },
  'Funil do período': { fin: 'Ver onde as oportunidades param entre a conversa e a venda.', fonte: 'Oportunidades que entraram no período (mesma coorte).', calc: 'Cada camada conta oportunidades únicas da coorte que alcançaram a etapa. As taxas são a passagem da camada anterior para a seguinte.', inter: 'A maior queda entre camadas é o gargalo do período.', rel: 'Vendas (pipeline), Minha Operação (retornos).', dec: 'Atacar a etapa com a menor taxa de passagem.' },
  'Funil comercial': { fin: 'Ver a passagem entre etapas do CRM.', fonte: 'Oportunidades da coorte do período.', calc: 'Oportunidades únicas por etapa alcançada; taxa = etapa ÷ etapa anterior.', inter: 'Queda forte em orçamento costuma ser preço ou prazo; em qualificação, público.', rel: 'Aquisição, Estratégia (temas 09 e 10).', dec: 'Ajustar abordagem ou mensagem da etapa com pior passagem.' },
  'Operação integrada': { fin: 'Mostrar o estado de cada frente da cadeia, da estratégia ao resultado.', fonte: 'Validações dos temas, tarefas de produção, peças publicadas, anúncios, oportunidades e receita.', calc: 'Cada bloco tem sua regra: validações feitas ÷ total; produções concluídas ÷ previstas; publicações feitas ÷ previstas; investido ÷ verba; qualificadas ÷ conversas; fechamentos ÷ meta; recebido ÷ fechado.', inter: 'Impedimentos indicam o que trava a frente; selecione o bloco para ver os registros.', rel: 'Todos os ambientes.', dec: 'Escolher em qual frente agir primeiro.' },
  'Avanço por frente': { fin: 'Comparar lado a lado o avanço de cada frente contra o próprio objetivo.', fonte: 'As mesmas regras da Operação integrada.', calc: 'Cada anel vai de 0 a 100% do objetivo daquela frente.', inter: 'Frentes atrasadas em relação às outras sinalizam desequilíbrio, por exemplo muito conteúdo e pouco atendimento.', rel: 'Operação integrada.', dec: 'Rebalancear tempo entre produção, publicação e atendimento.' },
  'Taxas de passagem': { fin: 'Ler as taxas de conversão do funil em formato de medidor.', fonte: 'Coorte de oportunidades do período.', calc: 'Qualificação = qualificadas ÷ conversas; Orçamento = orçamentos ÷ qualificadas; Fechamento = vendas ÷ orçamentos. Tempo decorrido = dias passados ÷ dias da campanha.', inter: 'Sem conversas a taxa não existe e aparece “—”, não zero.', rel: 'Vendas.', dec: 'Priorizar a taxa mais baixa.' },
  'Matriz de prioridades': { fin: 'Ordenar as tarefas do dia por impacto e urgência.', fonte: 'Tarefas do dia selecionado.', calc: 'Impacto: prioridade alta, ligada a publicação ou a um tema. Urgência: atrasada, com impedimento, com horário de publicação ou antes do meio-dia de hoje.', inter: 'Pontos verdes estão concluídos; cobre, bloqueados; escuros, pendentes.', rel: 'Planejamento (datas), Estúdio (temas).', dec: 'Começar por “Fazer agora”.' },
  'Do objetivo à conversão': { fin: 'Explicar por que cada peça existe e por onde ela leva à venda.', fonte: 'Temas aprovados, jornada original e peças programadas.', calc: 'Ligações vêm das peças cadastradas: tema → formato → canal. Etapas e conversão seguem a jornada original.', inter: 'Selecione uma etapa para ver só suas conexões.', rel: 'Estúdio (fichas), Planejamento (datas).', dec: 'Ver se alguma etapa ficou sem formato ou canal.' },
  'Os dez temas por etapa': { fin: 'Ver o peso de cada tema na campanha.', fonte: 'Peças programadas por tema.', calc: 'Área proporcional ao número de peças + 1.', inter: 'Temas pequenos têm pouca presença no calendário.', rel: 'Planejamento.', dec: 'Redistribuir peças se uma etapa estiver sub-representada.' },
  'Campanha → etapa → tema → formato': { fin: 'Mostrar a hierarquia completa da campanha.', fonte: 'Peças programadas.', calc: 'Cada anel é um nível: etapa, tema, formato.', inter: 'Fatias finas indicam pouca variedade de formato.', rel: 'Estúdio, Planejamento.', dec: 'Equilibrar formatos dentro de cada etapa.' },
  'Matriz estratégica': { fin: 'Posicionar cada tema pela etapa da jornada e pela prova que exige.', fonte: 'Temas aprovados e suas provas.', calc: 'Eixo horizontal: posição na jornada; vertical: exigência de prova real da HOPE.', inter: 'Temas no alto à direita dependem de material próprio para vender.', rel: 'Configurações (validações), Estúdio.', dec: 'Priorizar captação de provas reais.' },
  'Da meta para trás': { fin: 'Calcular quantos contatos e publicações a meta exige.', fonte: 'Meta e hipóteses de conversão em Configurações.', calc: 'Fechamentos ÷ taxa de fechamento = orçamentos; ÷ taxa de orçamento = qualificadas; ÷ taxa de qualificação = conversas.', inter: 'São hipóteses editáveis, não resultados.', rel: 'Aquisição (verba), Vendas.', dec: 'Ajustar verba ou volume de conteúdo.' },
  'Gantt com dependências registradas': { fin: 'Mostrar a sequência temporal das peças, anúncios e preparações.', fonte: 'Eventos do Planejamento e dependências das tarefas.', calc: 'Barras do início ao fim; setas ligam a tarefa de origem à dependente.', inter: 'Uma dependência atrasada empurra as seguintes.', rel: 'Minha Operação.', dec: 'Antecipar a origem de cadeias longas.' },
  'Origem → situação dos contatos': { fin: 'Mostrar de onde vêm os contatos e até onde chegam.', fonte: 'Oportunidades com origem registrada.', calc: 'Largura = número de oportunidades únicas. Só fluxos registrados aparecem.', inter: 'Origem larga que termina em “em conversa” indica atendimento a melhorar.', rel: 'Vendas.', dec: 'Investir nas origens que chegam a venda.' },
  'Uso da verba': { fin: 'Comparar investimento registrado com a verba.', fonte: 'Anúncios registrados e verba em Configurações.', calc: 'Anéis: captação ÷ verba de captação, remarketing ÷ verba de remarketing, total ÷ verba total.', inter: 'Verba hipotética não é investimento realizado.', rel: 'Configurações.', dec: 'Liberar ou segurar verba.' },
  'Evolução das origens': { fin: 'Ver como a composição das origens muda semana a semana.', fonte: 'Oportunidades por data de entrada e origem.', calc: 'Camadas empilhadas centradas; espessura = contatos da semana.', inter: 'Crescimento de anúncio sem crescimento orgânico indica dependência de mídia.', rel: 'Estúdio (conteúdo orgânico).', dec: 'Equilibrar conteúdo e mídia.' },
  'Entradas por dia da semana': { fin: 'Achar os dias de maior entrada de contatos.', fonte: 'Oportunidades por data de entrada.', calc: 'Cada célula conta entradas no dia da semana.', inter: 'Dias fortes pedem atendimento reforçado.', rel: 'Minha Operação (rotina).', dec: 'Ajustar horários de publicação e resposta.' },
  'Investimento por anúncio': { fin: 'Comparar investido com verba de cada anúncio.', fonte: 'Anúncios registrados.', calc: 'Barra = investido; marca = verba do anúncio.', inter: 'Barra além da marca: gasto acima do planejado.', rel: 'Decisões de mídia.', dec: 'Pausar ou ajustar o anúncio.' },
  'Evolução financeira acumulada': { fin: 'Comparar receita orçada, fechada e recebida ao longo do mês.', fonte: 'Valores das oportunidades.', calc: 'Somas acumuladas por data de orçamento, fechamento e recebimento.', inter: 'Distância entre fechada e recebida é caixa a receber.', rel: 'Visão Executiva.', dec: 'Cobrar pagamentos pendentes.' },
  'Da receita orçada à recebida': { fin: 'Explicar onde a receita orçada se perde.', fonte: 'Valores das oportunidades.', calc: 'Orçada − perdida − em aberto = fechada; fechada − a receber = recebida.', inter: 'O maior degrau mostra onde agir.', rel: 'Vendas.', dec: 'Retornar propostas abertas ou cobrar.' },
  'Full × Frontal': { fin: 'Comparar volume e receita por cobertura.', fonte: 'Vendas fechadas.', calc: 'Contagem e soma de valor fechado por cobertura.', inter: 'Mostra se a recomendação está levando ao Full quando faz sentido.', rel: 'Consulta PPF, tema 09.', dec: 'Rever argumentos do tema 09.' },
  'Vendas por origem': { fin: 'Separar vendas atribuídas à mídia paga das demais.', fonte: 'Vendas com origem registrada.', calc: 'Soma por origem; “Sem atribuição” fica separado.', inter: 'Só vendas com origem Anúncio Meta entram no ROAS.', rel: 'Aquisição.', dec: 'Registrar a origem de todas as vendas.' },
  'Investimento e conversas pagas por semana': { fin: 'Relacionar gasto e conversas de anúncio.', fonte: 'Anúncios e oportunidades com origem Anúncio Meta.', calc: 'Barras: investimento; linha: conversas pagas.', inter: 'Gasto subindo sem conversas indica criativo cansado.', rel: 'Decisões de mídia.', dec: 'Trocar criativo ou público.' }
};
const NEED = {
  'Evolução comercial por semana': () => !S.opps.length && { rec: 'oportunidades com data de entrada', onde: 'Vendas → Nova oportunidade', lib: 'volume semanal, orçamentos e vendas acumuladas contra o ritmo ideal', go: 'vendas' },
  'Funil do período': () => !metrics().conv && { rec: 'oportunidades que entraram no período, com etapa atualizada', onde: 'Vendas → Nova oportunidade ou importação CSV em Configurações', lib: 'taxas de qualificação, orçamento e fechamento e o gargalo do funil', go: 'vendas' },
  'Taxas de passagem': () => !metrics().conv && { rec: 'oportunidades do período', onde: 'Vendas', lib: 'os três medidores de conversão', go: 'vendas' },
  'Meta comercial': () => !metrics().nV && { rec: 'vendas com data de fechamento e valor', onde: 'Vendas → mover a oportunidade para Venda', lib: 'progresso da meta, projeção no ritmo atual e ticket médio', go: 'vendas' },
  'Origem → situação dos contatos': () => !metrics().conv && { rec: 'oportunidades com origem preenchida', onde: 'Vendas → Nova oportunidade (campo Origem)', lib: 'fluxos comprovados de origem até venda', go: 'vendas' },
  'Uso da verba': () => !metrics().anyInv && { rec: 'anúncios com valor investido', onde: 'Aquisição → Registrar anúncio', lib: 'uso da verba, custo por conversa, custo por venda e ROAS', go: 'aquisicao' },
  'Evolução das origens': () => !S.opps.length && { rec: 'oportunidades com origem e data de entrada', onde: 'Vendas', lib: 'composição semanal das origens', go: 'vendas' },
  'Entradas por dia da semana': () => !S.opps.length && { rec: 'oportunidades com data de entrada', onde: 'Vendas', lib: 'dias e horários de maior procura', go: 'vendas' }
};
function chartInfoHTML(k) { const c = CHART_INFO[k]; return `<div class="ey">Sobre este gráfico</div><h3>${esc(k)}</h3><p>${esc(c.fin)}</p><dl><dt>Fonte</dt><dd>${esc(c.fonte)}</dd><dt>Cálculo</dt><dd>${esc(c.calc)}</dd><dt>Leitura</dt><dd>${esc(c.inter)}</dd><dt>Relações</dt><dd>${esc(c.rel)}</dd><dt>Decisão</dt><dd>${esc(c.dec)}</dd></dl>`; }
function decorateCharts(root = $('#view')) {
  $$('.ch h3', root).forEach(h => {
    const k = h.textContent.trim(); if (!CHART_INFO[k] || h.querySelector('.cinf')) return;
    h.insertAdjacentHTML('beforeend', `<button type="button" class="cinf" data-cinfo="${esc(k)}" aria-label="Sobre o gráfico ${esc(k)}">?</button>`);
    const n = NEED[k] && NEED[k](); const card = h.closest('.card');
    if (n && card && !card.querySelector('.need')) card.querySelector('.ch').insertAdjacentHTML('afterend', `<div class="need"><b>Sem dados para esta análise.</b> Registre ${esc(n.rec)} em <a href="javascript:void 0" data-go="${n.go}">${esc(n.onde)}</a>. Com isso aparecem ${esc(n.lib)}.</div>`);
  });
}

/* ---------- integração ---------- */
const _render = render;
render = function () { _render(); decorateCharts(); if (UI.r === 'estudio' && UI.st.tema) recordHist('tema', UI.st.tema); };
const _renderTop = renderTop;
renderTop = function () {
  _renderTop(); const T = UI.r === 'estudio' && UI.st.tema ? UI.st.tema : null;
  if (T) $('#crumb').insertAdjacentHTML('beforeend', starBtn('tema', T));
  const c = $('#cmpChk'); if (c) c.checked = !!UI.cmp;
};
document.addEventListener('click', e => {
  const f = e.target.closest && e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); const [t, id] = f.dataset.fav.split(':'); toggleFav(t, id); f.outerHTML = starBtn(t, id); return; }
  const ci = e.target.closest && e.target.closest('[data-cinfo]'); if (ci) { e.stopPropagation(); showCtx(ci, chartInfoHTML(ci.dataset.cinfo)); return; }
  const fo = e.target.closest && e.target.closest('[data-fopen]'); if (fo) { e.stopPropagation(); const [t, id] = fo.dataset.fopen.split(':'); $('#ctx').hidden = true; REC_T[t].open(id); return; }
  const fb = e.target.closest && e.target.closest('#favBtn'); if (fb) { e.stopPropagation(); const c = $('#ctx'); if (!c.hidden && c.dataset.k === 'fav') { c.hidden = true; return; } showCtx(fb, favPanel()); c.dataset.k = 'fav'; const r = fb.getBoundingClientRect(); c.style.left = Math.max(10, r.right - 360) + 'px'; c.style.top = (r.bottom + 8) + 'px'; c.style.width = '360px'; return; }
}, true);
document.addEventListener('change', e => { if (e.target.id === 'cmpChk') { UI.cmp = e.target.checked; render(); } });
