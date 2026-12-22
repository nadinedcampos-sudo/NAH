// O que é PPF · HOPE Autodetail · 9:16 · 20 s · 96 bpm (1 tempo = 0,625 s) · 30 fps
// Função pura do tempo: window.seek(t) pinta o quadro t. Tempos em beats (u). Plano: docs/shotlist.md.
// As imagens do carro são quadros 3D (blender/shots.py) em plates/NNNN.jpg; aqui entram tipografia, rótulos e acabamento.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, springU, SPRING, font, layout, glyph, text, clamp, hash01 } = M;

const C = { black: '#030406', ivory: '#F4F0E8', champ: '#D9B77C', mute: 'rgba(244,240,232,.74)' };
const F = 'Tight', X = 84;
const PFPS = 30;

const HITS = [
  [0, 'a luz entra', 'sub', { len: 1.4, gain: 0.5 }],
  [2, 'deixou', 'tick'],
  [5.2, 'farol acende', 'tick', { gain: 0.5 }],
  [6, 'pedrisco', 'thud+tick', { gain: 0.32 }],
  [7, 'atrito', 'thud+tick', { gain: 0.28 }],
  [8, 'sujeira', 'thud+tick', { gain: 0.28 }],
  [10, 'PPF', 'impact', { gain: 0.5 }],
  [12.5, 'pelicula desliza', 'whoosh', { len: 1.6, from: 500, to: 2600, pan: 0.2 }],
  [13, 'pelicula transparente', 'tick'],
  [17, 'corte camadas', 'whoosh+sub', { len: 0.6, gain: 0.32 }],
  [18.25, 'rotulo pelicula', 'tick'],
  [18.75, 'rotulo verniz', 'tick'],
  [19, 'rotulo pintura', 'tick'],
  [19.5, 'rotulo chapa', 'tick'],
  [22, 'camadas encostam', 'thud', { gain: 0.42 }],
  [23, 'carro', 'impact', { gain: 0.42 }],
  [27, 'HOPE', 'impact+bell', { pitch: 'C6', gain: 0.5 }],
  [28.5, 'CTA', 'tick'],
];

// linha de texto que sobe por trás de uma máscara, glifo a glifo; sai pelo mesmo caminho
function line(ctx, str, x, y, size, color, u, a, b = 99, { w = 500, track = -0.028, step = 0.022, align = 'left' } = {}) {
  if (u < a || u > b + 0.5) return;
  const f = font(size, w, F), L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y - size * 1.02, W, size * 1.32); ctx.clip();
  L.glyphs.forEach((g, i) => {
    const k = springU(u, a + i * step, SPRING.gentle), o = E.inCubic(prog(u, b + i * step * 0.4, b + 0.36 + i * step * 0.4));
    if (k > 0.001 && o < 1) glyph(ctx, g.ch, x0 + g.cx, y + (1 - k) * size * 1.25 - o * size * 1.35, f, color);
  });
  ctx.restore();
  return L.width;
}
const lines = (ctx, arr, y, size, lh, u, a, b, o = {}) => arr.forEach(([s, c, d = 0], i) => line(ctx, s, X, y + i * lh, size, c, u, a + d, b, o));

