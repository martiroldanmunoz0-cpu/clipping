// MINIATURA de los vídeos largos (lo que hace que la gente haga clic).
// Receta: fondo del episodio con colores vivos + Dummy GRANDE en primer plano con cara de susto y contorno blanco
// + 2–3 palabras enormes + flecha roja hacia lo importante. Nunca tapa la esquina de abajo a la derecha
// (ahí YouTube pone la duración). Configuración en el guion:
//   "miniatura": { "texto": "6,371 KM|DOWN", "amarillo": "6,371 KM", "linea": "52", "momento": .5,
//                  "zoom": 1.15, "dx": -200, "dy": 0, "flecha": [700, 560], "lado": "der", "cara": "miedo", "bolt": true }
//   texto: "|" = salto de línea. amarillo: palabras en amarillo. flecha: punto (en 1920×1080) al que apunta, o null.
import { THREE, R, cam, gl, V, dummy, bolt, poseDummy, poseBolt, put, camAt } from './nucleo.js';
import { casco } from './entornos.js';

const HERO = new THREE.Scene();
HERO.add(new THREE.HemisphereLight('#fff6ea', '#4a3a66', 1.25));
const key = new THREE.DirectionalLight('#fff2dc', 2.8); key.position.set(2.5, 3.5, 5); HERO.add(key);
const rim = new THREE.DirectionalLight('#9fe0ff', 3.2); rim.position.set(-4, 3, -3); HERO.add(rim);
const rim2 = new THREE.DirectionalLight('#ffb36b', 2.2); rim2.position.set(4, 2, -3); HERO.add(rim2);

const CARAS = {
  miedo: { mood: 'scared', mouth: 'wobbly', armL: 2.75, armR: 2.75, fwdL: .25, fwdR: .25, elL: .5, elR: .5, sweat: 1, headRoll: .1 },
  sorpresa: { mood: 'scared', mouth: 'o', armL: 2.75, armR: 2.75, fwdL: .25, fwdR: .25, elL: .5, elR: .5, headRoll: -.08 },
  emocion: { mood: 'happy', mouth: 'open', armL: 2.7, armR: 2.7, elL: .3, elR: .3 },
  senala: { mood: 'scared', mouth: 'o', armR: 1.4, fwdR: 1.3, elR: .1, armL: .4, headRoll: .1 },
};
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

