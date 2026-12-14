// Episodio 008 — "Dropping a Crash Test Dummy Into a Volcano" (largo, 16:9) — 7 mitos de volcanes
// Escenas: lab, crater (lago de lava: colgar, caer, asomar, arder, traje), lava (de cerca: flotar, arder, color, tocar),
//          erupcion (dia | noche + extra rayo | gas), piroclastico (mirar, huir), flujo (mirar, caminar, arbol, correr),
//          ceniza (caer, mirar), pomez (flotar, balsa), mar (mirar, toser, pisar), estudio.
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, TX, INK, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, cam, screen, snowPoints, registrar, pick, HORIZ, walk } from '../nucleo.js';
import { sceneLab, sceneEstudio, FOTOS, MON, txt, circ, casco, OCEANO, updOcean } from '../entornos.js';

const FOV = f => HORIZ ? f : f * 1.35;
const puffTex = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
function nube(n, col, parent, op = .9) { const a = []; for (let k = 0; k < n; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: op, depthWrite: false })); s.raycast = () => {}; parent.add(s); a.push(s); } return a; }
function tinte(col, k) { dummy.glowMats[0].color.lerp(new THREE.Color(col), k); dummy.glowMats[1].color.lerp(new THREE.Color(col), k * .8); }
const skyMat = (top, hor) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(hor) } },
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(normalize(p).y * 2.2, 0., 1.); gl_FragColor = vec4(mix(hor, top, h), 1.); }' });
function cielo(sc, top, hor) { const m = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 16), skyMat(top, hor)); m.onBeforeRender = () => { m.position.copy(cam.position); m.updateMatrixWorld(); }; sc.add(m); return m; }

