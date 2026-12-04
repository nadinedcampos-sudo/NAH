/* HOPE · gráficos em SVG desenhados no tamanho real do contêiner */
const FIGS = {}; let figN = 0; const FRO = new ResizeObserver(es => es.forEach(e => paintFig(e.target)));
function fig(fn, h, style = '') { const id = 'f' + (++figN); FIGS[id] = fn; return `<div class="fig" data-fig="${id}" style="height:${h}px;${style}"></div>`; }
function paintFig(el) { const fn = FIGS[el.dataset.fig]; if (!fn) return; const W = el.clientWidth, H = el.clientHeight; if (!W) return; el.innerHTML = fn(W, H); }
function drawCharts(root = document) { $$('.fig[data-fig]', root).forEach(el => { paintFig(el); FRO.observe(el); }); }
const GID = () => 'g' + Math.random().toString(36).slice(2, 7);
function gdefs(u, vertical = false) {
  return `<defs>${Object.entries(G).map(([k, [a, b]]) => `<linearGradient id="${u}${k}" x1="0" y1="${vertical ? 1 : 0}" x2="${vertical ? 0 : 1}" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${u}${k}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}" stop-opacity=".55"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
}
const tipA = t => `data-tip="${esc(t)}"`;
document.addEventListener('mousemove', e => { const n = e.target.closest && e.target.closest('[data-tip]'); const tp = $('#tip'); if (!n) { tp.hidden = true; return; } tp.textContent = n.getAttribute('data-tip'); tp.hidden = false; tp.style.left = Math.min(e.clientX + 14, innerWidth - 290) + 'px'; tp.style.top = (e.clientY + 16) + 'px'; });
const short = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
const niceMax = v => { if (!(v > 0)) return 4; const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; let st = (m <= 1 ? 1 : m <= 2 ? 2 : (m <= 2.5 && p >= 10) ? 2.5 : m <= 5 ? 5 : 10) * p; if (v >= 1 && st < 1) st = 1; return st * 4; };
const arcP = (cx, cy, r, a0, a1) => { const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1}`; };
const ringP = (cx, cy, r0, r1, a0, a1) => { const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; const L = a1 - a0 > Math.PI ? 1 : 0; const [a, b] = p(r1, a0), [c, d] = p(r1, a1), [e, f] = p(r0, a1), [g, h] = p(r0, a0); return `M${a},${b} A${r1},${r1} 0 ${L} 1 ${c},${d} L${e},${f} A${r0},${r0} 0 ${L} 0 ${g},${h} Z`; };

/* radial segmentado da meta */
function radialSeg(o) {
  return (W, H) => {
    const u = GID(), s = Math.min(W, H), cx = W / 2, cy = H / 2, r1 = s / 2 - 4, r0 = r1 - Math.max(14, s * .1), n = o.meta, gap = .035;
    let out = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}<linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A37A42"/><stop offset="1" stop-color="#ECD29D"/></linearGradient>`;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i / n * 2 * Math.PI + gap / 2, a1 = -Math.PI / 2 + (i + 1) / n * 2 * Math.PI - gap / 2;
      const fill = i < o.val ? `url(#${u}r)` : i === o.min - 1 ? '#D8C08E' : i < (o.proj || 0) ? '#F1E6CF' : '#ECE9E2';
      out += `<path d="${ringP(cx, cy, r0, r1, a0, a1)}" fill="${fill}"  ${tipA(`Fechamento ${i + 1} de ${n}${i === o.min - 1 ? ' · mínimo da meta' : ''}`)}/>`;
    }
    const ri = r0 - 10; if (o.inner != null) out += `<circle cx="${cx}" cy="${cy}" r="${ri}" fill="none" stroke="#ECE9E2" stroke-width="5"/><path d="${arcP(cx, cy, ri, -Math.PI / 2, -Math.PI / 2 + Math.max(.001, Math.min(.999, o.inner)) * 2 * Math.PI)}" fill="none" stroke="url(#${u}saf)" stroke-width="5" stroke-linecap="round" ${tipA(o.innerTip || '')}/>`;
    out += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="${s * .2}" fill="#1D2530">${o.val}</text><text x="${cx}" y="${cy + s * .14}" text-anchor="middle" font-size="${Math.max(11, s * .055)}" fill="#6A7380">de ${n} fechamentos</text></svg>`;
    return out;
  };
}
function ring(p, k, s = 56, label) {
  const u = GID(), cx = s / 2, r = s / 2 - 5; const a = Math.max(0.0001, Math.min(.9999, p || 0));
  return `<svg class="ring" viewBox="0 0 ${s} ${s}" width="${s}" height="${s}">${gdefs(u)}<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#ECE9E2" stroke-width="6"/>${p > 0 ? `<path d="${arcP(cx, cx, r, -Math.PI / 2, -Math.PI / 2 + a * 2 * Math.PI)}" fill="none" stroke="url(#${u}${k})" stroke-width="6" stroke-linecap="round"/>` : ''}<text x="${cx}" y="${cx + 4}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="12" fill="#1D2530">${label ?? Math.round((p || 0) * 100) + '%'}</text></svg>`;
}

