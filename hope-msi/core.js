/* HOPE Marketing & Sales Intelligence · núcleo: base única de registros, persistência, navegação */
const D = window.HD;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p = 'r') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/* número em formato brasileiro ou internacional: "4.700", "4.990,50", "R$ 10.500,00", "9800.00" */
const num = v => {
  if (v === '' || v == null) return NaN; if (typeof v === 'number') return isNaN(v) ? NaN : v;
  let t = String(v).replace(/[^\d,.\-]/g, ''); if (!/\d/.test(t)) return NaN;
  const c = t.lastIndexOf(','), d = t.lastIndexOf('.');
  if (c > -1 && d > -1) t = c > d ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (c > -1) t = /^-?\d{1,3}(,\d{3}){2,}$/.test(t) ? t.replace(/,/g, '') : t.replace(/,/g, '.');
  else if (d > -1 && /^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = parseFloat(t); return isNaN(n) ? NaN : n;
};
const has = v => !isNaN(num(v));
const brl = (v, dec = 0) => isNaN(v) ? 'Sem dados' : 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const brlK = v => isNaN(v) ? 'Sem dados' : v >= 1000 ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : brl(v);
const nf = (v, d = 0) => isNaN(v) ? 'Sem dados' : v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pc = (v, d = 0) => isNaN(v) || !isFinite(v) ? 'Sem dados' : (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: d }) + '%';
const pad = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const diffD = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const fd = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '—';
const fdl = s => { if (!s) return '—'; const d = pd(s); return `${['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'][d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}`; };
const realToday = () => ds(new Date());
const monthRange = m => { const [y, mm] = m.split('-').map(Number); return [ds(new Date(y, mm - 1, 1)), ds(new Date(y, mm, 0))]; };
const G = { saf: ['#203A68', '#649BD2'], ame: ['#51408C', '#AA8CDF'], tur: ['#236E84', '#65C8C5'], esm: ['#145C53', '#68C4A5'], cha: ['#A37A42', '#ECD29D'], cob: ['#9D4A35', '#E7A16E'], tit: ['#25313F', '#718496'] };
const gv = k => `--g1:${G[k][0]};--g2:${G[k][1]}`;

/* ---------- registros de origem (conteúdo aprovado) ---------- */
const TEMAS = D.TEMAS, REFS = D.REFS, ATLAS = D.ATLAS, TOOLS = D.TOOLS;
const temaById = id => TEMAS.find(t => t.id === id);
const toolById = id => TOOLS.find(t => t.id === id) || { id, nome: id, curto: id, k: 'tit', tut: [], req: [], config: [], perm: [] };
const img = f => D.IMGS[f] || '';
const STAGES = [['Descoberta', ['01', '02'], 'saf'], ['Necessidade', ['03', '06'], 'tur'], ['Valor', ['04', '05'], 'cha'], ['Confiança', ['07', '08'], 'ame'], ['Orçamento', ['09', '10'], 'esm']];
const stageOf = id => STAGES.find(s => s[1].includes(id)) || STAGES[0];
const STAGE_LABEL = { 'Descoberta': 'Descoberta', 'Necessidade': 'Necessidade', 'Valor': 'Percepção de valor', 'Confiança': 'Confiança', 'Orçamento': 'Orçamento e conversão' };
const PPF_DEF = D.PPF_DEF;
const waUrl = (txt, n) => `https://wa.me/${(n || D.HOPE.waNum).replace(/\D/g, '')}?text=${encodeURIComponent(txt)}`;
function promptImg(t) { return `PROMPT DE IMAGEM · HOPE Autodetail · Tema ${t.id}\n“${t.titulo}”\n\nObjetivo da imagem: ${t.objetivo}\n\nCena: ${t.img.cena}\n\nComposição: ${t.img.comp}\n\nIluminação: ${t.img.luz}\n\n${D.STYLE_IMG}\n\nRestrições deste tema: ${t.img.regra}`; }
function promptVid(t) { const dur = t.story[t.story.length - 1].t.split('–')[1]; return `PROMPT DE VÍDEO · HOPE Autodetail · Tema ${t.id}\n“${t.titulo}”\n\nStory vertical 1080 × 1920, duração total ${dur.trim()}, para Instagram. Objetivo: ${t.objetivo}\n\nRoteiro cena a cena (gerar só a imagem em movimento; os textos entre aspas são aplicados depois na edição):\n${t.story.map((s, i) => `${i + 1}. ${s.t} · ${s.img}. Movimento: ${s.mov}. Texto de tela: “${s.txt}”. Origem: ${s.mat}.`).join('\n')}\n\nContinuidade: mesmo carro, mesma cor e mesma luz entre as cenas que mostram o mesmo veículo; cortes secos ou fusões curtas de 6 quadros.\n\n${D.STYLE_VID}\n\nObservações deste tema: ${t.vidNota} ${t.img.regra}`; }
function fichaTexto(t) {
  return `FICHA · HOPE Autodetail · Tema ${t.id} · ${t.etapa}\n${t.titulo}\n${t.sub}\n\nObjetivo: ${t.objetivo}\nDúvida do cliente: ${t.duvida}\nGancho: ${t.gancho}\n\nExplicação visual: ${t.explicacao}\nProva: ${t.prova}\n\nTextos de tela:\n${t.textos.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nLegenda:\n${t.legenda}\n\nCTA: ${t.cta}\nMensagem de WhatsApp: ${t.wa}\nLink: ${waUrl(t.wa)}\n\nImagens sugeridas:\n${t.imagens.map((m, i) => `${i + 1}. ${m.d} · ângulo: ${m.a} · luz: ${m.l} · origem: ${m.o}`).join('\n')}\n\nStoryboard:\n${t.story.map(s => `${s.t} · ${s.img} · ${s.mov} · “${s.txt}” · ${s.mat}`).join('\n')}\n\nCaptar na oficina:\n${t.captar.map(x => '• ' + x).join('\n')}\nPode ser ilustrado:\n${t.ilustrar.map(x => '• ' + x).join('\n')}\nValidar com a HOPE:\n${t.validar.map(x => '• ' + x).join('\n')}\n\nVersão publicável sem alegações pendentes:\n${t.publicavel}\n\nFormatos: ${t.formatos}\n\n${promptImg(t)}\n\n${promptVid(t)}`;
}

