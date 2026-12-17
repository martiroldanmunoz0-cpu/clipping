// Episodio 007 — "Dropping a Crash Test Dummy From Space" (largo, 16:9)
// Escenas: lab, orbita (ISS + Tierra), capas (corte de la atmósfera), aurora, reentrada, meteoros,
//          caida (cielo que cambia con la altura), capsula (globo estratosférico), avion, tormenta, suelo (la red), estudio.
// Parámetros del guion: alt (km), accion, fase, momento, resalta, extra (ver guiones/largos/007-caida-desde-el-espacio.json).
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, cam, screen, snowPoints, registrar, pick, HORIZ } from '../nucleo.js';
import { sceneLab, sceneEstudio, FOTOS, MON, txt, circ, casco } from '../entornos.js';

dummy.root.rotation.order = 'YXZ'; // con x = 0 es igual que antes; con x = π/2 (boca abajo) el yaw gira en plano (barrena)
const FOV = f => HORIZ ? f : f * 1.35;

// ---------- utilidades ----------
function centrar(c, pitch = Math.PI / 2) { // Dummy boca abajo con el centro del cuerpo en c
  dummy.root.rotation.x = pitch; dummy.root.updateMatrix();
  const s = dummy.root.scale.x, v = V(0, .95 * s, 0).applyEuler(dummy.root.rotation);
  dummy.root.position.set(c[0] - v.x, c[1] - v.y, c[2] - v.z);
}
function paracaidista(t, o = {}) { // postura de caída libre «en arco», boca abajo
  return Object.assign({ t, yaw: 0, roll: Math.sin(t * 1.7) * .08, armL: 1.95 + Math.sin(t * 5) * .06, armR: 1.95 - Math.sin(t * 5.3) * .06, fwdL: -.25, fwdR: -.25, elL: .35, elR: .35,
    legL: -.3, legR: -.3, kneeL: .9 + Math.sin(t * 4) * .08, kneeR: .9 - Math.sin(t * 4) * .08, spread: .28, nod: -.55, mood: 'scared', mouth: 'o', look: [0, .3] }, o);
}
function tinte(col, k) { dummy.glowMats[0].color.lerp(new THREE.Color(col), k); dummy.glowMats[1].color.lerp(new THREE.Color(col), k * .8); }
const skyMat = (top, hor) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(hor) }, low: { value: new THREE.Color(hor) }, band: { value: .25 }, sun: { value: V(.5, .3, -.8).normalize() }, sunCol: { value: new THREE.Color('#fff2d0') } },
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 low; uniform float band; uniform vec3 sun; uniform vec3 sunCol; varying vec3 p;
    void main(){ vec3 n = normalize(p); float h = n.y; vec3 c = h > 0. ? mix(hor, top, clamp(pow(h / band, .6), 0., 1.)) : mix(hor, low, clamp(-h * 6., 0., 1.));
      float s = max(dot(n, sun), 0.); c += sunCol * (pow(s, 600.) * 4. + pow(s, 12.) * .25); gl_FragColor = vec4(c, 1.); }` });
const glowMat = (col, pw = 3, k = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  uniforms: { col: { value: new THREE.Color(col) }, pw: { value: pw }, k: { value: k }, t: { value: 0 } },
  vertexShader: 'varying vec3 vn; varying vec3 vp; void main(){ vn = normalize(normalMatrix*normal); vec4 m = modelViewMatrix*vec4(position,1.); vp = m.xyz; gl_Position = projectionMatrix*m; }',
  fragmentShader: 'uniform vec3 col; uniform float pw; uniform float k; varying vec3 vn; varying vec3 vp; void main(){ float f = 1. - abs(dot(normalize(-vp), vn)); gl_FragColor = vec4(col * pow(f, pw) * k, 1.); }' });
function wrapDraw(w, h, fn) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(dx, dy); }

// ---------- texturas ----------
const earthTex = canvasTex(2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1f4f99'); gr.addColorStop(.5, '#2763b4'); gr.addColorStop(1, '#1f4f99'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = rnd(i) * w, y = h * .18 + rnd(i + 1) * h * .64, rx = 60 + rnd(i + 2) * 220, ry = 40 + rnd(i + 3) * 140;
    for (let k = 0; k < 7; k++) { g.fillStyle = k < 4 ? '#4c8a3e' : rnd(i * 7 + k) > .5 ? '#a8925f' : '#3f7a35'; g.beginPath(); g.ellipse(x + (rnd(i * 9 + k) - .5) * rx, y + (rnd(i * 5 + k) - .5) * ry, rx * (.4 + rnd(k + i) * .5), ry * (.4 + rnd(k * 3 + i) * .5), rnd(k) * 3, 0, 7); g.fill(); } }
  g.fillStyle = '#eef4f8'; g.fillRect(0, 0, w, 50); g.fillRect(0, h - 60, w, 60);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '255,255,255' : '0,0,0'},${.05 * rnd(i + 1)})`; g.fillRect(rnd(i + 2) * w, rnd(i + 3) * h, 5, 5); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${.2 + rnd(i) * .45})`; g.beginPath(); g.ellipse(rnd(i + 9) * w, rnd(i + 8) * h, 3 + rnd(i) * 12, 1 + rnd(i + 1) * 3, rnd(i + 2) * .6 - .3, 0, 7); g.fill(); }
});
const regionTex = canvasTex(1024, 1024, (g, w, h) => { // paisaje visto desde 10-80 km (repetible)
  g.fillStyle = '#5a8a46'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = rnd(i) * w, y = rnd(i + 1) * h, r = 6 + rnd(i + 2) ** 2 * 50, c = ['#4f7f3c', '#6f9650', '#8c8a55', '#3f6a33', '#a39a68'][i % 5];
    wrapDraw(w, h, (dx, dy) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y + dy, r, r * (.5 + rnd(i + 3) * .5), rnd(i + 4) * 3, 0, 7); g.fill(); }); }
  for (let i = 0; i < 14; i++) { const x = rnd(i + 50) * w, y = rnd(i + 51) * h, r = 6 + rnd(i + 52) * 22; wrapDraw(w, h, (dx, dy) => circ(g, x + dx, y + dy, r, '#2f5f9a')); }
  g.strokeStyle = '#3a6ea8'; g.lineWidth = 3; for (let k = 0; k < 2; k++) { g.beginPath(); let y = rnd(k + 70) * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) { y += (rnd(x + k * 99) - .5) * 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '255,255,255' : '0,0,0'},${.06 * rnd(i + 1)})`; g.fillRect(rnd(i + 2) * w, rnd(i + 3) * h, 4, 4); }
}, [1, 1]);
const fieldTex = canvasTex(1024, 1024, (g, w, h) => { // campos vistos desde 1-5 km (repetible)
  const cols = ['#7fa456', '#9cb664', '#c9b46a', '#6f9a4a', '#a8c070', '#5f8a3e', '#d8c27a'];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = cols[Math.floor(rnd(x * 13 + y * 7) * cols.length)]; g.fillRect(x * 128, y * 128, 128, 128);
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; for (let k = 8; k < 128; k += 12) { g.beginPath(); if ((x + y) % 2) { g.moveTo(x * 128 + k, y * 128); g.lineTo(x * 128 + k, y * 128 + 128); } else { g.moveTo(x * 128, y * 128 + k); g.lineTo(x * 128 + 128, y * 128 + k); } g.stroke(); } }
  g.fillStyle = '#d8d2c0'; g.fillRect(0, 380, w, 10); g.fillRect(636, 0, 10, h);
  for (let i = 0; i < 40; i++) circ(g, rnd(i) * w, rnd(i + 1) * h, 8 + rnd(i + 2) * 14, '#3f6a2f');
  g.fillStyle = '#e8e2d8'; for (let i = 0; i < 14; i++) g.fillRect(650 + rnd(i) * 120, 395 + rnd(i + 1) * 60, 12, 10);
}, [1, 1]);
const cloudTex = canvasTex(1024, 1024, (g, w, h) => {
  for (let i = 0; i < 260; i++) { const x = rnd(i + 200) * w, y = rnd(i + 201) * h, r = 10 + rnd(i + 202) ** 2 * 50;
    wrapDraw(w, h, (dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); }); }
}, [1, 1]);
const puffTex = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });

// ---------- mochila y extintor (de Dummy) ----------
const mochila = group(V(0, .32, -.2), dummy.torso);
mesh(new THREE.BoxGeometry(.34, .4, .16), std('#2f5fd0', { r: .6 }), V(0, 0, 0), mochila);
mesh(new THREE.BoxGeometry(.36, .06, .17), INK, V(0, -.08, 0), mochila);
const extintor = group(V(0, -.02, .05), dummy.armR.hand);
mesh(new THREE.CylinderGeometry(.06, .06, .3, 16), std('#d6262b', { r: .3, m: .2 }), V(0, 0, .08), extintor, { rot: [Math.PI / 2, 0, 0] });
mesh(new THREE.CylinderGeometry(.02, .03, .1, 10), INK, V(0, 0, .27), extintor, { rot: [Math.PI / 2, 0, 0] });
function extras(o = {}) { mochila.visible = !!o.mochila; extintor.visible = !!o.extintor; }
extras();

