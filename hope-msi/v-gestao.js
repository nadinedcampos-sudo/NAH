/* GESTÃO · Visão Executiva e Minha Operação */
(() => { const p = D.TOOLS.find(t => t.id === 'painel'); if (p) Object.assign(p, { nome: 'Esta central (HOPE MSI)', curto: 'Central', link: '#config', funcao: 'Base única: tarefas, conteúdos, calendário, anúncios, vendas e indicadores. Salva neste navegador e, quando disponível, no armazenamento da central.', req: ['Abrir a central no mesmo navegador ou usar a sincronização da central'], config: ['Exportar backup (.json) ao fim de cada dia em Configurações → Dados'], perm: ['Nenhuma. A central não publica no Instagram, não envia WhatsApp e não acessa o Gerenciador de Anúncios.'], tut: [['Configurações → Dados → Exportar backup', 'Arquivo de backup gerado', 'Abrir o arquivo e conferir a data'], ['Configurações → Dados → Importar backup em outro computador', 'Mesmos registros', 'Comparar a contagem de oportunidades']] }); })();
const INTEG = {
  painel: ['Integração efetiva', 'esm', 'A conclusão atualiza peças, conteúdos e indicadores desta central.'],
  whatsapp: ['Acesso externo', 'saf', 'Os botões abrem o WhatsApp com a mensagem pronta (wa.me). Nada é enviado automaticamente.'],
  instagram: ['Acesso externo', 'saf', 'Publicação e respostas acontecem no app do Instagram ou no Meta Business Suite. Registre aqui o que foi feito.'],
  facebook: ['Acesso externo', 'saf', 'Feito na conta Meta. Registre aqui o resultado.'],
  mbs: ['Acesso externo', 'saf', 'Agendamento e Insights no Meta Business Suite; números são copiados para esta central.'],
  ads: ['Acesso externo', 'saf', 'Campanhas criadas no Gerenciador de Anúncios; investimento e conversas registrados em Aquisição.'],
  claude: ['Configuração manual', 'ame', 'Copie o prompt desta central e cole no Claude; salve o resultado na pasta indicada.'],
  canva: ['Configuração manual', 'ame', 'Diagramação no Canva com os textos e prompts copiados daqui.'],
  midia: ['Configuração manual', 'ame', 'Geração e edição fora da central; exporte para a pasta 05/06.'],
  eleven: ['Configuração manual', 'ame', 'Locução opcional gerada fora da central.'],
  drive: ['Configuração manual', 'ame', 'Pastas criadas e mantidas no armazenamento escolhido pela HOPE.']
};
const toolIco = id => { const t = toolById(id); return `<span class="toolico" style="background:linear-gradient(135deg,${G[t.k || 'tit'][0]},${G[t.k || 'tit'][1]})">${esc((t.curto || t.nome).slice(0, 2).toUpperCase())}</span>`; };