/* ---------- estado editável ---------- */
function defaultConfig() {
  return {
    empresa: D.HOPE.nome, endereco: D.HOPE.endereco, ig: D.HOPE.ig, waFmt: D.HOPE.waFmt, waNum: D.HOPE.waNum,
    campanha: 'PPF · Dezembro 2026', mes: '2026-12', inicio: '2026-12-04', meta: 22, metaMin: 20,
    txOrcVenda: 35, txConvOrc: 60, txQual: 63, custoConv: 15, pago: 60,
    verba: 1500, verbaCapt: 1200, verbaRem: 300, verbaStatus: 'Hipótese (aguardando aprovação)',
    precoFrontal: '', precoFull: '', precoOk: false, prazoFrontal: '2 dias úteis', prazoFull: '5 dias úteis', prazoOk: false,
    cobFrontal: 'capô, para-choque dianteiro e para-lamas dianteiros', cobFull: 'toda a carroceria pintada', cobOk: false,
    garantia: '', garantiaOk: false, pagamento: '', pagamentoOk: false, pelicula: '', peliculaOk: false, vagas: '', vagasOk: false,
    responsaveis: ['Comercial HOPE', 'Social media', 'Instalação'],
    ferramentas: {}, prefs: { semanaInicia: 1, horaInicio: '08:00', horaFim: '19:00' }
  };
}
function blankState() { return { v: 2, config: defaultConfig(), tk: {}, tkNew: [], ev: {}, evNew: [], th: {}, fichas: [], opps: [], ads: [], dec: [], log: [], files: {}, updated: null }; }
let MODE = 'real', S = null, DB = null, dbTimer = null;
const K = { real: 'hope-msi-real-v2', demo: 'hope-msi-demo-v2', mode: 'hope-msi-mode', ui: 'hope-msi-ui' };
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
function normalize(st) {
  const b = blankState(); st = Object.assign(b, st || {}); st.config = Object.assign(defaultConfig(), st.config || {});
  ['tkNew', 'evNew', 'fichas', 'opps', 'ads', 'dec', 'log'].forEach(k => { if (!Array.isArray(st[k])) st[k] = []; });
  ['tk', 'ev', 'th', 'files'].forEach(k => { if (!st[k] || typeof st[k] !== 'object') st[k] = {}; });
  return st;
}
function load() {
  MODE = lsGet(K.mode) === 'demo' ? 'demo' : 'real';
  let st = null; try { st = JSON.parse(lsGet(K[MODE]) || 'null'); } catch (e) { }
  S = normalize(st || (MODE === 'demo' ? demoState() : blankState()));
  invalidate();
}
function save(msg) {
  S.updated = new Date().toISOString(); lsSet(K[MODE], JSON.stringify(S)); invalidate();
  if (DB && MODE === 'real') { clearTimeout(dbTimer); dbTimer = setTimeout(pushDb, 1200); }
  if (msg) toast(msg);
}
let dbBusy = false;
async function pushDb() { if (!DB || dbBusy) return; dbBusy = true; try { await DB.doc('hope/estado-real').set({ json: JSON.stringify(S), updated: S.updated }); SYNC = 'Sincronizado'; } catch (e) { SYNC = 'Salvo neste navegador'; } dbBusy = false; paintSync(); }
let SYNC = 'Salvo neste navegador';
async function initDb() {
  try {
    if (!window.claude || !claude.use) return; const db = await claude.use('db'); if (!db) return; DB = db;
    const snap = await db.doc('hope/estado-real').get();
    if (snap.exists) { const d = snap.data(); if (d && d.json && (!S.updated || (d.updated || '') > (S.updated || '')) && MODE === 'real') { S = normalize(JSON.parse(d.json)); lsSet(K.real, JSON.stringify(S)); invalidate(); render(); } }
    SYNC = 'Sincronizado'; paintSync();
  } catch (e) { }
}
function paintSync() { const e = $('#syncTxt'); if (e) e.textContent = SYNC; }
function logA(t, ref) { S.log.unshift({ d: new Date().toISOString(), t, ref: ref || '' }); S.log = S.log.slice(0, 400); }

/* ---------- datas de referência ---------- */
const TODAY = () => MODE === 'demo' ? '2026-12-19' : realToday();
const opDefault = () => { const t = TODAY(); const [a, b] = campRange(); return t < S.config.inicio ? S.config.inicio : t > b ? b : t; };
const campRange = () => { const [a, b] = monthRange(S.config.mes); return [S.config.inicio && S.config.inicio.slice(0, 7) === S.config.mes ? S.config.inicio : a, b]; };

/* ---------- cache de derivados ---------- */
let C = {};
function invalidate() { C = {}; }
const memo = (k, f) => k in C ? C[k] : (C[k] = f());

/* ---------- tarefas (Minha Operação) ---------- */
function tasks() {
  return memo('tasks', () => D.TASKS.concat(S.tkNew).map(t => { const o = S.tk[t.id] || {}; return Object.assign({}, t, { date: o.date || t.date, hora: o.hora || t.hora, st: o.st || 'pendente', doneAt: o.doneAt || '', imp: o.imp || '', note: o.note || '' }); }));
}
const taskById = id => tasks().find(t => t.id === id);
function taskState(t) {
  if (t.st === 'concluida') return 'concluida';
  if (t.st === 'impedida' || t.imp) return 'impedida';
  const deps = (t.deps || []).map(taskById).filter(Boolean);
  if (deps.some(d => d.st !== 'concluida')) return 'bloqueada';
  if (t.st === 'andamento') return 'andamento';
  if (t.date < TODAY()) return 'atrasada';
  return 'pendente';
}
const TST = { pendente: ['Liberada', 'st-plan'], andamento: ['Em execução', 'st-exec'], concluida: ['Concluída', 'st-ok'], bloqueada: ['Bloqueada por dependência', 'st-blk'], impedida: ['Com impedimento', 'st-late'], atrasada: ['Atrasada', 'st-late'] };
const tchip = t => { const s = TST[taskState(t)]; return `<span class="chip ${s[1]}">${s[0]}</span>`; };
const FASE_K = { prep: ['Preparação', 'tit'], conf: ['Configuração', 'tit'], org: ['Organização', 'tit'], prod: ['Produção', 'tur'], rev: ['Revisão', 'ame'], pub: ['Publicação', 'tur'], capt: ['Captação', 'saf'], aten: ['Atendimento', 'esm'], conv: ['Conversão', 'esm'], otim: ['Otimização', 'saf'] };

/* ---------- eventos e peças (Planejamento) ---------- */
function events() {
  return memo('events', () => {
    const base = D.PECAS.map(p => Object.assign({ fim: '', verba: '' }, p, { responsavel: p.prod === 'ads' ? 'Comercial HOPE' : 'Social media' }))
      .concat(D.PREP.map(([data, titulo, objetivo, resp], i) => ({ id: 'x' + pad(i + 1), data, hora: '', tipo: 'prep', tema: '', canal: 'Interno', titulo, porque: objetivo, responsavel: resp, formato: 'Preparação', prod: '' })))
      .concat(S.evNew);
    return base.map(e => { const o = S.ev[e.id] || {}; return Object.assign({ status: 'Planejado', realizado: '', legenda: '', cta: '', notas: '' }, e, o); });
  });
}
const evById = id => events().find(e => e.id === id);
function evState(e) {
  const t = TODAY();
  if (['Publicado', 'Concluído'].includes(e.status)) return 'ok';
  const linked = tasks().filter(k => k.calProd === e.id || k.calPub === e.id);
  if (e.status === 'Adiado' || linked.some(k => taskState(k) === 'impedida')) return 'blk';
  if (e.tipo === 'ad' && e.data <= t && (e.fim || e.data) >= t) return 'exec';
  if (['Em produção', 'Pronto'].includes(e.status)) return 'exec';
  if ((e.fim || e.data) < t) return 'late';
  return 'plan';
}
const EST = { plan: ['Planejado', 'st-plan'], exec: ['Em execução', 'st-exec'], ok: ['Concluído', 'st-ok'], late: ['Atrasado', 'st-late'], blk: ['Bloqueado', 'st-blk'] };
const echip = e => { const s = EST[evState(e)]; return `<span class="chip ${s[1]}">${s[0]}</span>`; };
const evColor = e => e.tipo === 'ad' ? G.cob[1] : e.tipo === 'prep' ? G.tit[1] : G[stageOf(e.tema)[2]][1];

