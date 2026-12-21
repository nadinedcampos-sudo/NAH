// O que é PPF · HOPE Autodetail · 9:16 · 28 s · 90 bpm (1 beat = 0.667 s)
// Ilustração desenhada em código. Sem imagens reais, sem preço, sem garantia, sem números inventados.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, kf, springU, SPRING, font, layout, text, fill, rrect, fitSize } = M;

const C = {
  ink: '#0D0E10', ink2: '#16181C', panel: '#1E2126', steel: '#3B4048', steel2: '#575D67',
  paper: '#F2EEE6', mute: '#8E939B', gold: '#C5A575', gold2: '#E3CBA0',
};
const DISPLAY = 'Display', UI = 'UI';
const S = FORMAT.safe;           // x72 y250 w858 h1240
const CX = W / 2;

const HITS = [
  [0, 'linha 1', 'tick'], [0.9, 'linha 2', 'tick'], [1.8, 'linha 3', 'tick'], [2.7, 'linha 4', 'tick'],
  [3.3, 'pedra entra', 'whoosh', { len: 0.5, from: 500, to: 2600 }],
  [4, 'pedra bate', 'impact'],
  [5.3, 'virada', 'whoosh', { len: 0.5, from: 600, to: 2400 }],
  [6.6, 'chapa', 'pop', { pitch: 'D4' }], [7.5, 'primer', 'pop', { pitch: 'F4' }],
  [8.4, 'tinta', 'pop', { pitch: 'A4' }], [9.3, 'verniz', 'pop', { pitch: 'D5' }],
  [10.5, 'película pousa', 'thud'], [12.4, 'brilho', 'tick'],
  [15, 'impacto 1', 'thud'], [16.5, 'impacto 2', 'thud'], [18, 'impacto 3', 'thud'],
  [19.5, 'impacto 4', 'thud'], [21, 'impacto 5', 'thud'],
  [21.3, 'virada 2', 'whoosh', { len: 0.5, from: 600, to: 2400 }],
  [22.5, 'carro', 'whoosh', { len: 0.9, from: 300, to: 1800 }],
  [25, 'frente', 'pop', { pitch: 'D5' }], [27, 'laterais', 'pop', { pitch: 'F5' }], [29, 'teto', 'pop', { pitch: 'A5' }],
  [31.3, 'virada 3', 'whoosh', { len: 0.5, from: 600, to: 2400 }],
  [32.2, 'fecho', 'impact'], [36.4, 'cta', 'pop', { pitch: 'D5' }], [38.5, 'marca', 'bell', { pitch: 'D6' }],
];