window.miniatura = function (cfg) {
  const OW = 1920, OH = 1080, SW = gl.width, SH = gl.height; // salida 1920×1080 (YouTube: ≤ 2 MB)
  const [o, g] = canvas(OW, OH);
  if (cfg.paneles) return paneles(cfg, o, g, OW, OH);
  if (cfg.escena) return escena(cfg, o, g, OW, OH);
  if (cfg.duelo) return duelo(cfg, o, g, OW, OH);
  // 1) fondo: el fotograma del episodio, sin textos, más saturado y con zoom
  window.__thumb = true; window.__sinPersonajes = cfg.fondoSolo !== false; window.__thumbCam = cfg.cam || null; window.render(cfg.t); window.__sinPersonajes = false; window.__thumbCam = null;
  const z = cfg.zoom || 1.1, dx = cfg.dx || 0, dy = cfg.dy || 0;
  g.filter = `saturate(1.45) contrast(1.15) brightness(${cfg.brillo || 1.06})`;
  g.drawImage(document.getElementById('o'), (OW - OW * z) / 2 + dx, (OH - OH * z) / 2 + dy, OW * z, OH * z); g.filter = 'none';
  const lado = cfg.lado === 'izq' ? -1 : 1;
  // oscurece un poco detrás del texto y viñeta para que el centro destaque
  let gr = g.createLinearGradient(lado > 0 ? 0 : OW, 0, lado > 0 ? OW * .62 : OW * .38, 0); gr.addColorStop(0, 'rgba(10,8,20,.55)'); gr.addColorStop(1, 'rgba(10,8,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, OW, OH);
  gr = g.createRadialGradient(OW / 2, OH / 2, OH * .35, OW / 2, OH / 2, OW * .75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, OW, OH);

  // 2) Dummy en grande (render aparte con fondo transparente)
  put(HERO, { hazel: false, bolt: !!cfg.bolt }); casco(!!cfg.casco);
  const cara = { ...CARAS[cfg.cara || 'miedo'], ...(cfg.pose || {}) };
  poseDummy(dummy, { t: .35, pos: [0, 0, 0], yaw: -lado * .35, look: [-lado * .35, .15], ...cara });
  poseBolt(bolt, { t: .2, pos: [lado * .62, 2.3, -.4], yaw: lado * .5, pitch: -.1, s: .9, scared: true });
  R.setClearColor(0x000000, 0); const prevAsp = cam.aspect; cam.aspect = SW / SH;
  camAt([-lado * .5, 1.8, 3.7], [-lado * .12, 1.68, 0], 34); R.render(HERO, cam); cam.aspect = prevAsp; cam.updateProjectionMatrix();
  const [cut, cg] = canvas(OW, OH); cg.drawImage(gl, 0, 0, OW, OH);
  // contorno blanco grueso (pegatina) + sombra
  const [ol, og] = canvas(OW, OH), r = 14;
  for (let a = 0; a < 24; a++) og.drawImage(cut, Math.cos(a / 24 * 6.283) * r, Math.sin(a / 24 * 6.283) * r);
  og.globalCompositeOperation = 'source-in'; og.fillStyle = '#ffffff'; og.fillRect(0, 0, OW, OH);
  const hx = lado > 0 ? OW * .21 : -OW * .21, hy = OH * .2, hs = 1.42; // a un lado, grande, cortado por abajo
  const place = (img) => g.drawImage(img, OW / 2 - OW * hs / 2 + hx, hy - (OH * hs - OH) / 2, OW * hs, OH * hs);
  const cx = OW / 2 + hx, gl2 = g.createRadialGradient(cx, OH * .5, 40, cx, OH * .5, OH * .7);
  const hc = cfg.halo || '255,190,60'; gl2.addColorStop(0, `rgba(${hc},.9)`); gl2.addColorStop(.55, `rgba(${hc},.35)`); gl2.addColorStop(1, `rgba(${hc},0)`);
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = gl2; g.fillRect(0, 0, OW, OH); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetY = 12; place(ol); g.restore(); place(cut);

  // 3) flecha roja hacia lo importante
  if (cfg.flecha) {
    const [tx, ty] = cfg.flecha, [sx, sy] = cfg.desde || [lado > 0 ? OW * .62 : OW * .38, OH * .6];
    const ang = Math.atan2(ty - sy, tx - sx), len = Math.hypot(tx - sx, ty - sy) - 40;
    g.save(); g.translate(sx, sy); g.rotate(ang);
    const arrow = () => { g.beginPath(); g.moveTo(0, -22); g.lineTo(len - 90, -22); g.lineTo(len - 90, -62); g.lineTo(len, 0); g.lineTo(len - 90, 62); g.lineTo(len - 90, 22); g.lineTo(0, 22); g.closePath(); };
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; g.lineJoin = 'round';
    arrow(); g.lineWidth = 26; g.strokeStyle = '#ffffff'; g.stroke(); g.shadowBlur = 0; g.fillStyle = '#ff2a2a'; g.fill();
    g.restore();
  }

  // 4) texto: 2–3 palabras enormes, borde negro grueso, ligera inclinación
  const lines = String(cfg.texto || '').split('|').filter(Boolean), yel = new Set(String(cfg.amarillo || '').split('|'));
  const maxW = OW * .56; let size = 230;
  g.font = `900 ${size}px Inter`; for (const l of lines) size = Math.min(size, 230 * maxW / Math.max(1, g.measureText(l).width));
  const tx = lado > 0 ? 70 : OW - 70, top = lines.length > 2 ? 90 : 120;
  g.save(); g.translate(tx, top); g.rotate(-.035 * lado); g.textAlign = lado > 0 ? 'left' : 'right'; g.textBaseline = 'top'; g.lineJoin = 'round';
  lines.forEach((l, k) => { const y = k * size * 1.0; g.font = `900 ${size}px Inter`;
    g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.lineWidth = size * .24; g.strokeStyle = '#14121e'; g.strokeText(l, 0, y);
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = yel.has(l) ? '#ffd21f' : '#ffffff'; g.fillText(l, 0, y); });
  g.restore();
  window.__thumb = false;
  return o.toDataURL('image/jpeg', .92);
};

// ---------- Estilo PANELES: «qué le pasa a Dummy en cada sitio» (lo que más clic tiene en el nicho) ----------
// "miniatura": { "paneles": [ { "linea": "17", "momento": .6, "etiqueta": "VENUS", "color": "#ff5a1f", "abajo": "COOKED",
//                               "cam": {...}, "zoom": 1.2, "dx": 0, "dy": 0, "brillo": 1.1 }, … ], "gris": [2] }
// Cada panel es un fotograma del episodio CON los personajes. "interrogacion": índice del panel que se tapa con «?».
function etiqueta(g, txt, x, y, col, size, centro = true) {
  g.save(); g.font = `900 ${size}px Inter`; const w = g.measureText(txt).width + size * .7, h = size * 1.25;
  const x0 = centro ? x - w / 2 : x; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  g.fillStyle = col; g.beginPath(); g.roundRect(x0, y, w, h, size * .22); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.lineWidth = size * .09; g.strokeStyle = '#14121e'; g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * .16; g.strokeStyle = '#14121e'; g.strokeText(txt, x0 + w / 2, y + h / 2 + size * .04); g.fillText(txt, x0 + w / 2, y + h / 2 + size * .04);
  g.restore();
}
function grande(g, txt, x, y, size, col = '#ffffff', align = 'center', rot = 0, maxW = 1e9) {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px Inter`;
  const w = g.measureText(txt).width * 1.12; if (w > maxW) { size = Math.floor(size * maxW / w); g.font = `900 ${size}px Inter`; } g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.lineWidth = size * .22; g.strokeStyle = '#14121e'; g.strokeText(txt, 0, 0);
  g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
}
function fotograma(p, t) { // pinta el fotograma t del episodio en el canvas 'o' (con personajes, sin textos)
  window.__thumb = true; window.__sinPersonajes = !!p.sinPersonajes; window.__thumbCam = p.cam || null;
  window.render(t);
  if (p.cerca && !p.cam) { // primer plano de Dummy desde el mismo lado que la cámara del plano (cerca = distancia)
    dummy.root.updateMatrixWorld(true); const h = new THREE.Vector3(); dummy.head.getWorldPosition(h);
    const s = dummy.root.getWorldScale(new THREE.Vector3()).x, d = cam.position.clone().sub(h); d.y = Math.max(d.y, d.length() * .15);
    if (p.frente) { dummy.head.getWorldDirection(d); d.y = 0; if (d.lengthSq() < 1e-4) d.set(0, 0, 1); d.normalize(); if (p.frente === -1) d.negate(); d.y = .12; }
    const pos = h.clone().add(d.normalize().multiplyScalar(p.cerca * s)), alto = (p.alto ?? .25) * s;
    window.__thumbCam = { pos: [pos.x, pos.y + alto * .5, pos.z], look: [h.x, h.y - alto, h.z], fov: p.fov || 40 }; window.render(t);
  }
  window.__sinPersonajes = false; window.__thumbCam = null; return document.getElementById('o');
}
function efecto(g, ef, x0, pw, OH) { // refuerza lo que le pasa: calor (vapor + brillo) o hielo (escarcha + carámbanos)
  if (!ef) return; let rr = 7; const rnd = () => (rr = (rr * 16807) % 2147483647) / 2147483647;
  g.save();
  if (ef === 'calor' || ef === 'fuego') {
    let gr = g.createLinearGradient(0, OH, 0, OH * .45); gr.addColorStop(0, 'rgba(255,90,0,.55)'); gr.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = gr; g.fillRect(x0, 0, pw, OH);
    g.filter = 'blur(18px)'; for (let k = 0; k < 9; k++) { const x = x0 + pw * (.15 + .7 * rnd()), y = OH * (.12 + .4 * rnd()), r = 40 + 70 * rnd();
      g.fillStyle = `rgba(255,255,255,${.25 + .25 * rnd()})`; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
    g.filter = 'none';
  }
  if (ef === 'hielo') {
    const gr = g.createRadialGradient(x0 + pw / 2, OH / 2, pw * .35, x0 + pw / 2, OH / 2, OH * .75); gr.addColorStop(0, 'rgba(200,245,255,0)'); gr.addColorStop(1, 'rgba(220,250,255,.75)');
    g.fillStyle = gr; g.fillRect(x0, 0, pw, OH);
    g.fillStyle = 'rgba(235,252,255,.9)'; g.strokeStyle = 'rgba(120,200,230,.9)'; g.lineWidth = 3;
    for (let x = x0; x < x0 + pw; x += 26 + 30 * rnd()) { const w = 18 + 20 * rnd(), h = 40 + 120 * rnd(); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w / 2, h); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4;
    for (let k = 0; k < 7; k++) { const cx = x0 + pw * rnd(), cy = OH * rnd(), r = 14 + 16 * rnd(); for (let a = 0; a < 3; a++) { const an = a * 1.047; g.beginPath(); g.moveTo(cx - Math.cos(an) * r, cy - Math.sin(an) * r); g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); g.stroke(); } }
  }
  g.restore();
}
function paneles(cfg, o, g, OW, OH) {
  const P = cfg.paneles, n = P.length, pw = OW / n, gap = 12;
  P.forEach((p, i) => {
    const t = p.t ?? window.lineAt(p.linea, p.momento ?? .5), src = fotograma(p, t), z = p.zoom || 1;
    const sw = src.width, sh = src.height, dw = Math.max(pw, OH * sw / sh) * z, dh = dw * sh / sw; // «cover» del panel
    g.save(); g.beginPath(); g.rect(i * pw, 0, pw, OH); g.clip();
    g.filter = `saturate(${p.sat || 1.4}) contrast(1.12) brightness(${p.brillo || 1.05})${p.gris ? ' grayscale(1) brightness(.45)' : ''}`;
    g.drawImage(src, i * pw + pw / 2 - dw / 2 + (p.dx || 0), OH / 2 - dh / 2 + (p.dy || 0), dw, dh); g.filter = 'none';
    const gr = g.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.25, 'rgba(0,0,0,0)'); gr.addColorStop(.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = gr; g.fillRect(i * pw, 0, pw, OH);
    efecto(g, p.efecto, i * pw, pw, OH);
    if (p.interrogacion) grande(g, '?', i * pw + pw / 2, OH * .5, 420, '#ffd21f');
    g.restore();
    if (p.etiqueta) etiqueta(g, p.etiqueta, i * pw + pw / 2, 34, p.color || '#ff3b30', Math.min(92, pw * .14));
    if (p.abajo) grande(g, p.abajo, i * pw + pw / 2 - (i === n - 1 ? 60 : 0), OH - 120, Math.min(120, pw * .16), p.colorAbajo || '#ffffff', 'center', -.04, pw * (i === n - 1 ? .72 : .88));
  });
  g.fillStyle = '#ffffff'; for (let i = 1; i < n; i++) g.fillRect(i * pw - gap / 2, 0, gap, OH);
  window.__thumb = false; return o.toDataURL('image/jpeg', .92);
}
// ---------- Estilo DUELO: dos momentos partidos en diagonal + insignia en el centro («VS», «→», «?») ----------
// "miniatura": { "duelo": [ {panel como en PANELES}, {…} ], "centro": "VS", "colorCentro": "#ff2a2a", "inclinacion": 160 }
// Para «antes / después» o «esto vs. aquello». Cada lado admite linea, momento, cerca, frente, cam, zoom, dx, dy,
// etiqueta, color, abajo, efecto, gris, interrogacion.
function duelo(cfg, o, g, OW, OH) {
  const P = cfg.duelo.slice(0, 2), k = cfg.inclinacion ?? 160, mid = OW / 2;
  const forma = i => { g.beginPath(); if (i === 0) { g.moveTo(0, 0); g.lineTo(mid + k, 0); g.lineTo(mid - k, OH); g.lineTo(0, OH); }
                       else { g.moveTo(mid + k, 0); g.lineTo(OW, 0); g.lineTo(OW, OH); g.lineTo(mid - k, OH); } g.closePath(); };
  P.forEach((p, i) => {
    const t = p.t ?? window.lineAt(p.linea, p.momento ?? .5), src = fotograma(p, t), z = p.zoom || 1;
    const cx = i === 0 ? mid * .5 : mid * 1.5, w = mid + k, sw = src.width, sh = src.height;
    const dw = Math.max(w, OH * sw / sh) * z, dh = dw * sh / sw;
    g.save(); forma(i); g.clip();
    g.filter = `saturate(${p.sat || 1.4}) contrast(1.12) brightness(${p.brillo || 1.05})${p.gris ? ' grayscale(1) brightness(.45)' : ''}`;
    g.drawImage(src, cx - dw / 2 + (p.dx || 0), OH / 2 - dh / 2 + (p.dy || 0), dw, dh); g.filter = 'none';
    const gr = g.createLinearGradient(0, 0, 0, OH); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.25, 'rgba(0,0,0,0)'); gr.addColorStop(.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = gr; g.fillRect(0, 0, OW, OH);
    efecto(g, p.efecto, i === 0 ? 0 : mid - k, mid + k, OH);
    if (p.interrogacion) grande(g, '?', cx, OH * .5, 420, '#ffd21f');
    g.restore();
    if (p.etiqueta) etiqueta(g, p.etiqueta, i === 0 ? mid * .42 : mid * 1.58, 34, p.color || '#ff3b30', 96);
    if (p.abajo) grande(g, p.abajo, i === 0 ? mid * .45 : mid * 1.55, OH - 120, 130, p.colorAbajo || '#ffffff', 'center', -.04, mid * .8);
  });
  g.save(); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(mid + k, 0); g.lineTo(mid - k, OH); g.stroke(); g.restore();
  if (cfg.centro) { // insignia redonda en el centro
    const r = 120; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.fillStyle = cfg.colorCentro || '#ff2a2a';
    g.beginPath(); g.arc(mid, OH / 2, r, 0, 6.283); g.fill(); g.shadowBlur = 0; g.lineWidth = 14; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    grande(g, cfg.centro, mid, OH / 2 + 6, 120, '#ffffff', 'center', 0, r * 1.6);
  }
  window.__thumb = false; return o.toDataURL('image/jpeg', .92);
}
// ---------- Estilo ESCENA: el momento imposible a pantalla completa, Dummy DENTRO de la escena ----------
// "miniatura": { "escena": true, "linea": "61", "momento": .5, "cam": {...}, "zoom": 1.2, "texto": "38 MIN", "lado": "izq",
//                "circulo": [x, y, r], "flecha": [x, y], "desde": [x, y] }
function escena(cfg, o, g, OW, OH) {
  const t = cfg.t ?? window.lineAt(cfg.linea, cfg.momento ?? .5), src = fotograma(cfg, t), z = cfg.zoom || 1;
  g.filter = `saturate(${cfg.sat || 1.45}) contrast(1.15) brightness(${cfg.brillo || 1.06})`;
  g.drawImage(src, (OW - OW * z) / 2 + (cfg.dx || 0), (OH - OH * z) / 2 + (cfg.dy || 0), OW * z, OH * z); g.filter = 'none';
  const gr = g.createRadialGradient(OW / 2, OH / 2, OH * .4, OW / 2, OH / 2, OW * .75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = gr; g.fillRect(0, 0, OW, OH);
  if (cfg.circulo) { const [x, y, r] = cfg.circulo; g.save(); g.lineWidth = 22; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.stroke(); g.lineWidth = 13; g.strokeStyle = '#ff2a2a'; g.stroke(); g.restore(); }
  if (cfg.flecha) {
    const [tx, ty] = cfg.flecha, [sx, sy] = cfg.desde, ang = Math.atan2(ty - sy, tx - sx), len = Math.hypot(tx - sx, ty - sy);
    g.save(); g.translate(sx, sy); g.rotate(ang); g.beginPath(); g.moveTo(0, -20); g.lineTo(len - 80, -20); g.lineTo(len - 80, -56); g.lineTo(len, 0); g.lineTo(len - 80, 56); g.lineTo(len - 80, 20); g.lineTo(0, 20); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#ff2a2a'; g.fill(); g.restore();
  }
  const lines = String(cfg.texto || '').split('|').filter(Boolean), izq = cfg.lado !== 'der';
  const size = cfg.tam || 190; lines.forEach((l, k) => grande(g, l, izq ? 70 : OW - 70, (cfg.ty || 150) + k * size * 1.02, size, k === (cfg.amarilla ?? 0) ? '#ffd21f' : '#ffffff', izq ? 'left' : 'right', izq ? -.03 : .03, OW * (cfg.anchoTexto || .6)));
  window.__thumb = false; return o.toDataURL('image/jpeg', .92);
}