/* ---------- conteúdos (Estúdio) ---------- */
function themePieces(id) { return events().filter(e => e.tema === id); }
function themeChecklist(id) {
  return memo('chk' + id, () => {
    const items = [];
    themePieces(id).filter(e => e.prod && D.PROD[e.prod]).forEach(e => D.PROD[e.prod].etapas.forEach((s, i) => items.push({ k: e.id + ':' + i, ev: e.id, t: s })));
    return items;
  });
}
function themeProgress(id) {
  const th = S.th[id] || {}; const chk = themeChecklist(id); const done = chk.filter(c => th.chk && th.chk[c.k]).length;
  const T = temaById(id); const val = T ? T.validar.length : 0; const vd = T ? T.validar.filter((_, i) => th.val && th.val[i]).length : 0;
  const pcs = themePieces(id).filter(e => e.tipo === 'pub'); const pub = pcs.filter(e => evState(e) === 'ok').length;
  return { chk: chk.length, done, val, vd, pcs: pcs.length, pub, p: chk.length ? done / chk.length : 0 };
}
function themeStatus(id) {
  const p = themeProgress(id);
  if (p.pcs && p.pub === p.pcs) return ['Publicado', 'st-ok'];
  if (p.pub) return ['Em publicação', 'st-exec'];
  if (p.p >= .99) return ['Pronto', 'st-ok'];
  if (p.done) return ['Em produção', 'st-exec'];
  if (p.val > p.vd) return ['Validar com a HOPE', 'st-val'];
  return ['Planejado', 'st-plan'];
}

/* ---------- arquivos ---------- */
function files() {
  return memo('files', () => {
    const L = []; const f = (id, pasta, nome, st, tool, etapa, nota, tema) => L.push({ id, pasta, nome, st: (S.files[id] || st), tool, etapa, nota: nota || '', tema: tema || '' });
    f('logo', '01', 'HOPE_Logo_principal.png', 'Localizar', 'canva', 'Organização', 'Logo oficial em PNG transparente. Não recriar.');
    f('logo2', '01', 'HOPE_Logo_monocromatico.png', 'Localizar', 'canva', 'Organização', 'Versão clara/escura para fundos fotográficos.');
    f('brand', '01', 'HOPE_Brand_Guide.pdf', 'Localizar', 'claude', 'Organização', 'Anexar ao Projeto do Claude e ao Kit de Marca do Canva.');
    f('cores', '01', 'HOPE_Paleta_e_Fontes.txt', 'Disponível', 'canva', 'Organização', 'Paleta e Inter descritas nas regras de produção do Estúdio.');
    f('refs', '02', 'Referências pesquisadas (Estúdio → Biblioteca)', 'Disponível', 'claude', 'Planejamento', `${REFS.length} referências com link e leitura.`);
    f('atlas', '02', 'Atlas visual (Estúdio → Biblioteca)', 'Disponível', 'claude', 'Produção', `${ATLAS.length} imagens de referência.`);
    TEMAS.forEach(T => {
      const n = 'T' + T.id;
      f('fic' + T.id, '03', `${n}/HOPE_${n}_Ficha.txt`, 'Disponível', 'claude', 'Produção', 'Ficha original no Estúdio. Botão Copiar ficha.', T.id);
      f('pi' + T.id, '03', `${n}/HOPE_${n}_Prompt_imagem.txt`, 'Disponível', 'claude', 'Produção', 'Prompt de imagem original na ficha.', T.id);
      f('pv' + T.id, '03', `${n}/HOPE_${n}_Prompt_video.txt`, 'Disponível', 'midia', 'Produção', 'Prompt de vídeo original na ficha.', T.id);
      T.captar.forEach((c, i) => f(`cap${T.id}_${i}`, '04', `HOPE_${n}_Foto_real_${i + 1}.jpg`, 'Criar', 'drive', 'Produção', 'Captar na oficina: ' + c, T.id));
      T.ilustrar.forEach((c, i) => f(`ilu${T.id}_${i}`, '04', `HOPE_${n}_Ilustracao_${i + 1}.png`, 'Criar', 'midia', 'Produção', 'Ilustração (selo Simulação): ' + c, T.id));
      T.validar.forEach((c, i) => f(`val${T.id}_${i}`, '03', `${n}/Validacao_${i + 1}`, 'Validar', 'whatsapp', 'Revisão', 'Validar com a HOPE: ' + c, T.id));
    });
    D.PECAS.filter(p => p.tipo === 'pub').forEach(p => {
      const n = 'T' + p.tema; const fm = (p.formato || '').toUpperCase().replace(/\s/g, '');
      if (p.prod !== 'post') f('vid' + p.id, '05', `HOPE_${n}_${fm}_${p.id}_v1.mp4`, 'Criar', 'midia', 'Produção', p.titulo, p.tema);
      f('art' + p.id, '06', `${p.formato === 'Stories' ? 'Stories' : p.formato === 'Reel' ? 'Reels' : 'Feed'}/HOPE_${n}_${fm}_${p.id}_aprovado.${p.prod === 'post' ? 'png' : 'mp4'}`, 'Criar', p.prod === 'post' ? 'canva' : 'midia', 'Aprovação', p.titulo, p.tema);
    });
    f('dest', '06', 'Destaques/HOPE_Capas_Destaques.png', 'Criar', 'canva', 'Publicação', 'Capas dos Destaques (Pedriscos, Carro novo, Valor, Cobertura, Dúvidas, Agenda).');
    D.PECAS.filter(p => p.tipo === 'ad').forEach(p => f('cri' + p.id, '07', `Criativos/${p.codigo}_corte_7-10s.mp4`, 'Criar', 'ads', 'Captação', 'Corte do Reel do tema ' + p.tema, p.tema));
    f('adres', '07', 'Resultados/HOPE_Anuncios_leituras.json', 'Disponível', 'painel', 'Otimização', 'Registros em Aquisição (exportar backup).');
    f('orc', '08', 'Orçamentos (Vendas → Pipeline)', 'Disponível', 'painel', 'Conversão', 'Oportunidades e propostas registradas em Vendas.');
    f('preco', '08', 'HOPE_Tabela_precos_Frontal_Full.pdf', 'Validar', 'whatsapp', 'Conversão', 'Preços ainda não aprovados (Configurações → Produtos).');
    f('cond', '08', 'HOPE_Condicoes_garantia_pagamento.pdf', 'Localizar', 'whatsapp', 'Conversão', 'Garantia, cobertura, pagamento e prazos de instalação.');
    f('bk', '08', 'Backups/hope-msi-backup-AAAA-MM-DD.json', 'Criar', 'painel', 'Encerramento', 'Exportar no fim de cada dia (Configurações → Dados).');
    return L;
  });
}
const fileById = id => files().find(f => f.id === id);
const FST = { 'Disponível': 'st-ok', 'Criar': 'st-plan', 'Localizar': 'st-val', 'Validar': 'st-val', 'Aprovado': 'st-ok' };