// ------------------------------------------------------------------ helpers
// linha que sobe de dentro de uma máscara; exit opcional (beats) leva a linha para cima
function rise(ctx, str, x, base, size, u, u0, color, { exit = null, weight = 700, fam = DISPLAY, track = 0, align = 'left' } = {}) {
  const kin = E.outQuint(prog(u, u0, u0 + 0.75));
  if (kin <= 0) return;
  const kout = exit == null ? 0 : E.inCubic(prog(u, exit, exit + 0.45));
  if (kout >= 1) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, base - size * 1.0, W, size * 1.35); ctx.clip();
  text(ctx, str, x, base + (1 - kin) * size * 1.1 - kout * size * 1.2, font(size, weight, fam), color, align, track);
  ctx.restore();
}
function bg(ctx, u) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#15171B'); g.addColorStop(0.55, C.ink); g.addColorStop(1, '#08090A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // varredura de luz lenta e diagonal (muda sem chamar atenção)
  const sx = lerp(-W * 0.4, W * 1.3, (u % 14) / 14);
  const l = ctx.createLinearGradient(sx - 260, 0, sx + 260, H * 0.6);
  l.addColorStop(0, 'rgba(197,165,117,0)'); l.addColorStop(0.5, 'rgba(197,165,117,0.055)'); l.addColorStop(1, 'rgba(197,165,117,0)');
  ctx.fillStyle = l; ctx.fillRect(0, 0, W, H);
}
function chip(ctx, str, x, y, u, u0, { align = 'left', color = C.paper, bgc = 'rgba(242,238,230,0.10)', size = 38, weight = 600 } = {}) {
  const k = E.outCubic(prog(u, u0, u0 + 0.55));
  if (k <= 0) return;
  ctx.font = font(size, weight, UI);
  const tw = ctx.measureText(str).width, pw = tw + 44, ph = size + 26;
  const x0 = align === 'right' ? x - pw : align === 'center' ? x - pw / 2 : x;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 14);
  rrect(ctx, x0, y - ph / 2, pw, ph, ph / 2); ctx.fillStyle = bgc; ctx.fill();
  text(ctx, str, x0 + 22, y + size * 0.35, font(size, weight, UI), color);
  ctx.restore();
}
function header(ctx, u) {
  text(ctx, 'HOPE AUTODETAIL', S.x, 176, font(26, 600, UI), C.paper, 'left', 7);
  const w = (() => { ctx.font = font(24, 500, UI); return ctx.measureText('Ilustração').width + 36; })();
  rrect(ctx, S.x + S.w - w, 148, w, 44, 22); ctx.strokeStyle = 'rgba(197,165,117,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Ilustração', S.x + S.w - w + 18, 178, font(24, 500, UI), C.gold);
  ctx.fillStyle = 'rgba(242,238,230,0.14)'; ctx.fillRect(S.x, 214, S.w, 2);
  const pr = prog(u, 0, 42);
  ctx.fillStyle = C.gold; ctx.fillRect(S.x, 213, S.w * pr, 4);
}