/* combinado: barras + linha + área acumulada */
function combo(o) {
  return (W, H) => {
    const u = GID(), m = { l: 46, r: o.right ? 54 : 14, t: 16, b: 28 }, w = W - m.l - m.r, h = H - m.t - m.b, n = o.labels.length;
    const bmax = niceMax(Math.max(1, ...o.bars.flatMap(b => b.vals))), lmax = niceMax(Math.max(1, ...(o.line ? o.line.vals : [1]), o.lineTarget || 0));
    const bw = w / n, inner = Math.min(34, bw * .7) / o.bars.length;
    const X = i => m.l + bw * i + bw / 2, Yb = v => m.t + h - v / bmax * h, Yl = v => m.t + h - v / lmax * h;
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u, true)}`;
    for (let i = 0; i <= 4; i++) { const v = bmax * i / 4, y = Yb(v); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#ECE9E2"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8C949F">${o.fmtB ? o.fmtB(v) : nf(v)}</text>`; if (o.right && o.line) s += `<text x="${W - m.r + 8}" y="${y + 4}" font-size="11" fill="#8C949F">${o.fmtL ? o.fmtL(lmax * i / 4) : nf(lmax * i / 4)}</text>`; }
    if (o.line && o.line.area) { const pts = o.line.vals.map((v, i) => `${X(i)},${Yl(v)}`); s += `<path d="M${X(0)},${m.t + h} L${pts.join(' L')} L${X(n - 1)},${m.t + h} Z" fill="url(#${u}${o.line.k}a)"/>`; }
    if (o.lineTarget) { const y = Yl(o.lineTarget); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#A37A42" stroke-dasharray="4 4"/><text x="${W - m.r - 4}" y="${y - 5}" text-anchor="end" font-size="11" fill="#A37A42" font-weight="600">${esc(o.targetLabel || 'meta')}</text>`; }
    if (o.ideal) { const pts = o.ideal.map((v, i) => `${X(i)},${Yl(v)}`); s += `<path d="M${pts.join(' L')}" fill="none" stroke="#A37A42" stroke-width="1.4" stroke-dasharray="2 4"/>`; }
    o.bars.forEach((b, j) => b.vals.forEach((v, i) => { const x = X(i) - inner * o.bars.length / 2 + inner * j, y = Yb(v); s += `<rect x="${x + 1}" y="${y}" width="${inner - 2}" height="${Math.max(0, m.t + h - y)}" rx="3" fill="url(#${u}${b.k})" ${tipA(`${o.labels[i]} · ${b.name}: ${o.fmtB ? o.fmtB(v) : nf(v)}`)}/>`; }));
    if (o.line) { const pts = o.line.vals.map((v, i) => `${X(i)},${Yl(v)}`); s += `<path d="M${pts.join(' L')}" fill="none" stroke="${G[o.line.k][0]}" stroke-width="2.4" stroke-linejoin="round"/>` + o.line.vals.map((v, i) => `<circle cx="${X(i)}" cy="${Yl(v)}" r="4" fill="#fff" stroke="${G[o.line.k][0]}" stroke-width="2" ${tipA(`${o.labels[i]} · ${o.line.name}: ${o.fmtL ? o.fmtL(v) : nf(v)}`)}/>`).join(''); }
    o.labels.forEach((l, i) => s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6A7380">${esc(W < 420 ? short(l, 6) : l)}</text>`);
    return s + '</svg>';
  };
}
/* área com degradê (multi-séries) */
function areaChart(o) {
  return (W, H) => {
    const u = GID(), m = { l: 52, r: 12, t: 14, b: 26 }, w = W - m.l - m.r, h = H - m.t - m.b, n = o.labels.length;
    const mx = niceMax(Math.max(1, ...o.series.flatMap(s => s.vals))); const X = i => m.l + (n === 1 ? w / 2 : w * i / (n - 1)), Y = v => m.t + h - v / mx * h;
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u, true)}`;
    for (let i = 0; i <= 4; i++) { const y = Y(mx * i / 4); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#ECE9E2"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8C949F">${o.fmt ? o.fmt(mx * i / 4) : nf(mx * i / 4)}</text>`; }
    o.series.forEach(se => { const pts = se.vals.map((v, i) => `${X(i)},${Y(v)}`); if (se.fill !== false) s += `<path d="M${X(0)},${m.t + h} L${pts.join(' L')} L${X(n - 1)},${m.t + h} Z" fill="url(#${u}${se.k}a)"/>`; s += `<path d="M${pts.join(' L')}" fill="none" stroke="${G[se.k][0]}" stroke-width="${se.w || 2.2}" ${se.dash ? 'stroke-dasharray="5 4"' : ''}/>`; se.vals.forEach((v, i) => s += `<circle cx="${X(i)}" cy="${Y(v)}" r="9" fill="transparent" ${tipA(`${o.labels[i]} · ${se.name}: ${o.fmt ? o.fmt(v) : nf(v)}`)}/>`); });
    const step = Math.ceil(n / (W / 70)); o.labels.forEach((l, i) => { if (i % step === 0 || i === n - 1) s += `<text x="${X(i)}" y="${H - 7}" text-anchor="middle" font-size="11" fill="#6A7380">${esc(l)}</text>`; });
    return s + '</svg>';
  };
}
/* funil multicamadas */
function funnel(st) {
  return (W, H) => {
    const u = GID(), n = st.length, gap = 6, rh = (H - gap * (n - 1)) / n, mx = Math.max(1, ...st.map(s => s.v)), lw = Math.min(150, W * .32), w = W - lw - 70;
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    st.forEach((x, i) => { const bw = Math.max(4, x.v / mx * w), y = i * (rh + gap), x0 = lw + (w - bw) / 2; const nx = st[i + 1]; const nbw = nx ? Math.max(4, nx.v / mx * w) : bw;
      s += `<text x="0" y="${y + rh / 2 + 4}" font-size="12.5" fill="#38424F" font-weight="600">${esc(x.n)}</text>`;
      s += `<path d="M${x0},${y} L${x0 + bw},${y} L${lw + (w + nbw) / 2},${y + rh} L${lw + (w - nbw) / 2},${y + rh} Z" fill="url(#${u}${x.k})" opacity="${x.v ? 1 : .25}" ${tipA(`${x.n}: ${nf(x.v)}${x.sub ? ' · ' + x.sub : ''}`)}/>`;
      s += `<text x="${W}" y="${y + rh / 2 + 5}" text-anchor="end" font-family="Manrope" font-weight="800" font-size="15" fill="#1D2530">${x.lbl ?? nf(x.v)}</text>`;
      if (x.sub) s += `<text x="${W}" y="${y + rh / 2 + 19}" text-anchor="end" font-size="10.5" fill="#8C949F">${esc(x.sub)}</text>`; });
    return s + '</svg>';
  };
}
/* Sankey: colunas de nós e fluxos comprovados */
function sankey(o) {
  return (W, H) => {
    const u = GID(), cols = o.cols, nw = 12, padY = 10, lab = 120; const total = Math.max(1, ...cols.map(c => c.reduce((s, n) => s + n.v, 0)));
    const sc = (H - padY * (Math.max(...cols.map(c => c.length)) - 1)) / total; const cx = i => lab + (W - lab * 2 - nw) * i / (cols.length - 1);
    const pos = {}; cols.forEach((c, i) => { let y = 0; c.forEach(n => { pos[n.id] = { x: cx(i), y, h: Math.max(2, n.v * sc), out: 0, inn: 0, n }; y += Math.max(2, n.v * sc) + padY; }); });
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    o.links.forEach(l => { const a = pos[l.s], b = pos[l.t]; if (!a || !b || !l.v) return; const h = l.v * sc; const y0 = a.y + a.out + h / 2, y1 = b.y + b.inn + h / 2; a.out += h; b.inn += h; const x0 = a.x + nw, x1 = b.x, mxx = (x0 + x1) / 2;
      s += `<path d="M${x0},${y0} C${mxx},${y0} ${mxx},${y1} ${x1},${y1}" fill="none" stroke="${G[a.n.k][1]}" stroke-opacity=".38" stroke-width="${Math.max(1.5, h)}" ${tipA(`${a.n.n} → ${b.n.n}: ${nf(l.v)}`)}/>`; });
    Object.values(pos).forEach((p, i) => { s += `<rect x="${p.x}" y="${p.y}" width="${nw}" height="${p.h}" rx="3" fill="url(#${u}${p.n.k})" ${tipA(`${p.n.n}: ${nf(p.n.v)}`)}/>`; const left = p.x < W / 2 && p.x < lab + 5; s += `<text x="${left ? p.x - 8 : p.x + nw + 8}" y="${p.y + p.h / 2 + 4}" text-anchor="${left ? 'end' : 'start'}" font-size="11.5" fill="#38424F">${esc(short(p.n.n, 18))} <tspan font-weight="700">${nf(p.n.v)}</tspan></text>`; });
    return s + '</svg>';
  };
}
/* streamgraph */
function stream(o) {
  return (W, H) => {
    const u = GID(), m = { l: 10, r: 10, t: 10, b: 24 }, w = W - m.l - m.r, h = H - m.t - m.b, n = o.labels.length;
    const tot = o.labels.map((_, i) => o.series.reduce((s, se) => s + se.vals[i], 0)); const mx = Math.max(1, ...tot);
    const X = i => m.l + (n === 1 ? w / 2 : w * i / (n - 1)), Y = v => v / mx * h * .92;
    let base = tot.map(t => m.t + h / 2 - Y(t) / 2); let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u, true)}`;
    o.series.forEach(se => { const top = base.slice(), bot = base.map((b, i) => b + Y(se.vals[i]));
      const seg = pts => pts.map((p, i) => i ? `C${(pts[i - 1][0] + p[0]) / 2},${pts[i - 1][1]} ${(pts[i - 1][0] + p[0]) / 2},${p[1]} ${p[0]},${p[1]}` : '').join(' ');
      const tp = top.map((y, i) => [X(i), y]), bp = bot.map((y, i) => [X(i), y]).reverse();
      s += `<path d="M${tp[0][0]},${tp[0][1]} ${seg(tp)} L${bp[0][0]},${bp[0][1]} ${seg(bp)} Z" fill="${G[se.k][1]}" fill-opacity=".78" stroke="#fff" stroke-width="1" ${tipA(`${se.name}: ${se.vals.reduce((a, b) => a + b, 0)} contatos no período`)}/>`;
      base = bot; });
    o.labels.forEach((l, i) => { if (n < 12 || i % 3 === 0) s += `<text x="${X(i)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#6A7380">${esc(l)}</text>`; });
    return s + '</svg>';
  };
}
/* roscas concêntricas */
function donutC(rings, center) {
  return (W, H) => {
    const u = GID(), s0 = Math.min(W, H), cx = W / 2, cy = H / 2, th = Math.max(9, s0 * .07), g = 5; let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    rings.forEach((r, i) => { const R = s0 / 2 - 4 - i * (th + g); const p = r.max ? Math.min(.9999, r.v / r.max) : 0; s += `<circle cx="${cx}" cy="${cy}" r="${R - th / 2}" fill="none" stroke="#ECE9E2" stroke-width="${th}"/>`; if (p > 0) s += `<path d="${arcP(cx, cy, R - th / 2, -Math.PI / 2, -Math.PI / 2 + p * 2 * Math.PI)}" fill="none" stroke="url(#${u}${r.k})" stroke-width="${th}" stroke-linecap="round" ${tipA(r.tip || `${r.n}: ${nf(r.v)} de ${nf(r.max)}`)}/>`; else s += `<circle cx="${cx}" cy="${cy}" r="${R - th / 2}" fill="none" stroke="transparent" stroke-width="${th}" ${tipA(r.tip || r.n + ': sem registro')}/>`; });
    if (center) s += `<text x="${cx}" y="${cy + 2}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="${s0 * .11}" fill="#1D2530">${esc(center[0])}</text><text x="${cx}" y="${cy + s0 * .09}" text-anchor="middle" font-size="11" fill="#6A7380">${esc(center[1])}</text>`;
    return s + '</svg>';
  };
}
/* heatmap */
function heatmap(o) {
  return (W, H) => {
    const l = 46, t = 20, cw = (W - l) / o.cols.length, chh = (H - t) / o.rows.length, mx = Math.max(1, ...o.m.flat());
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    o.cols.forEach((c, j) => s += `<text x="${l + cw * j + cw / 2}" y="13" text-anchor="middle" font-size="11" fill="#6A7380">${esc(c)}</text>`);
    o.rows.forEach((r, i) => { s += `<text x="${l - 8}" y="${t + chh * i + chh / 2 + 4}" text-anchor="end" font-size="11" fill="#6A7380">${esc(r)}</text>`; o.cols.forEach((c, j) => { const v = o.m[i][j], a = v / mx; s += `<rect x="${l + cw * j + 2}" y="${t + chh * i + 2}" width="${cw - 4}" height="${chh - 4}" rx="5" fill="${v ? G[o.k || 'esm'][1] : '#F1EFEA'}" fill-opacity="${v ? .18 + a * .82 : 1}" ${tipA(`${r} · ${c}: ${v} ${o.unit || ''}`)}/>`; if (v && cw > 26) s += `<text x="${l + cw * j + cw / 2}" y="${t + chh * i + chh / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${a > .55 ? '#fff' : '#145C53'}">${v}</text>`; }); });
    return s + '</svg>';
  };
}
/* bullet charts */
function bullet(rows, fmt = brl) {
  return rows.map(r => { const mx = Math.max(r.max || 0, r.target || 0, r.v || 0, 1); return `<div style="display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr) 92px;gap:12px;align-items:center;padding:7px 0">
    <div class="small" style="font-weight:600">${esc(r.n)}<div class="xs mut">${esc(r.s || '')}</div></div>
    <div style="position:relative;height:18px;background:#F1EFEA;border-radius:5px" ${tipA(`${r.n}: ${fmt(r.v)} de ${fmt(r.target)}`)}>
      ${r.band ? `<div style="position:absolute;left:0;top:0;bottom:0;width:${r.band / mx * 100}%;background:#E6E2D9;border-radius:5px"></div>` : ''}
      <div style="position:absolute;left:0;top:5px;height:8px;width:${(r.v || 0) / mx * 100}%;border-radius:4px;background:linear-gradient(90deg,${G[r.k || 'cob'][0]},${G[r.k || 'cob'][1]})"></div>
      ${r.target ? `<div style="position:absolute;top:-2px;bottom:-2px;width:2.5px;background:#1D2530;left:calc(${r.target / mx * 100}% - 1px)"></div>` : ''}</div>
    <div class="num small" style="text-align:right">${has(r.v) && r.v ? fmt(r.v) : '<span class="mut">Sem dados</span>'}</div></div>`; }).join('');
}
/* barras horizontais HTML */
function hbars(rows, fmt = nf) { const mx = Math.max(1, ...rows.map(r => r.v || 0)); return rows.map(r => `<div style="display:grid;grid-template-columns:minmax(0,130px) minmax(0,1fr) 70px;gap:10px;align-items:center;padding:5px 0" ${tipA(`${r.n}: ${fmt(r.v)}`)}><span class="small">${esc(r.n)}</span><div class="bar" style="height:10px;${gv(r.k || 'saf')}"><i style="width:${(r.v || 0) / mx * 100}%"></i></div><span class="num small" style="text-align:right;font-weight:600">${fmt(r.v)}</span></div>`).join(''); }
/* waterfall */
function waterfall(steps) {
  return (W, H) => {
    const u = GID(), m = { l: 56, r: 10, t: 16, b: 40 }, w = W - m.l - m.r, h = H - m.t - m.b, n = steps.length; let acc = 0, mx = 0;
    const bars = steps.map(st => { let y0, y1; if (st.total) { y0 = 0; y1 = st.v; acc = st.v; } else { y0 = acc; y1 = acc + st.v; acc = y1; } mx = Math.max(mx, y0, y1); return { ...st, y0, y1 }; });
    mx = niceMax(mx || 1); const bw = w / n, Y = v => m.t + h - v / mx * h;
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u, true)}`;
    for (let i = 0; i <= 4; i++) { const y = Y(mx * i / 4); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#ECE9E2"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8C949F">${brlK(mx * i / 4).replace('R$ ', '')}</text>`; }
    bars.forEach((b, i) => { const x = m.l + bw * i + bw * .18, top = Y(Math.max(b.y0, b.y1)), bot = Y(Math.min(b.y0, b.y1)); const k = b.total ? b.k || 'saf' : b.v < 0 ? 'cob' : 'esm';
      s += `<rect x="${x}" y="${top}" width="${bw * .64}" height="${Math.max(1, bot - top)}" rx="3" fill="url(#${u}${k})" ${tipA(`${b.n}: ${brl(Math.abs(b.v))}`)}/>`;
      if (i < n - 1) s += `<line x1="${x + bw * .64}" x2="${x + bw}" y1="${Y(b.y1)}" y2="${Y(b.y1)}" stroke="#B9B3A6" stroke-dasharray="2 2"/>`;
      s += `<text x="${x + bw * .32}" y="${H - 22}" text-anchor="middle" font-size="10.5" fill="#38424F" font-weight="600">${esc(short(b.n, Math.max(8, Math.floor(bw / 6.5))))}</text><text x="${x + bw * .32}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="#6A7380">${brlK(Math.abs(b.v))}</text>`; });
    return s + '</svg>';
  };
}
/* treemap (squarified simples) */
function treemap(items, onSel) {
  return (W, H) => {
    const tot = items.reduce((s, i) => s + i.v, 0) || 1; const rects = []; const sq = (list, x, y, w, h) => {
      if (!list.length) return; if (list.length === 1) { rects.push({ ...list[0], x, y, w, h }); return; }
      const sum = list.reduce((s, i) => s + i.v, 0); let acc = 0, k = 0; while (k < list.length - 1 && acc + list[k].v < sum / 2) acc += list[k++].v; if (k === 0) { acc = list[0].v; k = 1; }
      const A = list.slice(0, k), B = list.slice(k); const f = acc / sum;
      if (w >= h) { sq(A, x, y, w * f, h); sq(B, x + w * f, y, w * (1 - f), h); } else { sq(A, x, y, w, h * f); sq(B, x, y + h * f, w, h * (1 - f)); } };
    sq(items.slice().sort((a, b) => b.v - a.v), 0, 0, W, H); const u = GID();
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    rects.forEach(r => { s += `<g style="cursor:pointer" data-tema="${r.id}" ${tipA(r.tip || r.n)}><rect x="${r.x + 2}" y="${r.y + 2}" width="${Math.max(0, r.w - 4)}" height="${Math.max(0, r.h - 4)}" rx="8" fill="url(#${u}${r.k})" opacity="${r.dim ? .25 : 1}"/>`;
      if (r.w > 70 && r.h > 44) { s += `<text x="${r.x + 12}" y="${r.y + 24}" font-family="Manrope" font-weight="800" font-size="13" fill="#fff">${esc(r.code)}</text>`; const words = r.n.split(' '); let line = '', ly = r.y + 42; const max = Math.floor((r.w - 22) / 6.6); for (const wd of words) { if ((line + ' ' + wd).trim().length > max) { if (ly < r.y + r.h - 10) s += `<text x="${r.x + 12}" y="${ly}" font-size="11.5" fill="#fff" fill-opacity=".92">${esc(line.trim())}</text>`; ly += 15; line = wd; } else line += ' ' + wd; } if (ly < r.y + r.h - 10) s += `<text x="${r.x + 12}" y="${ly}" font-size="11.5" fill="#fff" fill-opacity=".92">${esc(line.trim())}</text>`; if (r.h > 110) s += `<text x="${r.x + 12}" y="${r.y + r.h - 12}" font-size="11" fill="#fff" fill-opacity=".8">${esc(r.foot || '')}</text>`; }
      s += '</g>'; });
    return s + '</svg>';
  };
}
/* sunburst */
function sunburst(root) {
  return (W, H) => {
    const u = GID(), cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 6, depth = 3, rw = (R - R * .26) / depth; let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    const val = n => n.children ? n.children.reduce((a, c) => a + val(c), 0) : (n.v || 1);
    const walk = (n, a0, a1, d) => { if (d > 0) { const r0 = R * .26 + rw * (d - 1), r1 = r0 + rw - 2; s += `<path d="${ringP(cx, cy, r0, r1, a0 + .006, a1 - .006)}" fill="url(#${u}${n.k})" fill-opacity="${1 - (d - 1) * .22}" ${n.tema ? `data-tema="${n.tema}" style="cursor:pointer"` : ''} ${tipA(n.tip || n.n)}/>`; const am = (a0 + a1) / 2, rm = (r0 + r1) / 2; if ((a1 - a0) * rm > 34 && d < 3) s += `<text x="${cx + rm * Math.cos(am)}" y="${cy + rm * Math.sin(am) + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" pointer-events="none">${esc(short(n.n, Math.floor((a1 - a0) * rm / 6.5)))}</text>`; if (d === 3 && (a1 - a0) * rm > 18) s += `<text x="${cx + rm * Math.cos(am)}" y="${cy + rm * Math.sin(am) + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" pointer-events="none">${esc(n.short || '')}</text>`; }
      if (n.children) { const t = val(n); let a = a0; n.children.forEach(c => { const b = a + (a1 - a0) * val(c) / t; walk(c, a, b, d + 1); a = b; }); } };
    walk(root, -Math.PI / 2, Math.PI * 1.5, 0);
    s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="14" fill="#1D2530">${esc(root.n)}</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="#6A7380">${esc(root.sub || '')}</text>`;
    return s + '</svg>';
  };
}

/* ===== camada visual 2 ===== */
/* minigráfico de área para indicadores */
function spark(vals, k, w = 120, h = 34) {
  const u = GID(), n = vals.length; if (!n) return '';
  const mx = Math.max(1e-9, ...vals), X = i => n === 1 ? w / 2 : i / (n - 1) * w, Y = v => h - 3 - (v / mx) * (h - 8);
  const pts = vals.map((v, i) => [X(i), Y(v)]); const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" width="100%" height="${h}"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G[k][1]}" stop-opacity=".5"/><stop offset="1" stop-color="${G[k][1]}" stop-opacity="0"/></linearGradient><linearGradient id="${u}l" x1="0" x2="1"><stop offset="0" stop-color="${G[k][0]}"/><stop offset="1" stop-color="${G[k][1]}"/></linearGradient></defs><path d="${line} L${w},${h} L0,${h} Z" fill="url(#${u})"/><path d="${line}" fill="none" stroke="url(#${u}l)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
/* medidor semicircular */
function gauge(o) {
  return (W, H) => {
    const u = GID(), r = Math.min(W / 2 - 6, H - 28), cx = W / 2, cy = r + 6, th = Math.max(10, r * .2), p = Math.max(0, Math.min(1, o.p || 0));
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}<path d="${arcP(cx, cy, r - th / 2, Math.PI, 2 * Math.PI - .0001)}" fill="none" stroke="#ECE9E2" stroke-width="${th}" stroke-linecap="round"/>`;
    if (o.has !== false && p > 0) s += `<path d="${arcP(cx, cy, r - th / 2, Math.PI, Math.PI + Math.max(.02, p) * Math.PI)}" fill="none" stroke="url(#${u}${o.k})" stroke-width="${th}" stroke-linecap="round" ${tipA(o.tip || o.n)}/>`;
    if (o.mark != null) { const a = Math.PI + o.mark * Math.PI, r0 = r - th - 3, r1 = r + 3; s += `<line x1="${cx + r0 * Math.cos(a)}" y1="${cy + r0 * Math.sin(a)}" x2="${cx + r1 * Math.cos(a)}" y2="${cy + r1 * Math.sin(a)}" stroke="#1D2530" stroke-width="2"/>`; }
    s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="${Math.max(16, r * .36)}" fill="#1D2530">${esc(o.has === false ? '—' : o.lbl ?? Math.round(p * 100) + '%')}</text><text x="${cx}" y="${H - 4}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#6A7380">${esc(o.n)}</text>`;
    return s + '</svg>';
  };
}
/* radial multicamadas: cada anel é um indicador contra sua meta */
function multiRadial(rings, center) {
  return (W, H) => {
    const u = GID(), s0 = Math.min(W * .62, H), cx = s0 / 2 + 2, cy = H / 2, n = rings.length, th = Math.max(7, s0 * .048), g = Math.max(3, th * .4); const rIn = s0 / 2 - 2 - n * (th + g);
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    rings.forEach((r, i) => { const R = s0 / 2 - 2 - th / 2 - i * (th + g), p = r.max ? Math.max(0, Math.min(.9999, r.v / r.max)) : 0;
      s += `<path d="${arcP(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 1.5 * Math.PI)}" fill="none" stroke="#EEEBE4" stroke-width="${th}" stroke-linecap="round"/>`;
      if (p > 0) s += `<path d="${arcP(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.max(.015, p) * 1.5 * Math.PI)}" fill="none" stroke="url(#${u}${r.k})" stroke-width="${th}" stroke-linecap="round" ${tipA(r.tip || `${r.n}: ${r.lbl}`)}/>`;
      const ly = 18 + i * ((H - 26) / n); s += `<g ${tipA(r.tip || r.n)}><rect x="${s0 + 14}" y="${ly - 9}" width="10" height="10" rx="3" fill="url(#${u}${r.k})"/><text x="${s0 + 30}" y="${ly}" font-size="12" font-weight="600" fill="#38424F">${esc(r.n)}</text><text x="${s0 + 30}" y="${ly + 15}" font-size="11.5" fill="#6A7380">${esc(r.lbl)}</text></g>`; });
    if (center) s += `<text x="${cx}" y="${cy + 2}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="${Math.min(s0 * .13, rIn * .62)}" fill="#1D2530">${esc(center[0])}</text><text x="${cx}" y="${cy + Math.min(s0 * .1, rIn * .5)}" text-anchor="middle" font-size="11" fill="#6A7380">${esc(center[1])}</text>`;
    return s + '</svg>';
  };
}
/* funil em camadas com volume (efeito 3D) */
function funnel3d(st) {
  return (W, H) => {
    const u = GID(), n = st.length, gap = 5, rh = (H - gap * (n - 1)) / n, lw = Math.min(130, W * .34), fw = W - lw - 8, top = fw, bot = fw * .28, cx = lw + fw / 2;
    const wAt = y => top - (top - bot) * (y / H);
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    st.forEach((x, i) => { const y0 = i * (rh + gap), y1 = y0 + rh, w0 = wAt(y0), w1 = wAt(y1), e = Math.min(9, rh * .22);
      s += `<g ${tipA(`${x.n}: ${nf(x.v)}${x.sub ? ' · ' + x.sub : ''}`)} opacity="${x.v ? 1 : .35}"><path d="M${cx - w0 / 2},${y0} L${cx + w0 / 2},${y0} L${cx + w1 / 2},${y1} A${w1 / 2},${e} 0 0 1 ${cx - w1 / 2},${y1} Z" fill="url(#${u}${x.k})"/><ellipse cx="${cx}" cy="${y0}" rx="${w0 / 2}" ry="${e}" fill="${G[x.k][1]}" opacity=".55"/>`;
      s += `<text x="${cx}" y="${y0 + rh / 2 + 6}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="${Math.min(17, rh * .4)}" fill="#fff">${x.lbl ?? nf(x.v)}</text></g>`;
      s += `<text x="0" y="${y0 + rh / 2}" font-size="12.5" font-weight="650" fill="#1D2530">${esc(x.n)}</text>${x.sub ? `<text x="0" y="${y0 + rh / 2 + 15}" font-size="11" fill="${G[x.k][0]}" font-weight="600">${esc(x.sub)}</text>` : ''}`; });
    return s + '</svg>';
  };
}
/* matriz de prioridades (impacto × urgência) */
function prioMatrix(items, onTip) {
  return (W, H) => {
    const u = GID(), m = { l: 22, b: 20, t: 4, r: 4 }, w = W - m.l - m.r, h = H - m.t - m.b, hw = w / 2, hh = h / 2;
    const Q = [[0, 0, 'ame', 'Planejar', 'importante · sem pressa'], [1, 0, 'saf', 'Fazer agora', 'importante · urgente'], [0, 1, 'tit', 'Agrupar', 'rotina'], [1, 1, 'cha', 'Encaixar', 'urgente · menor impacto']];
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    Q.forEach(([qx, qy, k, t, d]) => { const x = m.l + qx * hw, y = m.t + qy * hh; s += `<rect x="${x + 2}" y="${y + 2}" width="${hw - 4}" height="${hh - 4}" rx="10" fill="url(#${u}${k})" opacity=".92"/><text x="${x + 12}" y="${y + 20}" font-family="Manrope" font-weight="800" font-size="12.5" fill="#fff">${t}</text>${hw > 150 ? `<text x="${x + 12}" y="${y + 34}" font-size="10" fill="rgba(255,255,255,.8)">${d}</text>` : ''}`; });
    s += `<text x="${m.l + w / 2}" y="${H - 4}" text-anchor="middle" font-size="10.5" fill="#6A7380" font-weight="600">urgência →</text><text transform="translate(12 ${m.t + h / 2}) rotate(-90)" text-anchor="middle" font-size="10.5" fill="#6A7380" font-weight="600">impacto →</text>`;
    const cnt = {}; items.forEach(it => { const qx = it.urg ? 1 : 0, qy = it.imp ? 0 : 1, key = qx + '' + qy, j = cnt[key] = (cnt[key] || 0) + 1;
      const per = Math.max(1, Math.floor((hw - 24) / 24)), col = (j - 1) % per, row = Math.floor((j - 1) / per);
      const x = m.l + qx * hw + 20 + col * 24, y = m.t + qy * hh + 52 + row * 24;
      if (y < m.t + (qy + 1) * hh - 8) s += `<g class="pm" data-pm="${it.id}" style="cursor:pointer" ${tipA(it.t)}><circle cx="${x}" cy="${y}" r="9.5" fill="#fff" ${it.on ? 'stroke="#1D2530" stroke-width="2.5"' : ''}/><circle cx="${x}" cy="${y}" r="5.5" fill="${it.done ? '#68C4A5' : it.blk ? '#9D4A35' : '#25313F'}"/></g>`; });
    return s + '</svg>';
  };
}
/* jornada em onda: cinco etapas sobre uma curva contínua */
function waveJourney(stages, sel) {
  return (W, H) => {
    const u = GID(), n = stages.length, X = i => 50 + (W - 100) * i / (n - 1), mid = H * .42, A = H * .16, Y = i => mid + (i % 2 ? A : -A);
    let d = `M0,${mid}`; for (let i = 0; i < n; i++) { const px = i ? X(i - 1) : 0, py = i ? Y(i - 1) : mid; d += ` C${(px + X(i)) / 2},${py} ${(px + X(i)) / 2},${Y(i)} ${X(i)},${Y(i)}`; } d += ` C${(X(n - 1) + W) / 2},${Y(n - 1)} ${(X(n - 1) + W) / 2},${mid} ${W},${mid}`;
    let s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}<linearGradient id="${u}w" x1="0" x2="1">${stages.map((st, i) => `<stop offset="${i / (n - 1)}" stop-color="${G[st.k][1]}"/>`).join('')}</linearGradient><path d="${d}" fill="none" stroke="url(#${u}w)" stroke-width="14" stroke-linecap="round" opacity=".9"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 8" opacity=".8"/>`;
    stages.forEach((st, i) => { const x = X(i), y = Y(i), on = st.id === sel, up = !(i % 2);
      s += `<g class="wj" data-wj="${st.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${on ? 22 : 18}" fill="url(#${u}${st.k})" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="13" fill="#fff">${i + 1}</text>
       <text x="${x}" y="${up ? y + 44 : y - 48}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="13.5" fill="${on ? G[st.k][0] : '#1D2530'}">${esc(st.n)}</text><text x="${x}" y="${up ? y + 60 : y - 32}" text-anchor="middle" font-size="11.5" fill="#6A7380">${esc(st.s)}</text></g>`; });
    return s + '</svg>';
  };
}
/* barras horizontais empilhadas de composição (ex.: formatos) */
function stackBar(parts) {
  return (W, H) => { const u = GID(), tot = parts.reduce((a, p) => a + p.v, 0) || 1; let x = 0, s = `<svg viewBox="0 0 ${W} ${H}">${gdefs(u)}`;
    parts.forEach(p => { const w = p.v / tot * W; if (w > 0) s += `<rect x="${x + 1}" y="0" width="${Math.max(0, w - 2)}" height="${H}" rx="5" fill="url(#${u}${p.k})" ${tipA(`${p.n}: ${p.v}`)}/>${w > 40 ? `<text x="${x + 8}" y="${H / 2 + 4}" font-size="11" font-weight="700" fill="#fff">${p.v}</text>` : ''}`; x += w; });
    return s + '</svg>'; };
}
