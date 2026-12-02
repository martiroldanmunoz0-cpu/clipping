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