// ------------------------------------------------------------------ S1 gancho (u 0..6)
function sceneHook(ctx, u) {
  bg(ctx, u);
  const lines = ['Uma película', 'que apanha', 'no lugar', 'da sua pintura.'];
  const size = Math.min(150, fitSize(ctx, 'da sua pintura.', 700, DISPLAY, S.w, 200, -0.02));
  const TK = -0.02 * size;
  const lh = size * 1.08, base0 = 640;
  ctx.save();
  // pedra acerta a segunda linha em u=4
  const hit = 4;
  if (u > hit) {
    const dt = (u - hit) * M.GRID.period;
    const a = 22 * Math.exp(-dt * 11) * Math.cos(dt * 60);
    ctx.translate(a, -a * 0.35);
  }
  lines.forEach((ln, i) => {
    const hot = i === 1;
    if (hot) {
      // "apanha" em champagne: "que " em papel, "apanha" em champagne
      const pre = 'que ';
      ctx.font = font(size, 700, DISPLAY); ctx.letterSpacing = TK + 'px';
      const pw = ctx.measureText(pre).width; ctx.letterSpacing = '0px';
      rise(ctx, pre, S.x, base0 + i * lh, size, u, -0.25 + i * 0.9, C.paper, { track: TK });
      rise(ctx, 'apanha', S.x + pw, base0 + i * lh, size, u, -0.13 + i * 0.9, C.gold, { track: TK });
    } else rise(ctx, ln, S.x, base0 + i * lh, size, u, -0.25 + i * 0.9, C.paper, { track: TK });
  });
  ctx.restore();
  // a pedra: entra pela direita, bate em "apanha" e sai
  const t0 = 3.2, p = prog(u, t0, hit);
  const tx = S.x + 560, ty = base0 + lh - size * 0.32;
  if (u >= t0 && u < hit + 1.6) {
    let px, py, al = 1;
    if (u < hit) { const e = E.inQuad(p); px = lerp(W + 120, tx, e); py = lerp(ty - 520, ty, e); }
    else { const dt = (u - hit) * M.GRID.period; px = tx + 260 * dt; py = ty - (520 * dt - 0.5 * 2600 * dt * dt); al = 1 - prog(u, hit, hit + 1.3); }
    ctx.save(); ctx.globalAlpha = al;
    const g = ctx.createRadialGradient(px - 6, py - 6, 2, px, py, 22);
    g.addColorStop(0, '#D8DADF'); g.addColorStop(1, '#6C7078');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 21, 0, M.TAU); ctx.fill();
    ctx.restore();
    // anel de impacto
    if (u >= hit) {
      const r = prog(u, hit, hit + 0.8);
      ctx.strokeStyle = `rgba(197,165,117,${0.8 * (1 - r)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(tx, ty, 20 + r * 110, 0, M.TAU); ctx.stroke();
    }
  }
  // linha de apoio
  const k = E.outCubic(prog(u, 4.6, 5.3));
  if (k > 0) { ctx.globalAlpha = k; text(ctx, 'O que é PPF?', S.x, base0 + 4 * lh + 20, font(40, 500, UI), C.mute, 'left', 4); ctx.globalAlpha = 1; }
}

// ------------------------------------------------------------------ S2+S3 camadas e impactos (u 6..22)
const HITSX = [[15, -150], [16.5, 170], [18, -40], [19.5, 110], [21, -230]];
const L0 = { film: 800, fh: 70, vern: 90, tint: 130, prim: 64, chapa: 160 };   // espessuras (mundo)
function dentAt(x, u) {
  let d = 0;
  for (const [hu, ox] of HITSX) {
    if (u < hu) continue;
    const dt = (u - hu) * M.GRID.period;
    const amp = 38 * Math.exp(-dt * 7.5) * Math.cos(dt * 26);
    d += amp * Math.exp(-(((x - (CX + ox)) / 110) ** 2));
  }
  return d;
}
function sceneLayers(ctx, u) {
  bg(ctx, u);
  const z = kf(u, [[6, 1], [13.2, 1], [14.6, 1.32]], E.inOutCubic);
  const cy = 900;
  const T = L0.film, tops = {
    film: T, vern: T + L0.fh, tint: T + L0.fh + L0.vern,
    prim: T + L0.fh + L0.vern + L0.tint, chapa: T + L0.fh + L0.vern + L0.tint + L0.prim,
  };
  const bottom = tops.chapa + L0.chapa;
  const sy = (y) => cy + (y - cy) * z;
  ctx.save();
  ctx.translate(CX, cy); ctx.scale(z, z); ctx.translate(-CX, -cy);
  const X0 = -200, X1 = W + 200;
  const layer = (top, h, c1, c2, b) => {
    const k = E.outCubic(prog(u, b, b + 0.6));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 70);
    const g = ctx.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(X0, top, X1 - X0, h);
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(X0, top, X1 - X0, 2);
    ctx.restore();
  };
  layer(tops.chapa, L0.chapa, '#6A707A', '#454A53', 6.2);
  layer(tops.prim, L0.prim, '#8A8F98', '#6E737C', 7.1);
  layer(tops.tint, L0.tint, '#3A4452', '#222A35', 8.0);
  layer(tops.vern, L0.vern, '#4A5666', '#2E3744', 8.9);
  // brilho do verniz
  const kv = E.outCubic(prog(u, 8.9, 9.6));
  if (kv > 0) { ctx.globalAlpha = kv * 0.5; const g = ctx.createLinearGradient(X0, 0, X1, 0); g.addColorStop(0.2, 'rgba(255,255,255,0)'); g.addColorStop(0.45, 'rgba(255,255,255,0.18)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(X0, tops.vern + 6, X1 - X0, 8); ctx.globalAlpha = 1; }

  // película: cai de cima em u=10.5 com mola
  const kf0 = springU(u, 10.3, SPRING.bouncy);
  if (kf0 > 0) {
    const oy = (1 - Math.min(kf0, 1.3)) * -520;
    const fa = prog(u, 10.3, 10.8);
    ctx.save(); ctx.globalAlpha = fa; ctx.translate(0, oy);
    ctx.beginPath();
    for (let x = X0; x <= X1; x += 10) { const y = T + dentAt(x, u); x === X0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    for (let x = X1; x >= X0; x -= 10) ctx.lineTo(x, tops.vern + dentAt(x, u) * 0.4);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, T, 0, T + L0.fh);
    g.addColorStop(0, 'rgba(227,203,160,0.50)'); g.addColorStop(1, 'rgba(197,165,117,0.20)');
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath();
    for (let x = X0; x <= X1; x += 10) { const y = T + dentAt(x, u); x === X0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = C.gold2; ctx.lineWidth = 3.5; ctx.stroke();
    // brilho que passa pela película
    const sh = prog(u, 12.2, 13.8);
    if (sh > 0 && sh < 1) {
      const sx = lerp(X0, X1, sh);
      ctx.save(); ctx.clip();
      const gg = ctx.createLinearGradient(sx - 120, 0, sx + 120, 0);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(sx - 140, T - 80, 280, 260);
      ctx.restore();
    }
    ctx.restore();
  }
  // pedras
  HITSX.forEach(([hu, ox]) => {
    const t0 = hu - 0.95;
    if (u < t0 || u > hu + 0.9) return;
    const hx = CX + ox, hy = T - 22;
    let px, py, al = 1;
    if (u < hu) { const e = E.inQuad(prog(u, t0, hu)); px = lerp(hx + 220, hx, e); py = lerp(hy - 440, hy, e); al = prog(u, t0, t0 + 0.2); }
    else { const dt = (u - hu) * M.GRID.period; px = hx + 230 * dt * (ox < 0 ? 1 : -1); py = hy - (470 * dt - 0.5 * 2600 * dt * dt); al = 1 - prog(u, hu, hu + 0.85); }
    ctx.save(); ctx.globalAlpha = al;
    const g = ctx.createRadialGradient(px - 6, py - 6, 2, px, py, 22);
    g.addColorStop(0, '#E1E3E8'); g.addColorStop(1, '#6C7078');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 21, 0, M.TAU); ctx.fill();
    ctx.restore();
    if (u >= hu) {
      const r = prog(u, hu, hu + 0.7);
      ctx.strokeStyle = `rgba(227,203,160,${0.85 * (1 - r)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(hx, T + 2, 24 + r * 130, 8 + r * 20, 0, 0, M.TAU); ctx.stroke();
    }
  });
  ctx.restore();

  // rótulos (espaço da tela, ancorados às camadas)
  const labs = [
    ['Chapa', tops.chapa + L0.chapa / 2, 6.6, C.paper], ['Primer', tops.prim + L0.prim / 2, 7.5, C.paper],
    ['Tinta', tops.tint + L0.tint / 2, 8.4, C.paper], ['Verniz', tops.vern + L0.vern / 2, 9.3, C.paper],
  ];
  labs.forEach(([s, y, b, c]) => chip(ctx, s, S.x, sy(y), u, b, { color: c }));
  chip(ctx, 'Película PPF', S.x, sy(T + L0.fh / 2) - 70 * (z - 1) * 0, u, 10.8, { color: C.ink, bgc: C.gold, weight: 700 });
  // frases de apoio durante os impactos
  chip(ctx, 'A película recebe o impacto', S.x + S.w, sy(T) - 150, u, 15.2, { align: 'right', color: C.gold2, bgc: 'rgba(197,165,117,0.14)' });
  chip(ctx, 'A pintura fica atrás', S.x + S.w, sy(tops.tint + 40), u, 17.2, { align: 'right', color: C.paper });

  // legendas do topo: 2 estados
  const cs = 70;
  rise(ctx, 'PPF: película', S.x, 360, cs, u, 5.5, C.paper, { exit: 13.4, track: -1 });
  rise(ctx, 'transparente', S.x, 360 + cs * 1.1, cs, u, 5.75, C.paper, { exit: 13.45, track: -1 });
  rise(ctx, 'sobre a pintura', S.x, 360 + cs * 2.2, cs, u, 6.0, C.gold, { exit: 13.5, track: -1 });
  rise(ctx, 'Fica na frente do verniz,', S.x, 360, 58, u, 14.0, C.paper, { track: -1 });
  rise(ctx, 'não no lugar dele.', S.x, 360 + 58 * 1.15, 58, u, 14.3, C.gold, { track: -1 });
}