// =====================================================================================
// ÓRBITA / AURORA / REENTRADA / METEOROS — Tierra grande debajo, cielo negro
// =====================================================================================
const ORB = new THREE.Scene(); const orb = {};
{
  ORB.background = new THREE.Color('#020309');
  const st = snowPoints(3000, .35, '#ffffff', ORB); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) * .9 - .1, rnd(i + 2) - .5).normalize().multiplyScalar(170 + rnd(i + 3) * 40); p.setXYZ(i, v.x, v.y, v.z); }
  orb.amb = new THREE.AmbientLight('#8ea0c8', .45); ORB.add(orb.amb);
  orb.sun = new THREE.DirectionalLight('#fff4e6', 2.6); orb.sun.position.set(20, 14, 10); ORB.add(orb.sun);
  orb.earth = group(V(0, -34, 0), ORB);
  orb.ball = mesh(new THREE.SphereGeometry(30, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex, roughness: .8 }), V(0, 0, 0), orb.earth, { cast: false });
  orb.atmo = mesh(new THREE.SphereGeometry(30.9, 96, 64), glowMat('#5aa8ff', 2.4, 1.3), V(0, 0, 0), orb.earth, { cast: false });
  orb.sunBall = mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), V(0, 0, 0), ORB, { cast: false });
  orb.sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffd08a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); orb.sunGlow.scale.set(40, 40, 1); orb.sunGlow.raycast = () => {}; ORB.add(orb.sunGlow);
  // ISS (escala Dummy ≈ 1,8 m)
  const iss = group(V(0, 1.2, -5), ORB); orb.iss = iss;
  const wm = std('#e8e8ee', { r: .5, m: .2 }), gm = std('#9aa0aa', { r: .4, m: .6 });
  const panelT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#c9963a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3c6e'; for (let y = 6; y < h; y += 32) for (let x = 6; x < w; x += 42) g.fillRect(x, y, 38, 28); });
  const pm = new THREE.MeshStandardMaterial({ map: panelT, roughness: .35, metalness: .4, side: THREE.DoubleSide });
  mesh(new THREE.BoxGeometry(26, .5, .5), gm, V(0, 1.6, 0), iss);
  for (const x of [-11, -8, 8, 11]) for (const z of [-1, 1]) mesh(new THREE.BoxGeometry(2.6, .05, 9), pm, V(x, 1.6, z * 5.2), iss);
  for (const x of [-4.5, 4.5]) mesh(new THREE.BoxGeometry(1.4, .04, 4), WHITEish(), V(x, 1.6, -3), iss, { rot: [0, 0, 0] });
  for (const [x, z, l] of [[0, 0, 7], [-2.6, 0, 3.4], [2.6, 0, 3.4]]) mesh(new THREE.CylinderGeometry(.95, .95, l, 24), wm, V(x, 0, z), iss, { rot: [Math.PI / 2, 0, x ? Math.PI / 2 : 0] });
  mesh(new THREE.SphereGeometry(.95, 24, 16), wm, V(0, 0, 3.5), iss);
  orb.hatch = group(V(0, 0, 4.45), iss);
  mesh(new THREE.CylinderGeometry(.55, .55, .12, 24), gm, V(0, 0, 0), orb.hatch, { rot: [Math.PI / 2, 0, 0] });
  mesh(new THREE.CircleGeometry(.45, 24), std('#06070c', { r: 1 }), V(0, 0, .07), orb.hatch, { cast: false });
  // aurora: cortinas de luz
  orb.aurora = group(V(0, 0, 0), ORB);
  const auMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: 'varying vec2 u; uniform float t; void main(){ u = uv; vec3 p = position; p.z += sin(p.x * .12 + t * .4) * 4. + sin(p.x * .05 - t * .2) * 6.; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform float k;
      void main(){ float ray = .55 + .45 * sin(u.x * 140. + t * 1.5) * sin(u.x * 37. - t * .7); float base = smoothstep(0., .08, u.y) * (1. - smoothstep(.15, 1., u.y));
        vec3 g = vec3(.25, 1., .55), r = vec3(1., .25, .45); vec3 c = mix(g, r, smoothstep(.45, .95, u.y)); float edge = smoothstep(0., .1, u.x) * smoothstep(1., .9, u.x);
        gl_FragColor = vec4(c * base * ray * edge * 1.3 * k, 1.); }` });
  orb.auMat = auMat;
  for (let k = 0; k < 3; k++) mesh(new THREE.PlaneGeometry(140, 26, 140, 1), auMat, V(-10 + k * 12, 9 + k * 2, -40 - k * 14), orb.aurora, { cast: false });
  // plasma de la reentrada
  orb.plasma = group(V(0, 0, 0), ORB);
  orb.plMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: 'varying vec3 vn; varying vec3 vp; varying vec3 lp; void main(){ lp = position; vn = normalize(normalMatrix*normal); vec4 m = modelViewMatrix*vec4(position,1.); vp = m.xyz; gl_Position = projectionMatrix*m; }',
    fragmentShader: `uniform float t; uniform float k; varying vec3 vn; varying vec3 vp; varying vec3 lp;
      void main(){ float f = 1. - abs(dot(normalize(-vp), vn)); f = pow(f, 2.2); float fl = .7 + .3 * sin(lp.y * 9. - t * 30.) * sin(lp.x * 7. + t * 21.);
        vec3 c = mix(vec3(1., .45, .1), vec3(1., .3, .7), clamp(lp.y * .3 + .5, 0., 1.)); gl_FragColor = vec4(c * (pow(f, 1.4) + .15) * fl * k, 1.); }` });
  orb.shell = mesh(new THREE.SphereGeometry(1.3, 40, 30), orb.plMat, V(0, 0, 0), orb.plasma, { cast: false, scale: [1.1, 1, 1.5] });
  orb.trail = mesh(new THREE.ConeGeometry(1.5, 9, 32, 1, true), orb.plMat, V(0, 5, 0), orb.plasma, { cast: false });
  orb.sparks = snowPoints(500, .09, '#ffcf7a', ORB); orb.sparks.material.blending = THREE.AdditiveBlending;
  orb.light = new THREE.PointLight('#ff7a2a', 0, 14, 1.4); ORB.add(orb.light);
  orb.spray = snowPoints(300, .12, '#ffffff', ORB);
}
function WHITEish() { return std('#f0f0f4', { r: .4 }); }

function orbBase(t, { tierraY = -34, giro = .02, noche = 0, sol = [60, 6, -120] } = {}) {
  orb.earth.position.set(0, tierraY, 0); orb.earth.rotation.set(Math.PI / 2 - .15, t * giro + 1.3, 0);
  orb.ball.material.color.setScalar(1 - noche * .75); orb.atmo.material.uniforms.k.value = 1.3 - noche * .6;
  orb.sun.intensity = 2.6 * (1 - noche * .8); orb.amb.intensity = .45 - noche * .2;
  orb.sunBall.position.set(...sol); orb.sunGlow.position.set(...sol); orb.sunBall.visible = orb.sunGlow.visible = noche < .5;
  orb.iss.visible = false; orb.aurora.visible = false; orb.plasma.visible = false; orb.sparks.visible = false; orb.spray.visible = false; orb.light.intensity = 0;
}
function sceneOrbita(lt, d, t, line, i) {
  put(ORB, { hazel: false }); casco(true); extras(); const ac = line.accion || 'flotar', k = clamp(lt / d);
  const amanecer = line.momento === 'amanecer';
  orbBase(t, { giro: ac === 'flotar' ? .05 : .02, sol: amanecer ? [lerp(-20, -14, k) + 40, lerp(-10.5, -6, ease(k)), -150] : [60, 30, -120] });
  if (amanecer) { orb.sun.position.set(40, lerp(-2, 6, k), -100); orb.sun.color.set('#ffb070'); } else { orb.sun.position.set(20, 14, 10); orb.sun.color.set('#fff4e6'); }
  orb.iss.visible = true; orb.iss.position.set(0, 1.2, -5);
  const hatch = V(0, 1.2, -.55); let o = { t, mood: 'normal', mouth: 'o', look: [0, -.4], armL: 1.2 + Math.sin(t * 1.3) * .3, armR: 1.2 + Math.cos(t * 1.1) * .3, legL: .3, legR: -.2, spread: .2 };
  let c = [0, 1.2, 0], pitch = .5, yaw = 0;
  if (ac === 'asomar') { c = [0, 1.15, -.2]; pitch = .25 + Math.sin(t * .8) * .05; Object.assign(o, { mood: 'scared', mouth: 'wobbly', nod: .6, look: [0, -.8], armL: .5, armR: .5, fwdL: 1, fwdR: 1, elL: .8, elR: .8 }); }
  if (ac === 'saltar') { const kk = easeOut(clamp(lt / 1.2)); c = [0, 1.2, lerp(-.2, 1.6, kk) + lt * .05]; pitch = lerp(.25, .9, kk); Object.assign(o, { mood: lt > 1.6 ? 'squint' : 'normal', mouth: lt > 1.6 ? 'flat' : 'open', armL: 2.4, armR: 2.4, legL: -.5 * (1 - kk), legR: -.5 * (1 - kk), look: [0, -.2] }); }
  if (ac === 'flotar') { c = [Math.sin(t * .3) * .3, 1.4 + Math.sin(t * .7) * .15, 1.4]; pitch = .4 + Math.sin(t * .4) * .3; yaw = Math.sin(t * .25) * .6; Object.assign(o, { mood: amanecer ? 'happy' : 'normal', mouth: amanecer ? 'open' : 'o', look: amanecer ? [.6, .2] : [0, -.3] }); }
  if (ac === 'extintor') { const x = -lt * .35; c = [x, 1.2 - lt * .03, 1.6]; orb.iss.position.x = lt * .9; pitch = .2; yaw = 1.2;
    Object.assign(o, { mood: 'squint', mouth: 'flat', armR: 1.3, fwdR: 1.4, elR: .2, armL: 1.1, fwdL: 1.2, elL: .6, look: [.4, 0] }); extras({ extintor: true });
    orb.spray.visible = true; const P = orb.spray.geometry.attributes.position, hp = new THREE.Vector3();
    dummy.root.updateWorldMatrix(true, true); extintor.children[1].getWorldPosition(hp);
    for (let j = 0; j < P.count; j++) { const kk = (t * 1.6 + rnd(j)) % 1, a = rnd(j + 1) * 6.28, r = kk * .7 * rnd(j + 2); P.setXYZ(j, hp.x + kk * 3.6, hp.y + Math.cos(a) * r, hp.z + Math.sin(a) * r); } P.needsUpdate = true; }
  poseDummy(dummy, { ...o, yaw }); centrar(c, pitch); if (ac === 'extintor') { dummy.root.updateWorldMatrix(true, true); }
  poseBolt(bolt, { t, pos: [1.6, 2.4 + Math.sin(t) * .1, .2], yaw: -.6, pitch: .2, scared: ac === 'asomar' });
  bolt.root.visible = ac !== 'extintor';
  const cams = ac === 'asomar' ? [[[2.8, 2.4, 3.6], [0, .6, -.6], 44], [[-2.2, 3.2, 3], [0, .4, -.4], 46], [[1.2, 1.6, 2.6], [0, 1.0, -.2], 40]]
    : ac === 'extintor' ? [[[c[0] + 1, 2.2, 6.2], [c[0] + .6, 1, 1], 42], [[c[0] - 3.2, 2.4, 4.2], [c[0] + .5, 1.1, 1.4], 44]]
    : amanecer ? [[[-2.8, 2.2, 5.4], [1.2, .4, -6], 46]]
    : [[[3.2, 2.6, 5.4], [0, .8, 0], 46], [[-3.6, 3.6, 4.6], [0, .2, -1], 50], [[.8, 1.6, 4.2], [0, 1.2, 1.2], 40], [[4.6, 5.5, 1.8], [0, -1, 0], 52]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .2) * .2, cp[1], cp[2]], cl, FOV(cf));
  if (ac === 'flotar' && !amanecer && lt < d) despues(() => { ctx.save(); ctx.globalAlpha = .9 * clamp(lt * 2); ctx.font = `900 ${HORIZ ? 40 : 46}px Inter`; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; const y = HORIZ ? H - 230 : H * .7; ctx.strokeText('← EARTH MOVES 7.7 KM/S', W / 2, y); ctx.fillStyle = '#9fdcff'; ctx.fillText('← EARTH MOVES 7.7 KM/S', W / 2, y); ctx.restore(); });
}
function sceneAurora(lt, d, t, line, i) {
  put(ORB, { hazel: false, bolt: false }); casco(true); extras(); const ac = line.accion || 'caer';
  orbBase(t, { tierraY: -33, giro: .03, noche: 1 }); orb.aurora.visible = true; orb.auMat.uniforms.t.value = t; orb.auMat.uniforms.k.value = clamp(lt * 1.5); orb.light.color.set('#7dffb0'); orb.light.intensity = 25; orb.light.position.set(-1, 2.5, -1.5);
  if (ac === 'mirar') { poseDummy(dummy, { t, yaw: -.5, mood: 'happy', mouth: 'o', look: [-.3, .5], nod: -.2, armL: .9, armR: 2.2 + Math.sin(t * 2) * .1, fwdR: .9, legL: .4, legR: .1 }); centrar([0, 1, 0], .15); }
  else { poseDummy(dummy, paracaidista(t, { mood: 'normal', mouth: 'o', look: [-.4, .5], yaw: .3 + Math.sin(t * .3) * .2 })); centrar([0, 1 - lt * .05, 0]); }
  const cams = [[[3.2, 1.8, 4.6], [-1, 2, -10], 50], [[-2.4, .6, 3.8], [0, 2.4, -12], 52], [[.4, 2.6, 2.6], [0, .6, 0], 46]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .15) * .3, cp[1], cp[2]], cl, FOV(cf));
}
function sceneReentrada(lt, d, t, line, i) {
  put(ORB, { hazel: false, bolt: false }); casco(true); extras(); const fase = line.fase || 'plasma', arde = line.accion === 'arder';
  orbBase(t, { tierraY: -31.5, giro: .06, sol: [80, 10, -150] });
  const pk = fase === 'inicio' ? clamp(lt / d) * .5 : clamp(.6 + lt * .4);
  orb.plasma.visible = true; orb.plasma.position.set(0, 1, 0); orb.plMat.uniforms.t.value = t; orb.plMat.uniforms.k.value = pk * (arde ? 1.4 : 1);
  orb.shell.scale.set(1.1, 1 + pk * .3, 1.5); orb.trail.scale.set(1, .4 + pk, 1); orb.trail.position.y = 1 + 4.5 * (.4 + pk);
  orb.light.color.set('#ff7a2a'); orb.light.intensity = pk * 30; orb.light.position.set(0, -.4, .5);
  orb.sparks.visible = true; const P = orb.sparks.geometry.attributes.position;
  for (let j = 0; j < P.count; j++) { const kk = (t * (1.2 + rnd(j)) + rnd(j + 1)) % 1, a = rnd(j + 2) * 6.28, r = .6 + kk * 1.8 * rnd(j + 3); P.setXYZ(j, Math.cos(a) * r, 1 + kk * 10, Math.sin(a) * r); }
  P.needsUpdate = true; orb.sparks.material.opacity = pk;
  const sh = Math.sin(t * 40) * .02 * pk;
  poseDummy(dummy, paracaidista(t, { mood: arde ? 'scared' : 'squint', mouth: arde ? 'wobbly' : 'o', glow: arde ? .5 + Math.sin(t * 9) * .15 : pk * .35, sweat: arde ? 1 : 0, look: [0, -.2] }));
  centrar([sh, 1 + sh, 0]);
  const cams = [[[2.0, -.2, 2.6], [0, 1.2, 0], 50], [[-2.4, 2.0, 2.8], [0, .6, 0], 50], [[0, -2.2, 2.2], [0, 1.2, 0], 52], [[4.2, 3.4, 4.6], [0, 1.4, 0], 46]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + sh * 10, cp[1], cp[2]], cl, FOV(cf));
  if (fase === 'plasma') despues(() => { const a = pk * .35; const gr = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .9); gr.addColorStop(0, 'rgba(255,120,40,0)'); gr.addColorStop(1, `rgba(255,90,20,${a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (line.texto.match(/radio/i)) { ctx.save(); ctx.globalAlpha = clamp(lt * 2); ctx.font = `900 ${HORIZ ? 54 : 60}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; const y = HORIZ ? 170 : 330, s = 'NO SIGNAL ✕';
      ctx.strokeText(s, W / 2, y); ctx.fillStyle = Math.sin(t * 8) > 0 ? '#ff5d5d' : '#fff'; ctx.fillText(s, W / 2, y); ctx.restore(); } });
  if (fase === 'plasma' && lt < .25) despues(() => { ctx.fillStyle = `rgba(255,200,140,${.5 * (1 - lt * 4)})`; ctx.fillRect(0, 0, W, H); });
}
function sceneMeteoros(lt, d, t, line, i) {
  put(ORB, { hazel: false, bolt: false }); casco(true); extras();
  orbBase(t, { tierraY: -32.5, giro: .03, noche: 1 }); orb.aurora.visible = true; orb.auMat.uniforms.t.value = t; orb.auMat.uniforms.k.value = .35; orb.light.color.set('#9fd8ff'); orb.light.intensity = 18; orb.light.position.set(1.5, 2.5, 2);
  const mirar = line.accion === 'mirar';
  poseDummy(dummy, paracaidista(t, { mood: mirar ? 'happy' : 'normal', mouth: 'o', look: [-.5, .7], nod: -.8, yaw: .4 })); centrar([0, 1, 0], mirar ? 1.1 : Math.PI / 2);
  // Short (vertical): la cámara mira a un punto justo encima de Dummy → él abajo y en el centro, la lluvia de meteoros
  // arriba; y los otros ángulos (otroAngulo giran alrededor de ese punto) ya no lo sacan del cuadro (029, 14-dic).
  const cams = HORIZ ? [[[2.6, .2, 3.8], [-.5, 2.8, -6], 54], [[-3.2, 1.6, 3.2], [0, 1.6, -4], 52]]
    : [[[1.3, .55, 3.9], [0, 1.75, 0], 50], [[-1.5, .8, 3.6], [0, 1.75, 0], 50]];
  const [cp, cl, cf] = pick(i, cams); camAt(cp, cl, FOV(cf));
  despues(() => { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 22; j++) { const per = 1.2 + rnd(j) * 1.8, kk = ((t + rnd(j + 1) * per) % per) / per; if (kk > .5) continue; const f = kk / .5;
      const x0 = W * (rnd(j + 2) * 1.2 - .1), y0 = H * (rnd(j + 3) * .55 - .05), L = (HORIZ ? 260 : 340) * (.5 + rnd(j + 4)), dx = -.55, dy = .85;
      const x = x0 + dx * f * L * 1.6, y = y0 + dy * f * L * 1.6, a = Math.sin(f * Math.PI);
      const gr = ctx.createLinearGradient(x, y, x - dx * L, y - dy * L); gr.addColorStop(0, `rgba(255,255,230,${a})`); gr.addColorStop(.15, `rgba(140,255,190,${a * .8})`); gr.addColorStop(1, 'rgba(120,200,255,0)');
      ctx.strokeStyle = gr; ctx.lineWidth = 3 + rnd(j + 5) * 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * L, y - dy * L); ctx.stroke(); }
    ctx.restore(); });
}

// =====================================================================================
// CIELO: caída libre con el cielo, el suelo y las nubes según la altura (km)
// =====================================================================================
const SKY = new THREE.Scene(); const sky = {};
const GN = 1600, groundGeo = new THREE.PlaneGeometry(GN, GN, 160, 160); groundGeo.rotateX(-Math.PI / 2);
const groundBase = Float32Array.from(groundGeo.attributes.position.array);
const cloudGeo = new THREE.PlaneGeometry(GN, GN, 80, 80); cloudGeo.rotateX(-Math.PI / 2); const cloudBase = Float32Array.from(cloudGeo.attributes.position.array);
{
  sky.mat = skyMat('#05060f', '#6fa8ff'); sky.dome = new THREE.Mesh(new THREE.SphereGeometry(380, 48, 24), sky.mat); sky.dome.onBeforeRender = () => { sky.dome.position.copy(cam.position); sky.dome.updateMatrixWorld(); }; SKY.add(sky.dome);
  SKY.fog = new THREE.Fog('#bcd8ff', 120, 380);
  sky.hemi = new THREE.HemisphereLight('#dfeeff', '#4a6a3a', 1.0); SKY.add(sky.hemi);
  sky.sun = new THREE.DirectionalLight('#fff3e2', 2.4); sky.sun.position.set(8, 12, -6); sky.sun.castShadow = true; sky.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sky.sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); SKY.add(sky.sun);
  const fill = new THREE.DirectionalLight('#9fc8ff', .8); fill.position.set(-4, -3, 6); SKY.add(fill);
  sky.groundMat = new THREE.MeshStandardMaterial({ map: regionTex, roughness: 1 });
  sky.ground = mesh(groundGeo, sky.groundMat, V(0, -40, 0), SKY, { cast: false, recv: false });
  sky.cloudMat = new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: .95, depthWrite: false, roughness: 1, side: THREE.DoubleSide });
  sky.clouds = mesh(cloudGeo, sky.cloudMat, V(0, -20, 0), SKY, { cast: false, recv: false });
  // nubes noctilucentes: banda azul eléctrica sobre el horizonte
  const ncT = canvasTex(2048, 256, (g, w, h) => { for (let i = 0; i < 160; i++) { const x = rnd(i) * w, y = h * (.3 + rnd(i + 1) * .5); g.strokeStyle = `rgba(150,220,255,${.15 + rnd(i + 2) * .35})`; g.lineWidth = 2 + rnd(i + 3) * 6;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y - 20, x + 120, y + 20, x + 200 + rnd(i) * 200, y - 10); g.stroke(); } const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(.3, 'rgba(0,0,0,0)'); f.addColorStop(.85, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, 0, w, h); });
  sky.nlc = mesh(new THREE.CylinderGeometry(260, 260, 60, 64, 1, true), new THREE.MeshBasicMaterial({ map: ncT, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), V(0, -12, 0), SKY, { cast: false });
  // aire que pasa (líneas de velocidad 3D)
  const n = 160, pos = new Float32Array(n * 6); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sky.wind = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })); sky.wind.frustumCulled = false; SKY.add(sky.wind);
  // cono de Mach
  sky.mach = mesh(new THREE.ConeGeometry(1.9, 4.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }), V(0, 0, 0), SKY, { cast: false, rot: [Math.PI, 0, 0] });
  sky.ring = mesh(new THREE.TorusGeometry(1, .06, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 }), V(0, 0, 0), SKY, { cast: false, rot: [Math.PI / 2, 0, 0] });
  sky.ice = snowPoints(260, .05, '#e8f8ff', SKY);
  // cápsula y globo estratosférico
  const cap = group(V(0, 0, 0), SKY); sky.cap = cap;
  mesh(new THREE.SphereGeometry(1.7, 32, 24), std('#e8ecf2', { r: .35, m: .3 }), V(0, 1.4, -1.4), cap, { scale: [1, 1.15, 1] });
  mesh(new THREE.BoxGeometry(1.1, 1.9, .3), std('#14161d', { r: .9 }), V(0, 1.35, .2), cap, { cast: false });
  const stripe = canvasTex(256, 64, (g, w, h) => { for (let x = -h; x < w; x += 48) { g.fillStyle = '#ffcc1f'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 24, h); g.lineTo(x + 24 + h, 0); g.lineTo(x + h, 0); g.fill(); } }, [1, 1]);
  mesh(new THREE.BoxGeometry(1.3, .08, .8), new THREE.MeshStandardMaterial({ color: '#2a2a30', map: stripe }), V(0, .02, .55), cap);
  mesh(new THREE.BoxGeometry(1.6, .3, 2.6), std('#c0c4cc', { m: .5 }), V(0, -.2, -1.2), cap);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.03, .03, 1.8, 6), std('#c0c4cc', { m: .6 }), V(s * .65, .95, .5), cap);
  const prof = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI; prof.push(new THREE.Vector2(Math.sin(a) * 26 * (1 - .55 * (1 - k / 24) ** 3), -Math.cos(a) * 30)); }
  mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshStandardMaterial({ color: '#f4f6ff', transparent: true, opacity: .55, roughness: .2, side: THREE.DoubleSide, depthWrite: false }), V(0, 62, -1.4), cap, { cast: false });
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; const p1 = V(Math.cos(a) * 1.2, 3.1, -1.4 + Math.sin(a) * 1.2), p2 = V(Math.cos(a) * 3, 33, -1.4 + Math.sin(a) * 3);
    const dd = p2.clone().sub(p1); const m = mesh(new THREE.CylinderGeometry(.015, .015, dd.length(), 4), INK, p1.clone().add(p2).multiplyScalar(.5), cap, { cast: false }); m.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize()); }
  // avión de pasajeros (escala real, 1 = 1 m)
  const av = group(V(0, 0, 0), SKY); sky.avion = av;
  const fusT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#f6f7fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4fa8'; g.fillRect(0, h * .62, w, h * .08); g.fillStyle = '#ffcc1f'; g.fillRect(0, h * .71, w, h * .03);
    g.fillStyle = '#1d2433'; for (let x = 60; x < w - 60; x += 18) g.fillRect(x, h * .45, 9, 14); g.fillStyle = '#a8b0bf'; g.fillRect(0, h * .9, w, h * .1); });
  fusT.rotation = Math.PI / 2; fusT.center.set(.5, .5);
  const fus = mesh(new THREE.CylinderGeometry(2, 2, 40, 32, 1, true), new THREE.MeshStandardMaterial({ map: fusT, roughness: .35, metalness: .2 }), V(0, 0, 0), av, { rot: [0, 0, Math.PI / 2] });
  fus.material.map.rotation = 0; // la textura va alrededor del cilindro (ventanas en una franja)
  mesh(new THREE.SphereGeometry(2, 32, 20), WHITEish(), V(20, 0, 0), av, { scale: [2.2, 1, 1] });
  mesh(new THREE.ConeGeometry(2, 9, 32), WHITEish(), V(-24.5, .6, 0), av, { rot: [0, 0, Math.PI / 2] });
  const wingM = std('#dfe3ea', { r: .4, m: .3 });
  for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(7, .35, 18), wingM, V(1, -.8, s * 10), av, { rot: [0, s * .35, 0] });
    mesh(new THREE.CylinderGeometry(.9, .8, 4, 20), std('#c9ced8', { m: .5 }), V(3, -1.7, s * 7), av, { rot: [0, 0, Math.PI / 2] });
    mesh(new THREE.BoxGeometry(3, .2, 6), wingM, V(-21, .8, s * 3.5), av, { rot: [0, s * .3, 0] }); }
  mesh(new THREE.BoxGeometry(5, 7, .3), std('#1f4fa8', { r: .4 }), V(-22, 4.2, 0), av, { rot: [0, 0, .35] });
  sky.trails = [-1, 1].map(s => mesh(new THREE.CylinderGeometry(.5, 2.2, 140, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false }), V(-71, -1.7, s * 7), av, { cast: false, rot: [0, 0, Math.PI / 2] }));
  // tormenta: torres de nubes oscuras, granizo y rayos
  sky.storm = group(V(0, 0, 0), SKY); sky.puffs = [];
  const pm = new THREE.SpriteMaterial({ map: puffTex, color: '#6a7080', transparent: true, depthWrite: false, fog: true });
  for (let k = 0; k < 90; k++) { const s = new THREE.Sprite(pm.clone()); const a = rnd(k) * 6.28, r = 5 + rnd(k + 1) * 26; s.userData = { a, r, y: rnd(k + 2) * 60 - 30, sz: 8 + rnd(k + 3) * 14 };
    s.scale.setScalar(s.userData.sz); s.raycast = () => {}; sky.storm.add(s); sky.puffs.push(s); }
  sky.hail = []; for (let k = 0; k < 40; k++) sky.hail.push(mesh(new THREE.IcosahedronGeometry(.06 + rnd(k) * .08, 1), std('#eef6ff', { r: .2, x: { transparent: true, opacity: .9 } }), V(0, 0, 0), sky.storm, { cast: false }));
  sky.boltMat = new THREE.MeshBasicMaterial({ color: '#e6f0ff', fog: false }); sky.bolt = null;
  sky.flash = new THREE.PointLight('#cfe0ff', 0, 60, 1.2); SKY.add(sky.flash);
}
function curvar(geo, base, R) { const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const x = base[j * 3], z = base[j * 3 + 2]; p.setY(j, -(x * x + z * z) / (2 * R)); } p.needsUpdate = true; geo.computeVertexNormals(); }
const CIELO = [ // alt (km), cénit, horizonte, densidad del aire (líneas de viento)
  [0, '#3f7fd6', '#e2f0ff', 1], [3, '#3a74cc', '#d8ebff', .95], [12, '#2a5cb8', '#b8d8ff', .7], [25, '#123a8a', '#8fbfff', .4], [40, '#050d2e', '#5f9cff', .15], [80, '#020309', '#3f7fe6', .03], [400, '#020309', '#2a58b0', 0]];
function cieloDe(alt) { let j = 1; while (j < CIELO.length - 1 && alt > CIELO[j][0]) j++; const [a0, t0, h0, d0] = CIELO[j - 1], [a1, t1, h1, d1] = CIELO[j], f = clamp((alt - a0) / (a1 - a0));
  return { top: new THREE.Color(t0).lerp(new THREE.Color(t1), f), hor: new THREE.Color(h0).lerp(new THREE.Color(h1), f), aire: lerp(d0, d1, f) }; }
const D = 40;
function skyBase(alt, t, o = {}) {
  const c = cieloDe(alt); sky.mat.uniforms.top.value.copy(c.top); sky.mat.uniforms.hor.value.copy(c.hor); sky.mat.uniforms.low.value.copy(c.hor).multiplyScalar(.85);
  sky.mat.uniforms.band.value = alt > 20 ? .12 : .3; SKY.fog.color.copy(c.hor); SKY.fog.near = alt > 5 ? 30 : 90; SKY.fog.far = alt > 5 ? 300 : 385;
  const R = clamp(D * 6371 / (Math.max(alt, .5) * 5), 700, 60000); curvar(groundGeo, groundBase, R);
  const reg = alt > 5; sky.groundMat.map = reg ? regionTex : fieldTex; sky.groundMat.needsUpdate = true;
  const tile = reg ? 400 : 1.6, rep = GN / (tile * D / Math.max(alt, .3)); sky.groundMat.map.repeat.set(rep, rep); sky.groundMat.map.offset.set(t * .004, t * .002);
  sky.ground.visible = true; sky.ground.position.y = -D; sky.hemi.intensity = 1; sky.sun.intensity = 2.4; sky.groundMat.color.set('#ffffff');
  const cAlt = 4; sky.clouds.visible = alt > cAlt + .4 && alt < 16; sky.mat.uniforms.sun.value.set(.5, .3, -.8).normalize(); if (sky.clouds.visible) { const y = -D * (alt - cAlt) / alt; sky.clouds.position.y = y; curvar(cloudGeo, cloudBase, R * .99);
    const cr = GN / (120 * Math.abs(y) / Math.max(alt - cAlt, .3)); sky.cloudMat.map.repeat.set(cr, cr); sky.cloudMat.opacity = .9; }
  if (alt <= cAlt && alt > 2.4) { sky.clouds.visible = true; sky.clouds.position.y = D * (cAlt - alt) / alt * .3 + 4; sky.cloudMat.map.repeat.set(8, 8); sky.cloudMat.opacity = .8; }
  sky.nlc.visible = false; sky.mach.visible = false; sky.ring.visible = false; sky.ice.visible = false; sky.cap.visible = false; sky.avion.visible = false; sky.storm.visible = false; sky.flash.intensity = 0;
  if (sky.bolt) sky.bolt.visible = false;
  // viento
  const P = sky.wind.geometry.attributes.position, spd = o.vel ?? 40, len = .4 + c.aire * 1.6;
  for (let j = 0; j < P.count / 2; j++) { const x = (rnd(j) - .5) * 9, z = (rnd(j + 1) - .5) * 9, y = ((rnd(j + 2) * 14 + t * spd * (.6 + rnd(j) * .6)) % 14) - 6;
    P.setXYZ(j * 2, x, y, z); P.setXYZ(j * 2 + 1, x, y + len, z); } P.needsUpdate = true; sky.wind.material.opacity = (o.vientoK ?? 1) * (.12 + c.aire * .5); sky.wind.visible = true;
  return c;
}
function altimetro(alt, extra) {
  despues(() => { const w = HORIZ ? 300 : 340, h = HORIZ ? 118 : 130, x = HORIZ ? 40 : W / 2 - w / 2, y = HORIZ ? 40 : 200;
    ctx.save(); ctx.fillStyle = 'rgba(14,16,28,.78)'; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#9fdcff'; ctx.font = `800 ${HORIZ ? 26 : 28}px Inter`; ctx.fillText('ALTITUDE', x + 24, y + 32);
    const s = alt >= 1 ? (alt >= 10 ? Math.round(alt) : alt.toFixed(1)) + ' KM' : Math.round(alt * 1000) + ' M';
    ctx.fillStyle = '#ffffff'; ctx.font = `900 ${HORIZ ? 54 : 60}px Inter`; ctx.fillText(s, x + 24, y + 80);
    if (extra) { ctx.fillStyle = extra[1]; ctx.font = `900 ${HORIZ ? 40 : 44}px Inter`; ctx.fillText(extra[0], x + w + 24, y + h / 2); }
    ctx.restore(); });
}
function sceneCaida(lt, d, t, line, i) {
  put(SKY, { hazel: false, bolt: false }); const ac = line.accion || 'caer', k = clamp(lt / d);
  const alt0 = line.alt ?? 30, alt = Math.max(.05, alt0 - (alt0 > 20 ? .9 : alt0 > 5 ? .35 : .12) * lt);
  casco(alt0 > 15); extras({ mochila: alt0 <= 15 });
  const c = skyBase(alt, t, { vel: ac === 'boom' ? 90 : 40 + (1 - alt / 90) * 40 });
  if (line.momento === 'nubesnoct') { sky.nlc.visible = true; sky.nlc.material.opacity = clamp(lt); sky.mat.uniforms.sun.value.set(.5, -.12, -.8).normalize(); sky.mat.uniforms.top.value.set('#03040e'); sky.mat.uniforms.hor.value.set('#1a2f6a'); sky.mat.uniforms.low.value.set('#0a1430');
    SKY.fog.color.set('#0e1a40'); sky.groundMat.color.set('#2a3550'); sky.hemi.intensity = .45; sky.sun.intensity = .5; }
  let o = paracaidista(t, { mood: 'normal', mouth: 'o' }), pitch = Math.PI / 2, centro = [0, 0, 0];
  if (ac === 'congelar') Object.assign(o, { mood: 'squint', mouth: 'wobbly', headRoll: Math.sin(t * 30) * .05, armL: 1.6, armR: 1.6, elL: 1.4, elR: 1.4, fwdL: .6, fwdR: .6 });
  if (ac === 'boom') Object.assign(o, { mood: 'scared', mouth: 'open', armL: 2.6, armR: 2.6, elL: .1, elR: .1, legL: 0, legR: 0, kneeL: .1, kneeR: .1, spread: .08 });
  if (ac === 'girar') { o = paracaidista(t, { mood: 'scared', mouth: 'wobbly', armL: 2.4, armR: 1.2, legL: -.6, legR: .2, kneeL: .3, kneeR: 1.2, look: [Math.sin(t * 7) * .6, .2] }); o.yaw = t * lerp(5, 9, k); o.roll = .35; }
  if (ac === 'buscar') { const kk = clamp((lt - .3) / 1.2); Object.assign(o, { mood: lt > 1.8 ? 'squint' : 'normal', mouth: lt > 1.8 ? 'flat' : 'o', armR: lerp(1.2, .9, kk), fwdR: lerp(-1.4, 1.6, kk), elR: lerp(1.6, .3, kk), nod: lerp(-.3, .5, kk), look: [.3, -.5] }); extras({ mochila: true, extintor: kk > .55 }); }
  poseDummy(dummy, o);
  if (ac === 'congelar') tinte('#bfe6ff', .3);
  centrar(centro, pitch + (ac === 'girar' ? .2 : Math.sin(t * 1.3) * .05));
  if (ac === 'congelar' || (alt0 > 60)) { sky.ice.visible = true; const P = sky.ice.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const a = rnd(j) * 6.28, r = .5 + rnd(j + 1) * 2;
    P.setXYZ(j, Math.cos(a) * r, ((rnd(j + 2) * 6 + t * 3) % 6) - 3, Math.sin(a) * r); } P.needsUpdate = true; }
  if (ac === 'boom') { sky.mach.visible = true; sky.mach.position.set(0, 1.7, 0); sky.mach.material.opacity = .18 + Math.sin(t * 30) * .05;
    const rk = (lt % 1.2) / 1.2; sky.ring.visible = true; sky.ring.position.set(0, -.3 + rk * 3, 0); sky.ring.scale.setScalar(.6 + rk * 3.4); sky.ring.material.opacity = .8 * (1 - rk);
    if (lt < .2) despues(() => { ctx.fillStyle = `rgba(255,255,255,${.7 * (1 - lt * 5)})`; ctx.fillRect(0, 0, W, H); }); }
  const shake = ac === 'girar' || ac === 'boom' ? .04 : .012, sx = Math.sin(t * 37) * shake, sy = Math.cos(t * 29) * shake;
  const cams = line.momento === 'nubesnoct' ? [[[2.6, .6, 3.6], [-.5, -.5, -2], 52], [[-2.6, .4, 3.2], [.5, -.4, -2], 52]] : ac === 'buscar' ? [[[2.2, 1.6, -1.2], [0, 0, -.2], 44], [[-1.6, 2.2, .4], [0, 0, 0], 44]]
    : ac === 'congelar' ? (HORIZ ? [[[.7, -1.6, 2.4], [0, 0, .5], 38], [[1.8, 1.2, 2.2], [0, -.2, .4], 40]] : [[[2.2, -1.4, 3.4], [0, -.1, .2], 46], [[-2.4, 1.0, 3.0], [0, -.3, .2], 46]])
    : [[[3.4, 2.4, 2.6], [0, -.8, 0], 48], [[1.2, -2.6, 2.2], [0, .2, .4], 46], [[-3.2, 1.4, -2.2], [0, -.4, 0], 48], [[0, 5.5, .6], [0, -2, 0], 52], [[.8, -1.4, 3.4], [0, -.1, .8], 42]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + sx, cp[1] + sy, cp[2]], cl, FOV(cf));
  if (ac === 'girar') { const ang = t * 6; cam.position.applyAxisAngle(V(0, 1, 0), ang * .15); cam.lookAt(...cl); }
  altimetro(alt, ac === 'boom' ? ['MACH 1', '#ffcc1f'] : ac === 'congelar' || alt0 >= 75 && alt0 <= 85 ? ['−90 °C', '#9fdcff'] : null);
  if (ac === 'congelar') despues(() => { const gr = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); gr.addColorStop(0, 'rgba(220,245,255,0)'); gr.addColorStop(1, `rgba(220,245,255,${.55 * clamp(lt)})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
  if (ac === 'girar') despues(() => { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 5; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.arc(W / 2, H / 2, H * (.32 + j * .06), t * 6 + j, t * 6 + j + .9); ctx.stroke(); } ctx.restore(); });
}
function sceneCapsula(lt, d, t, line, i) {
  put(SKY, { hazel: false, bolt: false }); const ac = line.accion || 'mirar';
  skyBase(39, t, { vel: 1, vientoK: .2 }); casco(true); extras();
  sky.cap.visible = true; sky.cap.position.set(0, -1.4, -.4);
  if (ac === 'asomar') { poseDummy(dummy, { t, pos: [0, -1.36, .55], yaw: 0, lean: .35 + Math.sin(t * 1.4) * .04, nod: .7, armL: .6, armR: .6, fwdL: .9, fwdR: .9, mood: 'scared', mouth: 'wobbly', look: [0, -.9] }); }
  else { poseDummy(dummy, { t, pos: [0, -1.36, .5], yaw: 0, nod: .25, armL: 1.25, armR: 1.25, elL: .3, elR: .3, mood: 'normal', mouth: 'o', look: [0, -.4] }); }
  const cams = ac === 'asomar' ? [[[1.6, -.4, 3.4], [0, -2.2, .4], 46], [[-2.4, 1.2, 4.2], [0, -2.6, 0], 50]]
    : [[[3.6, .4, 6.2], [0, -1.2, 0], 44], [[-2.8, -3.6, 5.6], [0, 1.8, -1], 56], [[.4, .6, 3], [0, -.6, .3], 40], [[5, -6, 9], [0, 8, -1.4], 58]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .2) * .2, cp[1], cp[2]], cl, FOV(cf));
  altimetro(39);
}
function sceneAvion(lt, d, t, line, i) {
  put(SKY, { hazel: false, bolt: line.accion === 'saludar' }); const ac = line.accion || 'pasar', k = clamp(lt / d);
  const alt = 11 - lt * .3; skyBase(alt, t, { vel: 45 }); casco(false); extras({ mochila: true });
  sky.avion.visible = true;
  let o = paracaidista(t, { mood: 'happy', mouth: 'open', look: [-.6, .2], yaw: .3 });
  if (ac === 'pasar') { sky.avion.position.set(HORIZ ? lerp(70, -60, k) : lerp(26, -34, k), HORIZ ? lerp(-12, -2, k) : lerp(-13, -8, k), -16); sky.avion.rotation.set(0, Math.PI, 0); o.mood = 'scared'; o.mouth = 'o'; }
  if (ac === 'saludar') { sky.avion.position.set(lerp(8, -4, k), -1.5 + lt * .3, -15); sky.avion.rotation.set(0, Math.PI, 0); Object.assign(o, { armR: 2.7 + Math.sin(t * 12) * .35, fwdR: .5, elR: .6, mood: 'happy', mouth: 'smile', headYaw: -.6, look: [-.8, .3] });
    poseBolt(bolt, { t, pos: [-1.8, 1.4, -.6], yaw: .7, pitch: .3, scared: true }); }
  if (ac === 'congelar') { sky.avion.position.set(-40 + lt * 3, -14, -60); sky.avion.rotation.set(0, Math.PI * .85, 0); Object.assign(o, { mood: 'squint', mouth: 'wobbly', armL: 1.6, armR: 1.6, elL: 1.3, elR: 1.3, fwdL: .6, fwdR: .6, headRoll: Math.sin(t * 30) * .05 }); }
  poseDummy(dummy, o); if (ac === 'congelar') tinte('#d8f2ff', clamp(lt / 2) * .6); centrar([0, 0, 0]);
  if (ac === 'congelar') { sky.ice.visible = true; const P = sky.ice.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const a = rnd(j) * 6.28, r = .5 + rnd(j + 1) * 2; P.setXYZ(j, Math.cos(a) * r, ((rnd(j + 2) * 6 + t * 3) % 6) - 3, Math.sin(a) * r); } P.needsUpdate = true; }
  const cams = ac === 'pasar' ? (HORIZ ? [[[4.5, 3.2, 6], [0, -3, -12], 52], [[-2.6, 1.4, 4.2], [4, -4, -16], 56]] : [[[1.2, 1.4, 4.4], [0, -.6, -1], 64], [[-1.3, 1.0, 4.2], [.2, -.7, -1.2], 64]])
    : ac === 'saludar' ? [[[2.2, .8, 4.4], [-.6, -.6, -6], 50], [[-3, 1.2, 3], [0, -.6, -8], 50]]
    : HORIZ ? [[[1.6, .4, 3], [-1, -.8, -10], 46], [[.6, -1.4, 2.2], [0, 0, .3], 40]] : [[[1.2, .6, 3.4], [-.2, -.3, -1], 48], [[.6, -1.2, 2.8], [0, 0, .3], 44]];
  const [cp, cl, cf] = pick(i, cams); camAt(cp, cl, FOV(cf));
  altimetro(alt, ac === 'congelar' ? ['−50 °C', '#9fdcff'] : null);
}
function rayo(seed, from, to) { const pts = [from.clone()]; const n = 14; for (let j = 1; j < n; j++) { const f = j / n; pts.push(from.clone().lerp(to, f).add(V((rnd(seed + j) - .5) * 3, 0, (rnd(seed + j + 50) - .5) * 3))); } pts.push(to.clone());
  if (sky.bolt) { sky.bolt.geometry.dispose(); SKY.remove(sky.bolt); }
  sky.bolt = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 60, .09, 5), sky.boltMat, V(0, 0, 0), SKY, { cast: false }); sky.bolt.userData.seed = seed; }