/* ---------- comercial: métricas ---------- */
const ORD = { 'Conversa': 0, 'Qualificada': 1, 'Orçamento': 2, 'Venda': 3, 'Perdida': -1 };
const inR = (d, [a, b]) => d && d >= a && d <= b;
const reachQ = o => !!o.dataQualificada || ['Qualificada', 'Orçamento', 'Venda'].includes(o.etapa);
const reachO = o => !!o.dataOrcamento || ['Orçamento', 'Venda'].includes(o.etapa);
const isSale = o => o.etapa === 'Venda' && o.dataFechamento;
const isPaid = o => o.origem === 'Anúncio Meta';
function adsIn(r) { return S.ads.filter(a => (a.inicio || '9999') <= r[1] && (a.fim || a.inicio || '0000') >= r[0]); }
function metrics(r, filt) {
  r = r || range(); const ok = o => !filt || filt(o);
  const coh = S.opps.filter(o => inR(o.dataEntrada, r) && ok(o));
  const q = coh.filter(reachQ), orc = coh.filter(reachO);
  const vendas = S.opps.filter(o => isSale(o) && inR(o.dataFechamento, r) && ok(o));
  const sum = (L, k) => L.reduce((s, o) => s + (has(o[k]) ? num(o[k]) : 0), 0);
  const ads = adsIn(r); const inv = ads.reduce((s, a) => s + (has(a.investido) ? num(a.investido) : 0), 0);
  const anyInv = ads.some(a => has(a.investido));
  const fech = sum(vendas, 'valorFechado'), rec = sum(vendas, 'valorRecebido'), orcV = sum(orc, 'valorOrcado');
  const atr = sum(vendas.filter(isPaid), 'valorFechado');
  const qPaid = q.filter(isPaid).length, vPaid = vendas.filter(isPaid).length;
  const abertas = S.opps.filter(o => o.etapa === 'Orçamento' && ok(o));
  const venc = S.opps.filter(o => o.proximoRetorno && o.proximoRetorno < TODAY() && !['Venda', 'Perdida'].includes(o.etapa) && ok(o));
  return {
    coh, conv: coh.length, qual: q.length, orc: orc.length, vendas, nV: vendas.length, perdidas: coh.filter(o => o.etapa === 'Perdida').length,
    fech, rec, orcV, atr, inv, anyInv, ads, abertas, venc,
    txQ: coh.length ? q.length / coh.length : NaN, txO: q.length ? orc.length / q.length : NaN, txV: orc.length ? coh.filter(o => o.etapa === 'Venda').length / orc.length : NaN,
    cpq: anyInv && qPaid ? inv / qPaid : NaN, cpv: anyInv && vPaid ? inv / vPaid : NaN, roas: anyInv && inv ? atr / inv : NaN,
    ticket: vendas.length ? fech / vendas.length : NaN, front: vendas.filter(o => o.cobertura === 'Frontal'), full: vendas.filter(o => o.cobertura === 'Full')
  };
}
function weeks(r) {
  r = r || monthRange(S.config.mes); const out = []; let a = r[0];
  while (a <= r[1]) { const d = pd(a); const toSun = (7 - d.getDay()) % 7; let b = addD(a, toSun); if (b > r[1]) b = r[1]; out.push([a, b]); a = addD(b, 1); }
  return out;
}

/* ---------- período global ---------- */
const PERIODS = [['mes', 'Mês da campanha'], ['semana', 'Semana atual'], ['7d', 'Últimos 7 dias'], ['hoje', 'Hoje'], ['ate', 'Até hoje']];
function range() {
  const p = UI.per, t = TODAY(); const [a, b] = monthRange(S.config.mes);
  if (p === 'semana') { const d = pd(t); const w = (d.getDay() + 6) % 7; return [addD(t, -w), addD(t, 6 - w)]; }
  if (p === '7d') return [addD(t, -6), t];
  if (p === 'hoje') return [t, t];
  if (p === 'ate') return [a, t < b ? t : b];
  if (p && p.startsWith('w')) { const W = weeks([a, b])[+p.slice(1)]; if (W) return W; }
  return [a, b];
}
const rangeLabel = () => { const r = range(); return r[0] === r[1] ? fd(r[0]) : `${fd(r[0])} a ${fd(r[1])}`; };

/* ---------- navegação, contexto dos ambientes ---------- */
const ICO = {
  visao: '<svg viewBox="0 0 24 24"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>',
  operacao: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M8 14h4"/></svg>',
  estrategia: '<svg viewBox="0 0 24 24"><circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 7.5l4 8M17 7.5l-4 8M7.5 6h9"/></svg>',
  estudio: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="10" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="11" width="8" height="10" rx="2"/><rect x="3" y="15" width="8" height="6" rx="2"/></svg>',
  planejamento: '<svg viewBox="0 0 24 24"><path d="M3 6h10M7 12h12M5 18h8"/><circle cx="16" cy="6" r="2"/><circle cx="21" cy="12" r="0"/><circle cx="16" cy="18" r="2"/></svg>',
  aquisicao: '<svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>',
  vendas: '<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
  config: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>'
};
const DEPTS = [
  { n: 'Gestão', k: 'saf', d: 'Reúne análise e ação: entender o estado da campanha e executar o dia.', envs: ['visao', 'operacao'] },
  { n: 'Marketing', k: 'ame', d: 'Reúne estratégia, criação e planejamento: por que cada peça existe, como é feita e quando acontece.', envs: ['estrategia', 'estudio', 'planejamento'] },
  { n: 'Comercial', k: 'esm', d: 'Conecta investimento, aquisição, relacionamento, conversão e receita.', envs: ['aquisicao', 'vendas'] },
  { n: 'Sistema', k: 'tit', d: 'Sustenta a operação: parâmetros, produtos, responsáveis e dados.', envs: ['config'] }
];
const ENV = {
  visao: { n: 'Visão Executiva', dep: 'Gestão', k: 'saf', fin: 'Compreender rapidamente a operação e decidir.', fun: 'Sintetiza meta, receita, propostas, investimento, funil, gargalo e próxima decisão.', rec: 'Vendas (oportunidades e receita), Aquisição (investimento), Minha Operação e Planejamento (execução).', ent: 'Diagnóstico, prioridade e acesso direto à área responsável.', rel: 'Cada indicador abre o registro original na área dona da informação.' },
  operacao: { n: 'Minha Operação', dep: 'Gestão', k: 'saf', fin: 'Orientar o trabalho diário.', fun: 'Mesa de trabalho do dia: próxima ação, agenda, progresso, prioridades, impedimentos, tutoriais e arquivos.', rec: 'Tarefas do plano de 04 a 31/12, peças do Planejamento e fichas do Estúdio.', ent: 'Tarefas concluídas que atualizam peças, conteúdos e indicadores.', rel: 'Concluir produção marca a peça como pronta; concluir publicação marca a peça como publicada.' },
  estrategia: { n: 'Estratégia', dep: 'Marketing', k: 'ame', fin: 'Compreender por que cada ação existe e como contribui para vender.', fun: 'Conecta objetivo, jornada, temas, dúvidas, argumentos, formatos, canais, CTAs e conversão; plano reverso da meta.', rec: 'Temas aprovados, jornada original, hipóteses de conversão (Configurações).', ent: 'Racional que orienta o Estúdio, o Planejamento e a Aquisição.', rel: 'Selecionar uma etapa destaca seus temas e abre as fichas no Estúdio.' },
  estudio: { n: 'Estúdio Criativo', dep: 'Marketing', k: 'tur', fin: 'Desenvolver e gerenciar toda a comunicação.', fun: 'Galeria, lista, produção e biblioteca; ambiente completo de cada tema com racional, criação, audiovisual e publicação.', rec: 'Temas e racional da Estratégia; datas do Planejamento.', ent: 'Peças prontas, prompts, legendas e CTAs para publicação e anúncios.', rel: 'Cada peça liga-se a tarefas (Minha Operação), datas (Planejamento) e anúncios (Aquisição).' },
  planejamento: { n: 'Planejamento', dep: 'Marketing', k: 'ame', fin: 'Organizar quando as ações acontecem.', fun: 'Base única de eventos com modos calendário, semana, Gantt, timeline e lista.', rec: 'Peças do Estúdio, anúncios, preparações e marcos.', ent: 'Datas, responsáveis, dependências e status de execução.', rel: 'Minha Operação mostra o trabalho do dia; aqui fica a organização temporal da campanha.' },
  aquisicao: { n: 'Aquisição', dep: 'Comercial', k: 'cob', fin: 'Compreender como conteúdos e investimentos geram oportunidades.', fun: 'Verba, investimento realizado, campanhas, criativos, origens, custos, ROAS e decisões de mídia.', rec: 'Anúncios registrados, peças do Planejamento, oportunidades com origem e código.', ent: 'Decisões de manter, ajustar, pausar ou avaliar com justificativa.', rel: 'Selecionar uma campanha filtra conteúdos, contatos, propostas e vendas atribuíveis.' },
  vendas: { n: 'Vendas', dep: 'Comercial', k: 'esm', fin: 'Converter oportunidades em fechamentos.', fun: 'Pipeline, clientes, orçamentos, retornos, mensagens, consulta técnica de PPF e resultados.', rec: 'Contatos vindos do Instagram, anúncios e WhatsApp.', ent: 'Receita orçada, fechada, recebida e atribuída à publicidade.', rel: 'Alimenta a Visão Executiva e o cálculo de ROAS na Aquisição.' },
  config: { n: 'Configurações', dep: 'Sistema', k: 'tit', fin: 'Manter dados e parâmetros confiáveis.', fun: 'Empresa, metas, produtos, preços, garantias, responsáveis, ferramentas, preferências, importação, exportação e backup.', rec: 'Informações validadas pela HOPE.', ent: 'Parâmetros usados por todos os ambientes; lista do que está pendente.', rel: 'Preço não aprovado aparece como “Consulte” em mensagens e peças.' }
};