// ------------------------------------------------------------------ S4 carro e cobertura (u 22..32)
const CAR = new Path2D(
  'M40 235 C28 205 36 172 86 162 L296 150 C352 92 430 62 522 58 L640 60 C706 63 764 112 804 150 L900 166 C958 174 984 196 976 235 Z');
function sceneCar(ctx, u) {
  bg(ctx, u);
  const s = S.w / 1000, x0 = S.x, y0 = 700;
  rise(ctx, 'Frente, laterais, teto:', S.x, 360, 58, u, 21.5, C.paper, { track: -1 });
  rise(ctx, 'depende da', S.x, 1110, 104, u, 30.0, C.paper, { track: -2 });
  rise(ctx, 'cobertura.', S.x, 1110 + 112, 104, u, 30.3, C.gold, { track: -2 });
  ctx.save(); ctx.translate(x0, y0); ctx.scale(s, s);
  // chão
  ctx.fillStyle = 'rgba(242,238,230,0.12)'; ctx.fillRect(-40, 292, 1080, 2);
  const kdraw = E.inOutCubic(prog(u, 22.5, 25));
  // corpo
  const ka = E.outCubic(prog(u, 23.6, 25));
  ctx.save(); ctx.globalAlpha = ka;
  const gb = ctx.createLinearGradient(0, 50, 0, 240); gb.addColorStop(0, '#2C323B'); gb.addColorStop(1, '#171A1F');
  ctx.fillStyle = gb; ctx.fill(CAR);
  // vidros
  ctx.fillStyle = '#0B0D10';
  ctx.beginPath(); ctx.moveTo(318, 148); ctx.bezierCurveTo(366, 100, 440, 76, 522, 74); ctx.lineTo(636, 76); ctx.bezierCurveTo(690, 80, 738, 116, 770, 148); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(242,238,230,0.10)'; ctx.fillRect(536, 76, 6, 74);
  ctx.restore();
  // rodas
  [[230, 240], [780, 240]].forEach(([cx, cy]) => {
    const k = E.outBack(prog(u, 23.2, 24.2));
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 68, 0, M.TAU); ctx.fill();
    ctx.fillStyle = '#272B31'; ctx.beginPath(); ctx.arc(0, 0, 54, 0, M.TAU); ctx.fill();
    ctx.fillStyle = '#7A808A'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, M.TAU); ctx.fill();
    ctx.fillStyle = '#272B31'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, M.TAU); ctx.fill();
    ctx.restore();
  });
  // contorno traçado
  ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.setLineDash([2800 * kdraw, 1e5]); ctx.stroke(CAR); ctx.restore();
  // zonas de cobertura
  const zones = [
    ['Frente', 25, (c) => c.fillRect(740, 0, 300, 300)],
    ['Laterais', 27, (c) => c.fillRect(290, 150, 450, 150)],
    ['Teto', 29, (c) => c.fillRect(290, 0, 450, 150)],
  ];
  zones.forEach(([nm, b, fn]) => {
    const k = E.outCubic(prog(u, b, b + 0.6));
    if (k <= 0) return;
    const decay = nm === 'Teto' ? 1 : 1 - 0.45 * prog(u, b + 1.6, b + 2.2) * (nm === 'Frente' ? 1 : 1);
    ctx.save(); ctx.clip(CAR);
    const pulse = 0.5 + 0.5 * Math.cos(prog(u, b, b + 0.7) * M.TAU * 1);
    ctx.fillStyle = `rgba(227,203,160,${0.42 * k * decay + 0.2 * (1 - prog(u, b, b + 0.7)) * k})`;
    fn(ctx);
    ctx.restore();
  });
  ctx.restore();
  // rótulos de zona (tela)
  const sx = (x) => x0 + x * s, sy = (y) => y0 + y * s;
  const lead = (x1, y1, x2, y2, b) => {
    const k = E.outCubic(prog(u, b, b + 0.5)); if (k <= 0) return;
    ctx.strokeStyle = 'rgba(227,203,160,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); ctx.stroke();
  };
  lead(sx(880), sy(175), sx(880), sy(-40), 25); chip(ctx, 'Frente', sx(880), sy(-80), u, 25.1, { align: 'center', color: C.ink, bgc: C.gold, weight: 700 });
  lead(sx(515), sy(230), sx(515), sy(360), 27); chip(ctx, 'Laterais', sx(515), sy(402), u, 27.1, { align: 'center', color: C.ink, bgc: C.gold, weight: 700 });
  lead(sx(515), sy(100), sx(515), sy(-40), 29); chip(ctx, 'Teto', sx(515), sy(-80), u, 29.1, { align: 'center', color: C.ink, bgc: C.gold, weight: 700 });
  }

