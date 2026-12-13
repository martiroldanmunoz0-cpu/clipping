// Episodio 021 — "Dropping a Crash Test Dummy Into a Black Hole" (largo, 16:9)
// Escenas: lab (gesto, monitor), espacio (accion), dentro (accion), estudio (foto).
// espacio.accion: viaje | llegar | disco | estirar | tirar | grande | lento | nuca | cruzar | lejos | final
//   "bh": "estelar" (pequeño, ~30 km: mareas brutas) | "gigante" (Sagitario A*: tan grande que no se nota al cruzar)
// dentro.accion: caer | arriba | centro
// HUD: medidor a la derecha con la distancia al horizonte (km o millones de km) en espacio con bh.
import { THREE, rnd, V, std, mesh, group, canvasTex, dummy, hazel, bolt, poseDummy, poseBolt, put, camAt, snowPoints, registrar, HORIZ, CUR } from '../nucleo.js';
import { sceneLab, sceneEstudio, FOTOS, MON, txt, circ, casco } from '../entornos.js';

const FOV = f => HORIZ ? f : f * 1.35;
dummy.root.rotation.order = 'YXZ';

// =====================================================================================
// ESPACIO: estrellas, galaxia de fondo, el agujero negro (sombra + anillo de fotones + disco + halo «lente»)
// =====================================================================================
const SP = new THREE.Scene(); const s = {};
const discoTex = canvasTex(1024, 1024, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, w * .17, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(255,236,170,1)'); gr.addColorStop(.35, 'rgba(255,150,40,.95)');
  gr.addColorStop(.65, 'rgba(200,60,20,.55)'); gr.addColorStop(1, 'rgba(80,10,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // vetas de gas en espiral
  g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 340; k++) { const r = w * (.18 + rnd(k) * .3), a = rnd(k + 1) * 6.28, l = .2 + rnd(k + 2) * .9;
    g.strokeStyle = `rgba(255,${180 + rnd(k + 3) * 70 | 0},${90 + rnd(k + 4) * 90 | 0},${.05 + rnd(k + 5) * .18})`; g.lineWidth = 1 + rnd(k + 6) * 5;
    g.beginPath(); g.arc(w / 2, h / 2, r, a, a + l); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w / 2, h / 2, w * .17, 0, 7); g.fill(); });