/* ======================= VISÃO EXECUTIVA ======================= */
function opStages() {
  const t = TODAY(), M = metrics(), c = S.config, T = tasks();
  const valTot = TEMAS.reduce((s, x) => s + x.validar.length, 0), valDone = TEMAS.reduce((s, x) => s + x.validar.filter((_, i) => S.th[x.id] && S.th[x.id].val && S.th[x.id].val[i]).length, 0);
  const cfgPend = pendencias();
  const prod = T.filter(x => x.fase === 'prod'), prodD = prod.filter(x => x.st === 'concluida');
  const prodBlk = prod.filter(x => ['bloqueada', 'impedida', 'atrasada'].includes(taskState(x)));
  const pubs = events().filter(e => e.tipo === 'pub'), pubDue = pubs.filter(e => e.data <= t), pubOk = pubs.filter(e => evState(e) === 'ok'), pubLate = pubs.filter(e => evState(e) === 'late');
  const adsPlan = events().filter(e => e.tipo === 'ad'), adsReg = adsPlan.filter(e => S.ads.some(a => a.codigo === e.codigo));
  const adRead = S.ads.filter(a => a.decisao === 'Avaliar' && a.inicio && diffD(a.inicio, t) >= 3);
  const ativos = S.opps.filter(o => !['Venda', 'Perdida'].includes(o.etapa));
  const old = S.opps.filter(o => o.etapa === 'Orçamento' && o.dataOrcamento && diffD(o.dataOrcamento, t) > 5);
  const semAtr = M.vendas.filter(o => o.origem === 'Sem atribuição' || !o.origem);
  return [
    { id: 'estrategia', n: 'Estratégia', k: 'ame', p: valTot ? valDone / valTot : 0, s: `${valDone} de ${valTot} validações`, imp: cfgPend.filter(x => x.crit).map(x => ({ t: x.t, a: () => go('config', u => u.cf.sec = x.sec) })), rec: TEMAS.filter(x => themeStatus(x.id)[0] === 'Validar com a HOPE').map(x => ({ t: `Tema ${x.id} · ${x.titulo}`, tema: x.id })), go: 'estrategia' },
    { id: 'producao', n: 'Produção', k: 'tur', p: prod.length ? prodD.length / prod.length : 0, s: `${prodD.length} de ${prod.length} produções`, imp: prodBlk.map(x => ({ t: `${fd(x.date)} · ${x.titulo} · ${TST[taskState(x)][0].toLowerCase()}`, task: x.id })), rec: prod.filter(x => x.st !== 'concluida').slice(0, 6).map(x => ({ t: `${fd(x.date)} ${x.hora} · ${x.titulo}`, task: x.id })), go: 'estudio' },
    { id: 'publicacao', n: 'Publicação', k: 'tur', p: pubs.length ? pubOk.length / pubs.length : 0, s: `${pubOk.length} de ${pubs.length} publicações`, imp: pubLate.map(e => ({ t: `${fd(e.data)} · ${e.titulo} · atrasada`, ev: e.id })), rec: pubs.filter(e => evState(e) !== 'ok').slice(0, 6).map(e => ({ t: `${fd(e.data)} ${e.hora} · ${e.titulo}`, ev: e.id })), go: 'planejamento' },
    { id: 'aquisicao', n: 'Aquisição', k: 'cob', p: c.verba ? Math.min(1, M.inv / c.verba) : 0, s: M.anyInv ? `${brl(M.inv)} investidos` : 'Sem investimento registrado', imp: [].concat(/hip/i.test(c.verbaStatus) ? [{ t: `Verba de ${brl(c.verba)} ainda é hipótese`, a: () => go('config', u => u.cf.sec = 'metas') }] : [], adRead.map(a => ({ t: `Leitura pendente: ${a.codigo}`, ad: a.id }))), rec: adsPlan.map(e => ({ t: `${e.codigo} · ${fd(e.data)}–${fd(e.fim)} · ${S.ads.some(a => a.codigo === e.codigo) ? 'registrado' : 'não registrado'}`, ev: e.id })), go: 'aquisicao' },
    { id: 'atendimento', n: 'Atendimento', k: 'esm', p: M.txQ || 0, s: M.conv ? `${M.qual} de ${M.conv} qualificadas` : 'Sem conversas registradas', imp: M.venc.map(o => ({ t: `Retorno vencido · ${o.nome} (${fd(o.proximoRetorno)})`, opp: o.id })), rec: ativos.slice(0, 6).map(o => ({ t: `${o.nome} · ${o.modelo} · ${o.etapa}`, opp: o.id })), go: 'vendas' },
    { id: 'vendas', n: 'Vendas', k: 'esm', p: M.nV / c.meta, s: `${M.nV} de ${c.meta} fechamentos`, imp: old.map(o => ({ t: `Proposta aberta há ${diffD(o.dataOrcamento, t)} dias · ${o.nome}`, opp: o.id })), rec: M.vendas.slice(0, 6).map(o => ({ t: `${fd(o.dataFechamento)} · ${o.nome} · ${o.cobertura} · ${brl(num(o.valorFechado))}`, opp: o.id })), go: 'vendas' },
    { id: 'resultados', n: 'Resultados', k: 'cha', p: M.fech ? M.rec / M.fech : 0, s: M.fech ? `${brlK(M.rec)} recebidos` : 'Sem receita registrada', imp: semAtr.length ? [{ t: `${semAtr.length} venda(s) sem origem atribuída`, a: () => go('vendas') }] : [], rec: [{ t: `ROAS: ${isNaN(M.roas) ? 'sem dados' : nf(M.roas, 1) + '×'}`, a: () => go('aquisicao') }, { t: `Receita atribuída à publicidade: ${brl(M.atr)}`, a: () => go('aquisicao') }], go: 'aquisicao' }
  ];
}
function pendencias() {
  const c = S.config, L = [];
  if (!c.precoOk) L.push({ t: 'Preços do Frontal e do Full não aprovados', sec: 'produtos', crit: true, efeito: 'Mensagens e peças mostram “Consulte”; temas 09 e 10 sem valor.' });
  if (!c.cobOk) L.push({ t: 'Peças incluídas no Frontal e no Full a confirmar', sec: 'produtos', crit: true, efeito: 'Mapas dos temas 06 e 09 levam selo “ilustrativo”.' });
  if (!c.garantiaOk) L.push({ t: 'Garantia não informada', sec: 'produtos', crit: true, efeito: 'Tema 07 e propostas não citam garantia.' });
  if (!c.peliculaOk) L.push({ t: 'Película aplicada (marca, material, autorregeneração) não confirmada', sec: 'produtos', crit: true, efeito: 'Tema 05 usa versão publicável sem a alegação.' });
  if (/hip/i.test(c.verbaStatus)) L.push({ t: `Verba de ${brl(c.verba)} é hipótese`, sec: 'metas', crit: true, efeito: 'Anúncios não devem ser ativados sem aprovação.' });
  if (!c.prazoOk) L.push({ t: 'Prazos de instalação a validar', sec: 'produtos', crit: false, efeito: 'Propostas citam prazo padrão.' });
  if (!c.vagasOk) L.push({ t: 'Vagas de instalação de dezembro não confirmadas', sec: 'produtos', crit: false, efeito: 'Stories de agenda (tema 10) sem datas.' });
  if (!c.pagamentoOk) L.push({ t: 'Formas de pagamento não informadas', sec: 'produtos', crit: false, efeito: 'Propostas sem condição de pagamento.' });
  return L;
}
function gargalo(M) {
  const c = S.config; const steps = [['Conversa → qualificada', M.txQ, c.txQual / 100, M.conv, 'Atendimento: responder no mesmo dia e usar a mensagem de qualificação.'], ['Qualificada → orçamento', M.txO, c.txConvOrc / 100, M.qual, 'Vendas: enviar proposta com cobertura e prazo em até 24 h.'], ['Orçamento → venda', M.txV, c.txOrcVenda / 100, M.orc, 'Vendas: retornos em 2 e 5 dias; oferecer data de instalação.']];
  const valid = steps.filter(s => s[3] >= 5 && !isNaN(s[1])).map(s => ({ n: s[0], v: s[1], h: s[2], gap: s[1] - s[2], acao: s[4] }));
  if (valid.length) { const w = valid.sort((a, b) => a.gap - b.gap)[0]; if (w.gap < 0) return { t: w.n, d: `Conversão de ${pc(w.v)} contra hipótese de ${pc(w.h)}.`, acao: w.acao, go: 'vendas' }; }
  const P = pendencias().filter(p => p.crit); if (P.length) return { t: P[0].t, d: P[0].efeito, acao: 'Validar com a HOPE em Configurações.', go: 'config', sec: P[0].sec };
  const blk = tasks().filter(x => taskState(x) === 'bloqueada' && x.date <= addD(TODAY(), 2)); if (blk.length) return { t: `${blk.length} tarefas bloqueadas nos próximos dias`, d: 'Dependências ainda não concluídas.', acao: 'Concluir as tarefas de origem em Minha Operação.', go: 'operacao' };
  return { t: 'Sem gargalo identificado', d: 'Conversões dentro das hipóteses ou sem volume para comparar.', acao: 'Manter o ritmo de publicação e retornos.', go: 'vendas' };
}
function nextDecision() {
  const c = S.config, t = TODAY(), L = [];
  if (!c.precoOk) L.push({ t: 'Aprovar preços “a partir de” do Frontal e do Full', d: 'Sem preço aprovado, os temas 09 e 10 e as propostas mostram “Consulte”.', go: () => go('config', u => u.cf.sec = 'produtos') });
  if (/hip/i.test(c.verbaStatus)) L.push({ t: `Aprovar ou ajustar a verba de ${brl(c.verba)}`, d: `${brl(c.verbaCapt)} captação e ${brl(c.verbaRem)} remarketing, hoje apenas hipótese.`, go: () => go('config', u => u.cf.sec = 'metas') });
  S.ads.filter(a => a.decisao === 'Avaliar' && a.inicio && diffD(a.inicio, t) >= 3).forEach(a => L.push({ t: `Decidir sobre o anúncio ${a.codigo}`, d: `No ar desde ${fd(a.inicio)}: manter, ajustar ou pausar com justificativa.`, go: () => adDrawer(a.id) }));
  const v = S.opps.filter(o => o.proximoRetorno && o.proximoRetorno < t && !['Venda', 'Perdida'].includes(o.etapa)); if (v.length) L.push({ t: `Fazer ${v.length} retorno(s) vencido(s)`, d: 'Clientes aguardando resposta ou decisão.', go: () => go('vendas') });
  const nx = tasks().filter(x => x.date >= t && taskState(x) !== 'concluida').sort((a, b) => (a.date + a.hora).localeCompare(b.date + b.hora))[0];
  if (nx) L.push({ t: nx.titulo, d: `${fd(nx.date)} às ${nx.hora} · ${nx.resp}`, go: () => go('operacao', u => { u.op.date = nx.date; u.op.sel = nx.id; u.op.mode = 'dia'; }) });
  return L;
}
let DEC = [];
VIEWS.visao = () => {
  const c = S.config, M = metrics(), mr = monthRange(c.mes), W = weeks(mr), t = TODAY();
  const elapsed = Math.max(0, Math.min(1, (diffD(campRange()[0], t) + 1) / (diffD(campRange()[0], campRange()[1]) + 1)));
  const restam = Math.max(0, c.meta - M.nV), diasR = Math.max(0, diffD(t, mr[1]) + 1);
  const ritmo = diasR ? restam / diasR : NaN;
  const wl = W.map((w, i) => `S${i + 1}`);
  const per = W.map(w => metrics(w)); let acc = 0; const cum = per.map(m => acc += m.nV);
  const ideal = W.map(w => c.meta * Math.min(1, (diffD(campRange()[0], w[1]) + 1) / (diffD(campRange()[0], mr[1]) + 1)));
  const proj = elapsed > .15 && M.nV ? Math.round(M.nV / elapsed) : null;
  const st = opStages(); const sel = st.find(x => x.id === UI.vi.stage) || st[1];
  const g = gargalo(M); DEC = nextDecision();
  const Mp0 = UI.cmp ? metrics(prevRange()) : null; const Mp = Mp0; const emptyP = Mp0 && !Mp0.conv && !Mp0.nV && !Mp0.anyInv; const P = f => Mp ? { cv: f(M), pv: emptyP ? NaN : f(Mp) } : {};
  const wk = W.filter(w => w[0] <= t), pw = wk.map(w => metrics(w)); const sp = f => pw.map(f);
  const BK = { estrategia: 'ame', producao: 'tur', publicacao: 'saf', aquisicao: 'cob', atendimento: 'tit', vendas: 'esm', resultados: 'cha' };
  const headline = M.nV ? `${M.nV} de ${c.meta} fechamentos${restam ? ` · faltam ${restam} em ${diasR} dias` : ' · meta atingida'}` : `Meta de ${c.meta} fechamentos · ${restam} a conquistar em ${diasR} dias`;
  const nVend = M.coh.filter(o => o.etapa === 'Venda').length;
  const rings = ['producao', 'publicacao', 'atendimento', 'vendas', 'resultados'].map(id => st.find(x => x.id === id)).filter(Boolean).map(x => ({ n: x.n, v: x.p, max: 1, k: BK[x.id], lbl: `${Math.round(Math.min(1, x.p) * 100)}% · ${x.s}`, tip: `${x.n}: ${x.s}` }));
  return `
  <div class="head"><div class="l"><span class="ey">${esc(c.campanha)} · ${rangeLabel()}${MODE === 'demo' ? ' · dados de demonstração' : ''}</span><h1>${headline}</h1></div>
   <div class="row">${isNaN(ritmo) ? '' : `<span class="chip" style="background:#F6EEDC;color:#7a5a2c">Ritmo necessário: ${nf(ritmo, 1)} venda/dia</span>`}${proj != null ? `<span class="chip st-exec">Projeção no ritmo atual: ${proj}</span>` : ''}</div></div>
  <div class="kpis">
   ${kpiC({ ...P(m => m.nV), lb: 'Fechamentos', v: `${M.nV}<span class="mut" style="font-size:15px"> / ${c.meta}</span>`, s: `mínimo ${c.metaMin} · alvo ${c.meta}`, k: 'cha', ic: 'meta', go: 'vendas', sp: sp(m => m.nV), dl: Math.round(M.nV / c.meta * 100) + '%' })}
   ${kpiC({ ...P(m => m.fech), fmt: v => brlK(v), lb: 'Receita fechada', v: M.nV ? brlK(M.fech) : 'Sem dados', s: M.nV ? `recebida ${brlK(M.rec)}` : 'registre vendas em Vendas', k: 'esm', ic: 'money', go: 'vendas', sp: sp(m => m.fech) })}
   ${kpiC({ lb: 'Propostas abertas', v: `${M.abertas.length}`, s: M.abertas.length ? brlK(M.abertas.reduce((s, o) => s + (num(o.valorOrcado) || 0), 0)) + ' orçados' : 'nenhuma em aberto', k: 'ame', ic: 'doc', go: 'vendas', sp: sp(m => m.orc) })}
   ${kpiC({ ...P(m => m.anyInv ? m.inv : NaN), fmt: v => brl(v), lb: 'Investimento', v: M.anyInv ? brl(M.inv) : 'Sem dados', s: `verba ${brl(c.verba)} · ${/hip/i.test(c.verbaStatus) ? 'hipótese' : 'aprovada'}`, k: 'cob', ic: 'ads', go: 'aquisicao', sp: sp(m => m.inv), dl: M.anyInv && c.verba ? Math.round(M.inv / c.verba * 100) + '%' : '' })}
   ${kpiC({ ...P(m => m.conv ? m.coh.filter(o => o.etapa === 'Venda').length / m.conv * 100 : NaN), fmt: v => nf(v, 1) + ' p.p.', lb: 'Conversão total', v: M.conv ? pc(nVend / M.conv, 1) : 'Sem dados', s: M.conv ? `${M.conv} conversas no período` : 'sem conversas registradas', k: 'saf', ic: 'conv', go: 'vendas', sp: sp(m => m.conv) })}
   ${kpiC({ ...P(m => m.roas), fmt: v => nf(v, 1) + '×', lb: 'ROAS', v: isNaN(M.roas) ? 'Sem dados' : nf(M.roas, 1) + '×', s: `atribuída ${brlK(M.atr)}`, k: 'tur', ic: 'roas', go: 'aquisicao', sp: sp(m => m.atr) })}
  </div>
  <div class="g12" style="margin-top:14px">
   <section class="card c3" style="${gv('cha')}"><div class="ch"><h3>Meta comercial</h3></div>
    <div class="pad" style="display:grid;gap:8px">${fig(radialSeg({ val: Math.min(M.nV, c.meta), meta: c.meta, min: c.metaMin, proj: proj ? Math.min(c.meta, proj) : 0, inner: elapsed, innerTip: `${Math.round(elapsed * 100)}% do período da campanha decorrido` }), 220)}
     <div class="row between small"><span class="mut">Frontal <b class="num" style="color:var(--ink)">${M.front.length}</b> · Full <b class="num" style="color:var(--ink)">${M.full.length}</b></span><span class="mut">Ticket <b class="num" style="color:var(--ink)">${brl(M.ticket)}</b></span></div>
     <div class="xs mut">Anel interno: ${Math.round(elapsed * 100)}% do tempo de campanha</div></div></section>
   <section class="card c6" style="${gv('saf')}"><div class="ch"><h3>Evolução comercial por semana</h3><div class="legend"><span><i style="background:${G.saf[1]}"></i>Conversas</span><span><i style="background:${G.esm[1]}"></i>Orçamentos</span><span><i style="background:${G.cha[0]}"></i>Vendas acumuladas</span><span><i style="border-top:2px dashed ${G.cha[0]};height:0;border-radius:0"></i>Ritmo ideal</span></div></div>
    <div class="pad">${fig(combo({ labels: W.map((w, i) => `S${i + 1} · ${fd(w[0])}`), bars: [{ name: 'Conversas', k: 'saf', vals: per.map(m => m.conv) }, { name: 'Orçamentos', k: 'esm', vals: per.map(m => m.orc) }], line: { name: 'Vendas acumuladas', k: 'cha', vals: cum, area: true }, ideal, lineTarget: c.meta, targetLabel: `meta ${c.meta}`, right: true }), 268)}</div></section>
   <section class="card c3" style="${gv('esm')}"><div class="ch"><h3>Funil do período</h3><button class="btn ghost sm" type="button" data-go="vendas">Vendas</button></div><div class="pad">${fig(funnel3d([{ n: 'Conversas', v: M.conv, k: 'saf' }, { n: 'Qualificadas', v: M.qual, k: 'ame', sub: M.conv ? pc(M.txQ) : '' }, { n: 'Orçamentos', v: M.orc, k: 'tur', sub: M.qual ? pc(M.txO) : '' }, { n: 'Vendas', v: nVend, k: 'esm', sub: M.orc ? pc(M.txV) : '' }]), 240)}<p class="xs mut" style="margin-top:8px">Coorte de entrada no período. Vendas do mês pela data de fechamento: ${M.nV}.</p></div></section>
   <section class="card c12" style="${gv('tit')}"><div class="ch"><h3>Operação integrada</h3><span class="small mut">estratégia → produção → publicação → aquisição → atendimento → vendas → resultados</span></div>
    <div class="pad"><div class="opflow">${st.map(x => `<button class="opb ${x.id === sel.id ? 'on' : ''}" type="button" data-stage="${x.id}" style="${gv(BK[x.id] || x.k)}">${x.imp.length ? `<span class="imp">${x.imp.length} imp.</span>` : ''}<b>${x.n}</b><span class="s">${esc(x.s)}</span><span class="pct num">${Math.round(Math.min(1, x.p) * 100)}%</span><span class="pb"><i style="width:${Math.round(Math.min(1, x.p) * 100)}%"></i></span></button>`).join('')}</div>
    <div class="sep" style="margin:16px 0"></div>
    <div class="g12"><div class="c4"><div class="ey">Etapa selecionada</div><h2 style="margin:4px 0 6px;color:${G[BK[sel.id] || sel.k][0]}">${sel.n}</h2><div class="bar" style="${gv(BK[sel.id] || sel.k)};height:8px"><i style="width:${Math.round(Math.min(1, sel.p) * 100)}%"></i></div><p class="small mut" style="margin-top:6px">${Math.round(Math.min(1, sel.p) * 100)}% · ${esc(sel.s)}</p><button class="btn sm" style="margin-top:10px" type="button" data-go="${sel.go}">Abrir ${ENV[sel.go].n}</button></div>
     <div class="c4"><h4 style="margin-bottom:6px;color:var(--cob1)">Impedimentos · ${sel.imp.length}</h4>${sel.imp.length ? `<ul class="files">${sel.imp.slice(0, 6).map((r, i) => `<li><a href="javascript:void 0" data-srec="imp:${i}">${esc(r.t)}</a></li>`).join('')}</ul>` : '<p class="small mut">Nenhum impedimento registrado nesta etapa.</p>'}</div>
     <div class="c4"><h4 style="margin-bottom:6px">Registros relacionados</h4>${sel.rec.length ? `<ul class="files">${sel.rec.slice(0, 6).map((r, i) => `<li><a href="javascript:void 0" data-srec="rec:${i}">${esc(r.t)}</a></li>`).join('')}</ul>` : '<p class="small mut">Sem registros.</p>'}</div></div></div></section>
   <section class="card c5" style="${gv('ame')}"><div class="ch"><h3>Avanço por frente</h3><span class="small mut">cada anel contra o próprio objetivo</span></div><div class="pad">${fig(multiRadial(rings, [`${Math.round(Math.min(1, M.nV / c.meta) * 100)}%`, 'da meta']), 250)}</div></section>
   <section class="card c3" style="${gv('tur')}"><div class="ch"><h3>Taxas de passagem</h3></div><div class="pad"><div class="gauges">
     ${fig(gauge({ n: 'Qualificação', p: M.txQ, k: 'ame', has: M.conv > 0, tip: 'Conversas que chegaram a qualificadas' }), 116)}
     ${fig(gauge({ n: 'Orçamento', p: M.txO, k: 'tur', has: M.qual > 0, tip: 'Qualificadas que receberam orçamento' }), 116)}
     ${fig(gauge({ n: 'Fechamento', p: M.txV, k: 'esm', has: M.orc > 0, tip: 'Orçamentos que viraram venda' }), 116)}
     ${fig(gauge({ n: 'Tempo decorrido', p: elapsed, k: 'cha', tip: 'Parte do período da campanha já decorrida' }), 116)}</div></div></section>
   <section class="c4" style="display:grid;gap:14px;align-content:start">
    <div class="hero"><div class="t">Próxima decisão</div><h3>${esc(DEC[0] ? DEC[0].t : 'Nenhuma decisão pendente')}</h3><p class="small" style="margin-top:4px">${esc(DEC[0] ? DEC[0].d : '')}</p>${DEC[0] ? `<button class="btn sm" style="margin-top:12px" type="button" data-dec="0">Decidir agora</button>` : ''}</div>
    <div class="card pad"><div class="callout cob"><div class="t">Principal gargalo</div><h3>${esc(g.t)}</h3><p class="small" style="margin-top:4px">${esc(g.d)}</p><p class="small mut" style="margin-top:6px">${esc(g.acao)}</p><button class="btn sm" style="margin-top:10px" type="button" id="gBtn">Resolver</button></div>
     <div class="sec"><h4>Na sequência</h4>${DEC.slice(1, 4).map((d, i) => `<button type="button" class="btn ghost sm" style="width:100%;justify-content:flex-start;height:auto;padding:7px 8px;white-space:normal;text-align:left" data-dec="${i + 1}"><span><b>${esc(d.t)}</b><br><span class="mut xs">${esc(d.d)}</span></span></button>`).join('') || '<p class="small mut">—</p>'}</div>
     <div class="sec"><h4>Pendências de validação</h4>${pendencias().slice(0, 3).map(p => `<div class="row between small" style="padding:4px 0;border-bottom:1px dashed var(--line)"><span>${esc(p.t)}</span>${p.crit ? '<span class="pend">crítica</span>' : ''}</div>`).join('') || '<p class="small mut">Nada pendente.</p>'}</div></div></section>
  </div>`;
};
VIEWS.visao_after = () => {
  $$('[data-kgo]').forEach(b => b.onclick = () => go(b.dataset.kgo));
  $$('[data-stage]').forEach(b => b.onclick = () => { UI.vi.stage = b.dataset.stage; render(); });
  const sel = opStages().find(x => x.id === UI.vi.stage) || opStages()[1];
  $$('[data-srec]').forEach(a => a.onclick = () => { const [k, i] = a.dataset.srec.split(':'); const r = (k === 'imp' ? sel.imp : sel.rec)[+i]; if (r.a) r.a(); else if (r.task) taskDrawer(r.task); else if (r.ev) evDrawer(r.ev); else if (r.opp) oppDrawer(r.opp); else if (r.ad) adDrawer(r.ad); else if (r.tema) go('estudio', u => u.st.tema = r.tema); });
  $$('[data-dec]').forEach(b => b.onclick = () => DEC[+b.dataset.dec].go());
  const g = gargalo(metrics()); const gb = $('#gBtn'); if (gb) gb.onclick = () => go(g.go, u => { if (g.sec) u.cf.sec = g.sec; });
};