function shade(ctx, y0, y1, a0, a1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(3,4,6,${a0})`); g.addColorStop(1, `rgba(3,4,6,${a1})`);
  ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
}

// ------------------------------------------------------------ quadros 3D
const cache = new Map();
const idx = (t) => clamp(Math.floor(t * PFPS + 1e-4), 0, 599);
async function load(i) {
  if (cache.has(i)) return;
  const im = new Image(); im.src = `plates/${String(i).padStart(4, '0')}.jpg`; await im.decode(); cache.set(i, im);
  if (cache.size > 6) cache.delete(cache.keys().next().value);
}
let TR = {}, CUR = 0;   // CUR: quadro 3D em cena. Vale para todas as amostras do borrão, assim um corte nunca mistura duas cenas
const plate = (ctx, t, z = 1, oy = 0) => {
  const im = cache.get(CUR); if (!im) return;
  const w = W * z, h = H * z; ctx.drawImage(im, (W - w) / 2, (H - h) / 2 + oy, w, h);
};

// ------------------------------------------------------------ cenas
function abertura(ctx, u, t) {
  plate(ctx, t); shade(ctx, 0, 760, 0.55, 0);
  lines(ctx, [['A luz mostra', C.ivory, -0.7], ['o que a rotina', C.ivory, 0.4], ['deixou.', C.champ, 1.6]], 410, 136, 140, u, 0, 5.45);
}
function rotina(ctx, u, t) {
  plate(ctx, t); shade(ctx, 0, 1000, 0.6, 0);
  lines(ctx, [['Pedrisco.', C.ivory, -0.6], ['Atrito.', C.ivory, 0.95], ['Sujeira.', C.ivory, 1.95]], 420, 156, 160, u, 6, 9.55);
  line(ctx, 'O verniz recebe tudo.', X, 890, 76, C.champ, u, 8.5, 9.6, { w: 500, track: -0.012, step: 0.012 });
}
function pelicula(ctx, u, t) {
  plate(ctx, t); shade(ctx, 0, 820, 0.5, 0);
  line(ctx, 'PPF', X - 14, 620, 420, C.ivory, u, 9.35, 12.4, { w: 600, track: -0.045, step: 0.09 });
  lines(ctx, [['Película', C.ivory], ['transparente', C.champ, 0.25], ['sobre a pintura.', C.ivory, 0.9]], 372, 136, 140, u, 12.75, 16.5);
}
const LAB = [['pelicula', 'Película', 18.2, C.champ], ['verniz', 'Verniz', 18.6, C.ivory], ['pintura', 'Pintura', 19, C.ivory], ['chapa', 'Lataria', 19.4, C.ivory]];
function camadas(ctx, u, t) {
  const Z = 1.065, OY = -62;   // sobe as camadas e libera a base para o aviso
  plate(ctx, t, Z, OY); shade(ctx, 0, 700, 0.35, 0);
  lines(ctx, [['O desgaste chega', C.ivory, -0.65], ['primeiro à película.', C.champ, 0.2]], 400, 112, 122, u, 17, 22.55);
  line(ctx, 'Imagem ilustrativa,', X, 1586, 46, C.mute, u, 17.6, 22.4, { track: -0.005, step: 0.006 });
  line(ctx, 'fora de escala.', X, 1642, 46, C.mute, u, 17.7, 22.4, { track: -0.005, step: 0.006 });
  // cada nome fica deitado sobre a borda da própria camada, acompanhando a curva
  const tr = TR[CUR];
  if (tr) LAB.forEach(([k, s, a, c]) => {
    const [x0, y0, x1, y1] = tr[k], px = (x0 * W - W / 2) * Z + W / 2, py = (y0 * H - H / 2) * Z + H / 2 + OY, ang = Math.atan2((y1 - y0) * H, (x1 - x0) * W);
    ctx.save(); ctx.translate(px, py - 16); ctx.rotate(ang);
    line(ctx, s, 0, 0, 62, c, u, a, 21.1, { w: 600, track: -0.005, step: 0.02 });
    ctx.restore();
  });
}
function carro(ctx, u, t) {
  plate(ctx, t); shade(ctx, 0, 900, 0.3, 0);
  lines(ctx, [['Preserve', C.ivory, -0.65], ['o acabamento', C.ivory, -0.3], ['original.', C.champ, 0.7]], 430, 146, 150, u, 23, 26.5);
  line(ctx, 'Ajuda a reduzir pequenos danos.', X, 1540, 60, C.ivory, u, 23.7, 26.5, { track: -0.012, step: 0.008 });
  line(ctx, 'Não elimina todos.', X, 1616, 60, C.mute, u, 23.95, 26.5, { track: -0.012, step: 0.008 });
}
function fim(ctx, u, t, IMG) {
  plate(ctx, t, lerp(1.0, 1.045, E.outCubic(prog(u, 27, 32))), 60); shade(ctx, 0, 900, 0.3, 0);
  if (IMG.logo) { const p = E.outCubic(prog(u, 26.9, 27.5)), w = 460, h = w * IMG.logo.height / IMG.logo.width; ctx.globalAlpha = p; ctx.drawImage(IMG.logo, (W - w) / 2, 330 + (1 - p) * 40, w, h); ctx.globalAlpha = 1; }
  else {
    line(ctx, 'HOPE', W / 2, 500, 196, C.ivory, u, 26.3, 99, { w: 600, track: 0.09, step: 0.06, align: 'center' });
    line(ctx, 'AUTODETAIL', W / 2, 574, 46, C.champ, u, 26.9, 99, { w: 500, track: 0.40, step: 0.03, align: 'center' });
  }
  line(ctx, 'Peça seu orçamento', W / 2, 766, 82, C.ivory, u, 28.4, 99, { track: -0.022, step: 0.012, align: 'center' });
  line(ctx, 'pelo Direct.', W / 2, 862, 82, C.ivory, u, 28.65, 99, { track: -0.022, step: 0.012, align: 'center' });
  line(ctx, 'Envie modelo e ano do carro', W / 2, 1576, 60, C.ivory, u, 29.4, 99, { track: -0.008, step: 0.008, align: 'center' });
}

// grão fino depois do borrão de movimento: tira o degradê em faixas dos pretos
let NOISE = null;
function grain(ctx, t) {
  if (!NOISE) {
    NOISE = Array.from({ length: 4 }, (_, k) => {
      const c = document.createElement('canvas'); c.width = c.height = 540; const x = c.getContext('2d'), d = x.createImageData(540, 540), r = M.mulberry32(91 + k);
      for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() - 1) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); return c;
    });
  }
  const i = Math.floor(t * PFPS), n = NOISE[i % 4], ox = -Math.floor(hash01(i, 3) * 540), oy = -Math.floor(hash01(i, 5) * 540);
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.09;
  for (let y = oy; y < H; y += 540) for (let x = ox; x < W; x += 540) ctx.drawImage(n, x, y);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.012;
  for (let y = ox; y < H; y += 540) for (let x = oy; x < W; x += 540) ctx.drawImage(n, x, y);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

const CFG = await fetch('film.json').then((r) => r.json());
TR = await fetch('blender/track_D.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
await M.film({
  fonts: [font(100, 500, F), font(100, 600, F)],
  images: CFG.logo ? { logo: CFG.logo } : {},   // a marca original entra aqui: "logo": "assets/logo.png"
  hits: HITS, samples: 8,
  draw(ctx, u, t, IMG) {
    ctx.fillStyle = C.black; ctx.fillRect(0, 0, W, H);
    if (CUR < 113) abertura(ctx, u, t); else if (CUR < 188) rotina(ctx, u, t); else if (CUR < 319) pelicula(ctx, u, t);
    else if (CUR < 432) camadas(ctx, u, t); else if (CUR < 507) carro(ctx, u, t); else fim(ctx, u, t, IMG);
  },
  post(ctx, u, t) { grain(ctx, t); },
});
// os quadros 3D são carregados sob demanda: a janela espera o quadro antes de pintar
const paint = window.seek;
window.seek = async (t) => { CUR = idx(t + 0.5 / PFPS); await load(CUR); paint(t); };
await window.seek(0);
