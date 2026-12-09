// Capa 2D encima del 3D: subtítulos, contador de vidas, textos grandes, bocadillos.
// Usa el canvas #o (1080x1920 Short, o 1920x1080 largo con ?w=1920&h=1080). Script clásico: deja funciones globales.
const QS = new URLSearchParams(location.search);
const W = +(QS.get('w') || 1080), H = +(QS.get('h') || 1920);
// K = escala de salida (1.333 → 1440p): todo se maqueta en W×H y se dibuja K veces más grande (más nítido en YouTube)
const K = +(QS.get('k') || 1);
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
  ctx.font = `900 ${size}px Inter`;
  const fit = (W * .92) / ((ctx.measureText(text).width + size * .2) * Math.abs(sc || 1)); // nunca se sale de la pantalla
  if (fit < 1) { size = Math.floor(size * fit); ctx.font = `900 ${size}px Inter`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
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
// subtítulos con el color de quien habla (narrador: amarillo; Bolt: cian; Otto: coral; Dummy: lima)
const VOZCOL = { bolt: '#58e1ff', otto: '#ff9a6b', dummy: '#c6ff3d', lily: '#ff8fc8', chad: '#ff6b5a', alumno: '#9fd8ff', alumna: '#d9b3ff' },
  VOZTINTE = { bolt: '#e3fbff', otto: '#fff0e8', dummy: '#f6ffe0', lily: '#ffeef7', chad: '#ffeceb', alumno: '#eef8ff', alumna: '#f7efff' };
function captions(line, t, capY = 1660) {
  if (!line) return;
  const words = line.texto.split(' '), lt = (t - line.inicio) / Math.max(.1, line.fin - line.inicio);
  if (lt < 0 || lt > 1.15) return;
  const lens = words.map(w => w.length + 2), tot = lens.reduce((a, b) => a + b, 0);
  let acc = 0, cur = 0; for (let i = 0; i < words.length; i++) { if (lt * tot >= acc) cur = i; acc += lens[i]; }
  if (window.CAP_PALABRA) { // (5 dic.) como las referencias: UNA palabra grande en el centro, que salta al entrar
    let a0 = 0; for (let i = 0; i < cur; i++) a0 += lens[i]; const kw = clamp((lt * tot - a0) / Math.max(1, lens[cur]) * 3), e = 1 + .18 * (1 - kw);
    const txt = words[cur].replace(/[.,!?;:"«»]+$/g, ''), big = txt.length >= 6 || /[A-Z]{2,}/.test(txt) || /^[0-9]/.test(txt);
    const fs = (W > H ? 92 : 120); ctx.save(); ctx.translate(W / 2, W > H ? H * .78 : line.escena === 'eleccion' ? H * .86 : H * .6); ctx.scale(e, e);
    ctx.font = `900 ${fs}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.lineWidth = fs * .2; ctx.strokeStyle = '#111'; ctx.strokeText(txt, 0, 0); ctx.shadowBlur = 0;
    ctx.fillStyle = big ? '#ffe14a' : '#ffffff'; ctx.fillText(txt, 0, 0); ctx.restore(); return; }
  const hz = W > H, fs = hz ? 64 : 80, maxW = hz ? 1300 : 940, maxN = hz ? 4 : 3;
  ctx.save(); ctx.font = `900 ${fs}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const chunks = []; let c = [], w = 0;
  words.forEach((wd, i) => { const ww = ctx.measureText(wd.toUpperCase() + ' ').width;
    if (c.length && (c.length >= maxN || w + ww > maxW)) { chunks.push(c); c = []; w = 0; } c.push(i); w += ww; });
  if (c.length) chunks.push(c);
  const shown = chunks.find(ch => ch.includes(cur)) || chunks[0];
  const widths = shown.map(i => ctx.measureText(words[i].toUpperCase() + ' ').width), total = widths.reduce((a, b) => a + b, 0);
  let x = W / 2 - total / 2 + 10;
  shown.forEach((i, k) => {
    const txt = words[i].toUpperCase();
    ctx.lineWidth = fs * .22; ctx.strokeStyle = C.ink; ctx.strokeText(txt, x, capY);
    ctx.fillStyle = i === cur ? (VOZCOL[line.habla] || C.yellow) : (line.habla ? VOZTINTE[line.habla] : '#fff'); ctx.fillText(txt, x, capY); x += widths[k];
  });
  ctx.restore();
}
// Texto de miniatura (portada de los largos): grande, a la izquierda, con degradado detrás.
window.thumbText = function (text) {
  const hz = W > H; ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0);
  // tapa subtítulos/contador: la portada no los lleva
  const gr = ctx.createLinearGradient(0, 0, hz ? W * .6 : 0, hz ? 0 : H * .4);
  gr.addColorStop(0, 'rgba(20,18,30,.75)'); gr.addColorStop(1, 'rgba(20,18,30,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 9 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) lines.push(cur);
  const size = hz ? 190 : 170; ctx.font = `900 ${size}px Inter`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((l, k) => { const x = hz ? 70 : W / 2, y = (hz ? H * .3 : H * .2) + k * size * 1.02;
    ctx.textAlign = hz ? 'left' : 'center'; ctx.lineWidth = size * .22; ctx.strokeStyle = C.ink; ctx.strokeText(l, x, y);
    ctx.fillStyle = k === lines.length - 1 ? C.yellow : '#fff'; ctx.fillText(l, x, y); });
  ctx.restore();
};