let UI = { r: 'visao', per: 'mes', op: { date: null, sel: null, mode: 'dia' }, es: { mode: 'mapa', stage: null }, st: { mode: 'galeria', tema: null, tab: 'racional', cat: '', fn: '', etapa: '' }, pl: { mode: 'mes', month: null, show: 'pecas', sel: null }, aq: { camp: '', mode: 'visao' }, vd: { mode: 'pipeline', sel: null, pkg: 'frontal', view: 'top', part: 'capo', layer: 0, prop: { nome: '', contato: '', modelo: '', ano: '', uso: '', interesse: 'Ajuda', obs: '' } }, cf: { sec: 'empresa' }, vi: { stage: 'producao' } };
function loadUI() { try { const u = JSON.parse(sessionStorage.getItem(K.ui) || 'null'); if (u) for (const k in u) UI[k] = typeof UI[k] === 'object' && UI[k] ? Object.assign(UI[k], u[k]) : u[k]; } catch (e) { } }
function saveUI() { try { sessionStorage.setItem(K.ui, JSON.stringify(UI)); } catch (e) { } }

const ROUTES = ['visao', 'operacao', 'estrategia', 'estudio', 'planejamento', 'aquisicao', 'vendas', 'config'];
function parseHash() {
  const h = location.hash.replace('#', '');
  const m = h.match(/^tema-(\d\d)$/); if (m) { UI.r = 'estudio'; UI.st.tema = m[1]; return; }
  if (ROUTES.includes(h)) { UI.r = h; if (h === 'estudio') UI.st.tema = null; }
}
function go(r, opts) {
  closeDrawer(); if (opts) opts(UI);
  const h = r === 'estudio' && UI.st.tema ? 'tema-' + UI.st.tema : r;
  UI.r = r; saveUI();
  if (location.hash.slice(1) !== h) location.hash = h; else render();
}
const VIEWS = {};
function render() {
  saveUI(); renderNav(); renderTop();
  const v = $('#view'); const st = v.scrollTop; const same = v.dataset.r === UI.r + (UI.st.tema || '');
  try { v.innerHTML = `<div class="wrap">${VIEWS[UI.r]()}</div>`; } catch (e) { console.error(e); v.innerHTML = `<div class="wrap"><div class="card pad">Não foi possível montar esta área: ${esc(e.message)}</div></div>`; }
  v.dataset.r = UI.r + (UI.st.tema || ''); if (same) v.scrollTop = st; else v.scrollTop = 0;
  drawCharts(); if (VIEWS[UI.r + '_after']) VIEWS[UI.r + '_after']();
}
function renderNav() {
  const cnt = { operacao: tasks().filter(t => t.date === opDefault() && taskState(t) !== 'concluida').length, vendas: S.opps.filter(o => o.proximoRetorno && o.proximoRetorno < TODAY() && !['Venda', 'Perdida'].includes(o.etapa)).length };
  $('#nav').innerHTML = DEPTS.map(d => `<div class="dep"><div class="dh" data-ctxd="${d.n}" tabindex="0"><i style="background:${G[d.k][1]}"></i><span>${d.n}</span></div>${d.envs.map(e => `<button class="ni ${UI.r === e ? 'on' : ''}" style="--acc:${G[ENV[e].k][0]};--acc2:${G[ENV[e].k][1]}" data-go="${e}" data-ctxe="${e}" type="button">${ICO[e]}<span>${ENV[e].n}</span>${cnt[e] ? `<em class="cnt">${cnt[e]}</em>` : ''}</button>`).join('')}</div>`).join('');
}
function renderTop() {
  const E = ENV[UI.r]; const T = UI.r === 'estudio' && UI.st.tema ? temaById(UI.st.tema) : null;
  $('#crumb').innerHTML = `<span class="d">${E.dep}</span><span class="d">/</span><b>${E.n}</b>${T ? `<span class="d">/ Tema ${T.id}</span>` : ''}<button class="info" type="button" data-ctxe="${UI.r}" data-ctxclick="1" aria-label="Contexto deste ambiente">i</button>`;
  $('#selCamp').innerHTML = `<option>${esc(S.config.campanha)}</option>`;
  const W = weeks(monthRange(S.config.mes));
  $('#selPer').innerHTML = PERIODS.map(([k, n]) => `<option value="${k}" ${UI.per === k ? 'selected' : ''}>${n}</option>`).join('') + W.map((w, i) => `<option value="w${i}" ${UI.per === 'w' + i ? 'selected' : ''}>Semana ${i + 1} · ${fd(w[0])}–${fd(w[1])}</option>`).join('');
  $('#modeBtn').className = 'modepill' + (MODE === 'demo' ? ' demo' : ''); $('#modeTxt').textContent = MODE === 'demo' ? 'Demonstração' : 'Base real';
}

