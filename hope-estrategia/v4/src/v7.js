/* ===== v7: fichas de Stories e de Anúncio em tela inteira ===== */
const fwShell=(title,sub,body)=>`<div class="work fw" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="rh"><div class="rh1"><button class="btn sm" data-act="closepanel">← Voltar</button><div class="fwt"><small>${esc(sub)}</small><h2>${esc(title)}</h2></div></div><div class="rh2"><span class="mut small">salvo automaticamente</span><button class="btn sm" data-act="closepanel" aria-label="Fechar">✕</button></div></header><div class="wbody fwbody">${body}</div></div>`;
function storyFrame(s){const t=s.tipo||'',txt=esc(s.texto||'');let sticker='';
 if(/enquete/i.test(t))sticker='<div class="stk poll"><b>Enquete</b><span>Sim</span><span>Não</span></div>';
 else if(/pergunta/i.test(t))sticker='<div class="stk qa"><b>Pergunte ao instalador</b><span>Toque para responder</span></div>';
 else if(/direct/i.test(t))sticker='<div class="stk dm"><b>Peça seu orçamento pelo Direct</b><span>Enviar mensagem</span></div>';
 else sticker='<div class="stk tx"><span>'+esc(t)+'</span></div>';
 return `<div class="stframe"><div class="stbg"></div><small>1080 × 1920 · ${esc(t)}</small><p>${txt}</p>${sticker}<i class="sts">@hopedetailbr</i></div>`}
function storyWork(id){const s=byId('stories',id);if(!s)return fwShell('Story não encontrado','Story','<p>Este item não existe mais.</p>');
 const all=S.stories.slice().sort((a,b)=>(a.date+a.id).localeCompare(b.date+b.id)),ix=all.findIndex(x=>x.id===id),prev=all[ix-1],next=all[ix+1],c=C(s.aprofunda),dm=(S.kit||[]).find(k=>k.id===s.direct);
 const seq=all.slice(Math.max(0,ix-2),ix+3).map(x=>`<button class="stthumb${x.id===id?' on':''}" data-open="${x.id}"><small>${fmtD(x.date)}</small><b>${esc(x.tipo)}</b></button>`).join('');
 const body=`<div class="stlay"><div class="stcol">${storyFrame(s)}<div class="stseq">${seq}</div></div><div class="stinfo"><h3>Texto e interação</h3><dl class="fwdl"><dt>Tipo</dt><dd>${inp('stories',id,'tipo',s.tipo,{})}</dd><dt>Data</dt><dd>${inp('stories',id,'date',s.date,{t:'date'})}</dd><dt>Texto exato no quadro</dt><dd>${inp('stories',id,'texto',s.texto,{t:'area',rows:3})}</dd><dt>Propósito</dt><dd>${inp('stories',id,'proposito',s.proposito,{t:'area',rows:2})}</dd><dt>Situação</dt><dd>${inp('stories',id,'status',s.status,{t:'sel',opts:['Planejado','Em criação','Aprovado','Agendado','Publicado']})}</dd></dl>
 <h3>Conexões</h3><div class="fwcn"><div><small>Aprofunda a peça</small>${c?`<button class="chip" data-open="${c.id}">${chipFmtTxt(c)}</button>`:'<span class="mut">Nenhuma</span>'}</div><div><small>Destaque</small><span>${esc(s.destaque?nm(s.destaque):'—')}</span></div><div><small>Mensagem pronta no Direct</small><span>${dm?esc(dm.nome):'—'}</span></div></div>
 <h3>Continuidade</h3><p class="small">${prev?'Antes: '+esc(prev.tipo)+' ('+fmtD(prev.date)+'). ':'Primeiro Story do plano. '}${next?'Depois: '+esc(next.tipo)+' ('+fmtD(next.date)+').':'Último Story do plano.'}</p><div class="btns">${prev?`<button class="btn sm" data-open="${prev.id}">‹ Story anterior</button>`:''}${next?`<button class="btn sm" data-open="${next.id}">Próximo Story ›</button>`:''}</div>
 <p class="mut small">Quadro simulado para direção: sem fotos reais. CTA padrão: “Peça seu orçamento pelo Direct.”</p></div></div>`;
 return fwShell(s.tipo+' · '+fmtD(s.date),'Story · '+(s.status||'Planejado'),body)}
const chipFmtTxt=c=>esc(trunc(c.titulo,44))+' · '+esc(c.fmt);
function adWork(id){let rid=id;if(/^CR-/.test(id))rid='AR'+id.match(/(\d)$/)[1];const a=byId('ads',rid);if(!a)return fwShell('Anúncio não encontrado','Anúncio','<p>Este item não existe mais.</p>');
 const src=[a.origemRef].concat(a.apoio||[]).map(x=>C(x)).filter(Boolean),m=(S.metricas||[]).filter(x=>x.ad===rid||x.anuncio===rid);
 const th=src[0]?thumbOf(src[0]):null,[,fs]=RECDEF.ad,F=k=>fs.find(f=>f[0]===k);
 const f=(k)=>{const d=F(k);if(!d)return'';const [key,label,t,o]=d;return `<div class="adf"><small>${label}</small>${inp('ads',rid,key,a[key],t==='sel'?{t:'sel',opts:typeof o==='function'?o():o}:t==='area'?{t:'area',rows:3}:{})}</div>`};
 const body=`<div class="adlay"><div class="adprev"><div class="adph"><div class="adhd"><span class="logo mark"><b>H</b></span><div><b>hopedetailbr</b><small>Patrocinado</small></div></div><div class="adim">${th?img(th,'',a.nome):''}</div><div class="adcp"><b>${esc(a.gancho||a.nome)}</b><p>${esc(trunc(a.promessa||'',140))}</p><span class="adbtn">${esc(a.cta||'Enviar mensagem')}</span></div></div><p class="mut small">Simulação do anúncio para direção criativa. Nada foi ativado e nenhuma verba foi aprovada.</p></div>
 <div class="adinfo"><div class="adgrid">${['nome','pub','nivel','etapa','formato','gancho','cta'].map(f).join('')}</div><div class="adgrid two">${['dor','promessa','argumento','hip','material','criterios','adapt'].map(f).join('')}</div>
 <h3>Relação com o orgânico</h3><div class="chips">${src.map(c=>`<button class="chip" data-open="${c.id}">${chipFmtTxt(c)}</button>`).join('')||'<span class="mut">Nenhuma peça ligada.</span>'}</div>
 <h3>Desempenho real</h3><p class="small">${m.length?m.length+' registro(s) digitados para este anúncio. Veja em Resultados.':'Sem dados registrados. Nenhum resultado é simulado.'}</p><div class="btns"><button class="btn sm" data-copyad="${rid}">Copiar briefing do anúncio</button><button class="btn sm" data-nav="resultados">Ir para Resultados</button></div></div></div>`;
 return fwShell(a.nome,'Anúncio · '+(a.etapa||''),body)}
function workspace(){const id=U.sel;if(/^C\d/.test(id)){const c=C(id);return c?fichaHtml(c):recWork('x')}
 if(/^ST/.test(id))return storyWork(id);if(/^(AR\d|CR-)/.test(id))return adWork(id);return recWork(id)}
MERGE['resultados.ind'].unshift({it:['N:funilviz']});