function sceneTormenta(lt, d, t, line, i) {
  put(SKY, { hazel: false, bolt: false }); const ac = line.accion || 'caer';
  const alt = 7 - lt * .25; skyBase(alt, t, { vel: ac === 'granizo' ? -30 : 55 }); casco(false); extras({ mochila: true });
  sky.ground.visible = false; sky.clouds.visible = false;
  sky.mat.uniforms.top.value.set('#2a2f3a'); sky.mat.uniforms.hor.value.set('#4b515e'); sky.mat.uniforms.low.value.set('#2f343e'); SKY.fog.color.set('#454b57'); SKY.fog.near = 4; SKY.fog.far = 70;
  sky.hemi.intensity = .55; sky.sun.intensity = .4; sky.wind.material.color.set('#bcd2ff');
  sky.storm.visible = true;
  sky.puffs.forEach((s, j) => { const u = s.userData; const yy = ((u.y + t * (ac === 'granizo' ? -6 : 9)) % 60 + 60) % 60 - 30; s.position.set(Math.cos(u.a + t * .03) * u.r, yy, Math.sin(u.a + t * .03) * u.r); s.material.color.set(j % 3 ? '#5f6676' : '#7a8090'); });
  sky.hail.forEach((h, j) => { h.visible = ac === 'granizo'; if (!h.visible) return; const a = rnd(j) * 6.28, r = .4 + rnd(j + 1) * 2.4; h.position.set(Math.cos(a) * r, ((rnd(j + 2) * 10 + t * 14) % 10) - 5, Math.sin(a) * r); });
  let o = paracaidista(t, { mood: 'scared', mouth: 'wobbly' }), pitch = Math.PI / 2;
  if (ac === 'granizo') { o.yaw = Math.sin(t * 2) * 1.2; o.roll = Math.sin(t * 3.1) * .6; pitch = Math.PI / 2 + Math.sin(t * 2.4) * .5; }
  // rayos
  const per = ac === 'rayo' ? 1.1 : 3.2, ph = (lt % per) / per, nRayo = Math.floor(lt / per);
  const golpe = ac === 'rayo' && ph < .16;
  if (ac === 'rayo' || ac === 'caer') { const seed = i * 31 + nRayo * 7, cerca = ac === 'rayo' && nRayo % 2 === 0;
    if (ph < .16) { if (!sky.bolt || sky.bolt.userData.seed !== seed) rayo(seed, V(cerca ? .6 : (rnd(seed) - .5) * 30, 30, cerca ? .2 : -20 - rnd(seed + 1) * 10), V(cerca ? 0 : (rnd(seed + 2) - .5) * 30, cerca ? .2 : -30, cerca ? 0 : -20));
      sky.bolt.visible = true; sky.flash.intensity = 120 * (1 - ph / .16); sky.flash.position.set(0, 4, cerca ? 2 : -10); } }
  poseDummy(dummy, { ...o, glow: golpe ? .9 : 0 }); centrar([0, 0, 0], pitch);
  if (golpe) despues(() => { ctx.fillStyle = `rgba(235,242,255,${.75 * (1 - ph / .16)})`; ctx.fillRect(0, 0, W, H); });
  const sh = golpe ? .06 : .015;
  const cams = [[[3, 1.2, 3.4], [0, -.5, 0], 50], [[-2.4, -1.8, 2.8], [0, .4, 0], 50], [[.6, 3.6, 2], [0, -1, 0], 50]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * 41) * sh, cp[1] + Math.cos(t * 33) * sh, cp[2]], cl, FOV(cf));
  if (line.texto.match(/thousand thunderstorms/i)) bigText('~2,000 STORMS RIGHT NOW', W / 2, HORIZ ? H - 250 : H * .72, HORIZ ? 60 : 64, '#ffcc1f', clamp(lt * 2));
  altimetro(alt);
}