/* ---------- painel lateral ---------- */
let DRAWER = null;
function openDrawer(head, body, opt = {}) {
  const d = $('#drawer'); $('#dwh').innerHTML = `<div style="flex:1">${head}</div><button class="btn ghost sm x" data-close type="button" aria-label="Fechar">✕</button>`; $('#dwb').innerHTML = body;
  d.classList.toggle('wide', !!opt.wide); d.classList.add('on'); DRAWER = opt.key || 'x'; $('#dwb').scrollTop = 0; drawCharts($('#dwb')); if (opt.after) opt.after();
}
function closeDrawer() { $('#drawer').classList.remove('on'); DRAWER = null; }

/* ---------- utilidades de interface ---------- */
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, 2400); }
const COPY = {}; let copyN = 0;
function cbtn(text, label, cls = '') { const k = 'c' + (++copyN); COPY[k] = [text, label]; return `<button type="button" class="btn sm ${cls}" data-copy="${k}">Copiar ${esc(label.toLowerCase())}</button>`; }
async function copyText(text, label) {
  try { await navigator.clipboard.writeText(text); toast(label + ' copiado'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { } ta.remove(); toast(ok ? label + ' copiado' : 'Não foi possível copiar. Selecione o texto e copie manualmente.'); }
}
function lightbox(f, cap) { const d = document.createElement('div'); d.className = 'lbox'; d.innerHTML = `<button class="btn x" type="button">Fechar</button><div style="text-align:center"><img src="${esc(img(f) || f)}" alt="${esc(cap)}"><div class="c">${esc(cap)}</div></div>`; d.onclick = () => d.remove(); document.body.appendChild(d); }
async function offerDownload(filename, data, mime) {
  try { if (window.claude && claude.use) { const dl = await claude.use('downloads'); if (dl) { await dl.save({ filename, data: new Blob([data], { type: mime || 'text/plain' }) }); toast('Arquivo oferecido para download'); return; } } } catch (e) { }
  copyText(data, 'Conteúdo do arquivo'); toast('Download indisponível aqui: conteúdo copiado para colar em um arquivo.');
}

/* ---------- busca global ---------- */
function searchIndex() {
  return memo('sidx', () => [].concat(
    TEMAS.map(t => ({ k: 'Tema', t: `${t.id} · ${t.titulo}`, s: t.sub + ' ' + t.legenda + ' ' + t.objetivo, a: () => go('estudio', u => { u.st.tema = t.id; u.st.tab = 'racional'; }) })),
    events().map(e => ({ k: 'Peça/evento', t: `${fd(e.data)} · ${e.titulo}`, s: e.canal + ' ' + (e.porque || ''), a: () => go('planejamento', u => { u.pl.sel = e.id; }) })),
    tasks().map(t => ({ k: 'Tarefa', t: `${fd(t.date)} ${t.hora} · ${t.titulo}`, s: t.objetivo, a: () => go('operacao', u => { u.op.date = t.date; u.op.sel = t.id; u.op.mode = 'dia'; }) })),
    S.opps.map(o => ({ k: 'Cliente', t: `${o.nome || 'Sem nome'} · ${o.modelo || ''} ${o.ano || ''}`, s: o.etapa + ' ' + o.origem + ' ' + (o.contato || ''), a: () => go('vendas', u => { u.vd.mode = 'pipeline'; u.vd.sel = o.id; }) })),
    S.ads.map(a => ({ k: 'Anúncio', t: `${a.codigo} · ${a.tipo || ''}`, s: a.publico || '', a: () => go('aquisicao', u => { u.aq.camp = a.id; }) })),
    REFS.map(r => ({ k: 'Referência', t: `${r.id} · ${r.autor}`, s: r.tipo + ' ' + r.funciona, a: () => go('estudio', u => { u.st.tema = null; u.st.mode = 'biblioteca'; }) })),
    TOOLS.map(t => ({ k: 'Ferramenta', t: t.nome, s: t.funcao, a: () => go('operacao', u => { u.op.mode = 'ferramentas'; u.op.tool = t.id; }) }))
  ));
}
let SR = [], SRi = 0;
function doSearch(q) {
  const box = $('#sres'); q = q.trim().toLowerCase(); if (q.length < 2) { box.hidden = true; return; }
  const n = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); const qq = n(q);
  SR = searchIndex().filter(x => n(x.t + ' ' + x.s).includes(qq)).slice(0, 14); SRi = 0;
  box.innerHTML = SR.length ? SR.map((x, i) => `<button type="button" data-sr="${i}" class="${i === 0 ? 'on' : ''}"><span class="k">${x.k}</span><span>${esc(x.t)}</span></button>`).join('') : '<div class="empty">Nada encontrado.</div>';
  box.hidden = false;
}

/* ---------- contexto (hover, clique, teclado) ---------- */
function showCtx(el, html) { const c = $('#ctx'); c.innerHTML = html; c.hidden = false; const r = el.getBoundingClientRect(); const x = Math.min(r.right + 10, innerWidth - 345); const y = Math.min(r.top, innerHeight - c.offsetHeight - 12); c.style.left = (r.right + 340 > innerWidth ? Math.max(10, r.left - 10) : x) + 'px'; c.style.top = Math.max(10, r.right + 340 > innerWidth ? r.bottom + 8 : y) + 'px'; }
const ctxEnv = e => { const E = ENV[e]; return `<div class="ey">${E.dep}</div><h3>${E.n}</h3><p>${E.fin}</p><dl><dt>Função</dt><dd>${E.fun}</dd><dt>Recebe</dt><dd>${E.rec}</dd><dt>Entrega</dt><dd>${E.ent}</dd><dt>Relações</dt><dd>${E.rel}</dd></dl>`; };
const ctxDep = n => { const d = DEPTS.find(x => x.n === n); return `<div class="ey">Departamento</div><h3>${d.n}</h3><p>${d.d}</p><dl><dt>Ambientes</dt><dd>${d.envs.map(e => ENV[e].n).join(', ')}</dd></dl>`; };

