// Capa 2D encima del 3D: subtítulos, contador de vidas, textos grandes, bocadillos.
// Usa el canvas #o (1080x1920). Script clásico: deja funciones globales.
const W = 1080, H = 1920;
const C = { ink: '#1d1b26', yellow: '#ffcc1f' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
let ctx;

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function target2d(x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
  ctx.fillStyle = C.ink; ctx.fillRect(x - r, y - r, r, r); ctx.fillRect(x, y, r, r); ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
}
function bigText(text, x, y, size, col = '#fff', a = 1, rot = 0, sc = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .2; ctx.strokeStyle = C.ink; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
}
function bubble(x, y, text, a = 1, size = 64) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `900 ${size}px Inter`;
  const w = ctx.measureText(text).width + 70, h = size + 50;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 9;
  rr(x - w / 2, y - h, w, h, 36); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 20, y - 4); ctx.lineTo(x - 50, y + 46); ctx.lineTo(x + 18, y - 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 24, y - 14, 46, 16);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y - h / 2); ctx.restore();
}
function lives(val, pop, rewinding) {
  ctx.save(); ctx.translate(40, 120);
  ctx.fillStyle = 'rgba(20,18,30,.82)'; rr(0, 0, 330, 120, 26); ctx.fill();
  ctx.fillStyle = C.yellow; ctx.font = '800 30px Inter'; ctx.textBaseline = 'top'; ctx.fillText('LIVES USED', 26, 18);
  target2d(290, 34, 18);
  const sc = 1 + pop * .5; ctx.save(); ctx.translate(26, 56); ctx.scale(sc, sc);
  ctx.font = '900 54px Inter'; ctx.fillStyle = rewinding ? '#7fd3ff' : '#fff'; ctx.fillText(String(val), 0, 0); ctx.restore();
  if (rewinding) { ctx.font = '900 40px Inter'; ctx.fillStyle = '#7fd3ff'; ctx.fillText('⏪', 110, 66); }
  ctx.restore();
}
function captions(line, t, capY = 1660) {
  if (!line) return;
  const words = line.texto.split(' '), lt = (t - line.inicio) / Math.max(.1, line.fin - line.inicio);
  if (lt < 0 || lt > 1.15) return;
  const lens = words.map(w => w.length + 2), tot = lens.reduce((a, b) => a + b, 0);
  let acc = 0, cur = 0; for (let i = 0; i < words.length; i++) { if (lt * tot >= acc) cur = i; acc += lens[i]; }
  ctx.save(); ctx.font = '900 80px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const chunks = []; let c = [], w = 0;
  words.forEach((wd, i) => { const ww = ctx.measureText(wd.toUpperCase() + ' ').width;
    if (c.length && (c.length >= 3 || w + ww > 940)) { chunks.push(c); c = []; w = 0; } c.push(i); w += ww; });
  if (c.length) chunks.push(c);
  const shown = chunks.find(ch => ch.includes(cur)) || chunks[0];
  const widths = shown.map(i => ctx.measureText(words[i].toUpperCase() + ' ').width), total = widths.reduce((a, b) => a + b, 0);
  let x = W / 2 - total / 2 + 10;
  shown.forEach((i, k) => {
    const txt = words[i].toUpperCase();
    ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.strokeText(txt, x, capY);
    ctx.fillStyle = i === cur ? C.yellow : '#fff'; ctx.fillText(txt, x, capY); x += widths[k];
  });
  ctx.restore();
}