// ---------- LAVA (shader procedural: costra negra con grietas que brillan) ----------
const lavas = [];
function lavaMat(o = {}) {
  const m = new THREE.ShaderMaterial({ side: o.side ?? THREE.FrontSide, transparent: !!o.alpha,
    uniforms: { t: { value: 0 }, costra: { value: o.costra ?? .7 }, sc: { value: o.sc ?? 3 }, vel: { value: new THREE.Vector2(...(o.vel || [0, .04])) }, brillo: { value: o.brillo ?? 1 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t; uniform float costra; uniform float sc; uniform vec2 vel; uniform float brillo; varying vec2 u;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int k = 0; k < 5; k++){ s += a * n(p); p *= 2.03; a *= .5; } return s; }
      void main(){ vec2 p = u * sc + vel * t; float c = abs(fbm(p) - .5); float c2 = fbm(p * 2.3 + 7. - vel * t * .6);
        float grieta = smoothstep(.06, .0, c); vec3 hot = mix(vec3(1., .32, .03), vec3(1., .85, .3), c2); vec3 crust = mix(vec3(.05, .04, .04), vec3(.18, .1, .08), c2);
        float k = costra * smoothstep(.0, .09, c); vec3 col = mix(hot * (1.3 + .4 * sin(t * 2. + c2 * 9.)), crust, k) + hot * grieta * .6;
        gl_FragColor = vec4(col * brillo, 1.); }` });
  lavas.push(m); return m;
}
function lavaT(t) { lavas.forEach(m => m.uniforms.t.value = t); }

// =====================================================================================
// CRÁTER con lago de lava
// =====================================================================================
const CRA = new THREE.Scene(); const cra = {};
{
  CRA.background = new THREE.Color('#2a1a14'); CRA.fog = new THREE.Fog('#3a2218', 18, 70);
  cielo(CRA, '#3a2a30', '#8a4a2a');
  CRA.add(new THREE.HemisphereLight('#d8c0b0', '#ff5a20', .9));
  cra.heat = new THREE.PointLight('#ff6a1a', 40, 40, 1.4); cra.heat.position.set(0, 1.5, 0); CRA.add(cra.heat);
  const sun = new THREE.DirectionalLight('#ffe6c8', .9); sun.position.set(-6, 20, 8); CRA.add(sun);
  cra.lago = mesh(new THREE.CircleGeometry(16, 64), lavaMat({ costra: .75, sc: 5, vel: [.03, .05] }), V(0, 0, 0), CRA, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const rock = new THREE.MeshStandardMaterial({ map: TX.rock, color: '#5a4038', roughness: 1, side: THREE.DoubleSide });
  const prof = [[15.8, -.5], [16.5, 2], [17.5, 6], [19, 11], [22, 16], [28, 19]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 64), rock, V(0, 0, 0), CRA, { cast: false });
  cra.repisa = group(V(0, 0, 0), CRA); // repisa de roca en la pared (el borde desde el que se asoma)
  mesh(new THREE.BoxGeometry(5, 1, 4), new THREE.MeshStandardMaterial({ map: TX.rock, color: '#4a3530', roughness: 1 }), V(0, 5.5, -14.2), cra.repisa);
  cra.humo = nube(40, '#8a7a70', CRA, .5);
  cra.chispas = snowPoints(500, .05, '#ffb35a', CRA); cra.chispas.material.blending = THREE.AdditiveBlending;
  cra.salpica = snowPoints(160, .14, '#ffb030', CRA); cra.salpica.material.blending = THREE.AdditiveBlending;
  cra.cuerda = mesh(new THREE.CylinderGeometry(.025, .025, 1, 8), std('#c8a26a', { r: .9 }), V(0, 0, 0), CRA, { cast: false });
  cra.cuerdaHumo = nube(10, '#cfcfcf', CRA, .55);
  // científico con traje plateado
  const traje = group(V(0, 0, 0), CRA); cra.traje = traje; const ag = new THREE.MeshStandardMaterial({ color: '#e8ecf0', metalness: .35, roughness: .3, emissive: '#3a3c40' });
  mesh(new THREE.CapsuleGeometry(.3, .8, 8, 16), ag, V(0, 1.05, 0), traje); mesh(new THREE.SphereGeometry(.28, 20, 16), ag, V(0, 1.85, 0), traje);
  mesh(new THREE.BoxGeometry(.32, .16, .05), std('#c9a43a', { m: 1, r: .15 }), V(0, 1.87, .26), traje);
  for (const s of [-1, 1]) { mesh(new THREE.CapsuleGeometry(.1, .55, 6, 10), ag, V(s * .4, 1.15, .05), traje, { rot: [0, 0, s * .2] }); mesh(new THREE.CapsuleGeometry(.12, .5, 6, 10), ag, V(s * .14, .35, 0), traje); }
  mesh(new THREE.CylinderGeometry(.03, .03, 2, 8), std('#888', { m: .8 }), V(.55, 1, .4), traje, { rot: [.9, 0, 0] });
}
function humoSube(arr, x0, y0, z0, t, alto = 14, ancho = 6, tam = 5) { arr.forEach((s, j) => { const k = (t * .08 + rnd(j)) % 1; s.position.set(x0 + (rnd(j + 1) - .5) * ancho * (1 + k), y0 + k * alto, z0 + (rnd(j + 2) - .5) * ancho * (1 + k)); s.scale.setScalar(tam * (.5 + k)); s.material.opacity = .55 * Math.sin(k * Math.PI); }); }
function chispas(P, t, cx, cz, r, alto = 6) { const a = P.geometry.attributes.position; for (let j = 0; j < a.count; j++) { const k = (t * (.15 + rnd(j) * .2) + rnd(j + 1)) % 1; a.setXYZ(j, cx + (rnd(j + 2) - .5) * r, k * alto, cz + (rnd(j + 3) - .5) * r); } a.needsUpdate = true; }
function sentado(t, o = {}) { return Object.assign({ t, legL: 1.45, legR: 1.35, kneeL: -.15, kneeR: -.2, armL: .5, armR: .5, fwdL: -.3, fwdR: -.3, elL: .2, elR: .2, mood: 'scared', mouth: 'wobbly', sweat: 1 }, o); }
function sceneCrater(lt, d, t, line, i) {
  put(CRA, { hazel: false }); casco(false); lavaT(t); const ac = line.accion || 'colgar', k = clamp(lt / d);
  cra.traje.visible = ac === 'traje'; cra.repisa.visible = true; cra.salpica.visible = false; cra.cuerda.visible = false; cra.cuerdaHumo.forEach(s => s.visible = false);
  humoSube(cra.humo, 0, 1, -2, t, 18, 14, 9); chispas(cra.chispas, t, 0, 0, 22, 8); cra.chispas.material.size = .05;
  cra.heat.intensity = 40 + Math.sin(t * 3) * 6;
  let cams;
  if (ac === 'colgar' || ac === 'caer') {
    const rompe = ac === 'caer' ? .6 : 99, cae = clamp((lt - rompe) / .7), y = ac === 'caer' ? lerp(4, -.2, cae * cae) : 4 + Math.sin(t * .9) * .1;
    const sw = Math.sin(t * 1.3) * .08 * (1 - cae);
    poseDummy(dummy, { t, pos: [0, y, 0], roll: sw, yaw: Math.sin(t * .4) * .3, armL: lerp(2.95, 2.4, cae), armR: lerp(2.95, 2.4, cae), elL: .05, elR: .05, legL: Math.sin(t * 2) * .2 + cae * .4, legR: -Math.sin(t * 2) * .2 + cae * .4, kneeL: .3, kneeR: .2,
      mood: 'scared', mouth: lt > 1 ? 'wobbly' : 'o', look: [0, -.8], nod: .35, sweat: 1, glow: .1 });
    dummy.root.updateWorldMatrix(true, true); const hnd = new THREE.Vector3(); dummy.armR.hand.getWorldPosition(hnd); hnd.x = (hnd.x + (() => { const h2 = new THREE.Vector3(); dummy.armL.hand.getWorldPosition(h2); return h2.x; })()) / 2;
    const top = 40, bot = lt < rompe ? hnd.y : lerp(hnd.y, top, clamp((lt - rompe) * 1.5));
    cra.cuerda.visible = true; cra.cuerda.scale.set(1, Math.max(.01, top - bot), 1); cra.cuerda.position.set(hnd.x, (top + bot) / 2, hnd.z);
    cra.cuerdaHumo.forEach((s, j) => { s.visible = true; const kk = (t * .5 + rnd(j)) % 1; s.position.set(hnd.x + (rnd(j + 4) - .5) * .4, hnd.y + 1.4 + kk * 2.5, hnd.z); s.scale.setScalar(.4 + kk * 1.4); s.material.opacity = .5 * (1 - kk); });
    if (ac === 'caer' && lt > rompe + .7) { cra.salpica.visible = true; const P = cra.salpica.geometry.attributes.position, e = lt - rompe - .7;
      for (let j = 0; j < P.count; j++) { const a = rnd(j) * 6.28, v = 1 + rnd(j + 1) * 3; P.setXYZ(j, Math.cos(a) * v * e, Math.max(0, .2 + v * 2 * e - 4.9 * e * e), Math.sin(a) * v * e); } P.needsUpdate = true; }
    if (ac === 'caer' && lt > rompe + .7) poseDummy(dummy, sentado(t, { pos: [0, -.82, 0], yaw: .3, mood: 'scared', mouth: 'o', glow: .2 }));
    poseBolt(bolt, { t, pos: [1.6, 5.6 + Math.sin(t) * .15, .8], yaw: -.6, pitch: .4, scared: true });
    cams = ac === 'caer' ? [[[4.5, 6, 6.5], [0, 1.6, 0], 50], [[-5, 1.2, 6], [0, 2.4, 0], 50]] : [[[3.6, 3.4, 5.8], [0, 4.9, 0], 50], [[-3.6, 6.5, 4.6], [0, 4.2, 0], 50], [[1.4, 4.8, 3.2], [0, 4.9, 0], 42]];
  } else {
    const ar = ac === 'arder', y0 = 6;
    poseDummy(dummy, { t, pos: [0, y0, -13.4], yaw: 0, nod: .55, lean: .15, armL: ar ? 2.4 : .5, armR: ar ? 2.4 : .5, fwdL: .5, fwdR: .5, mood: 'scared', mouth: ar ? 'wobbly' : 'o', look: [0, -.8],
      sweat: 1, glow: ar ? .35 + k * .3 + Math.sin(t * 7) * .05 : .15, squash: ar ? k * .18 : 0, headRoll: ar ? Math.sin(t * 2) * .15 : 0 });
    if (ac === 'traje') { cra.traje.position.set(1.4, y0, -13.4); cra.traje.rotation.y = -.3; }
    poseBolt(bolt, { t, pos: [-1.6, y0 + 2.2, -13], yaw: .5, pitch: .3, scared: ar, fog: ar ? .4 : 0 });
    cams = ac === 'traje' ? [[[.6, y0 + 1.5, -9.4], [.7, y0 + 1, -13.4], 44]] : [[[5.4, y0 + 2.2, -9.4], [0, y0 - .2, -12.4], 52], [[-1.4, y0 + 2.6, -16.4], [0, 0, -4], 50], [[3.2, y0 + .9, -9.6], [0, y0 + .5, -13], 46]];
  }
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .2) * .2, cp[1], cp[2]], cl, FOV(cf));
  despues(() => { const gr = ctx.createLinearGradient(0, H, 0, H * .4); gr.addColorStop(0, 'rgba(255,90,20,.22)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
}
function sceneLava(lt, d, t, line, i) { // de cerca sobre la superficie
  put(CRA, { hazel: false, bolt: false }); casco(false); lavaT(t); const ac = line.accion || 'flotar', k = clamp(lt / d);
  cra.traje.visible = false; cra.cuerda.visible = false; cra.salpica.visible = false; cra.cuerdaHumo.forEach(s => s.visible = false);
  const dx = lt * .12; humoSube(cra.humo, dx - 2, .2, -4, t, 6, 4, 2.5); chispas(cra.chispas, t, dx, 0, 5, 3); cra.chispas.material.size = .025;
  const ar = ac === 'arder';
  const o = sentado(t, { pos: [dx, -.84, 0], yaw: .4 + Math.sin(t * .3) * .1, glow: ar ? .45 + k * .3 : .2, mood: ar ? 'scared' : 'squint', mouth: ar ? 'wobbly' : 'flat', look: [0, -.4] });
  if (ac === 'tocar') Object.assign(o, { armR: .9, fwdR: 1.3, elR: .5, nod: .5, look: [.3, -.9], mood: lt > 1.4 ? 'scared' : 'normal', mouth: lt > 1.4 ? 'open' : 'o', glow: .2 });
  if (ac === 'color') Object.assign(o, { mood: 'normal', mouth: 'o', look: [-.5, -.6], nod: .3 });
  poseDummy(dummy, o);
  const cams = [[[2.2, .9, 2.8], [dx, .1, 0], 46], [[-1.8, .5, 2.4], [dx, .2, 0], 44], [[1.2, 1.8, 2.6], [dx, -.1, 0], 46], [[3.5, .35, -1], [dx, .3, 0], 44]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + dx, cp[1], cp[2]], cl, FOV(cf));
  if (ac === 'tocar' && lt > 1.2) { const [hx, hy] = screen(dummy.armR.hand); bigText('TSSS!', hx, hy - 90, 64, '#fff', clamp((lt - 1.2) * 4)); }
  if (ac === 'color') despues(() => { const x = HORIZ ? W - 230 : W / 2 - 60, y0 = HORIZ ? 200 : 380, hh = HORIZ ? 600 : 800, a = clamp(lt * 2);
    ctx.save(); ctx.globalAlpha = a; const gr = ctx.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.2, '#ffd23a'); gr.addColorStop(.45, '#ff8a1a'); gr.addColorStop(.7, '#e0301a'); gr.addColorStop(1, '#5a0a08');
    ctx.fillStyle = 'rgba(14,16,28,.8)'; ctx.fillRect(x - 14, y0 - 14, 120 + 28, hh + 28); ctx.fillStyle = gr; ctx.fillRect(x, y0, 120, hh); ctx.restore();
    [['1,200 °C', 0], ['1,000 °C', .4], ['800 °C', .7], ['600 °C', 1]].forEach(([s, f], j) => bigText(s, x - (HORIZ ? 120 : -260), y0 + hh * f, 40, '#fff', a * clamp(lt * 2 - j * .3))); });
  despues(() => { const gr = ctx.createLinearGradient(0, H, 0, H * .3); gr.addColorStop(0, 'rgba(255,90,20,.25)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
}

// =====================================================================================
// EXTERIOR: el volcán, la nube piroclástica, la colada lenta y la ceniza
// =====================================================================================
const OUT = new THREE.Scene(); const out = {};
const VX = 0, VZ = -150; // el volcán
{
  out.sky = cielo(OUT, '#4f8fd8', '#e2ecf4'); OUT.fog = new THREE.Fog('#c8d4dc', 60, 360);
  out.hemi = new THREE.HemisphereLight('#e8f0ff', '#5a4a3a', 1); OUT.add(out.hemi);
  out.sun = new THREE.DirectionalLight('#fff0dc', 2.2); out.sun.position.set(40, 60, 30); out.sun.castShadow = true; out.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(out.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 }); OUT.add(out.sun);
  out.groundT = canvasTex(1024, 1024, (g, w, h) => { noise(g, w, h, '#6a5a48', 14000, .14, 3); for (let i = 0; i < 300; i++) circ(g, rnd(i) * w, rnd(i + 1) * h, 4 + rnd(i + 2) * 18, `rgba(${rnd(i) > .5 ? '90,120,60' : '40,34,30'},.35)`); }, [60, 60]);
  out.groundM = new THREE.MeshStandardMaterial({ map: out.groundT, roughness: 1 });
  mesh(new THREE.PlaneGeometry(1200, 1200), out.groundM, V(0, 0, 0), OUT, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // volcán
  const pr = []; for (let k = 0; k <= 30; k++) { const f = k / 30; pr.push(new THREE.Vector2(lerp(95, 9, f) + (f > .95 ? (f - .95) * 40 : 0), 55 * (1 - (1 - f) ** 1.6))); } pr.push(new THREE.Vector2(6, 50));
  out.vol = mesh(new THREE.LatheGeometry(pr, 96), new THREE.MeshStandardMaterial({ map: TX.rock, color: '#5a4a44', roughness: 1 }), V(VX, 0, VZ), OUT, { cast: false });
  out.cumbre = mesh(new THREE.CircleGeometry(8.5, 32), lavaMat({ costra: .2, sc: 2 }), V(VX, 54.6, VZ), OUT, { rot: [-Math.PI / 2, 0, 0], cast: false });
  out.rios = []; for (let r = 0; r < 4; r++) { const a0 = -.5 + r * .45, pts = []; for (let k = 0; k <= 20; k++) { const f = k / 20, rad = lerp(9, 70, f), a = a0 + Math.sin(f * 5 + r) * .08, y = 55 * (1 - (1 - (1 - (rad - 9) / 86)) ** 1.6);
      pts.push(V(VX + Math.sin(a) * rad, y + .4, VZ + Math.cos(a) * rad)); }
    out.rios.push(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 1.2 + r * .2, 6), lavaMat({ costra: .35, sc: 1, vel: [-.3, 0] }), V(0, 0, 0), OUT, { cast: false })); }
  out.glow = new THREE.PointLight('#ff6a1a', 0, 200, 1.2); out.glow.position.set(VX, 62, VZ); OUT.add(out.glow);
  out.fuente = snowPoints(900, .9, '#ffb030', OUT); out.fuente.material.blending = THREE.AdditiveBlending;
  out.pluma = nube(70, '#6a6460', OUT, .9);
  out.rayoM = new THREE.MeshBasicMaterial({ color: '#e6eeff', fog: false }); out.rayos = [];
  out.gas = mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshBasicMaterial({ color: '#b8ff9a', transparent: true, opacity: .25, depthWrite: false }), V(-6, .3, -10), OUT, { rot: [-Math.PI / 2, 0, 0], cast: false });
  out.hondo = mesh(new THREE.CircleGeometry(14, 48), std('#4a3c30', { r: 1 }), V(-6, .05, -10), OUT, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // nube piroclástica
  out.piro = group(V(0, 0, 0), OUT); out.piroP = nube(160, '#7a7068', out.piro, 1); out.piroP.forEach(s => s.material.fog = false);
  // colada lenta + árboles (en x = 200)
  out.colada = mesh(new THREE.PlaneGeometry(40, 60, 1, 1), lavaMat({ costra: .8, sc: 4, vel: [0, -.02] }), V(200, .15, 0), OUT, { rot: [-Math.PI / 2, 0, 0], cast: false });
  out.frente = []; for (let k = 0; k < 40; k++) out.frente.push(mesh(new THREE.DodecahedronGeometry(.5 + rnd(k) * .6, 0), std('#1a1412', { r: 1 }), V(0, 0, 0), OUT));
  out.arboles = []; const hoja = std('#3f7a35', { r: .9 }), tronco = std('#5a3a20', { r: .9 });
  for (let k = 0; k < 26; k++) { const g = group(V(180 + rnd(k) * 40, 0, 4 + rnd(k + 1) * 40), OUT); mesh(new THREE.CylinderGeometry(.18, .25, 2, 8), tronco, V(0, 1, 0), g); mesh(new THREE.ConeGeometry(1.4, 4, 10), hoja, V(0, 3.8, 0), g); out.arboles.push(g); }
  out.llamas = nube(30, '#ff8a2a', OUT, .9); out.llamas.forEach(s => s.material.blending = THREE.AdditiveBlending);
  out.ceniza = snowPoints(2500, .06, '#cfcac2', OUT);
  out.cenizaSuelo = mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => noise(g, w, h, '#a9a49b', 6000, .12, 2), [40, 40]), roughness: 1 }), V(0, .03, 0), OUT, { rot: [-Math.PI / 2, 0, 0], cast: false });
}
function rayoEn(seed, a, b) { const pts = [a.clone()]; for (let j = 1; j < 12; j++) pts.push(a.clone().lerp(b, j / 12).add(V((rnd(seed + j) - .5) * 6, 0, (rnd(seed + j + 9) - .5) * 6))); pts.push(b.clone());
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 40, .35, 5), out.rayoM, V(0, 0, 0), OUT, { cast: false }); }
function outBase(t, { noche = 0, gris = 0 } = {}) {
  const top = new THREE.Color('#4f8fd8').lerp(new THREE.Color('#05060f'), noche).lerp(new THREE.Color('#6a6662'), gris), hor = new THREE.Color('#e2ecf4').lerp(new THREE.Color('#2a1a24'), noche).lerp(new THREE.Color('#8a8580'), gris);
  out.sky.material.uniforms.top.value.copy(top); out.sky.material.uniforms.hor.value.copy(hor); OUT.fog.color.copy(hor); OUT.fog.near = gris ? 8 : 60; OUT.fog.far = gris ? 120 : 360;
  out.hemi.intensity = 1 - noche * .8 + gris * .2; out.sun.intensity = 2.2 * (1 - noche * .95) * (1 - gris * .6); out.groundM.color.set(gris ? '#9a958e' : '#ffffff');
  out.glow.intensity = 400 + noche * 1500; lavaT(t); lavas.forEach(m => m.uniforms.brillo.value = 1);
  out.rayos.forEach(r => { r.geometry.dispose(); OUT.remove(r); }); out.rayos = [];
  out.piro.visible = false; out.cenizaSuelo.visible = !!gris; out.gas.visible = false; out.hondo.visible = false; out.ceniza.visible = false; out.llamas.forEach(s => s.visible = false);
  // fuente de lava en la cumbre
  const P = out.fuente.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const k = (t * .5 + rnd(j)) % 1, a = rnd(j + 1) * 6.28, v = 6 + rnd(j + 2) * 10, e = k * 2.4;
    P.setXYZ(j, VX + Math.cos(a) * rnd(j + 3) * 6 * e, 55 + v * e - 4.9 * e * e, VZ + Math.sin(a) * rnd(j + 3) * 6 * e); } P.needsUpdate = true;
  out.pluma.forEach((s, j) => { const k = (t * .02 + rnd(j)) % 1; s.position.set(VX + (rnd(j + 1) - .5) * 30 * (.3 + k) + k * 40, 60 + k * 120, VZ + (rnd(j + 2) - .5) * 30 * (.3 + k)); s.scale.setScalar(20 + k * 60); s.material.opacity = .9 * Math.min(1, (1 - k) * 3); s.material.color.set(noche ? '#3a3236' : '#6a6460'); });
}
function sceneErupcion(lt, d, t, line, i) {
  put(OUT, { hazel: false }); casco(false); const noche = line.momento === 'noche', ex = line.extra || '';
  outBase(t, { noche: noche ? 1 : 0 });
  poseDummy(dummy, { t, pos: [3, 0, 40], yaw: Math.PI + .2, mood: noche ? 'happy' : 'scared', mouth: 'o', look: [0, .5], nod: -.2, armL: .3, armR: noche ? 2.5 : .3, elR: .4 });
  poseBolt(bolt, { t, pos: [5, 2.6 + Math.sin(t) * .15, 41], yaw: Math.PI - .4, pitch: .1, scared: true });
  if (ex === 'rayo') { const per = .7, n = Math.floor(lt / per), ph = (lt % per) / per; if (ph < .35) { for (let r = 0; r < 2; r++) { const s = i * 37 + n * 11 + r * 5;
      out.rayos.push(rayoEn(s, V(VX + (rnd(s) - .2) * 60, 120 + rnd(s + 1) * 60, VZ + (rnd(s + 2) - .5) * 30), V(VX + (rnd(s + 3) - .3) * 40, 64 + rnd(s + 4) * 20, VZ + (rnd(s + 5) - .5) * 20))); }
      if (ph < .1) despues(() => { ctx.fillStyle = `rgba(200,210,255,${.25 * (1 - ph * 10)})`; ctx.fillRect(0, 0, W, H); }); } }
  if (ex === 'gas') { out.gas.visible = true; out.hondo.visible = true; out.gas.material.opacity = .18 + Math.sin(t * 2) * .05; poseDummy(dummy, { t, pos: [-6, 0, -4], yaw: Math.PI, mood: 'squint', mouth: 'flat', look: [0, -.6], nod: .4 }); }
  const cams = ex === 'gas' ? [[[2, 6, 14], [-6, 0, -8], 46]] : noche ? [[[8, 3.5, 52], [VX, 70, VZ], 50], [[-2, 1.6, 45], [3, 1.4, 40], 46]] : [[[10, 6, 70], [VX, 40, VZ], 46], [[-30, 40, 30], [VX, 50, VZ], 50], [[6, 2.5, 47], [VX, 60, VZ], 48]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .1) * .6, cp[1], cp[2]], cl, FOV(cf));
  if (ex === 'gas') bigText('CO₂', W * .42, H * .62, 90, '#b8ff9a', clamp(lt * 2) * .9);
}
function scenePiro(lt, d, t, line, i) {
  put(OUT, { hazel: false, bolt: false }); casco(false); outBase(t); const huir = line.accion === 'huir', k = clamp(lt / d);
  out.piro.visible = true; const fz = huir ? lerp(-25, 18, k) : lerp(-45, -30, k);
  out.piroP.forEach((s, j) => { const x = (rnd(j) - .5) * 120, back = rnd(j + 1) * 70, hgt = (back / 70) * 45 * rnd(j + 2) + 4 + rnd(j + 5) * 6, roll = Math.sin(t * .8 + j) * 2;
    s.position.set(x, hgt + roll, fz - back + Math.sin(x * .05 + t) * 4); s.scale.setScalar(16 + rnd(j + 3) * 22 + (huir ? lt * .8 : 0)); s.material.color.set(j % 4 ? '#6f665e' : '#8a8078'); });
  const x0 = 0, z = huir ? 30 + lt * 2.4 : 30;
  if (huir) poseDummy(dummy, { t, pos: [x0, Math.abs(Math.sin(t * 9)) * .12, z], yaw: 0, lean: .35, armL: .4 + walk(t * 1.6, 1.6), armR: .4 - walk(t * 1.6, 1.6), fwdL: walk(t * 1.6, 2), fwdR: -walk(t * 1.6, 2), legL: walk(t * 1.6, 1.6), legR: -walk(t * 1.6, 1.6), kneeL: .6, kneeR: .6, mood: 'scared', mouth: 'open', look: [0, 0] });
  else poseDummy(dummy, { t, pos: [x0, 0, z], yaw: Math.PI, nod: -.4, mood: 'scared', mouth: 'o', look: [0, .6], armL: .4, armR: .4 });
  const cams = huir ? [[[x0 + 1.2, 1.7, z + 5.5], [x0, 1.6, z - 6], 56], [[x0 - 1.6, 2.1, z + 6.5], [x0, 2.2, z - 10], 58]] : [[[x0 + 2.5, 1.4, z + 6], [x0, 9, z - 50], 56], [[x0 - 3, 1.2, z + 3.2], [x0, 1.5, z], 44]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * 23) * .03, cp[1], cp[2]], cl, FOV(cf));
  if (huir && !line.pantalla) altavel(huir);  // con texto de gancho no se tapan
}
function altavel() { despues(() => { ctx.save(); ctx.fillStyle = 'rgba(14,16,28,.78)'; const x = HORIZ ? 40 : W / 2 - 170, y = HORIZ ? 40 : 200; ctx.beginPath(); ctx.roundRect(x, y, 340, 110, 22); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffb08a'; ctx.font = '800 26px Inter'; ctx.fillText('CLOUD SPEED', x + 24, y + 30); ctx.fillStyle = '#fff'; ctx.font = '900 50px Inter'; ctx.fillText('100+ KM/H', x + 24, y + 76); ctx.restore(); }); }
function sceneFlujo(lt, d, t, line, i) {
  put(OUT, { hazel: false, bolt: false }); casco(false); outBase(t); const ac = line.accion || 'mirar', k = clamp(lt / d);
  const fz = -10 + t * .15 % 1 + (ac === 'correr' ? lt * 1.5 : lt * .25); // frente de la colada (z)
  out.colada.position.set(200, .15, fz - 30); out.colada.material.uniforms.costra.value = .8;
  out.frente.forEach((m, j) => { m.position.set(180 + j, .3 + rnd(j) * .3, fz + Math.sin(j * 1.7) * .6); m.rotation.set(t * .1 + j, j, 0); });
  out.arboles.forEach((g, j) => { g.visible = true; g.rotation.set(0, 0, 0); });
  if (ac === 'arbol') { const g = out.arboles.reduce((b, a) => Math.abs(a.position.z - fz - 2) + Math.abs(a.position.x - 200) < Math.abs(b.position.z - fz - 2) + Math.abs(b.position.x - 200) ? a : b);
    g.position.z = fz + 1.5; g.position.x = 200; const fall = clamp((lt - 1.5) / 1.2); g.rotation.x = fall * fall * 1.4;
    out.llamas.forEach((s, j) => { s.visible = true; const kk = (t * .9 + rnd(j)) % 1; s.position.set(200 + (rnd(j + 1) - .5) * 2.4, .5 + kk * 5 * (1 - fall * .5), g.position.z + (rnd(j + 2) - .5) * 1.5 + fall * 2); s.scale.setScalar(1 + (1 - kk) * 1.6); s.material.opacity = .9 * (1 - kk); }); }
  const dz = ac === 'mirar' ? fz + 4 : ac === 'arbol' ? fz + 6 : fz + 5 + lt * (ac === 'correr' ? 3.2 : .9);
  const sp = ac === 'correr' ? 1.8 : .6;
  if (ac === 'mirar') poseDummy(dummy, { t, pos: [202, 0, dz], yaw: Math.PI, nod: .5, mood: 'normal', mouth: 'o', look: [0, -.7], armL: .3, armR: .3 });
  else poseDummy(dummy, { t, pos: [202, Math.abs(Math.sin(t * 9 * sp)) * .05 * sp, dz], yaw: ac === 'caminar' && Math.sin(t * .5) > .6 ? Math.PI * .9 : 0, lean: ac === 'correr' ? .3 : 0,
    armL: .25 + walk(t * sp, sp * .8), armR: .25 - walk(t * sp, sp * .8), legL: walk(t * sp, sp), legR: -walk(t * sp, sp), kneeL: .3 * sp, kneeR: .3 * sp, mood: ac === 'correr' ? 'scared' : 'squint', mouth: ac === 'correr' ? 'open' : 'flat', look: [0, 0] });
  const cams = ac === 'arbol' ? [[[206, 3, fz + 10], [200, 2, fz], 48]] : [[[206, 2.4, dz + 6], [201, .8, dz - 3], 50], [[195, 6, fz - 6], [202, 0, dz], 52], [[203.5, 1.2, dz + 3.2], [202, 1.1, dz], 44]];
  let [cp, cl, cf] = pick(i, cams);
  // Short: la 1.ª frase abre de cerca, Dummy delante y la lava detrás (antes: Dummy diminuto al fondo; docs/jaula-1000.md §7)
  if (!HORIZ && i === 0 && ac !== 'arbol') { cp = [203.7, 2.5, dz + 3.8 - Math.min(lt, 1.5) * .25]; cl = [201.7, .5, dz - 3.2]; cf = 48; }
  camAt(cp, cl, FOV(cf));
  if (ac === 'caminar' && line.texto.match(/slower/i)) bigText('~1 KM/H', W / 2, HORIZ ? 170 : 330, 70, '#ffb08a', clamp(lt * 2));
  if (ac === 'correr') bigText('UP TO 60 KM/H', W / 2, HORIZ ? 160 : 330, 70, '#ff5d5d', clamp((lt - .5) * 2));
}
function sceneCeniza(lt, d, t, line, i) {
  put(OUT, { hazel: false }); casco(false); outBase(t, { gris: 1 }); const ac = line.accion || 'caer', k = clamp(lt / d);
  out.ceniza.visible = true; const P = out.ceniza.geometry.attributes.position;
  for (let j = 0; j < P.count; j++) { const y = 14 - ((t * (1 + rnd(j)) + rnd(j + 1) * 14) % 14); P.setXYZ(j, 3 + (rnd(j + 2) - .5) * 30 + Math.sin(t + j) * .2, y, 40 + (rnd(j + 3) - .5) * 30); } P.needsUpdate = true;
  const mirar = ac === 'mirar';
  poseDummy(dummy, { t, pos: [3, 0, 40], yaw: Math.PI + .3, mood: mirar ? 'squint' : 'normal', mouth: mirar ? 'flat' : 'o', look: mirar ? [.4, -.6] : [0, .7], nod: mirar ? .5 : -.4,
    armR: mirar ? .8 : .3, fwdR: mirar ? 1.3 : 0, elR: mirar ? 1.2 : .15, armL: .3 }); tinte('#8a8580', .35 + k * .2);
  const enSuelo = line.habla === 'bolt' || line.texto.match(/grounded/i);
  poseBolt(bolt, enSuelo ? { t: 0, pos: [4.4, .25, 40.6], yaw: Math.PI - .6, pitch: .5, fog: .6, scared: true } : { t, pos: [4.6, 2.4, 40.6], yaw: Math.PI - .6, pitch: .2, fog: .4, scared: true });
  const cams = [[[1, 1.9, 45], [3.2, 1.1, 40], 46], [[6.5, 1, 44], [3.4, 1.2, 40], 44], [[3, 6, 47], [3, .5, 39], 50]];
  const [cp, cl, cf] = pick(i, cams); camAt(cp, cl, FOV(cf));
}

// =====================================================================================
// OCÉANO: piedra pómez que flota y lava que entra en el mar
// =====================================================================================
const oc = {};
{
  const pumT = canvasTex(256, 256, (g, w, h) => { noise(g, w, h, '#cfc8bc', 3000, .2, 2); for (let i = 0; i < 160; i++) circ(g, rnd(i) * w, rnd(i + 1) * h, 1 + rnd(i + 2) * 5, 'rgba(70,60,55,.55)'); }, [2, 2]);
  oc.pumM = new THREE.MeshStandardMaterial({ map: pumT, roughness: 1 });
  const geo = new THREE.IcosahedronGeometry(1, 2); { const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const v = V(p.getX(j), p.getY(j), p.getZ(j)); v.multiplyScalar(.85 + rnd(Math.round(v.x * 50) * 1.3 + Math.round(v.y * 50) * 7.7 + Math.round(v.z * 50) * 3.1) * .3); p.setXYZ(j, v.x, v.y, v.z); } geo.computeVertexNormals(); }
  geo.deleteAttribute('normal'); geo.computeVertexNormals(); oc.roca = mesh(geo, oc.pumM, V(0, 0, 0), OCEANO, { scale: [1.6, .55, 1.3] });
  oc.balsa = new THREE.InstancedMesh(geo, oc.pumM, 2600); oc.balsa.castShadow = false; OCEANO.add(oc.balsa);
  { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let j = 0; j < oc.balsa.count; j++) { const r = Math.sqrt(rnd(j)) * 60, a = rnd(j + 1) * 6.28, s = .15 + rnd(j + 2) * .45;
    q.setFromEuler(new THREE.Euler(rnd(j + 3) * 3, rnd(j + 4) * 3, 0)); m4.compose(V(Math.cos(a) * r, .02, Math.sin(a) * r - 10), q, V(s, s * .5, s)); oc.balsa.setMatrixAt(j, m4); } }
  oc.barco = group(V(0, 0, 0), OCEANO); mesh(new THREE.BoxGeometry(1.2, .6, 4), std('#f4f4fa'), V(0, .3, 0), oc.barco); mesh(new THREE.CylinderGeometry(.05, .05, 5, 8), std('#8a8f9c'), V(0, 3, 0), oc.barco);
  const vela = new THREE.BufferGeometry().setFromPoints([V(0, .8, -.2), V(0, 5.3, -.1), V(0, .8, 1.8)]); vela.computeVertexNormals(); mesh(vela, std('#ffffff', { x: { side: THREE.DoubleSide } }), V(0, 0, 0), oc.barco);
  // costa de lava
  oc.costa = group(V(-14, 0, -18), OCEANO); const negra = new THREE.MeshStandardMaterial({ map: TX.rock, color: '#2a2422', roughness: 1 });
  mesh(new THREE.BoxGeometry(26, 9, 14), negra, V(-6, 3, -4), oc.costa); for (let k = 0; k < 8; k++) mesh(new THREE.DodecahedronGeometry(1.5 + rnd(k) * 2), negra, V(-14 + k * 3.6, 7 + rnd(k) * 2, -2 + rnd(k + 1) * 3), oc.costa);
  oc.cascadas = [0, 1, 2].map(k => mesh(new THREE.PlaneGeometry(2.4, 8.2), lavaMat({ costra: .25, sc: 2, vel: [0, .9] }), V(-1 + k * 4.5, 3.6, 3.05), oc.costa, { cast: false }));
  oc.vapor = nube(50, '#f2f2f2', OCEANO, .8);
  oc.nueva = mesh(new THREE.PlaneGeometry(10, 8), lavaMat({ costra: .95, sc: 3, vel: [0, .01] }), V(4, .25, -6), OCEANO, { rot: [-Math.PI / 2, 0, 0], cast: false });
  oc.arena = mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => noise(g, w, h, '#1a1a1e', 4000, .25, 2), [4, 2]), roughness: .9 }), V(2, .18, -1), OCEANO, { rot: [-Math.PI / 2, 0, 0], cast: false });
}
function ocBase(t, o = {}) { put(OCEANO, { hazel: false }); casco(false); updOcean(t, o.amp ?? 1); lavaT(t);
  oc.roca.visible = !!o.roca; oc.balsa.visible = !!o.balsa; oc.barco.visible = !!o.barco; oc.costa.visible = !!o.costa; oc.vapor.forEach(s => s.visible = !!o.costa); oc.nueva.visible = !!o.nueva; oc.arena.visible = !!o.costa;
  OCEANO.userData.splash.forEach(s => s.visible = false); }
function scenePomez(lt, d, t, line, i) {
  const balsa = line.accion === 'balsa'; ocBase(t, { roca: true, balsa: true, barco: balsa, amp: .7 });
  const by = Math.sin(t * 1.4) * .12; oc.roca.position.set(0, .15 + by, 0); oc.roca.rotation.set(Math.sin(t * 1.1) * .06, t * .05, Math.sin(t * .9) * .06);
  poseDummy(dummy, { t, pos: [0, .67 + by, 0], yaw: Math.sin(t * .3) * .3, roll: Math.sin(t * .9) * .06, armL: .9 + Math.sin(t * 1.4) * .25, armR: .9 - Math.sin(t * 1.4) * .25, mood: 'happy', mouth: 'open', look: [.3, -.3], nod: .2 });
  poseBolt(bolt, { t, pos: [1.6, 2.4 + Math.sin(t) * .15, .6], yaw: -.6, pitch: .2 });
  oc.barco.position.set(lerp(-30, -18, clamp(lt / d)), 0, -22); oc.barco.rotation.set(Math.sin(t) * .04, .9, Math.sin(t * 1.3) * .05);
  const cams = balsa ? [[[6, 34, 30], [0, 0, -12], 50], [[-14, 6, 6], [-18, 0, -22], 48]] : [[[3.4, 1.6, 4.8], [0, .8, 0], 42], [[-3, .6, 3.6], [0, .9, 0], 44], [[1, 6, 5], [0, .3, -2], 50]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .2) * .2, cp[1], cp[2]], cl, FOV(cf));
  if (balsa) bigText('~150 KM² OF FLOATING ROCK', W / 2, HORIZ ? 160 : 330, 60, '#fff', clamp(lt * 2));
}
function sceneMar(lt, d, t, line, i) {
  const ac = line.accion || 'mirar'; ocBase(t, { costa: true, nueva: ac === 'pisar', amp: .6 });
  oc.vapor.forEach((s, j) => { const k = (t * .12 + rnd(j)) % 1; s.position.set(-14 + (rnd(j + 1) - .3) * 14, .5 + k * 30, -14 + (rnd(j + 2) - .5) * 8 + k * 6); s.scale.setScalar(4 + k * 16); s.material.opacity = .8 * Math.sin(k * Math.PI); });
  const pisa = ac === 'pisar', tose = ac === 'toser';
  const x = pisa ? lerp(2, 4, clamp(lt / 1.5)) : 2;
  poseDummy(dummy, { t, pos: [x, .25, pisa ? -4.5 : -1], yaw: pisa ? -2.2 : -2.6, nod: tose ? .35 + Math.abs(Math.sin(t * 8)) * .3 : -.1, bend: tose ? Math.abs(Math.sin(t * 8)) * .25 : 0,
    armL: tose ? .6 : .3, fwdL: tose ? 1.4 : 0, elL: tose ? 1.8 : .15, armR: .3, legL: pisa ? walk(t, .5) : 0, legR: pisa ? -walk(t, .5) : 0,
    mood: tose ? 'squint' : pisa ? 'normal' : 'scared', mouth: tose ? 'open' : 'o', look: [-.5, .2], sweat: pisa ? 1 : 0 });
  poseBolt(bolt, { t, pos: [4, 2.6, 0], yaw: -2.3, pitch: .2, scared: true, fog: tose ? .5 : 0 });
  const cams = pisa ? [[[7, 1.6, -1], [3.6, .6, -5], 44]] : [[[8, 2.2, 6], [-8, 4, -16], 50], [[4, 1.5, 2.6], [1.5, 1.2, -1.5], 44], [[-2, 9, 14], [-12, 3, -18], 46]];
  const [cp, cl, cf] = pick(i, cams); camAt(cp, cl, FOV(cf));
  if (tose) despues(() => { ctx.fillStyle = `rgba(230,230,220,${.3 * clamp(lt)})`; ctx.fillRect(0, 0, W, H); });
}

// ---------- monitores del laboratorio ----------
const MITOS = ['YOU SINK IN LAVA', 'YOU BURN BEFORE IT', 'LAVA IS THE KILLER', "YOU CAN'T OUTRUN LAVA", 'VOLCANO LIGHTNING', 'ASH IS JUST DUST', "ROCKS CAN'T FLOAT"];
const VEREDICTO = ['MYTH', 'TRUE', 'MYTH', 'MYTH', 'TRUE', 'MYTH', 'MYTH'];
Object.assign(MON, {
  mitos(g, w, h, t) { txt(g, '7 VOLCANO MYTHS', w / 2, 52, 50, '#ffcc1f'); MITOS.forEach((m, k) => { const y = 120 + k * 64; txt(g, (k + 1) + '. ' + m, 120, y, 36, '#fff', 'left'); txt(g, '?', w - 120, y, 44, '#ff8a3a'); }); },
  densidad(g, w, h, t) { g.strokeStyle = '#fff'; g.lineWidth = 8; const a = -.25 + Math.sin(t * 2) * .02; g.save(); g.translate(w / 2, 200); g.rotate(a); g.beginPath(); g.moveTo(-300, 0); g.lineTo(300, 0); g.stroke();
    circ(g, -300, 70, 60, '#3f8fe6'); circ(g, 300, 80, 90, '#ff6a1a'); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2, 200); g.lineTo(w / 2 - 40, 330); g.lineTo(w / 2 + 40, 330); g.fill();
    txt(g, 'WATER  1', 220, 450, 48, '#8fc8ff'); txt(g, 'LAVA  2.7', 800, 450, 48, '#ffb08a'); txt(g, 'BODY ≈ WATER → YOU FLOAT', w / 2, 530, 40, '#5dff9a'); },
  gas(g, w, h, t) { g.fillStyle = '#5a4a3a'; g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(w / 2, 620, w, 300); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = 'rgba(180,255,150,.35)'; g.beginPath(); g.moveTo(180, 400); g.quadraticCurveTo(w / 2, 560, w - 180, 400); g.fill(); txt(g, 'CO₂', w / 2, 440, 80, '#b8ff9a'); txt(g, 'HEAVIER THAN AIR', w / 2, 90, 60, '#ffcc1f'); txt(g, 'INVISIBLE · NO SMELL', w / 2, 180, 40); },
  avion(g, w, h, t) { for (let i = 0; i < 40; i++) circ(g, 600 + rnd(i) * 400, 100 + rnd(i + 1) * 400, 30 + rnd(i + 2) * 50, 'rgba(120,110,100,.5)');
    g.fillStyle = '#e8e8ee'; g.fillRect(220, 280, 420, 50); g.beginPath(); g.moveTo(640, 280); g.lineTo(700, 305); g.lineTo(640, 330); g.fill(); g.fillRect(380, 200, 70, 210); g.fillRect(230, 230, 40, 60);
    for (const [x, y] of [[400, 230], [430, 250], [400, 380], [430, 360]]) txt(g, '✕', x, y, 40, '#ff5d5d'); txt(g, '4 ENGINES OFF', 300, 500, 52, '#ffcc1f'); txt(g, '1982', 300, 80, 60, '#fff'); },
  mauna(g, w, h, t) { g.fillStyle = '#1f4f8a'; g.fillRect(0, 300, w, h - 300); g.fillStyle = '#6a5a4a'; g.beginPath(); g.moveTo(80, h); g.lineTo(380, 150); g.lineTo(680, h); g.fill();
    g.fillStyle = '#8a8a96'; g.beginPath(); g.moveTo(700, 300); g.lineTo(840, 180); g.lineTo(980, 300); g.fill(); txt(g, 'MAUNA KEA', 380, 110, 44, '#ffcc1f'); txt(g, '10,200 M', 380, 470, 52); txt(g, 'EVEREST', 840, 140, 34); txt(g, '8,849 M', 840, 340, 36); },
  olimpo(g, w, h, t) { g.fillStyle = '#c1562c'; g.fillRect(0, 430, w, h - 430); g.fillStyle = '#a8462a'; g.beginPath(); g.moveTo(40, 430); g.quadraticCurveTo(w / 2, 40, w - 40, 430); g.fill();
    g.fillStyle = '#8a8a96'; g.beginPath(); g.moveTo(860, 430); g.lineTo(900, 300); g.lineTo(940, 430); g.fill(); txt(g, 'OLYMPUS MONS', w / 2, 300, 56, '#ffcc1f'); txt(g, '≈ 22 KM', w / 2, 380, 48); txt(g, 'EVEREST', 900, 270, 26); },
  marcador(g, w, h, t) { MITOS.forEach((m, k) => { const y = 60 + k * 68, ok = VEREDICTO[k] === 'TRUE'; txt(g, m, 90, y, 36, '#fff', 'left'); txt(g, VEREDICTO[k], w - 110, y, 40, ok ? '#5dff9a' : '#ff5d5d', 'right'); }); },
});
Object.assign(FOTOS, {
  kilauea(g, w, h) { g.fillStyle = '#1a1412'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 300, 0, 700); gr.addColorStop(0, '#ffd23a'); gr.addColorStop(1, '#e0301a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 520); g.bezierCurveTo(200, 380, 420, 600, 728, 420); g.lineTo(728, 700); g.lineTo(0, 700); g.fill(); g.fillStyle = 'rgba(20,14,12,.7)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse(rnd(i) * w, 480 + rnd(i + 1) * 220, 20 + rnd(i + 2) * 40, 6 + rnd(i + 3) * 10, 0, 0, 7); g.fill(); }
    g.fillStyle = '#d8dde4'; g.fillRect(150, 300, 50, 140); circ(g, 175, 285, 26, '#d8dde4'); return ['Lava flow, Kilauea (Hawaii)', 'USGS Hawaiian Volcano Observatory']; },
  rayo(g, w, h) { g.fillStyle = '#0a0a14'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) circ(g, 384 + (rnd(i) - .5) * 300, 200 + rnd(i + 1) * 300, 40 + rnd(i + 2) * 60, 'rgba(70,60,70,.6)');
    g.strokeStyle = '#e6eeff'; g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.beginPath(); let x = 250 + k * 80, y = 150; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd(k * 9 + s) - .5) * 60; y += 50; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = '#ff6a1a'; g.beginPath(); g.moveTo(200, 700); g.lineTo(384, 560); g.lineTo(568, 700); g.fill(); return ['Volcanic lightning', 'Seen in eruptions from Iceland to Indonesia']; },
  pomez(g, w, h) { g.fillStyle = '#1f4f8a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,195,185,.8)'; g.beginPath(); g.moveTo(100, 300); g.bezierCurveTo(250, 200, 500, 380, 650, 260); g.bezierCurveTo(600, 420, 300, 450, 120, 380); g.fill();
    return ['Pumice raft near Tonga, 2019', 'Satellite image (NASA Earth Observatory)']; },
  traje(g, w, h) { g.fillStyle = '#2a1a14'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff6a1a'; g.fillRect(0, 560, w, 140); g.fillStyle = '#d8dde4'; g.fillRect(300, 260, 170, 300); circ(g, 385, 220, 70, '#d8dde4'); g.fillStyle = '#c9a43a'; g.fillRect(340, 200, 90, 36);
    return ['Volcanologist in a heat suit', 'Reflective suits for a few seconds near lava']; },
});

registrar({
  SCENES: { lab: sceneLab, crater: sceneCrater, lava: sceneLava, erupcion: sceneErupcion, piroclastico: scenePiro, flujo: sceneFlujo, ceniza: sceneCeniza,
    pomez: scenePomez, mar: sceneMar, estudio: sceneEstudio },
  reset: () => { casco(false); },
});