/* ---------- eventos globais ---------- */
function bindGlobal() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-copy],[data-close],[data-lb],[data-sr],[data-tema],[data-task],[data-ev],[data-opp],[data-ad]');
    if (!$('#ctx').hidden && !e.target.closest('#ctx') && !e.target.closest('[data-ctxclick]')) $('#ctx').hidden = true;
    if (!e.target.closest('.search')) $('#sres').hidden = true;
    if (!t) return;
    if (t.dataset.copy) { const [tx, lb] = COPY[t.dataset.copy]; copyText(tx, lb); return; }
    if (t.hasAttribute('data-close')) { closeDrawer(); return; }
    if (t.dataset.lb) { lightbox(t.dataset.lb, t.dataset.cap || ''); return; }
    if (t.dataset.sr) { const x = SR[+t.dataset.sr]; $('#sres').hidden = true; $('#q').value = ''; x.a(); return; }
    if (t.dataset.go) { go(t.dataset.go); return; }
    if (t.dataset.tema) { go('estudio', u => { u.st.tema = t.dataset.tema; if (t.dataset.tab) u.st.tab = t.dataset.tab; }); return; }
    if (t.dataset.task) { taskDrawer(t.dataset.task); return; }
    if (t.dataset.ev) { evDrawer(t.dataset.ev); return; }
    if (t.dataset.opp) { oppDrawer(t.dataset.opp); return; }
    if (t.dataset.ad) { adDrawer(t.dataset.ad); return; }
  });
  document.addEventListener('mouseover', e => { const n = e.target.closest('[data-ctxe]:not([data-ctxclick]),[data-ctxd]'); if (!n) return; clearTimeout(showCtx._t); showCtx._t = setTimeout(() => showCtx(n, n.dataset.ctxe ? ctxEnv(n.dataset.ctxe) : ctxDep(n.dataset.ctxd)), 450); });
  document.addEventListener('mouseout', e => { const n = e.target.closest('[data-ctxe]:not([data-ctxclick]),[data-ctxd]'); if (n) { clearTimeout(showCtx._t); if (!e.relatedTarget || !e.relatedTarget.closest('#ctx')) $('#ctx').hidden = true; } });
  document.addEventListener('focusin', e => { const n = e.target.closest('[data-ctxd]'); if (n) showCtx(n, ctxDep(n.dataset.ctxd)); });
  document.addEventListener('click', e => { const n = e.target.closest('[data-ctxclick]'); if (n) { const c = $('#ctx'); if (!c.hidden) { c.hidden = true; return; } showCtx(n, ctxEnv(n.dataset.ctxe)); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (document.querySelector('.lbox')) { document.querySelector('.lbox').remove(); return; } if (!$('#ctx').hidden) { $('#ctx').hidden = true; return; } closeDrawer(); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
    if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const b = $('.crumb .info'); if (b) b.click(); }
  });
  $('#q').addEventListener('input', e => doSearch(e.target.value));
  $('#q').addEventListener('keydown', e => {
    const bs = $$('#sres button'); if (!bs.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); SRi = (SRi + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle('on', i === SRi)); }
    if (e.key === 'Enter') { e.preventDefault(); bs[SRi].click(); }
  });
  $('#selPer').addEventListener('change', e => { UI.per = e.target.value; render(); });
  $('#modeBtn').addEventListener('click', () => modeDrawer());
  $('#colBtn').addEventListener('click', () => { $('#app').classList.toggle('col'); setTimeout(() => drawCharts(), 250); });
  $('#mobBtn').addEventListener('click', () => $('#app').classList.toggle('mob'));
  $('#mobShade').addEventListener('click', () => $('#app').classList.remove('mob'));
  window.addEventListener('hashchange', () => { $('#app').classList.remove('mob'); parseHash(); closeDrawer(); render(); });
}
function modeDrawer() {
  openDrawer(`<div class="ey">Base de dados</div><h2>${MODE === 'demo' ? 'Demonstração' : 'Base real'}</h2>`,
    `<p>A base real começa vazia para vendas e anúncios e guarda o que você registrar. A demonstração simula a campanha até ${fd('2026-12-19')} para mostrar os gráficos em uso. As duas bases ficam separadas.</p>
    <div class="row" style="margin-top:14px"><button class="btn ${MODE === 'real' ? 'pri' : ''}" type="button" id="mReal">Usar base real</button><button class="btn ${MODE === 'demo' ? 'pri' : ''}" type="button" id="mDemo">Ver demonstração</button></div>
    <div class="sec"><h4>Onde os dados ficam</h4><p class="small mut">${esc(SYNC)}. A base real é salva neste navegador${DB ? ' e sincronizada com o armazenamento da central' : ''}. Exporte um backup em Configurações → Dados.</p></div>`,
    { after: () => { $('#mReal').onclick = () => setMode('real'); $('#mDemo').onclick = () => setMode('demo'); } });
}
function setMode(m) { lsSet(K.mode, m); load(); closeDrawer(); render(); toast(m === 'demo' ? 'Modo demonstração' : 'Base real'); }