const haloTex = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,220,150,0)'); gr.addColorStop(.02, 'rgba(255,245,215,1)'); gr.addColorStop(.1, 'rgba(255,190,90,.85)'); gr.addColorStop(.35, 'rgba(255,110,30,.3)'); gr.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function agujero(R) { // R = radio del horizonte (unidades de escena)
  const g = group(V(0, 0, 0), SP);
  g.userData.sombra = mesh(new THREE.SphereGeometry(R, 48, 32), new THREE.MeshBasicMaterial({ color: '#000000' }), V(0, 0, 0), g, { cast: false });
  const halo = mesh(new THREE.PlaneGeometry(R * 5.2, R * 5.2), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), V(0, 0, -R * .2), g, { cast: false });
  g.userData.halo = halo; halo.renderOrder = -1;
  const disco = mesh(new THREE.RingGeometry(R * 1.7, R * 7, 96, 1), new THREE.MeshBasicMaterial({ map: discoTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), V(0, 0, 0), g, { rot: [-Math.PI / 2 + .12, 0, 0], cast: false });
  // la RingGeometry usa UV de plano: recolocar las UV para que la textura radial encaje
  const uv = disco.geometry.attributes.uv, p = disco.geometry.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, p.getX(k) / (R * 14) + .5, p.getY(k) / (R * 14) + .5);
  g.userData.disco = disco;
  // el disco «doblado» por encima y por debajo (la luz de la parte de atrás que la gravedad dobla hacia nosotros)
  const arco = mesh(new THREE.RingGeometry(R * 1.25, R * 2.6, 96, 1), new THREE.MeshBasicMaterial({ map: discoTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9, toneMapped: false }), V(0, 0, -R * .4), g, { cast: false });
  const ua = arco.geometry.attributes.uv, pa = arco.geometry.attributes.position; for (let k = 0; k < ua.count; k++) ua.setXY(k, pa.getX(k) / (R * 5.6) + .5, pa.getY(k) / (R * 5.6) + .5);
  g.userData.arco = arco;
  g.userData.anillo = mesh(new THREE.TorusGeometry(R * 1.04, R * .025, 8, 128), new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }), V(0, 0, -R * .1), g, { cast: false });
  g.userData.R = R; return g;
}
{
  SP.background = new THREE.Color('#02030a');
  s.stars = snowPoints(5000, .7, '#ffffff', SP); { const p = s.stars.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const a = rnd(k) * 6.28, b = Math.acos(2 * rnd(k + 9) - 1), r = 600 + rnd(k + 3) * 200; p.setXYZ(k, r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)); } p.needsUpdate = true; }
  s.stars.material.sizeAttenuation = false; s.stars.material.size = 1.6; s.stars.material.fog = false;
  s.via = mesh(new THREE.PlaneGeometry(1400, 420), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(120,110,170,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,${200 + rnd(k) * 55 | 0},${180 + rnd(k + 1) * 75 | 0},${rnd(k + 2) * .5})`; g.fillRect(rnd(k + 3) * w, h / 2 + (rnd(k + 4) - .5) * h * .5 * rnd(k + 5), 1.5, 1.5); } }), transparent: true, depthWrite: false, fog: false }), V(0, 60, -650), SP, { rot: [0, 0, -.35], cast: false });
  SP.add(new THREE.AmbientLight('#8090c0', .35));
  s.luzDisco = new THREE.PointLight('#ffb060', 0, 0, 0); SP.add(s.luzDisco);
  s.key = new THREE.DirectionalLight('#dfe6ff', 1.4); s.key.position.set(5, 6, 8); SP.add(s.key);
  s.chico = agujero(6); s.grande = agujero(120); s.grande.visible = false;
  // la nave del Profesor (desde donde mira Bolt) y el cable de rescate
  s.nave = group(V(0, 0, 0), SP); { const b = std('#e8ecf2', { m: .5, r: .35 }); mesh(new THREE.CylinderGeometry(.9, .9, 4, 20), b, V(0, 0, 0), s.nave, { rot: [0, 0, Math.PI / 2] }); mesh(new THREE.ConeGeometry(.9, 1.6, 20), b, V(2.8, 0, 0), s.nave, { rot: [0, 0, -Math.PI / 2] });
    for (const z of [-1.6, 1.6]) mesh(new THREE.BoxGeometry(2.2, .06, 1.4), std('#2a4a8a', { m: .4, r: .3 }), V(-.5, 0, z), s.nave); mesh(new THREE.CylinderGeometry(.5, .7, .8, 16), std('#5a5f6a', { m: .7 }), V(-2.4, 0, 0), s.nave, { rot: [0, 0, Math.PI / 2] });
    s.ventana = mesh(new THREE.CircleGeometry(.35, 20), new THREE.MeshBasicMaterial({ color: '#ffd890' }), V(1.2, .2, .9), s.nave, { cast: false }); }
  s.cable = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(1, 0, 0)]), new THREE.LineBasicMaterial({ color: '#ffcc1f' })); s.cable.frustumCulled = false; SP.add(s.cable);
  s.gas = snowPoints(900, .25, '#ffb060', SP); s.gas.material.blending = THREE.AdditiveBlending; s.gas.material.depthWrite = false;
  s.eco = dummy.root.clone(true); s.eco.visible = false; SP.add(s.eco); // la «nuca»: la luz da la vuelta y Dummy se ve a sí mismo de espaldas
}
function girarDisco(bh, t, k = 1) { bh.userData.disco.rotation.z = t * .35 * k; bh.userData.arco.rotation.z = -t * .25 * k; }
function haloMira(bh, camPos) { for (const o of [bh.userData.halo, bh.userData.arco, bh.userData.anillo]) o.lookAt(camPos); }
function gasDisco(t, R, k = 1) { const P = s.gas.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const a = t * (.9 / (.3 + rnd(j))) * k + rnd(j + 1) * 6.28, r = R * (1.8 + rnd(j + 2) * 5); P.setXYZ(j, Math.cos(a) * r, (rnd(j + 3) - .5) * R * .2 + Math.sin(a) * r * .12, Math.sin(a) * r); } P.needsUpdate = true; }
function tinte(col, k) { dummy.glowMats[0].color.lerp(new THREE.Color(col), k); dummy.glowMats[1].color.lerp(new THREE.Color(col), k * .8); }
function traje(t, o = {}) { return Object.assign({ t, mood: 'normal', mouth: 'o', armL: 1.1 + Math.sin(t * 1.3) * .1, armR: 1.0 - Math.sin(t * 1.1) * .1, fwdL: .2, fwdR: .2, elL: .4, elR: .4, legL: .25 + Math.sin(t) * .1, legR: -.15, kneeL: .3, kneeR: .4 }, o); }
function medidor(txt1, k) { // HUD: lo cerca que está Dummy del horizonte (k = 0 lejos … 1 en el horizonte)
  despues(() => { ctx.save(); const x = W - 120, y0 = HORIZ ? 120 : 420, h = HORIZ ? H - 300 : 900, w = 26;
    const gr = ctx.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#58e1ff'); gr.addColorStop(.6, '#ff9a1f'); gr.addColorStop(.97, '#ff2a2a'); gr.addColorStop(1, '#000');
    ctx.fillStyle = gr; ctx.fillRect(x, y0, w, h); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.strokeRect(x, y0, w, h);
    const yy = y0 + h * Math.min(1, k); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(x + w + 4, yy); ctx.lineTo(x + w + 24, yy - 12); ctx.lineTo(x + w + 24, yy + 12); ctx.fill();
    ctx.font = `900 ${HORIZ ? 30 : 36}px Inter`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeText(txt1, x - 10, yy); ctx.fillStyle = C.yellow; ctx.fillText(txt1, x - 10, yy);
    ctx.font = `800 ${HORIZ ? 18 : 22}px Inter`; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'center'; ctx.fillText('TO THE EDGE', x + w / 2, y0 - 24); ctx.fillText('EVENT HORIZON', x + w / 2, y0 + h + 26); ctx.restore(); });
}
const fmtKm = km => km >= 1e6 ? `${(km / 1e6).toFixed(km >= 1e7 ? 0 : 1)}M km` : km >= 1000 ? `${Math.round(km).toLocaleString('en-US')} km` : `${Math.round(km)} km`;

function sceneEspacio(lt, d, t, line, i) {
  put(SP, { hazel: false, bolt: false }); casco(true); s.eco.visible = false; s.cable.visible = false; s.nave.visible = false;
  const k = clamp(lt / d), ac = line.accion || 'llegar', u = lt - (CUR.a || 0), kk = CUR.k || 0, gig = line.bh === 'gigante' || ['grande', 'cruzar', 'lento', 'nuca'].includes(ac) && line.bh !== 'estelar';
  const bh = gig ? s.grande : s.chico, R = bh.userData.R; s.grande.visible = gig; s.chico.visible = !gig && ac !== 'viaje';
  girarDisco(bh, t, gig ? .3 : 1); s.gas.visible = !gig && ac !== 'viaje'; if (s.gas.visible) gasDisco(t, R);
  s.luzDisco.position.set(0, 0, 0); s.luzDisco.intensity = gig ? 0 : 400; s.luzDisco.distance = 0;
  let tin = null, dp = [0, 0, R * 9], dop = traje(t), camP = null, look = null, fov = 50, km = null, cerca = 0;
  const hacia = (p) => Math.atan2(-p[0], -p[2]);
  if (ac === 'viaje') { // de camino: las estrellas pasan
    dp = [0, 0, 0]; s.nave.visible = true; s.nave.position.set(0, -.2, 0); s.nave.rotation.set(0, Math.PI / 2, Math.sin(t * .5) * .05);
    const P = s.stars.geometry.attributes.position; s.stars.position.z = (t * 120) % 200; dummy.root.visible = false;
    camP = kk % 2 ? [-6, 1.6, 4] : [lerp(4, 5, k), 2.2, 7]; look = [0, 0, 0]; fov = 46; bh.visible = false; s.chico.visible = false; s.gas.visible = false;
  } else if (ac === 'llegar' || ac === 'lejos') { // la nave llega; Dummy sale flotando y mira el agujero
    s.stars.position.z = 0; s.nave.visible = true; s.nave.position.set(R * 3, R * .4, R * 16); s.nave.rotation.set(0, Math.PI / 2 + .3, 0);
    dp = [R * 2.4 - k * R * .6, R * .3, R * 13]; dop = traje(t, { mood: 'scared', mouth: 'o', look: [0, .1], nod: .1 });
    const cerc = (kk % 2 === 0) === (ac === 'llegar'); camP = cerc ? [dp[0] + 2.4, dp[1] + 1.6, dp[2] + 6 - u * .1] : [R * 4.5, R * 1.4, R * 22 - u * .3]; look = cerc ? [dp[0] - 1.5, dp[1] + .9, dp[2] - 8] : [0, 0, 0]; fov = cerc ? 44 : 40; km = 100000;
  } else if (ac === 'disco') { // al borde del disco: gas a millones de grados que pasa a toda velocidad
    s.stars.position.z = 0; const a = .6 + t * .05; dp = [Math.cos(a) * R * 8, R * .9, Math.sin(a) * R * 8];
    dop = traje(t, { mood: 'scared', mouth: 'wobbly', sweat: 1, armL: 2.4, armR: 2.2, look: [-.5, -.3] }); tin = ['#ff8a40', .35];
    camP = kk % 2 ? [dp[0] * 1.15, dp[1] + 1.2, dp[2] * 1.15] : [dp[0] * 1.3 + 2, dp[1] + R * .6, dp[2] * 1.3]; look = kk % 2 ? [dp[0], dp[1] + .9, dp[2]] : [0, 0, 0]; fov = kk % 2 ? 42 : 48; km = 2000;
  } else if (ac === 'estirar' || ac === 'tirar') { // marea: los pies (hacia el agujero) tiran más que la cabeza → espagueti
    s.stars.position.z = 0; const e = ac === 'estirar' ? easeOut(clamp((lt - .3) / (d * .8))) : 1 - easeOut(clamp((lt - .2) / 1.4)), z = R * lerp(6, 3.6, ac === 'estirar' ? e : 1 - e);
    dp = [0, 0, z]; dop = traje(t, { mood: 'scared', mouth: e > .3 ? 'open' : 'wobbly', armL: 2.8, armR: 2.8, fwdL: .1, fwdR: .1, legL: 0, legR: 0, kneeL: 0, kneeR: 0, look: [0, -.6] });
    s.cable.visible = true; s.nave.visible = true; s.nave.position.set(R * .6, R * .4, R * 13); s.nave.rotation.set(0, Math.PI / 2, 0);
    camP = kk % 2 ? [R * 1.6, R * .3, z + R * 1.2] : [8.5, 2.6, z + 6.5]; look = kk % 2 ? [0, 0, z] : [0, -.2, z + 1.2]; fov = 46; km = lerp(3000, 600, e); cerca = e;
  } else if (ac === 'grande') { // Sagitario A*: el horizonte es más grande que la órbita de Mercurio
    s.stars.position.z = 0; dp = [R * .2, R * .25, R * 2.2]; dop = traje(t, { mood: 'normal', mouth: 'o', look: [0, 0], armL: .6, armR: 2.5, elR: .3 });
    camP = kk % 2 ? [dp[0] + 1.6, dp[1] + .6, dp[2] + 3.2] : [dp[0] + 3.5, dp[1] + 1.2, dp[2] + 9 + u * .4]; look = kk % 2 ? [dp[0], dp[1] + 1, dp[2]] : [0, R * .1, 0]; fov = kk % 2 ? 42 : 56; km = 2e6;
  } else if (ac === 'lento') { // lo que ve Bolt desde lejos: Dummy va cada vez más lento, más rojo y más oscuro
    s.stars.position.z = 0; const e = clamp(k * 1.1), tt = 2 + Math.log(1 + lt) * .6; dp = [R * .05, R * .05, R * (1.08 + (1 - e) * .5)];
    dop = traje(tt, { mood: 'scared', mouth: 'o', armR: 2.6, elR: .4, look: [0, .3] }); tin = ['#ff1a00', .25 + e * .65];
    camP = [dp[0] + 1.5, dp[1] + .9, dp[2] + 7]; look = [dp[0], dp[1] + .8, dp[2]]; fov = 34; km = lerp(1e6, 20000, e); cerca = .95;
  } else if (ac === 'nuca') { // esfera de fotones: la luz da la vuelta al agujero y Dummy ve su propia espalda
    s.stars.position.z = 0; dp = [0, 0, R * 1.5]; dop = traje(t, { mood: 'scared', mouth: 'o', look: [0, 0] });
    s.eco.visible = true; s.eco.position.set(0, 0, dp[2] - 3.4); s.eco.rotation.set(0, 0, 0); s.eco.scale.setScalar(1);
    camP = kk % 2 ? [.9, 1.75, dp[2] + 1.6] : [2.6, 1.4, dp[2] + 3]; look = [0, 1.5, dp[2] - 3.4]; fov = kk % 2 ? 40 : 46; km = 6e6; cerca = .97;
  } else if (ac === 'cruzar') { // cruza el horizonte: para él no pasa nada
    s.stars.position.z = 0; const e = easeOut(k); dp = [0, 0, R * lerp(1.3, 1.025, e)]; dop = traje(t, { mood: e > .6 ? 'normal' : 'scared', mouth: e > .6 ? 'flat' : 'o', look: [0, 0], armL: .5, armR: .5 });
    camP = [1.2, 1.4, dp[2] + 3.6 - u * .1]; look = [0, 1, dp[2] - 4]; fov = 52; km = lerp(3e6, 0, e); cerca = 1;
  } else { // final: de vuelta, lejos
    s.stars.position.z = 0; dp = [R * 2, R * .5, R * 14]; dop = traje(t, { mood: 'squint', mouth: 'wobbly', armL: 2, armR: .4 });
    camP = [dp[0] + 2, dp[1] + 1, dp[2] + 4]; look = [0, 0, 0]; fov = 50;
  }
  poseDummy(dummy, { pos: dp, yaw: hacia(dp) + (ac === 'nuca' || ac === 'cruzar' || ac === 'estirar' || ac === 'tirar' ? Math.PI : .4), ...dop });
  dummy.glowMats[1].color.set(dummy.base[1]); if (tin) tinte(...tin);
  if (ac === 'nuca') { s.eco.position.set(dp[0], dp[1], dp[2] - 3.4); s.eco.rotation.copy(dummy.root.rotation); }
  if (ac === 'estirar' || ac === 'tirar') { const e = cerca; dummy.root.rotation.x = Math.PI / 2; // tumbado, con los pies hacia el agujero
    dummy.root.scale.set(1 - e * .55, 1 + e * 2.6, 1 - e * .55); dummy.root.position.set(dp[0], dp[1] - .3, dp[2] + .2);
    s.cable.geometry.setFromPoints([V(dp[0], dp[1], dp[2] + 1.9 * (1 + e * 2.6)), V(s.nave.position.x - 1.8, s.nave.position.y, s.nave.position.z)]); }
  if (!gig && ac !== 'viaje') { s.luzDisco.color.set('#ffb060'); }
  // plano gancho del Short (docs/jaula-1000.md §7): 0-1,2 s, la cara de Dummy en grande y su cuerpo estirándose hacia
  // el agujero, que brilla detrás. Tumbado no vale el gancho genérico del núcleo (que lo encuadra de pie).
  if (!HORIZ && i === 0 && kk === 0 && lt < 1.2 && (ac === 'estirar' || ac === 'tirar') && line.gancho_cerca !== false) {
    dummy.root.updateWorldMatrix(true, true); const h = dummy.head.getWorldPosition(V(0, 0, 0)), zz = dp[2];  // la cámara sigue a la cabeza mientras se estira
    camP = [h.x + 1.0 + lt * .1, h.y + 1.25 - lt * .1, h.z + 1.9 - lt * .3]; look = [0, -.1, zz - 1.4]; fov = 50; }
  if (camP) { camAt(camP, look, FOV(fov)); haloMira(bh, V(...camP)); }
  if (km != null && ac !== 'viaje' && ac !== 'final') medidor(fmtKm(km), ac === 'llegar' || ac === 'lejos' ? .1 : ac === 'disco' ? .45 : ac === 'grande' ? .5 : Math.max(.55, cerca));
  if (ac === 'lento') despues(() => { ctx.save(); ctx.font = `900 ${HORIZ ? 40 : 52}px Inter`; ctx.textAlign = 'left'; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; const s2 = "BOLT'S VIEW"; ctx.strokeText(s2, 60, HORIZ ? 80 : 300); ctx.fillStyle = '#ff5d5d'; ctx.fillText(s2, 60, HORIZ ? 80 : 300);
    ctx.fillStyle = `rgba(255,${30 + 40 * (1 - k)},0,${.12 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); });
  if (ac === 'cruzar' && k > .72) bigText('EVENT HORIZON', W / 2, HORIZ ? 200 : 420, HORIZ ? 90 : 96, '#fff', clamp((k - .72) * 6), -.03, back((k - .72) * 4));
  if (ac === 'estirar' && lt > d * .5) bigText('SPAGHETTI', W / 2, HORIZ ? 200 : 420, HORIZ ? 110 : 120, C.yellow, clamp((lt - d * .5) * 4), -.05, back((lt - d * .5) * 3));
  window.__tinte = gig ? [1.02, .98, .95] : [1.05, .97, .9];
}