// =====================================================================================
// SUELO: la red de Luke Aikins y el coche del Profesor (escala real, 1 = 1 m)
// =====================================================================================
const SUE = new THREE.Scene(); const sue = {};
const netGeo = new THREE.PlaneGeometry(30, 30, 40, 40); netGeo.rotateX(-Math.PI / 2); const netBase = Float32Array.from(netGeo.attributes.position.array);
{
  { const dm = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 16), skyMat('#3f7fd6', '#e2f0ff')); dm.onBeforeRender = () => { dm.position.copy(cam.position); dm.updateMatrixWorld(); }; SUE.add(dm); }
  SUE.fog = new THREE.Fog('#d8ebff', 150, 380);
  SUE.add(new THREE.HemisphereLight('#e8f2ff', '#5a7a3a', 1.1));
  const sun = new THREE.DirectionalLight('#fff3e2', 2.6); sun.position.set(30, 60, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); SUE.add(sun);
  const gt = canvasTex(1024, 1024, (g, w, h) => { noise(g, w, h, '#7fa456', 12000, .12, 3); }, [40, 40]);
  mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }), V(0, 0, 0), SUE, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const ft = new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 1 }); fieldTex.repeat.set(1, 1);
  mesh(new THREE.PlaneGeometry(900, 900), ft, V(0, .02, -480), SUE, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // red
  const nt = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#f4f4f8'; g.lineWidth = 3; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [6, 6]);
  sue.net = mesh(netGeo, new THREE.MeshStandardMaterial({ map: nt, transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .8 }), V(0, 5, 0), SUE, { cast: true });
  const pm = std('#c23b2b', { r: .5 });
  for (const [x, z] of [[-15, -15], [15, -15], [-15, 15], [15, 15], [0, -15], [0, 15], [-15, 0], [15, 0]]) mesh(new THREE.CylinderGeometry(.25, .3, 6, 10), pm, V(x, 3, z), SUE);
  for (const [a, b] of [[[-15, -15], [15, -15]], [[15, -15], [15, 15]], [[15, 15], [-15, 15]], [[-15, 15], [-15, -15]]]) { const p1 = V(a[0], 5.6, a[1]), p2 = V(b[0], 5.6, b[1]), dd = p2.clone().sub(p1);
    const m = mesh(new THREE.CylinderGeometry(.12, .12, dd.length(), 8), std('#3d4452'), p1.clone().add(p2).multiplyScalar(.5), SUE); m.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize()); }
  // coche del Profesor
  const car = group(V(21, 0, 6), SUE); sue.car = car; car.rotation.y = -.4;
  sue.carBody = group(V(0, 0, 0), car);
  mesh(new THREE.BoxGeometry(4.4, .9, 1.9), std('#d6303f', { r: .35, m: .3 }), V(0, .8, 0), sue.carBody);
  sue.roof = mesh(new THREE.BoxGeometry(2.4, .75, 1.7), std('#d6303f', { r: .35, m: .3 }), V(-.2, 1.6, 0), sue.carBody);
  mesh(new THREE.BoxGeometry(2.3, .6, 1.72), std('#9fd0f0', { r: .1, m: .4 }), V(-.2, 1.58, 0), sue.carBody, { scale: [1.02, 1, 1.01] });
  for (const [x, z] of [[1.4, 1], [-1.4, 1], [1.4, -1], [-1.4, -1]]) mesh(new THREE.CylinderGeometry(.42, .42, .3, 18), INK, V(x, .42, z), car, { rot: [Math.PI / 2, 0, 0] });
  sue.dots = snowPoints(80, .3, '#fff1a8', SUE);
}
function sceneSuelo(lt, d, t, line, i) {
  put(SUE, { hazel: true, bolt: true }); casco(false); extras({ mochila: true }); const fase = line.fase || 'red', k = clamp(lt / d);
  const P = netGeo.attributes.position; let sag = 0, impact = -1;
  poseHazel(hazel, { pos: [17.5, 0, 11], yaw: -.8, armR: 2.6 + Math.sin(t * 9) * .3, elR: .4, mood: 'excited', look: [.2, .8] });
  poseBolt(bolt, { t, pos: [14, 9 + Math.sin(t) * .3, 12], yaw: -.5, pitch: .5 });
  sue.carBody.scale.set(1, 1, 1); sue.roof.scale.set(1, 1, 1); sue.dots.visible = false;
  if (fase === 'red') { poseDummy(dummy, paracaidista(t, { s: 1 })); centrar([0, 400, 0]); dummy.root.visible = false;
    camAt([lerp(60, 44, k), lerp(70, 50, k), 70], [4, 0, 2], FOV(36)); bigText('30 M NET', W / 2, HORIZ ? 160 : 330, 80, '#fff', clamp(lt * 2)); }
  if (fase === 'caer' || fase === 'caer2') { const y = fase === 'caer' ? lerp(300, 170, k) : lerp(120, 35, k);
    poseDummy(dummy, paracaidista(t, { mood: 'scared', mouth: 'open', look: [0, .4], nod: -.3 })); centrar([.5, y, .4]);
    const cams = [[[1.4, y + 4.5, 3.6], [0, y - 40, -4], 56], [[3, y - 3, 3], [0, y + .6, 0], 46]];
    const [cp, cl, cf] = pick(i, cams); camAt(cp, cl, FOV(cf));
    altimetro(y / 1000); }
  if (fase === 'aterriza') {
    const tHit = .5, tTop = 1.4, tCar = 2.3; let pos, pitch = Math.PI / 2;
    if (lt < tHit) { const f = lt / tHit; pos = [0, lerp(30, 5.4, f), 0]; }
    else if (lt < tCar) { const f = (lt - tHit) / (tCar - tHit); const car = V(21, 2.5, 6); impact = lt - tHit;
      pos = [lerp(0, car.x, f), 5.4 + Math.sin(f * Math.PI) * 9 + lerp(0, car.y - 5.4, f), lerp(0, car.z, f)]; pitch = Math.PI / 2 + f * Math.PI * 2; }
    else { pos = null; }
    sag = lt < tHit ? 0 : Math.max(0, 2.2 * Math.exp(-(lt - tHit) * 3) * Math.cos((lt - tHit) * 9));
    if (pos) { poseDummy(dummy, paracaidista(t, { mood: 'scared', mouth: 'open' })); centrar([pos[0], pos[1] - (lt >= tHit && lt < tHit + .25 ? sag : 0), pos[2]], pitch); }
    else { const sq = Math.max(0, .5 - (lt - tCar) * .2); sue.roof.scale.set(1, 1 - .45 * clamp((lt - tCar) * 8), 1); sue.roof.position.y = 1.6 - .17 * clamp((lt - tCar) * 8);
      poseDummy(dummy, { t, pos: [21 - .2, 1.85, 6], yaw: -.4, mood: 'squint', mouth: 'wobbly', armL: 1.5, armR: 1.5, legL: 1.4, legR: 1.4, kneeL: -1.2, kneeR: -1.2, squash: sq, headRoll: Math.sin(t * 4) * .2 });
      poseHazel(hazel, { pos: [18, 0, 10], yaw: .2, armL: 2.8, armR: 2.8, elL: 2.4, elR: 2.4, mood: 'scared', look: [.8, .3] });
      sue.dots.visible = true; const Q = sue.dots.geometry.attributes.position; for (let j = 0; j < Q.count; j++) { const a = j / Q.count * 6.28 + t * 3; Q.setXYZ(j, 20.8 + Math.cos(a) * .5, 3.1 + Math.sin(t * 5 + j) * .05, 6 + Math.sin(a) * .5); } Q.needsUpdate = true; }
    const cams = [[[-3, 8, 21], [9, 4, 3], 48], [[30, 5, 20], [12, 4, 4], 44]];
    const [cp, cl, cf] = pick(i, cams); camAt(cp, cl, FOV(cf));
  }
  for (let j = 0; j < P.count; j++) { const x = netBase[j * 3], z = netBase[j * 3 + 2], r = Math.hypot(x, z) / 15; P.setY(j, -sag * Math.max(0, 1 - r * r)); }
  P.needsUpdate = true; netGeo.computeVertexNormals();
}