/* ---------- demonstração ---------- */
function demoState() {
  const st = blankState(); let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; const pick = a => a[Math.floor(rnd() * a.length)];
  const hoje = '2026-12-19'; st.updated = null;
  const nomes = ['Rafael', 'Juliana', 'Marcos', 'Patrícia', 'Eduardo', 'Camila', 'Thiago', 'Fernanda', 'Bruno', 'Larissa', 'Gustavo', 'Renata', 'Felipe', 'Aline', 'Rodrigo', 'Beatriz', 'André', 'Carolina', 'Diego', 'Vanessa', 'Leonardo', 'Mariana', 'Paulo', 'Tatiane', 'Henrique', 'Isabela', 'Vinícius', 'Natália', 'Ricardo', 'Priscila', 'Lucas', 'Gabriela', 'Daniel', 'Letícia', 'Fábio', 'Sabrina', 'Caio', 'Débora', 'Otávio', 'Helena', 'Murilo', 'Bianca', 'Sérgio', 'Lívia', 'Mateus', 'Clara', 'Igor', 'Paula', 'Hugo', 'Elisa', 'Renan', 'Júlia', 'Alex', 'Marina', 'Pedro', 'Sofia'];
  const carros = [['Toyota Corolla Cross', '2026'], ['BYD Song Plus', '2026'], ['Jeep Compass', '2025'], ['VW Nivus', '2026'], ['Honda HR-V', '2026'], ['BMW X1', '2025'], ['Volvo XC40', '2026'], ['Hyundai Creta', '2026'], ['Chevrolet Tracker', '2024'], ['Porsche Macan', '2026'], ['Toyota Hilux', '2023'], ['Audi Q3', '2026']];
  const ori = [['Anúncio Meta', 'HOPE-T01', '01'], ['Anúncio Meta', 'HOPE-T02', '02'], ['Instagram orgânico', 'HOPE-T03', '03'], ['Instagram orgânico', '', ''], ['WhatsApp direto', '', ''], ['Indicação', '', ''], ['Anúncio Meta', 'HOPE-T03', '03'], ['Anúncio Meta', 'HOPE-T09', '09'], ['Sem atribuição', '', ''], ['Instagram orgânico', 'HOPE-T05', '05']];
  const usos = ['Mais estrada', 'Mais cidade', 'Garagem apertada', 'Estrada e cidade'], pint = ['Nova', 'Nova', 'Com pequenas marcas', 'Já repintada em parte'];
  const span = diffD('2026-12-04', hoje);
  nomes.forEach((n, i) => {
    let [o, c, tema] = pick(ori); const ent = addD('2026-12-04', Math.floor(Math.pow(rnd(), .8) * span));
    if (o === 'Anúncio Meta' && c === 'HOPE-T03' && ent < '2026-12-15') { c = 'HOPE-T01'; tema = '01'; }
    if (c === 'HOPE-T09' && ent < '2026-12-22') { o = 'Instagram orgânico'; c = ''; tema = ''; }
    const [m, a] = carros[i % carros.length]; const r = rnd(); const cob = a >= '2026' && rnd() < .45 ? 'Full' : rnd() < .78 ? 'Frontal' : 'A definir';
    const op = { id: 'O' + pad(i + 1), nome: n, contato: '(19) 9' + Math.floor(1000 + rnd() * 8999) + '-' + Math.floor(1000 + rnd() * 8999), modelo: m, ano: a, pintura: a >= '2026' ? 'Nova' : pick(pint), uso: pick(usos), prazo: pick(['Antes da viagem de fim de ano', 'Este mês', 'Sem pressa', 'Janeiro']), origem: o, campanha: c, tema, cobertura: cob, etapa: 'Conversa', dataEntrada: ent, dataQualificada: '', dataOrcamento: '', dataFechamento: '', valorOrcado: '', valorFechado: '', valorRecebido: '', responsavel: 'Comercial HOPE', proximoRetorno: '', motivoPerda: '', hist: [{ d: ent, t: 'Primeiro contato pelo ' + (o === 'Anúncio Meta' ? 'anúncio ' + c : o) }] };
    const age = diffD(ent, hoje);
    if (r > .2 && age >= 1) { op.etapa = 'Qualificada'; op.dataQualificada = addD(ent, Math.min(1, age)); op.hist.push({ d: op.dataQualificada, t: 'Qualificação: modelo, ano, pintura, uso e prazo' }); }
    if (r > .42 && age >= 2) { op.etapa = 'Orçamento'; op.dataOrcamento = addD(ent, 2); const v = op.cobertura === 'Full' ? 9800 + Math.round(rnd() * 30) * 100 : 4700 + Math.round(rnd() * 8) * 100; op.valorOrcado = String(v); op.hist.push({ d: op.dataOrcamento, t: 'Orçamento enviado: ' + brl(v) }); op.proximoRetorno = addD(op.dataOrcamento, 2); }
    if (r > .66 && age >= 4) { op.etapa = 'Venda'; op.dataFechamento = addD(ent, 3 + Math.floor(rnd() * Math.min(6, age - 3))); if (op.dataFechamento > hoje) op.dataFechamento = hoje; op.valorFechado = op.valorOrcado; op.valorRecebido = rnd() < .7 ? op.valorOrcado : String(Math.round(num(op.valorOrcado) / 2)); op.proximoRetorno = ''; op.hist.push({ d: op.dataFechamento, t: 'Venda fechada · instalação agendada' }); }
    else if (r > .6 && r <= .66 && age >= 5) { op.etapa = 'Perdida'; op.motivoPerda = pick(['Achou caro', 'Vai decidir em janeiro', 'Fechou com outra empresa']); op.proximoRetorno = ''; op.hist.push({ d: addD(ent, 5), t: 'Perdida: ' + op.motivoPerda }); }
    if (op.etapa === 'Conversa') op.proximoRetorno = addD(ent, 1);
    st.opps.push(op);
  });
  st.ads = [
    { id: 'A1', codigo: 'HOPE-T01', tema: '01', tipo: 'Captação', publico: 'Campinas + 15 km, 28–60, interesse em automóveis', verba: '400', investido: '400', cliques: '612', conversas: '24', inicio: '2026-12-05', fim: '2026-12-14', decisao: 'Manter', justificativa: 'Leitura em 09/12: conversas a custo menor que o teste B e boa taxa de qualificação.', hist: [{ d: '2026-12-09', t: 'Manter · leitura de 4 dias com volume suficiente' }] },
    { id: 'A2', codigo: 'HOPE-T02', tema: '02', tipo: 'Captação', publico: 'Campinas + 15 km, 28–60, interesse em automóveis', verba: '400', investido: '310', cliques: '388', conversas: '11', inicio: '2026-12-08', fim: '2026-12-14', decisao: 'Pausar', justificativa: 'Custo por conversa maior que o tema 01 com menos qualificadas; verba remanejada para o tema 03.', hist: [{ d: '2026-12-12', t: 'Pausar · teste B perdeu para o A' }] },
    { id: 'A3', codigo: 'HOPE-T03', tema: '03', tipo: 'Captação', publico: 'Carro novo, Campinas + 20 km', verba: '200', investido: '165', cliques: '204', conversas: '9', inicio: '2026-12-15', fim: '2026-12-21', decisao: 'Avaliar', justificativa: 'Primeira leitura prevista para 19/12.', hist: [] }
  ];
  st.dec = [{ d: '2026-12-09', ad: 'A1', t: 'Manter', j: 'Melhor custo por conversa.' }, { d: '2026-12-12', ad: 'A2', t: 'Pausar', j: 'Teste B perdeu para o A.' }];
  D.TASKS.forEach(t => { if (t.date < hoje || (t.date === hoje && t.hora < '11:00')) st.tk[t.id] = { st: 'concluida', doneAt: t.date }; });
  D.PECAS.forEach(p => { if ((p.fim || p.data) < hoje) st.ev[p.id] = { status: p.tipo === 'ad' ? 'Concluído' : 'Publicado', realizado: p.data }; else if (p.data <= hoje) st.ev[p.id] = { status: p.tipo === 'ad' ? 'Em produção' : 'Publicado', realizado: p.data }; });
  D.PREP.forEach((_, i) => st.ev['x' + pad(i + 1)] = { status: 'Concluído' });
  TEMAS.forEach(T => { const th = { chk: {}, val: {} }; themePiecesSeed(T.id).forEach(e => { if (e.data <= addD(hoje, 3) && D.PROD[e.prod]) D.PROD[e.prod].etapas.forEach((_, i) => { if (e.data < hoje || i < 4) th.chk[e.id + ':' + i] = true; }); }); T.validar.forEach((_, i) => { if (T.id < '06') th.val[i] = true; }); st.th[T.id] = th; });
  st.config.precoFrontal = '4.990'; st.config.precoFull = '9.990'; st.config.precoOk = true; st.config.verbaStatus = 'Aprovada (demonstração)';
  return st;
}
const themePiecesSeed = id => D.PECAS.filter(p => p.tema === id);

/* ---------- inicialização ---------- */
function boot() { load(); loadUI(); parseHash(); if (!location.hash) location.hash = UI.r; bindGlobal(); render(); setTimeout(initDb, 50); }

/* ===== indicadores visuais ===== */
const KI = {
  meta: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
  money: '<svg viewBox="0 0 24 24"><path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.7 5 3.2 5 1.4 5 3.3-2.2 3.3-5 3.3-5-1.2-5-3.1"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  ads: '<svg viewBox="0 0 24 24"><path d="M3 11v2l13 5V6z"/><path d="M16 9a3 3 0 010 6M7 13l1.5 6h3L10 14"/></svg>',
  conv: '<svg viewBox="0 0 24 24"><path d="M4 5h16l-6 8v6l-4-2v-4z"/></svg>',
  roas: '<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  play: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
  tool: '<svg viewBox="0 0 24 24"><path d="M14 6a4 4 0 105 5l-8 8-3-3z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>'
};
function kpiC(o) {
  const tag = o.go ? 'button' : 'div';
  return `<${tag} class="kpi" ${o.go ? `type="button" data-kgo="${o.go}"` : ''} style="${gv(o.k)}${o.go ? '' : ';cursor:default'}"><div class="top2"><span class="ic">${KI[o.ic] || KI.meta}</span><div class="lb">${o.lb}</div>${o.dl ? `<span class="dl">${o.dl}</span>` : ''}</div><div class="v num">${o.v}</div><div class="s">${o.s || ''}</div>${UI.cmp && 'pv' in o ? `<div class="s">${cmpTxt(o.cv, o.pv, o.fmt)}</div>` : ''}<div class="spk">${o.sp && o.sp.some(x => x > 0) ? spark(o.sp, o.k) : '<svg class="spark" viewBox="0 0 120 34" preserveAspectRatio="none" width="100%" height="34"><line x1="0" y1="30" x2="120" y2="30" stroke="#D6D1C6" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/></svg>'}</div></${tag}>`;
}
function miniC(v, l, k, ic) { return `<div class="mini" style="${gv(k)}"><span class="ic">${KI[ic] || KI.meta}</span><div><div class="v num">${v}</div><div class="l">${l}</div></div></div>`; }