// =====================================================================================
// DENTRO del horizonte: el universo de fuera se encoge en un círculo brillante arriba; abajo, solo negro
// =====================================================================================
const IN = new THREE.Scene(); const n = {};
{
  IN.background = new THREE.Color('#000000');
  n.cielo = mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, '#9ab8ff'); gr.addColorStop(.6, '#3a4a9a'); gr.addColorStop(.85, '#ff9a40'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd(k) * .7})`; const a = rnd(k + 1) * 6.28, r = Math.sqrt(rnd(k + 2)) * w * .45; g.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 2, 2); } }), transparent: true, toneMapped: false }), V(0, 120, 0), IN, { rot: [Math.PI / 2, 0, 0], cast: false });
  n.rayas = snowPoints(1500, .15, '#ffd890', IN); n.rayas.material.blending = THREE.AdditiveBlending;
  IN.add(new THREE.AmbientLight('#8aa0ff', .5)); n.luz = new THREE.PointLight('#c8d4ff', 30, 30, 1.2); IN.add(n.luz);
  n.punto = mesh(new THREE.SphereGeometry(.4, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), V(0, -80, 0), IN, { cast: false });
}
function sceneDentro(lt, d, t, line, i) {
  put(IN, { hazel: false, bolt: false }); casco(true); const k = clamp(lt / d), ac = line.accion || 'caer', u = lt - (CUR.a || 0), kk = CUR.k || 0;
  const y = -lt * 2; n.cielo.position.y = 120 + y; n.cielo.scale.setScalar(ac === 'arriba' ? lerp(1, .55, k) : .8);
  const P = n.rayas.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const a = rnd(j) * 6.28, r = 2 + rnd(j + 1) * 20; P.setXYZ(j, Math.cos(a) * r, ((rnd(j + 2) * 120 + t * 30) % 120) - 60 + y, Math.sin(a) * r); } P.needsUpdate = true;
  const e = ac === 'centro' ? k * k : 0;
  poseDummy(dummy, { t, pos: [0, y, 0], yaw: t * .2, ...traje(t, { mood: ac === 'arriba' ? 'normal' : 'scared', mouth: 'o', look: ac === 'arriba' ? [0, .9] : [0, -.6], nod: ac === 'arriba' ? -.5 : .4, armL: 2.4, armR: 2.4 }) });
  if (ac === 'centro') dummy.root.scale.set(1 - e * .7, 1 + e * 3, 1 - e * .7);
  n.luz.position.set(2, y + 3, 3); n.punto.position.y = y - 60 + e * 40; n.punto.scale.setScalar(1 + e * 3);
  if (ac === 'arriba') camAt([0, y - 3, .01], [0, y + 100, 0], FOV(70));
  else if (ac === 'centro') camAt([5, y + 4, 10.5], [0, y + 2.5, 0], FOV(54));
  else if (kk % 2) camAt([2.4, y + 1.6, 2.4], [0, y + .8, 0], FOV(46));
  else camAt([0, y + 5 - u * .2, 6], [0, y + .3, 0], FOV(54));
  if (ac === 'centro' && k > .5) bigText('SINGULARITY', W / 2, HORIZ ? 200 : 420, HORIZ ? 100 : 104, '#fff', clamp((k - .5) * 5), -.03, back((k - .5) * 3));
  window.__tinte = [.95, .98, 1.06];
}

// ---------- LAB ----------
function sceneLabB(lt, d, t, line, i) { sceneLab(lt, d, t, line, i); }

// ---------- MONITORES ----------
const negro = (g, x, y, r) => { const gr = g.createRadialGradient(x, y, r * .9, x, y, r * 2.2); gr.addColorStop(0, 'rgba(255,170,60,1)'); gr.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.2, 0, 7); g.fill(); circ(g, x, y, r, '#000'); };
Object.assign(MON, {
  colapso(g, w, h, t) { txt(g, 'HOW A BLACK HOLE IS BORN', w / 2, 50, 42, '#ffcc1f'); const f = (Math.floor(t * .8) % 3);
    circ(g, 200, 320, 130, f === 0 ? '#ffb000' : '#5a4a3a'); txt(g, 'GIANT STAR', 200, 500, 28); txt(g, '→', 370, 320, 60);
    circ(g, 520, 320, 60, f === 1 ? '#fff' : '#5a4a3a'); txt(g, 'SUPERNOVA', 520, 500, 28); txt(g, '→', 660, 320, 60); negro(g, 820, 320, 40); txt(g, 'BLACK HOLE', 820, 500, 28); },
  escape(g, w, h, t) { txt(g, 'ESCAPE SPEED', w / 2, 50, 48, '#ffcc1f'); [['EARTH', '11 km/s', 160, '#58e1ff'], ['SUN', '618 km/s', 330, '#ffb000'], ['BLACK HOLE', '> LIGHT', 600, '#ff3b3b']].forEach(([a, b, L, c], j) => {
      const y = 140 + j * 130; g.fillStyle = c; g.fillRect(260, y, Math.min(L, 600) * (j === 2 ? .9 + .1 * Math.sin(t * 4) : 1), 60); txt(g, a, 150, y + 30, 30, '#fff'); txt(g, b, 900, y + 30, 32, c, 'right'); });
    txt(g, 'LIGHT: 300,000 km/s', w / 2, 545, 34, '#fff'); },
  distancia(g, w, h, t) { txt(g, 'NEAREST KNOWN BLACK HOLE', w / 2, 50, 40, '#ffcc1f'); circ(g, 140, 320, 26, '#58e1ff'); txt(g, 'EARTH', 140, 380, 26);
    g.strokeStyle = '#fff'; g.setLineDash([14, 12]); g.lineWidth = 4; g.beginPath(); g.moveTo(180, 320); g.lineTo(780, 320); g.stroke(); g.setLineDash([]); negro(g, 830, 320, 34);
    txt(g, 'GAIA BH1', 830, 400, 30); txt(g, '1,560 LIGHT-YEARS', w / 2, 260, 40, '#ffcc1f'); txt(g, 'VOYAGER 1: ~27 MILLION YEARS', w / 2, 520, 30, '#9fd8ff'); },
  marea(g, w, h, t) { txt(g, 'TIDAL STRETCH', w / 2, 50, 48, '#ffcc1f'); negro(g, 130, 320, 50); g.fillStyle = '#ffcc1f'; g.fillRect(420, 300, 300, 40); circ(g, 740, 320, 34, '#ffcc1f');
    const a = (x, L, c) => { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 10; g.beginPath(); g.moveTo(x, 420); g.lineTo(x - L, 420); g.stroke(); g.beginPath(); g.moveTo(x - L - 20, 420); g.lineTo(x - L + 10, 400); g.lineTo(x - L + 10, 440); g.fill(); };
    a(450, 200 + 20 * Math.sin(t * 3), '#ff3b3b'); a(740, 70, '#58e1ff'); txt(g, 'FEET', 450, 480, 28, '#ff3b3b'); txt(g, 'HEAD', 740, 480, 28, '#58e1ff'); txt(g, 'FEET PULLED HARDER', w / 2, 550, 32); },
  tamanos(g, w, h, t) { txt(g, 'SIZE OF THE EVENT HORIZON', w / 2, 50, 40, '#ffcc1f'); negro(g, 200, 330, 14); txt(g, '10 SUNS', 200, 430, 30); txt(g, '~60 KM WIDE', 200, 470, 26, '#9fd8ff');
    negro(g, 660, 330, 150); txt(g, 'SAGITTARIUS A*', 660, 520, 30, '#fff'); txt(g, '4 MILLION SUNS · ~25 MILLION KM', 660, 560, 24, '#9fd8ff'); },
  tiempo(g, w, h, t) { txt(g, 'TIME NEAR A BLACK HOLE', w / 2, 50, 42, '#ffcc1f'); const reloj = (x, sp, c, s) => { circ(g, x, 300, 140, '#1d1b26'); circ(g, x, 300, 140, null, c);
      const a = t * sp; g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 300); g.lineTo(x + Math.sin(a) * 110, 300 - Math.cos(a) * 110); g.stroke(); txt(g, s, x, 500, 30, c); };
    reloj(280, 3, '#58e1ff', 'BOLT (FAR AWAY)'); reloj(740, .25, '#ff5d5d', 'DUMMY (SEEN BY BOLT)'); },
  canica(g, w, h, t) { txt(g, 'SQUEEZE EARTH INTO A BLACK HOLE', w / 2, 50, 38, '#ffcc1f'); circ(g, 260, 320, 170, '#2f7fbf'); g.fillStyle = '#3fa04a'; g.beginPath(); g.ellipse(220, 280, 70, 50, .4, 0, 7); g.fill();
    txt(g, '→', 520, 320, 70); negro(g, 760, 320, 10); txt(g, '~2 CM', 760, 420, 40, '#ffcc1f'); txt(g, 'ABOUT THE SIZE OF A MARBLE', w / 2, 540, 32); },
  hawking(g, w, h, t) { txt(g, 'HAWKING RADIATION', w / 2, 50, 46, '#ffcc1f'); negro(g, w / 2, 300, 90); for (let k = 0; k < 14; k++) { const a = k * .45 + t * .3, r = 130 + ((t * 60 + k * 30) % 160);
      circ(g, w / 2 + Math.cos(a) * r, 300 + Math.sin(a) * r, 6, '#c8e0ff'); } txt(g, 'BLACK HOLES SLOWLY EVAPORATE', w / 2, 520, 32); },
  comentarios(g, w, h, t) { txt(g, 'WHICH ONE IS WORSE?', w / 2, 70, 52, '#ffcc1f'); ['TORNADO', 'VOLCANO', 'BLACK HOLE'].forEach((s2, j) => { const y = 200 + j * 110; g.fillStyle = ['#7a3cff', '#ff5a1f', '#1d1b26'][j]; g.fillRect(250, y - 40, 520, 80); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(250, y - 40, 520, 80); txt(g, s2, w / 2, y, 44); }); },
});

// ---------- FOTOS (estudio «REAL PROOF», ilustradas) ----------
const anilloFoto = (g, x, y, r) => { g.fillStyle = '#0a0300'; g.fillRect(40, 40, 688, 660); const gr = g.createRadialGradient(x, y, r * .55, x, y, r * 1.25);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.35, 'rgba(255,120,20,.95)'); gr.addColorStop(.6, 'rgba(255,200,90,1)'); gr.addColorStop(1, 'rgba(60,10,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 1.25, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,240,180,.5)'; g.beginPath(); g.ellipse(x - r * .3, y + r * .55, r * .55, r * .25, -.4, 0, 7); g.fill(); circ(g, x, y, r * .55, '#000'); };
Object.assign(FOTOS, {
  cygnus(g, w, h) { g.fillStyle = '#070a1a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(255,255,255,${rnd(k)})`; g.fillRect(rnd(k + 1) * w, rnd(k + 2) * h, 2, 2); }
    circ(g, 300, 360, 120, '#9ac0ff'); g.strokeStyle = 'rgba(255,170,80,.8)'; g.lineWidth = 14; g.beginPath(); g.moveTo(410, 350); g.quadraticCurveTo(520, 300, 560, 380); g.stroke(); negro(g, 580, 390, 16);
    return ['Cygnus X-1', 'The first object widely accepted as a black hole']; },
  m87(g, w, h) { anilloFoto(g, w / 2, 370, 220); return ['M87*, 2019', 'The first picture of a black hole (Event Horizon Telescope)']; },
  sgra(g, w, h) { anilloFoto(g, w / 2, 370, 200); g.fillStyle = 'rgba(255,220,140,.35)'; for (const a of [.6, 2.4, 4.2]) { g.beginPath(); g.arc(w / 2 + Math.cos(a) * 170, 370 + Math.sin(a) * 170, 50, 0, 7); g.fill(); }
    return ['Sagittarius A*, 2022', 'The black hole at the center of our galaxy']; },
  ligo(g, w, h) { g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d1b26'; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x <= 600; x += 3) { const k = x / 600, a = 20 + Math.pow(k, 4) * 180, f = .05 + Math.pow(k, 3) * .5, y = 370 + Math.sin(x * f) * a * (k > .93 ? Math.max(0, 1 - (k - .93) * 14) : 1); x ? g.lineTo(84 + x, y) : g.moveTo(84 + x, y); } g.stroke();
    return ['LIGO, 14 September 2015', 'Two black holes colliding, 1.3 billion light-years away']; },
});

registrar({
  insertos: false, planos: true,
  SCENES: { lab: sceneLabB, espacio: sceneEspacio, dentro: sceneDentro, estudio: sceneEstudio },
  reset: () => { casco(false); dummy.glowMats[1].color.set(dummy.base[1]); dummy.root.scale.setScalar(1); dummy.root.rotation.x = 0; s.eco.visible = false; },
  post: (t, line) => { if (!['espacio', 'dentro'].includes(line.escena)) { casco(false); } },
});