// =====================================================================================
// CAPAS: corte de la atmósfera (0-420 km) con Dummy en miniatura a su altura
// =====================================================================================
const CAP = new THREE.Scene(); const cap = {};
const AH = 12, AW = 22; const yDe = alt => Math.sqrt(Math.max(alt, 0) / 420) * AH; // escala raíz: cabe todo y se ve la parte baja
const LAY = [['TROPOSPHERE', 0, 12, '#5f9be6'], ['STRATOSPHERE', 12, 50, '#2f63b8'], ['MESOSPHERE', 50, 85, '#1b3a80'], ['THERMOSPHERE', 85, 420, '#0a1236']];
{
  CAP.background = new THREE.Color('#0b0d18');
  const T = canvasTex(Math.round(2048 * AW / AH), 2048, (g, w, h) => {
    const Y = a => h - yDe(a) / AH * h;
    for (const [n, a0, a1, c] of LAY) { const gr = g.createLinearGradient(0, Y(a0), 0, Y(a1)); gr.addColorStop(0, c); gr.addColorStop(1, new THREE.Color(c).multiplyScalar(.75).getStyle()); g.fillStyle = gr; g.fillRect(0, Y(a1), w, Y(a0) - Y(a1));
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, Y(a1) - 2, w, 4); }
    const lat = g.createLinearGradient(0, 0, w, 0); lat.addColorStop(0, 'rgba(11,13,24,1)'); lat.addColorStop(.33, 'rgba(11,13,24,0)'); lat.addColorStop(.8, 'rgba(11,13,24,0)'); lat.addColorStop(1, 'rgba(11,13,24,1)');
    g.fillStyle = 'rgba(190,120,255,.28)'; g.fillRect(0, Y(35), w, Y(15) - Y(35));
    for (let i = 0; i < 160; i++) circ(g, rnd(i) * w, rnd(i + 1) * Y(120), 1 + rnd(i + 2) * 2, 'rgba(255,255,255,.7)');
    const au = g.createLinearGradient(0, Y(300), 0, Y(100)); au.addColorStop(0, 'rgba(255,60,120,0)'); au.addColorStop(.5, 'rgba(255,80,140,.25)'); au.addColorStop(1, 'rgba(80,255,150,.45)'); g.fillStyle = au; g.fillRect(w * .5, Y(300), w * .18, Y(100) - Y(300));
    g.setLineDash([24, 16]); g.strokeStyle = '#ffcc1f'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, Y(100)); g.lineTo(w, Y(100)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#4f8a3c'; g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(w * .47, h - 20); g.lineTo(w * .5, Y(8.8)); g.lineTo(w * .53, h - 20); g.fill(); // Everest
    txt(g, 'TROPOSPHERE', w * .385, Y(6), 64, '#ffffff', 'left'); txt(g, 'STRATOSPHERE', w * .385, Y(42), 64, '#ffffff', 'left'); txt(g, 'MESOSPHERE', w * .385, Y(68), 64, '#ffffff', 'left'); txt(g, 'THERMOSPHERE', w * .385, Y(200), 72, '#ffffff', 'left');
    txt(g, 'OZONE', w * .62, Y(24), 48, '#e2c8ff', 'left'); txt(g, 'KÁRMÁN LINE', w * .62, Y(100) - 34, 48, '#ffcc1f', 'left');
    for (const a of [0, 10, 20, 30, 50, 80, 100, 200, 300, 400]) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(w * .7, Y(a) - 2, 90, 4); txt(g, a + ' KM', w * .7 + 100, Y(a), 34, 'rgba(255,255,255,.8)', 'left', 700); }
    g.fillStyle = '#e8e8ee'; g.fillRect(w * .46, Y(400) - 6, 90, 12); g.fillStyle = '#c9963a'; g.fillRect(w * .46 - 30, Y(400) - 20, 24, 40); g.fillRect(w * .46 + 96, Y(400) - 20, 24, 40); // ISS
    circ(g, w * .5, Y(39) - 30, 26, '#f4f6ff'); g.fillStyle = '#c0c4cc'; g.fillRect(w * .5 - 8, Y(39), 16, 14); // globo
    g.fillStyle = '#ffffff'; g.fillRect(w * .62, Y(11) - 5, 70, 10); g.fillRect(w * .62 + 25, Y(11) - 18, 12, 36); // avión
  });
  cap.panel = mesh(new THREE.PlaneGeometry(AW, AH), new THREE.MeshBasicMaterial({ map: T, toneMapped: false }), V(0, AH / 2, 0), CAP, { cast: false });
  CAP.add(new THREE.AmbientLight('#ffffff', 1.2)); const l = new THREE.DirectionalLight('#ffffff', 1.4); l.position.set(2, 4, 6); CAP.add(l);
  cap.hl = mesh(new THREE.PlaneGeometry(AW, 1), new THREE.MeshBasicMaterial({ color: '#ffcc1f', transparent: true, opacity: .2, depthWrite: false }), V(0, 0, .01), CAP, { cast: false });
}
function sceneCapas(lt, d, t, line, i) {
  put(CAP, { hazel: false, bolt: false }); casco((line.alt ?? 0) > 15); extras(); const ex = line.extra || '', alt = line.alt ?? 0, k = clamp(lt / d);
  const y = yDe(alt), s = .32;
  poseDummy(dummy, paracaidista(t, { s, mood: ex === 'resumen' ? 'happy' : 'scared', mouth: ex === 'resumen' ? 'smile' : 'o' }));
  centrar([AW * .06, y + .25, .4], ex === 'resumen' ? 0 : Math.PI / 2 * .85); if (ex === 'resumen') { dummy.root.rotation.x = 0; poseDummy(dummy, { t, s, pos: [AW * .06, .02, .3], thumb: true, armR: 2.6, elR: .3, mood: 'happy', mouth: 'smile' }); }
  cap.hl.visible = false;
  const band = { karman: [97, 103], mesosfera: [50, 85], ozono: [15, 35] }[line.resalta];
  if (band) { cap.hl.visible = true; const y0 = yDe(band[0]), y1 = yDe(band[1]); cap.hl.position.y = (y0 + y1) / 2; cap.hl.scale.y = Math.max(.08, y1 - y0); cap.hl.material.opacity = .18 + Math.sin(t * 5) * .1; }
  if (ex === 'resumen') camAt([0, AH / 2, HORIZ ? 13.4 : 19], [0, AH / 2, 0], FOV(48));
  else { const vh = 4.6, ly = clamp(y + .2, vh / 2 + .1, AH - vh / 2 - .1); camAt([Math.sin(t * .2) * .3 + AW * .06, ly + .3, vh / Math.tan(FOV(40) * Math.PI / 360) / 2 + .4], [AW * .06, ly, 0], FOV(40)); }
  const [dx, dy] = screen(dummy.hips);
  if (ex === 'orbita') despues(() => { ctx.save(); ctx.globalAlpha = clamp(lt * 2); ctx.strokeStyle = '#ffcc1f'; ctx.lineWidth = 10; const L = 260 * easeOut(clamp(lt));
    ctx.beginPath(); ctx.moveTo(dx + 80, dy); ctx.lineTo(dx + 80 + L, dy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(dx + 80 + L + 26, dy); ctx.lineTo(dx + 80 + L - 6, dy - 22); ctx.lineTo(dx + 80 + L - 6, dy + 22); ctx.fillStyle = '#ffcc1f'; ctx.fill(); ctx.restore();
    bigText('28,000 KM/H', clamp(dx + 210, 300, W - 300), dy - 90, 64, '#ffcc1f', clamp(lt * 2)); bigText('1 LAP = 90 MIN', clamp(dx + 210, 300, W - 300), dy + 90, 46, '#fff', clamp(lt * 2 - 1)); });
  if (ex === 'angulo') despues(() => { const paths = [['TOO STEEP: BURNS', '#ff5d5d', .9], ['JUST RIGHT', '#5dff9a', .35], ['TOO SHALLOW: BOUNCES', '#58e1ff', .08]];
    paths.forEach(([n, c, slope], j) => { const a = clamp(lt * 1.5 - j * .5); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(dx + 40, dy);
      const ex2 = dx + 40 + 520, ey2 = dy + slope * 420 - (j === 2 ? 140 : 0); ctx.quadraticCurveTo(dx + 300, dy + slope * 260, ex2, ey2); ctx.stroke(); ctx.restore(); bigText(n, clamp(ex2, 260, W - 260), ey2 + 40, 40, c, a); }); });
  if (ex === 'terminal') despues(() => { const cx = W * (HORIZ ? .72 : .5), cy = H * (HORIZ ? .55 : .62), r = HORIZ ? 170 : 200, v = Math.min(1, lt / (d * .6)), ang = Math.PI * (.75 + 1.5 * .55 * easeOut(v));
    ctx.save(); ctx.fillStyle = 'rgba(14,16,28,.85)'; ctx.beginPath(); ctx.arc(cx, cy, r + 20, 0, 7); ctx.fill(); ctx.lineWidth = 18; ctx.strokeStyle = '#2a3150'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * .75, Math.PI * 2.25); ctx.stroke();
    ctx.strokeStyle = v >= 1 ? '#5dff9a' : '#ffcc1f'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * .75, ang); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * r * .85, cy + Math.sin(ang) * r * .85); ctx.stroke(); ctx.restore();
    bigText(Math.round(200 * easeOut(v)) + ' KM/H', cx, cy + 70, 52, '#fff'); bigText(v >= 1 ? 'TERMINAL VELOCITY' : 'SPEEDING UP…', cx, cy - r - 60, 44, v >= 1 ? '#5dff9a' : '#ffcc1f'); });
  if (ex === 'resumen') despues(() => { LAY.forEach(([n, a0, a1], j) => { const tmp = new THREE.Object3D(); tmp.position.set(AW * .2, (yDe(a0) + yDe(a1)) / 2, .02); CAP.add(tmp); const [x, yy] = screen(tmp); CAP.remove(tmp);
    bigText('✓', x, yy, 70, '#5dff9a', clamp(lt * 2 - j * .6), 0, back(clamp(lt * 2 - j * .6))); }); });
  if (band && line.resalta === 'karman') bigText('SPACE STARTS HERE', W / 2, HORIZ ? 150 : 300, 64, '#ffcc1f', clamp(lt * 2));
}