// ------------------------------------------------------------------ S5 fecho (u 32..)
function sceneEnd(ctx, u) {
  bg(ctx, u);
  const size = Math.min(150, fitSize(ctx, 'acabamento', 700, DISPLAY, S.w, 220, -0.02)), TK = -0.02 * size;
  const lines = ['Preserve o', 'acabamento', 'original.'];
  lines.forEach((ln, i) => rise(ctx, ln, S.x, 540 + i * size * 1.08, size, u, 31.6 + i * 0.5, i === 2 ? C.gold : C.paper, { track: TK }));
  // CTA
  const k = E.outBack(prog(u, 36.4, 37.1), 1.2);
  if (k > 0) {
    const t1 = 'Peça seu orçamento pelo Direct:', t2 = 'modelo e ano.';
    ctx.font = font(42, 700, UI); const w1 = ctx.measureText(t1).width;
    const pw = Math.min(S.w, w1 + 80), ph = 190, px = S.x, py = 1010;
    ctx.save(); ctx.translate(px + pw / 2, py + ph / 2); ctx.scale(k, k); ctx.translate(-(px + pw / 2), -(py + ph / 2));
    rrect(ctx, px, py, pw, ph, 44); ctx.fillStyle = C.gold; ctx.fill();
    text(ctx, t1, px + 40, py + 82, font(42, 700, UI), C.ink);
    text(ctx, t2, px + 40, py + 144, font(44, 500, UI), C.ink);
    ctx.restore();
  }
  const km = E.outCubic(prog(u, 38.5, 39.3));
  if (km > 0) { ctx.globalAlpha = km; text(ctx, 'HOPE AUTODETAIL', S.x, 1300, font(30, 600, UI), C.paper, 'left', 9); text(ctx, 'Proteção de pintura', S.x, 1350, font(30, 500, UI), C.mute, 'left', 2); ctx.globalAlpha = 1; }
}

// ------------------------------------------------------------------ montagem + viradas
const SC = [
  { a: 0, b: 6, fn: sceneHook }, { a: 6, b: 22, fn: sceneLayers },
  { a: 22, b: 32, fn: sceneCar }, { a: 32, b: 99, fn: sceneEnd },
];
M.film({
  fonts: [font(100, 700, DISPLAY), font(40, 500, UI), font(40, 600, UI), font(40, 700, UI)],
  images: {},
  hits: HITS,
  draw(ctx, u) {
    let i = SC.findIndex((s) => u < s.b); if (i < 0) i = SC.length - 1;
    const nxt = SC[i + 1];
    const p = nxt ? E.inOutCubic(prog(u, nxt.a - 0.7, nxt.a)) : 0;
    if (p > 0) {
      ctx.save(); ctx.translate(0, -p * H); SC[i].fn(ctx, u); ctx.restore();
      ctx.save(); ctx.translate(0, (1 - p) * H); nxt.fn(ctx, u); ctx.restore();
      // aresta champagne na virada
      ctx.fillStyle = C.gold; ctx.fillRect(0, (1 - p) * H - 3, W, 3);
    } else SC[i].fn(ctx, u);
    header(ctx, u);
  },
});