/* ======================= MINHA OPERAÇÃO ======================= */
function completeTask(t, done = true) {
  const o = S.tk[t.id] = S.tk[t.id] || {};
  if (done) {
    o.st = 'concluida'; o.doneAt = new Date().toISOString(); o.imp = '';
    if (t.calPub) { const e = S.ev[t.calPub] = S.ev[t.calPub] || {}; const ev = evById(t.calPub); e.status = ev && ev.tipo === 'ad' ? 'Em produção' : 'Publicado'; e.realizado = t.date; }
    if (t.calProd) { const e = S.ev[t.calProd] = S.ev[t.calProd] || {}; if (!['Publicado', 'Concluído'].includes(e.status)) e.status = 'Pronto'; const ev = evById(t.calProd); if (ev && D.PROD[ev.prod]) { const th = S.th[ev.tema] = S.th[ev.tema] || { chk: {}, val: {} }; th.chk = th.chk || {}; D.PROD[ev.prod].etapas.forEach((_, i) => { if (i < D.PROD[ev.prod].etapas.length - 1) th.chk[ev.id + ':' + i] = true; }); } }
    (t.cal || []).forEach(id => { const e = S.ev[id] = S.ev[id] || {}; e.status = 'Concluído'; });
    logA('Tarefa concluída: ' + t.titulo, t.id);
  } else { o.st = 'pendente'; o.doneAt = ''; logA('Tarefa reaberta: ' + t.titulo, t.id); }
  save(done ? 'Tarefa concluída · registros relacionados atualizados' : 'Tarefa reaberta');
}
function taskDetail(t, inPanel) {
  const tl = toolById(t.tool), ig = INTEG[t.tool] || ['Configuração manual', 'ame', ''], s = taskState(t), T = t.conteudo ? temaById(t.conteudo) : null;
  const deps = (t.deps || []).map(taskById).filter(Boolean); const dependents = tasks().filter(x => (x.deps || []).includes(t.id));
  const ev = evById(t.calPub || t.calProd || (t.cal || [])[0] || ''); const foco = D.FOCO[t.date];
  const fl = (t.files || []).map(fileById).filter(Boolean);
  const local = t.local || (fl[0] ? D.FOLDERS.find(f => f[0] === fl[0].pasta).join(' — ').replace(/ — [^—]*$/, '') : '');
  return `
  <div class="row" style="gap:6px">${tchip(t)}<span class="chip" style="${gv(FASE_K[t.fase] ? FASE_K[t.fase][1] : 'tit')}">${FASE_K[t.fase] ? FASE_K[t.fase][0] : t.bloco}</span><span class="chip">${t.prio === 'Alta' ? 'Prioridade alta' : 'Prioridade ' + t.prio.toLowerCase()}</span></div>
  <h2 style="margin:10px 0 4px">${esc(t.titulo)}</h2>
  <p class="small mut">${fdl(t.date)} · ${t.hora} · ${t.dur} min · ${esc(t.resp)}</p>
  <div class="row" style="margin-top:12px">${t.st === 'concluida' ? `<button class="btn" type="button" data-tact="reopen">Reabrir</button>` : `<button class="btn esm" type="button" data-tact="done" ${s === 'bloqueada' ? 'title="Há dependências pendentes"' : ''}>Concluir</button>${t.st !== 'andamento' ? `<button class="btn" type="button" data-tact="start">Iniciar</button>` : ''}<button class="btn warn" type="button" data-tact="imp">${t.imp ? 'Editar impedimento' : 'Registrar impedimento'}</button>`}<button class="btn ghost" type="button" data-tact="edit">Editar</button></div>
  ${t.imp ? `<div class="callout cob" style="margin-top:12px"><div class="t">Impedimento registrado</div><p>${esc(t.imp)}</p></div>` : ''}
  ${s === 'bloqueada' ? `<div class="callout cob" style="margin-top:12px"><div class="t">Por que está bloqueada</div><p class="small">Depende de ${deps.filter(d => d.st !== 'concluida').map(d => `<a href="javascript:void 0" data-tsel="${d.id}">${esc(d.titulo)}</a> (${fd(d.date)} ${d.hora})`).join(', ')}. Conclua a tarefa de origem ou, se ela não for mais necessária, registre o motivo e conclua esta.</p></div>` : ''}
  <div class="sec"><h4>Objetivo</h4><p>${esc(t.objetivo)}</p></div>
  <div class="sec"><h4>Motivo</h4><p class="small">${foco ? esc(foco.t) + ' ' : ''}${ev && ev.porque ? esc(ev.porque) : `Bloco ${esc(t.bloco).toLowerCase()} da rotina da campanha.`}</p></div>
  <div class="sec"><dl class="kv"><dt>Horário</dt><dd>${t.hora} · ${t.dur} min</dd><dt>Responsável</dt><dd>${esc(t.resp)}</dd><dt>Ferramenta</dt><dd><span class="row" style="gap:6px">${toolIco(t.tool)}${esc(tl.nome)} <span class="chip" style="${gv(ig[1])}">${ig[0]}</span></span></dd>${local ? `<dt>Onde anexar</dt><dd>${esc(local)}</dd>` : ''}${T ? `<dt>Conteúdo</dt><dd><a href="javascript:void 0" data-tema="${T.id}">Tema ${T.id} · ${esc(T.titulo)}</a></dd>` : ''}${ev ? `<dt>Peça</dt><dd><a href="javascript:void 0" data-ev="${ev.id}">${esc(ev.titulo)}</a> ${echip(ev)}</dd>` : ''}</dl></div>
  <div class="sec"><h4>Passo a passo</h4><ol class="steps">${t.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></div>
  ${t.prompt ? `<div class="sec"><h4>Prompt pronto ${cbtn(t.prompt, 'Prompt')}</h4><div class="pre code" style="max-height:260px;overflow:auto">${esc(t.prompt)}</div></div>` : ''}
  ${fl.length ? `<div class="sec"><h4>Arquivos necessários</h4><ul class="files">${fl.map(f => `<li><span><b class="xs mut">${f.pasta}</b> ${esc(f.nome)}<br><span class="xs mut">${esc(f.nota)}</span></span><span class="fstat ${FST[f.st] || 'st-plan'}">${f.st}</span></li>`).join('')}</ul></div>` : ''}
  <div class="sec"><h4>Dependências</h4>${deps.length ? deps.map(d => `<div class="row between small" style="padding:4px 0"><a href="javascript:void 0" data-tsel="${d.id}">${fd(d.date)} ${d.hora} · ${esc(d.titulo)}</a>${tchip(d)}</div>`).join('') : '<p class="small mut">Nenhuma. Pode ser feita agora.</p>'}${dependents.length ? `<p class="xs mut" style="margin-top:6px">Libera: ${dependents.map(d => `<a href="javascript:void 0" data-tsel="${d.id}">${esc(d.titulo)}</a>`).join(', ')}</p>` : ''}</div>
  <div class="sec"><dl class="kv"><dt>Resultado esperado</dt><dd>${esc(t.resultado)}</dd><dt>Critério de conclusão</dt><dd>${esc(t.criterio)}</dd>${t.next ? `<dt>Próxima ação</dt><dd>${esc(t.next)}</dd>` : ''}</dl></div>
  <div class="sec"><details class="tut"><summary>${toolIco(t.tool)} Tutorial · ${esc(tl.nome)}<span class="chip" style="margin-left:auto;${gv(ig[1])}">${ig[0]}</span></summary><div class="b">${toolTutorial(tl)}</div></details></div>`;
}
function toolTutorial(tl) {
  const ig = INTEG[tl.id] || ['Configuração manual', 'ame', ''];
  return `<p class="small">${esc(tl.funcao || '')}</p><p class="xs mut" style="margin-top:6px">${esc(ig[2])}</p>
   ${tl.req && tl.req.length ? `<div class="sec"><h4>Requisitos</h4><ul class="l small">${tl.req.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
   ${tl.config && tl.config.length ? `<div class="sec"><h4>Configuração</h4><ul class="l small">${tl.config.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
   ${tl.perm && tl.perm.length ? `<div class="sec"><h4>Permissões</h4><ul class="l small">${tl.perm.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
   ${tl.tut && tl.tut.length ? `<div class="sec"><h4>Passo a passo</h4>${tl.tut.map((s, i) => `<div class="tstep"><span class="n">${i + 1}</span><div><div class="small"><b>${esc(s[0])}</b></div><div class="xs mut">Resultado: ${esc(s[1])} · Conferir: ${esc(s[2])}</div></div></div>`).join('')}</div>` : ''}
   ${tl.teste ? `<div class="sec"><h4>Teste rápido</h4><p class="small">${esc(tl.teste)}</p></div>` : ''}
   ${tl.manual && tl.manual !== '—' ? `<div class="sec"><h4>Se a conexão não funcionar</h4><p class="small">${esc(tl.manual)}</p></div>` : ''}
   ${tl.link && /^https:/.test(tl.link) ? `<a class="btn sm" style="margin-top:10px" href="${esc(tl.link)}" target="_blank" rel="noopener">Abrir ${esc(tl.curto || tl.nome)}</a>` : ''}`;
}
function bindTaskActions(t, root, after) {
  $$('[data-tact]', root).forEach(b => b.onclick = () => {
    const a = b.dataset.tact;
    if (a === 'done') { const s = taskState(t); if (s === 'bloqueada' && !b.dataset.k) { b.dataset.k = 1; b.textContent = 'Concluir mesmo assim'; toast('Há dependências pendentes. Clique de novo para concluir.'); return; } completeTask(t, true); }
    if (a === 'reopen') completeTask(t, false);
    if (a === 'start') { (S.tk[t.id] = S.tk[t.id] || {}).st = 'andamento'; save('Tarefa em execução'); }
    if (a === 'imp') { impForm(t); return; }
    if (a === 'edit') { taskForm(t); return; }
    after ? after() : render();
  });
  $$('[data-tsel]', root).forEach(a => a.onclick = () => { if (UI.r === 'operacao' && !$('#drawer').classList.contains('on')) { const x = taskById(a.dataset.tsel); UI.op.date = x.date; UI.op.sel = x.id; render(); } else taskDrawer(a.dataset.tsel); });
}
function taskDrawer(id) { const t = taskById(id); if (!t) return; openDrawer(`<div class="ey">Tarefa · ${fd(t.date)}</div>`, taskDetail(t), { after: () => bindTaskActions(t, $('#drawer'), () => taskDrawer(id)) }); }
function impForm(t) {
  openDrawer(`<div class="ey">Impedimento</div><h2>${esc(t.titulo)}</h2>`, `<label class="f">O que impede a tarefa e o que é preciso para resolver<textarea id="impT">${esc(t.imp)}</textarea></label><p class="xs mut" style="margin-top:6px">Ex.: “Preço do Full não aprovado. Resolver: confirmar com o Comercial HOPE e registrar em Configurações.”</p><div class="row" style="margin-top:12px"><button class="btn pri" id="impS" type="button">Salvar</button>${t.imp ? '<button class="btn" id="impC" type="button">Remover impedimento</button>' : ''}</div>`,
    { after: () => { $('#impS').onclick = () => { const o = S.tk[t.id] = S.tk[t.id] || {}; o.imp = $('#impT').value.trim(); logA('Impedimento: ' + t.titulo + ' · ' + o.imp, t.id); save('Impedimento registrado'); closeDrawer(); render(); }; const c = $('#impC'); if (c) c.onclick = () => { S.tk[t.id].imp = ''; save('Impedimento removido'); closeDrawer(); render(); }; } });
}
function taskForm(t) {
  const isNew = !t; t = t || { id: uid('t'), date: UI.op.date || opDefault(), hora: '10:00', dur: 30, titulo: '', objetivo: '', passos: [], resp: S.config.responsaveis[0], tool: 'painel', fase: 'org', bloco: 'Organização', prio: 'Média', deps: [], files: [], resultado: '', criterio: '' };
  const base = D.TASKS.some(x => x.id === t.id);
  openDrawer(`<div class="ey">${isNew ? 'Nova tarefa' : 'Editar tarefa'}</div><h2>${esc(t.titulo || 'Tarefa')}</h2>`,
    `<div class="fg"><label class="f w2">Título<input id="tf_t" value="${esc(t.titulo)}" ${base ? 'disabled' : ''}></label>
     <label class="f">Data<input type="date" id="tf_d" value="${t.date}"></label><label class="f">Horário<input type="time" id="tf_h" value="${t.hora}"></label>
     ${base ? '' : `<label class="f">Duração (min)<input type="number" id="tf_u" value="${t.dur}"></label><label class="f">Responsável<select id="tf_r">${S.config.responsaveis.map(r => `<option ${r === t.resp ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
     <label class="f">Ferramenta<select id="tf_tool">${TOOLS.map(x => `<option value="${x.id}" ${x.id === t.tool ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label><label class="f">Prioridade<select id="tf_p">${['Alta', 'Média', 'Baixa'].map(x => `<option ${x === t.prio ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
     <label class="f w2">Objetivo<textarea id="tf_o">${esc(t.objetivo)}</textarea></label><label class="f w2">Passo a passo (um por linha)<textarea id="tf_s">${esc(t.passos.join('\n'))}</textarea></label>
     <label class="f w2">Resultado esperado<input id="tf_res" value="${esc(t.resultado)}"></label><label class="f w2">Critério de conclusão<input id="tf_c" value="${esc(t.criterio)}"></label>`}
     <label class="f w2">Observação<textarea id="tf_n">${esc(t.note || '')}</textarea></label></div>
     ${base ? '<p class="xs mut" style="margin-top:8px">Tarefa do plano original: conteúdo preservado; data, horário e observação podem ser ajustados.</p>' : ''}
     <div class="row" style="margin-top:14px"><button class="btn pri" id="tf_save" type="button">Salvar</button>${!isNew && !base ? '<button class="btn warn" id="tf_del" type="button">Excluir</button>' : ''}</div>`,
    { after: () => {
      $('#tf_save').onclick = () => {
        const o = S.tk[t.id] = S.tk[t.id] || {}; o.date = $('#tf_d').value || t.date; o.hora = $('#tf_h').value || t.hora; o.note = $('#tf_n').value;
        if (!base) { const nt = Object.assign(isNew ? t : S.tkNew.find(x => x.id === t.id), { titulo: $('#tf_t').value || 'Tarefa', dur: +$('#tf_u').value || 30, resp: $('#tf_r').value, tool: $('#tf_tool').value, prio: $('#tf_p').value, objetivo: $('#tf_o').value, passos: $('#tf_s').value.split('\n').map(x => x.trim()).filter(Boolean), resultado: $('#tf_res').value, criterio: $('#tf_c').value, date: o.date, hora: o.hora }); if (isNew) S.tkNew.push(nt); }
        UI.op.date = o.date; UI.op.sel = t.id; save('Tarefa salva'); closeDrawer(); render();
      };
      const del = $('#tf_del'); if (del) del.onclick = () => { if (!del.dataset.k) { del.dataset.k = 1; del.textContent = 'Clique de novo para excluir'; return; } S.tkNew = S.tkNew.filter(x => x.id !== t.id); delete S.tk[t.id]; save('Tarefa excluída'); closeDrawer(); render(); };
    } });
}
function copyDayForm(date) {
  openDrawer(`<div class="ey">Reutilizar planejamento</div><h2>Copiar ${fd(date)} para outra data</h2>`, `<p class="small">As tarefas do dia são copiadas como novas tarefas, com o mesmo conteúdo, passos, prompts e ferramentas, para reutilizar a rotina nos meses seguintes.</p><div class="fg" style="margin-top:12px"><label class="f">Copiar para<input type="date" id="cpD" value="${addD(date, 7)}"></label><label class="f">Repetir por (semanas)<input type="number" id="cpN" value="1" min="1" max="12"></label></div><div class="row" style="margin-top:12px"><button class="btn pri" id="cpGo" type="button">Copiar tarefas</button></div>`,
    { after: () => $('#cpGo').onclick = () => { const to = $('#cpD').value; const n = Math.max(1, Math.min(12, +$('#cpN').value || 1)); const src = tasks().filter(x => x.date === date); let c = 0; for (let w = 0; w < n; w++) { const d = addD(to, w * 7); src.forEach(x => { const nt = JSON.parse(JSON.stringify(x)); Object.assign(nt, { id: uid('t'), date: d, deps: [], st: undefined, doneAt: undefined, imp: undefined, calPub: undefined, calProd: undefined, cal: undefined, copiadaDe: x.id }); delete nt.st; delete nt.doneAt; delete nt.imp; S.tkNew.push(nt); c++; }); } save(`${c} tarefas copiadas`); UI.op.date = to; closeDrawer(); render(); } });
}
VIEWS.operacao = () => {
  const mode = UI.op.mode || 'dia';
  const seg = `<div class="seg">${[['dia', 'Mesa do dia'], ['ferramentas', 'Ferramentas e tutoriais'], ['arquivos', 'Arquivos e pastas']].map(([k, n]) => `<button type="button" data-opm="${k}" class="${mode === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (mode === 'ferramentas') return opTools(seg);
  if (mode === 'arquivos') return opFiles(seg);
  const date = UI.op.date || opDefault(); UI.op.date = date; const t0 = TODAY();
  const month = date.slice(0, 7); const [ma, mb] = monthRange(month);
  const all = tasks(); const day = all.filter(t => t.date === date).sort((a, b) => a.hora.localeCompare(b.hora));
  const days = []; for (let d = ma; d <= mb; d = addD(d, 1)) days.push(d);
  const pubDays = new Set(events().filter(e => e.tipo === 'pub').map(e => e.data));
  const done = day.filter(t => t.st === 'concluida').length; const p = day.length ? done / day.length : 0;
  const camp = all.filter(t => t.date.slice(0, 7) === month); const campDone = camp.filter(t => t.st === 'concluida').length;
  const next = all.filter(t => taskState(t) !== 'concluida' && t.date >= t0).sort((a, b) => (a.date + a.hora).localeCompare(b.date + b.hora)).find(t => taskState(t) !== 'bloqueada') || null;
  const sel = taskById(UI.op.sel) && taskById(UI.op.sel).date === date ? taskById(UI.op.sel) : (day.find(t => t.st !== 'concluida') || day[0]);
  const imp = day.filter(t => ['bloqueada', 'impedida', 'atrasada'].includes(taskState(t)));
  const lateOther = all.filter(t => t.date < date && t.date >= campRange()[0] && taskState(t) === 'atrasada');
  const prios = day.filter(t => t.prio === 'Alta' && t.st !== 'concluida');
  const foco = D.FOCO[date];
  const hours = [...new Set(day.map(t => t.hora.slice(0, 2)))];
  return `
  <div class="head"><div class="l"><span class="ey">${fdl(date)}${date === t0 ? ' · hoje' : ''}</span><h1>${foco ? esc(foco.t) : day.length ? `${day.length} tarefas planejadas` : 'Dia sem tarefas planejadas'}</h1></div><div class="row">${seg}</div></div>
  <div class="card pad" style="padding:10px 12px"><div class="row between" style="margin-bottom:6px"><div class="row"><button class="btn ghost sm" type="button" data-mon="-1" aria-label="Mês anterior">‹</button><b class="small" style="text-transform:capitalize">${MES[+month.slice(5) - 1]} ${month.slice(0, 4)}</b><button class="btn ghost sm" type="button" data-mon="1" aria-label="Próximo mês">›</button></div><div class="row"><label class="small mut" for="opDate">Data</label><input class="inp" type="date" id="opDate" value="${date}" style="height:32px"><button class="btn sm" type="button" id="opToday">Hoje</button><button class="btn sm" type="button" id="opNew">Nova tarefa</button><button class="btn sm" type="button" id="opCopy">Copiar dia</button></div></div>
   <div class="days" id="days">${days.map(d => { const L = all.filter(t => t.date === d); const dn = L.filter(t => t.st === 'concluida').length; return `<button type="button" class="day ${d === date ? 'on' : ''} ${d === t0 ? 'today' : ''} ${pubDays.has(d) ? 'pub' : ''}" data-day="${d}" ${tipA(`${fd(d)}: ${L.length} tarefas, ${dn} concluídas${pubDays.has(d) ? ' · publicação' : ''}`)}><div class="w">${WD[pd(d).getDay()]}</div><div class="n">${+d.slice(8)}</div><div class="p"><i style="width:${L.length ? dn / L.length * 100 : 0}%"></i></div></button>`; }).join('')}</div></div>
  <div class="g12" style="margin-top:14px">
    <section class="c4 hero"><div class="t">Próxima ação</div>${next ? `<h3>${esc(next.titulo)}</h3><p class="small" style="margin-top:4px">${fd(next.date)} às ${next.hora} · ${next.dur} min · ${esc(next.resp)}</p><div class="row" style="margin-top:12px"><button class="btn sm" type="button" data-tsel="${next.id}">Abrir tarefa</button>${toolIco(next.tool)}<span class="small" style="color:#fff">${esc(toolById(next.tool).nome)}</span></div>` : '<h3>Nenhuma ação pendente.</h3>'}</section>
    <section class="card c3" style="${gv('esm')}"><div class="pad" style="display:grid;gap:10px"><div style="display:flex;gap:12px;align-items:center">${ring(p, 'esm', 66)}<div><div class="ey" style="color:var(--mut)">Progresso do dia</div><b class="num" style="font:800 22px Manrope">${done}/${day.length}</b><div class="xs mut">mês: ${campDone}/${camp.length} · ${prios.length} prioridade alta</div></div></div>
     ${fig(stackBar(Object.entries(day.reduce((o, t) => { const k = FASE_K[t.fase] ? FASE_K[t.fase][1] : 'tit'; o[k] = (o[k] || 0) + t.dur; return o; }, {})).map(([k, v]) => ({ n: (Object.values(FASE_K).find(x => x[1] === k) || ['Rotina'])[0] + ' · min', v, k }))), 22)}
     <div class="row xs" style="gap:10px"><span style="color:${imp.length ? 'var(--cob1)' : 'var(--mut)'};font-weight:700">${imp.length} impedimento${imp.length === 1 ? '' : 's'} hoje</span><span style="color:${lateOther.length ? 'var(--cob1)' : 'var(--mut)'};font-weight:700">${lateOther.length} atrasada${lateOther.length === 1 ? '' : 's'} antes</span></div></div></section>
    <section class="card c5" style="${gv('ame')}"><div class="ch"><h3>Matriz de prioridades</h3><span class="xs mut">clique em um ponto para abrir a tarefa</span></div><div class="pad" style="padding-top:8px">${fig(prioMatrix(day.map(t => { const st = taskState(t); return { id: t.id, t: `${t.hora} · ${t.titulo}`, imp: t.prio === 'Alta' || !!t.calPub || !!t.conteudo, urg: st === 'atrasada' || st === 'impedida' || !!t.calPub || (date === t0 && t.hora < '12:00'), done: t.st === 'concluida', blk: ['bloqueada', 'impedida'].includes(st), on: sel && sel.id === t.id }; })), 170)}</div></section>
  </div>
  <div class="opgrid" style="margin-top:14px"><div class="grid">
   <section class="card"><div class="ch"><h3>Agenda</h3><div class="legend">${Object.entries({ Abertura: 'tit', Criativo: 'tur', Publicação: 'tur', Comercial: 'esm', Revisão: 'ame', Encerramento: 'tit' }).slice(0, 5).map(([n, k]) => `<span><i style="background:${G[k][1]}"></i>${n}</span>`).join('')}</div></div>
    <div class="pad tl">${day.length ? hours.map(h => `<div class="tlrow"><div class="tlh">${h}:00</div><div>${day.filter(t => t.hora.slice(0, 2) === h).map(t => { const s = taskState(t); const k = FASE_K[t.fase] ? FASE_K[t.fase][1] : 'tit'; return `<button type="button" class="tk ${t.id === (sel && sel.id) ? 'on' : ''} ${t.st === 'concluida' ? 'done' : ''}" style="--k:${G[k][1]}" data-tsel="${t.id}"><span class="tt">${esc(t.titulo)}</span><span>${tchip(t)}</span><span class="meta"><span>${t.hora} · ${t.dur} min</span><span>${esc(t.resp)}</span><span class="row" style="gap:4px">${toolIco(t.tool)}${esc(toolById(t.tool).curto || '')}</span>${t.prio === 'Alta' ? '<span style="color:var(--cob1);font-weight:600">prioridade alta</span>' : ''}${t.conteudo ? `<span>tema ${t.conteudo}</span>` : ''}</span></button>`; }).join('')}</div></div>`).join('') : `<div class="empty">Sem tarefas neste dia. Use “Nova tarefa” ou “Copiar dia” para reutilizar uma rotina.</div>`}</div></section>
   ${imp.length || lateOther.length ? `<section class="card"><div class="ch"><h3>Impedimentos e como resolver</h3></div><div class="pad">${imp.concat(lateOther.slice(0, 6)).map(t => { const s = taskState(t); const deps = (t.deps || []).map(taskById).filter(d => d && d.st !== 'concluida'); return `<div style="padding:8px 0;border-bottom:1px dashed var(--line)"><div class="row between"><a href="javascript:void 0" data-tsel="${t.id}"><b>${esc(t.titulo)}</b></a>${tchip(t)}</div><p class="small mut" style="margin-top:3px">${s === 'bloqueada' ? `Aguarda: ${deps.map(d => esc(d.titulo) + ' (' + fd(d.date) + ')').join(', ')}. Resolver: concluir a tarefa de origem primeiro.` : s === 'impedida' ? esc(t.imp) : `Prevista para ${fd(t.date)} ${t.hora}. Resolver: concluir agora ou reprogramar a data em Editar.`}</p></div>`; }).join('')}</div></section>` : ''}
  </div>
  <aside class="card" style="position:sticky;top:0"><div class="pad" id="tpanel">${sel ? taskDetail(sel, true) : '<div class="empty">Selecione uma tarefa.</div>'}</div></aside></div>`;
};
VIEWS.operacao_after = () => {
  $$('[data-opm]').forEach(b => b.onclick = () => { UI.op.mode = b.dataset.opm; render(); });
  if ((UI.op.mode || 'dia') !== 'dia') { opAfterOther(); return; }
  const sel = $('.tk.on'); const d = $('.day.on'); if (d) { const st = d.parentElement; st.scrollLeft = d.offsetLeft - st.clientWidth / 2 + d.offsetWidth / 2; }
  $$('[data-day]').forEach(b => b.onclick = () => { UI.op.date = b.dataset.day; UI.op.sel = null; render(); });
  $$('[data-mon]').forEach(b => b.onclick = () => { const [y, m] = UI.op.date.split('-').map(Number); const nd = new Date(y, m - 1 + +b.dataset.mon, 1); UI.op.date = ds(nd); UI.op.sel = null; render(); });
  $('#opDate').onchange = e => { if (e.target.value) { UI.op.date = e.target.value; UI.op.sel = null; render(); } };
  $('#opToday').onclick = () => { UI.op.date = opDefault(); UI.op.sel = null; render(); };
  $('#opNew').onclick = () => taskForm(null);
  $('#opCopy').onclick = () => copyDayForm(UI.op.date);
  $$('[data-tsel]').forEach(b => { if (!b.closest('#tpanel')) b.onclick = () => { const x = taskById(b.dataset.tsel); UI.op.date = x.date; UI.op.sel = x.id; render(); }; });
  const day = tasks().filter(t => t.date === UI.op.date); const s = taskById(UI.op.sel) && taskById(UI.op.sel).date === UI.op.date ? taskById(UI.op.sel) : (day.find(t => t.st !== 'concluida') || day[0]);
  if (s) bindTaskActions(s, $('#tpanel'));
};
function opTools(seg) {
  const sel = toolById(UI.op.tool || 'claude');
  const nodes = TOOLS.map(t => t.id); const pos = {}; const cx = 50, cy = 50; nodes.forEach((id, i) => { const a = -Math.PI / 2 + i / nodes.length * 2 * Math.PI; pos[id] = [cx + 38 * Math.cos(a), cy + 40 * Math.sin(a)]; });
  const cnt = id => tasks().filter(x => x.tool === id).length;
  const map = (W, H) => { const P = id => [pos[id][0] / 100 * W, pos[id][1] / 100 * H]; let s = `<svg viewBox="0 0 ${W} ${H}">`; const col = { auto: G.saf[1], man: G.ame[1], link: G.esm[1], io: G.cha[0] };
    D.TEDGES.forEach(([a, b, k, n]) => { const [x0, y0] = P(a), [x1, y1] = P(b); const on = a === sel.id || b === sel.id; s += `<path d="M${x0},${y0} Q${(x0 + x1) / 2 + (y1 - y0) * .12},${(y0 + y1) / 2 - (x1 - x0) * .12} ${x1},${y1}" fill="none" stroke="${col[k]}" stroke-width="${on ? 3 : 1.6}" stroke-opacity="${on ? 1 : .45}" ${k === 'man' ? 'stroke-dasharray="5 4"' : ''} ${tipA(`${toolById(a).curto} → ${toolById(b).curto}: ${n}`)}/>`; });
    nodes.forEach(id => { const [x, y] = P(id), t = toolById(id), on = id === sel.id; s += `<g style="cursor:pointer" data-tool="${id}" ${tipA(t.funcao)}><circle cx="${x}" cy="${y}" r="${on ? 26 : 21}" fill="#fff" stroke="${G[t.k][0]}" stroke-width="${on ? 3 : 1.5}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="11" fill="${G[t.k][0]}">${esc((t.curto || t.nome).slice(0, 3).toUpperCase())}</text><text x="${x}" y="${y + (y > H / 2 ? 42 : -32)}" text-anchor="middle" font-size="11.5" fill="#38424F" font-weight="600">${esc(short(t.curto || t.nome, 16))}</text></g>`; });
    return s + '</svg>'; };
  return `<div class="head"><div class="l"><span class="ey">Ferramentas da operação</span><h1>Como cada ferramenta se conecta à campanha</h1></div>${seg}</div>
  <div class="g12"><section class="card c7"><div class="ch"><h3>Mapa de conexões</h3><div class="legend"><span><i style="background:${G.saf[1]}"></i>Integração nativa entre contas</span><span><i style="background:${G.esm[1]}"></i>Link de acesso</span><span><i style="background:${G.ame[1]}"></i>Manual</span><span><i style="background:${G.cha[0]}"></i>Arquivos</span></div></div><div class="pad">${fig(map, 460)}</div>
   <div class="pad" style="padding-top:0"><table><thead><tr><th>Ferramenta</th><th>Tipo</th><th class="r">Tarefas</th><th>Situação</th></tr></thead><tbody>${TOOLS.map(t => { const ig = INTEG[t.id] || ['Configuração manual', 'ame']; const stt = (S.config.ferramentas || {})[t.id] || 'A configurar'; return `<tr class="click" data-tool="${t.id}"><td><span class="row" style="gap:8px">${toolIco(t.id)}${esc(t.nome)}${t.crit ? ' <span class="pend">crítica</span>' : ''}</span></td><td><span class="chip" style="${gv(ig[1])}">${ig[0]}</span></td><td class="r num">${cnt(t.id)}</td><td><span class="chip ${stt === 'Configurada' ? 'st-ok' : 'st-val'}">${esc(stt)}</span></td></tr>`; }).join('')}</tbody></table></div></section>
   <section class="card c5"><div class="pad"><div class="row">${toolIco(sel.id)}<h2>${esc(sel.nome)}</h2></div><p class="small mut" style="margin-top:4px">${esc(sel.etapa || '')}</p>
    <div class="row" style="margin-top:10px"><label class="small mut" for="tlSt">Situação</label><select class="inp" id="tlSt" style="height:34px">${['A configurar', 'Em configuração', 'Configurada', 'Não usada'].map(x => `<option ${((S.config.ferramentas || {})[sel.id] || 'A configurar') === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    <div class="sep"></div>${toolTutorial(sel)}
    <div class="sec"><h4>Tarefas que usam esta ferramenta</h4>${tasks().filter(x => x.tool === sel.id).slice(0, 8).map(x => `<div class="row between small" style="padding:3px 0"><a href="javascript:void 0" data-task="${x.id}">${fd(x.date)} ${x.hora} · ${esc(short(x.titulo, 52))}</a>${tchip(x)}</div>`).join('')}</div></div></section></div>`;
}
function opFiles(seg) {
  const L = files(); const f = UI.op.ftema || '';
  return `<div class="head"><div class="l"><span class="ey">Arquivos, pastas e anexos</span><h1>Árvore única da campanha</h1></div>${seg}</div>
  <div class="card"><div class="ch"><div class="row"><select class="inp" id="fTema" style="height:34px"><option value="">Todos os temas</option>${TEMAS.map(t => `<option value="${t.id}" ${f === t.id ? 'selected' : ''}>Tema ${t.id}</option>`).join('')}</select><span class="small mut">${L.filter(x => x.st === 'Disponível' || x.st === 'Aprovado').length} disponíveis de ${L.length}</span></div><div class="legend">${Object.keys(FST).map(k => `<span><i class="${FST[k]}" style="display:inline-block"></i>${k}</span>`).join('')}</div></div>
  <div class="pad">${D.FOLDERS.map(([n, nome, d]) => { const fs = L.filter(x => x.pasta === n && (!f || x.tema === f || !x.tema)); return `<details class="tut" style="margin-bottom:8px" ${n === '03' || n === '01' ? 'open' : ''}><summary><b class="num">${n}</b> ${esc(nome)} <span class="small mut">· ${esc(d)}</span><span class="chip" style="margin-left:auto">${fs.length}</span></summary><div class="b"><ul class="files">${fs.map(x => `<li><span>${esc(x.nome)}<br><span class="xs mut">${esc(x.nota)} · ${esc(x.etapa)} · ${esc(toolById(x.tool).curto || x.tool)}</span></span><select class="inp" data-fst="${x.id}" style="height:30px;font-size:12px">${['Criar', 'Localizar', 'Validar', 'Disponível', 'Aprovado'].map(s => `<option ${s === x.st ? 'selected' : ''}>${s}</option>`).join('')}</select></li>`).join('') || '<li class="mut">Sem arquivos para o filtro.</li>'}</ul></div></details>`; }).join('')}</div></div>`;
}
function opAfterOther() {
  $$('[data-tool]').forEach(b => b.onclick = () => { UI.op.tool = b.dataset.tool; render(); });
  const st = $('#tlSt'); if (st) st.onchange = () => { S.config.ferramentas = S.config.ferramentas || {}; S.config.ferramentas[UI.op.tool || 'claude'] = st.value; save('Situação da ferramenta salva'); render(); };
  const ft = $('#fTema'); if (ft) ft.onchange = () => { UI.op.ftema = ft.value; render(); };
  $$('[data-fst]').forEach(s => s.onchange = () => { S.files[s.dataset.fst] = s.value; save('Arquivo atualizado'); });
}

document.addEventListener('click', e => {
  const pm = e.target.closest && e.target.closest('[data-pm]'); if (pm) { UI.op.sel = pm.dataset.pm; render(); return; }
  const wj = e.target.closest && e.target.closest('[data-wj]'); if (wj) { UI.es.stage = UI.es.stage === wj.dataset.wj ? null : wj.dataset.wj; render(); }
});