// ---------- monitores del laboratorio ----------
Object.assign(MON, {
  iss(g, w, h, t) { circ(g, w / 2, h + 620, 820, '#2f74c2'); g.fillStyle = 'rgba(120,180,255,.35)'; g.fillRect(0, h - 210, w, 14);
    const x = w / 2 + Math.sin(t) * 20; g.fillStyle = '#c9963a'; g.fillRect(x - 230, 150, 120, 60); g.fillRect(x + 110, 150, 120, 60); g.fillStyle = '#e8e8ee'; g.fillRect(x - 110, 170, 220, 20); g.fillRect(x - 30, 140, 60, 80);
    txt(g, '400 KM', w / 2, 300, 84, '#ffcc1f'); txt(g, 'PARACHUTE: ✗', w / 2, 400, 48, '#ff5d5d'); },
  freno(g, w, h, t) { g.fillStyle = '#d6262b'; g.fillRect(380, 210, 70, 200); g.fillStyle = '#1d1b26'; g.fillRect(450, 225, 60, 20);
    for (let k = 0; k < 6; k++) circ(g, 540 + k * 50 + (t * 120 % 50), 235, 14 + k * 4, 'rgba(255,255,255,.6)'); txt(g, '← BRAKE', 300, 310, 60, '#ffcc1f'); txt(g, '28,000 KM/H → 0 ?', w / 2, 500, 50); },
  globo(g, w, h, t) { circ(g, w / 2, 190 + Math.sin(t * 2) * 8, 140, '#f4f6ff'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2 - 60, 320); g.lineTo(w / 2, 420); g.lineTo(w / 2 + 60, 320); g.stroke();
    g.fillStyle = '#c0c4cc'; g.fillRect(w / 2 - 25, 420, 50, 50); txt(g, '39 KM', 830, 200, 76, '#ffcc1f'); txt(g, 'PLAN B', 190, 200, 64, '#5dff9a'); },
});

// ---------- fotos «REAL PROOF» ----------
Object.assign(FOTOS, {
  aikins(g, w, h) { const gr = g.createLinearGradient(0, 40, 0, 700); gr.addColorStop(0, '#6f9a4a'); gr.addColorStop(1, '#8fb060'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(180, 200, 400, 400); g.strokeStyle = '#8a8f9c'; g.lineWidth = 2; for (let x = 180; x <= 580; x += 20) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 600); g.stroke(); g.beginPath(); g.moveTo(180, x + 20); g.lineTo(580, x + 20); g.stroke(); }
    for (const [x, y] of [[180, 200], [580, 200], [180, 600], [580, 600]]) circ(g, x, y, 12, '#c23b2b'); circ(g, 380, 330, 10, '#1d1b26'); g.strokeStyle = '#1d1b26'; g.lineWidth = 6; g.beginPath(); g.moveTo(360, 345); g.lineTo(400, 345); g.stroke();
    return ['Luke Aikins, 2016', '7,600 m · no parachute · 30 m net']; },
  baumgartner(g, w, h) { g.fillStyle = '#05060f'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, 1500, 900, w / 2, 1500, 1020); gr.addColorStop(0, '#2f74c2'); gr.addColorStop(.9, '#8fc8ff'); gr.addColorStop(1, 'rgba(10,20,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, 1500, 1020, 0, 7); g.fill();
    g.fillStyle = '#2a2a30'; g.fillRect(270, 470, 230, 22); g.fillStyle = '#e8e2d0'; g.beginPath(); g.ellipse(385, 380, 46, 84, 0, 0, 7); g.fill(); circ(g, 385, 280, 44, '#f0ece0'); circ(g, 385, 282, 30, '#c8a24a');
    return ['Felix Baumgartner, 2012', '39 km · 1,357 km/h · Mach 1.25']; },
  eustace(g, w, h) { g.fillStyle = '#0a1030'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 500, 0, 700); gr.addColorStop(0, '#5f9cff'); gr.addColorStop(1, '#cfe6ff'); g.fillStyle = gr; g.fillRect(0, 560, w, 160);
    circ(g, 384, 160, 110, '#f4f6ff'); g.strokeStyle = '#ccc'; g.lineWidth = 3; g.beginPath(); g.moveTo(384, 270); g.lineTo(384, 400); g.stroke(); circ(g, 384, 430, 28, '#f0f0f0'); g.fillStyle = '#e8e8e8'; g.fillRect(366, 455, 36, 70);
    return ['Alan Eustace, 2014', '41.4 km · still the highest jump']; },
  iss(g, w, h) { g.fillStyle = '#03040c'; g.fillRect(0, 0, w, h); circ(g, w / 2, 1300, 800, '#2f74c2'); g.fillStyle = 'rgba(140,200,255,.4)'; g.fillRect(0, 498, w, 8);
    g.fillStyle = '#c9963a'; g.fillRect(140, 230, 160, 80); g.fillRect(470, 230, 160, 80); g.fillStyle = '#e8e8ee'; g.fillRect(300, 260, 170, 20); g.fillRect(350, 220, 70, 100);
    return ['International Space Station', '400 km · falling sideways at 7.7 km/s']; },
});

registrar({
  SCENES: { lab: sceneLab, orbita: sceneOrbita, capas: sceneCapas, aurora: sceneAurora, reentrada: sceneReentrada, meteoros: sceneMeteoros,
    caida: sceneCaida, capsula: sceneCapsula, avion: sceneAvion, tormenta: sceneTormenta, suelo: sceneSuelo, estudio: sceneEstudio },
  reset: () => { casco(false); extras(); },
});
