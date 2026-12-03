// Plató de La Ruleta de la Suerte copiado del vídeo de Roblox de Iker (rlt-WV9qeSE).
// Distribución: ruleta en el centro (0,0,0) dentro de la consola octogonal; panel de letras al norte (-Z);
// pantalla del logo al oeste (-X) con los marcadores delante; gradas al este y al sur; entrada al sur-oeste.
// Pensado para Redmi A2: casi todo va fusionado por material (pocas llamadas de dibujo).
import { THREE, mat } from './engine.js';

// ---------- utilidades ----------
function lienzo(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; }
function tex(cv, rep) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
// Lote: junta geometrías por material y las fusiona en una sola malla por material
class Lote {
  constructor() { this.m = new Map(); }
  add(geo, material, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix();
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(o.matrix);
    if (!this.m.has(material)) this.m.set(material, []); this.m.get(material).push(g); return this;
  }
  caja(w, h, d, material, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), material, x, y, z, ry, rx, rz); }
  meter(padre) {
    for (const [material, gs] of this.m) {
      let n = 0; gs.forEach(g => n += g.attributes.position.count);
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      gs.forEach(g => { pos.set(g.attributes.position.array, o * 3); if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); });
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      G.computeBoundingSphere(); const me = new THREE.Mesh(G, material); me.matrixAutoUpdate = false; padre.add(me);
    }
    this.m.clear();
  }
}
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

// ---------- logo «La Ruleta de la Suerte» (adaptación propia del logo del vídeo) ----------
export function dibujaLogo(g, S, fondo) {
  const c = S / 2;
  if (fondo) { // fondo azul con rayos y franjas, como la pantalla gigante del vídeo
    const gr = g.createRadialGradient(c, c, S * 0.05, c, c, S * 0.75); gr.addColorStop(0, '#3fa9ff'); gr.addColorStop(1, '#0b2a8a'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    g.save(); g.translate(c, c); for (let i = 0; i < 48; i++) { g.rotate(Math.PI * 2 / 48); g.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,20,90,.18)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(S, -S * 0.07); g.lineTo(S, S * 0.07); g.fill(); } g.restore();
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(255,90,200,.55)' : 'rgba(120,220,255,.55)'; g.fillRect(S * 0.02 + i * 6, 0, 3, S); g.fillRect(S * 0.98 - i * 6, 0, 3, S); }
  }
  const R1 = S * 0.47, R0 = S * 0.33, cols = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#ec407a', '#26c6da'];
  for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2; g.fillStyle = cols[i % 8]; g.beginPath(); g.arc(c, c, R1, a0, a1); g.arc(c, c, R0, a1, a0, true); g.fill(); }
  g.lineWidth = S * 0.012; g.strokeStyle = '#fff'; g.beginPath(); g.arc(c, c, R1, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, R0, 0, 7); g.stroke();
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2; g.fillStyle = '#fff8c0'; g.beginPath(); g.arc(c + Math.cos(a) * (R1 - S * 0.02), c + Math.sin(a) * (R1 - S * 0.02), S * 0.008, 0, 7); g.fill(); }
  g.fillStyle = '#0d1b5e'; g.beginPath(); g.arc(c, c, R0 - S * 0.006, 0, 7); g.fill();
  const pal = (t, y, tam, col = '#ffd33a') => { g.font = `900 ${tam}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = tam * 0.22; g.strokeStyle = '#7a0d0d'; g.strokeText(t, c, y); g.lineWidth = tam * 0.1; g.strokeStyle = '#fff'; g.strokeText(t, c, y); g.fillStyle = col; g.fillText(t, c, y); };
  pal('LA RULETA', c - S * 0.2, S * 0.13);
  g.fillStyle = '#1e6bff'; g.beginPath(); g.arc(c, c, S * 0.1, 0, 7); g.fill(); g.lineWidth = S * 0.012; g.strokeStyle = '#fff'; g.stroke();
  g.font = `900 italic ${S * 0.075}px Arial, sans-serif`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('de la', c, c + S * 0.004);
  pal('SUERTE', c + S * 0.2, S * 0.15);
}
export function logoDataURL(S = 512) { const [cv, g] = lienzo(S, S); dibujaLogo(g, S, false); return cv.toDataURL('image/png'); }

// ---------- plató ----------
export function crearPlato(scene, GAJOS) {
  const P = new THREE.Group(); scene.add(P); const L = new Lote();
  // Materiales compartidos
  const M = {
    suelo: lam(0x0c1424), escenario: lam(0x070b16), anillo: basic(0x2a7dff),
    gris: lam(0xc9ccd3), grisOsc: lam(0x9ea3ad), muro: lam(0x1a2030), muroGris: lam(0x7d828c), techo: lam(0x0b0e16), viga: lam(0x2b303c),
    neon: basic(0x39e0ff), neonRosa: basic(0xff4fc8), azulLuz: basic(0x1a8cff), blanco: lam(0xf2f4f8), negro: lam(0x111318), morado: lam(0x5a1aa8),
  };
  // --- 12 suelo y techo ---
  L.add(new THREE.CircleGeometry(30, 48), M.suelo, 0, 0, 0, 0, -Math.PI / 2);
  L.add(new THREE.CircleGeometry(8.2, 48), M.escenario, 0, 0.02, 0, 0, -Math.PI / 2);
  L.add(new THREE.RingGeometry(8.2, 8.45, 48), M.anillo, 0, 0.03, 0, 0, -Math.PI / 2);
  L.add(new THREE.RingGeometry(5.6, 5.75, 8, 1, Math.PI / 8), M.anillo, 0, 0.03, 0, 0, -Math.PI / 2);
  // sala: paredes oscuras, techo y vigas
  const bs = { side: THREE.BackSide }; const sala = new THREE.Mesh(new THREE.BoxGeometry(48, 15, 46), [lam(0x1a2030, bs), lam(0x1a2030, bs), lam(0x0b0e16, bs), lam(0x0c1424, bs), lam(0x1a2030, bs), lam(0x1a2030, bs)]); sala.position.set(0, 7.5, 2); P.add(sala);
  for (let x = -22; x <= 22; x += 4) L.caja(0.3, 0.5, 44, M.viga, x, 13.2, 2);
  for (let z = -18; z <= 22; z += 4) L.caja(46, 0.4, 0.3, M.viga, 0, 12.8, z);
  // --- 2 consola octogonal ---
  const oct = (R, hole) => { const s = new THREE.Shape(); for (let i = 0; i <= 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; const x = Math.cos(a) * R, y = Math.sin(a) * R; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; };
  const ap = k => k / Math.cos(Math.PI / 8);
  const sh = oct(ap(4.7)); sh.holes.push(oct(ap(3.3)));
  const cgeo = new THREE.ExtrudeGeometry(sh, { depth: 1.15, bevelEnabled: false }); cgeo.rotateX(-Math.PI / 2);
  const consola = new THREE.Mesh(cgeo, [M.gris, M.grisOsc]); P.add(consola);
  // franja azul-morada al pie de la consola y pasarela de los concursantes
  const sh2 = oct(ap(4.85)); sh2.holes.push(oct(ap(4.69))); const fgeo = new THREE.ExtrudeGeometry(sh2, { depth: 0.35, bevelEnabled: false }); fgeo.rotateX(-Math.PI / 2); L.add(fgeo, M.azulLuz, 0, 0.0, 0);
  const sh3 = oct(ap(6.2)); sh3.holes.push(oct(ap(4.86))); const pgeo = new THREE.ExtrudeGeometry(sh3, { depth: 0.3, bevelEnabled: false }); pgeo.rotateX(-Math.PI / 2); L.add(pgeo, M.negro, 0, 0, 0);
  // --- 1 ruleta ---
  const ruleta = new THREE.Group(); ruleta.position.y = 0.78; P.add(ruleta);
  const [wc, wg] = lienzo(1024, 1024); const n = GAJOS.length, cx = 512;
  const COLR = ['#e8262b', '#ffd400', '#8e3fd6', '#1e88e5', '#ff8a00', '#f06292', '#2bbf5a', '#26c6da', '#ff5a2a', '#c6e03a'];
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, v = GAJOS[i];
    wg.fillStyle = v === 'QUIEBRA' ? '#111' : v === 'PIERDE TURNO' ? '#f4f4f4' : COLR[i % COLR.length];
    wg.beginPath(); wg.moveTo(cx, cx); wg.arc(cx, cx, 500, a0, a1); wg.closePath(); wg.fill(); wg.strokeStyle = '#222'; wg.lineWidth = 3; wg.stroke();
    // cifras en vertical: de fuera hacia dentro, como en el vídeo
    const t = typeof v === 'number' ? [...String(v), '€'] : v === 'QUIEBRA' ? [...'QUIEBRA'] : [...'PIERDE', ' ', ...'TURNO'];
    const am = (a0 + a1) / 2; const tam = typeof v === 'number' ? 62 : 34; let r = 470;
    wg.fillStyle = v === 'QUIEBRA' ? '#fff' : '#111'; wg.font = `900 ${tam}px Arial Black, Arial, sans-serif`; wg.textAlign = 'center'; wg.textBaseline = 'middle';
    for (const ch of t) { wg.save(); wg.translate(cx + Math.cos(am) * r, cx + Math.sin(am) * r); wg.rotate(am + Math.PI / 2); wg.fillText(ch, 0, 0); wg.restore(); r -= tam * 0.95; }
  }
  wg.fillStyle = '#16b36a'; wg.beginPath(); wg.arc(cx, cx, 175, 0, 7); wg.fill(); wg.lineWidth = 10; wg.strokeStyle = '#0d7a46'; wg.stroke();
  wg.lineWidth = 14; wg.strokeStyle = '#3a3d45'; wg.beginPath(); wg.arc(cx, cx, 505, 0, 7); wg.stroke();
  const disco = new THREE.Mesh(new THREE.CircleGeometry(3.15, 64), new THREE.MeshLambertMaterial({ map: tex(wc) })); disco.rotation.x = -Math.PI / 2; disco.position.y = 0.16; ruleta.add(disco);
  const LR = new Lote(); LR.add(new THREE.CylinderGeometry(3.2, 3.2, 0.3, 48, 1, true), M.grisOsc, 0, 0, 0);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; LR.add(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 5), M.blanco, Math.cos(a) * 3.02, 0.3, Math.sin(a) * 3.02); LR.add(new THREE.SphereGeometry(0.05, 6, 4), M.neon, Math.cos(a + 0.13) * 3.18, 0.1, Math.sin(a + 0.13) * 3.18); }
  LR.meter(ruleta);
  // --- 9/3 puestos: concursantes al oeste detrás de los marcadores, presentador al suroeste ---
  const puestos = [-1.15, 0, 1.15].map(z => ({ x: 5.35, y: 0.3, z, phi: Math.atan2(z, 3.25) }));
  const COLP = ['#e53935', '#fdd835', '#1e6bff'];
  // flechas (punteros) de colores sobre el borde interior
  puestos.forEach((p, i) => { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 4), basic(new THREE.Color(COLP[i]).getHex())); fl.rotation.z = -Math.PI / 2; fl.position.set(3.18, 1.1, p.z * 0.6); P.add(fl); });
  // marcadores rojo/amarillo/azul (una sola textura)
  const [mc, mg] = lienzo(1024, 256); const mtx = tex(mc);
  const marcador = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.2), new THREE.MeshBasicMaterial({ map: mtx })); marcador.position.set(3.95, 1.78, 0); marcador.rotation.y = -Math.PI / 2; marcador.rotation.x = 0; P.add(marcador);
  L.caja(0.25, 1.35, 4.75, M.morado, 4.1, 1.72, 0);
  function pintaMarcadores(vals) { const w = 1024 / 3; for (let i = 0; i < 3; i++) { mg.fillStyle = COLP[i]; mg.fillRect(i * w, 0, w, 256); mg.strokeStyle = '#fff'; mg.lineWidth = 10; mg.strokeRect(i * w + 5, 5, w - 10, 246); mg.fillStyle = '#fff'; mg.font = '900 92px Arial Black, Arial'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.lineWidth = 8; mg.strokeStyle = '#000a'; const t = (vals[i] || 0).toLocaleString('es-ES') + '€'; mg.strokeText(t, i * w + w / 2, 132); mg.fillText(t, i * w + w / 2, 132); } mtx.needsUpdate = true; }
  pintaMarcadores([0, 0, 0]);
  // panel del logo delante del presentador (cara suroeste de la consola)
  const [lc, lg] = lienzo(1024, 384); { const gr = lg.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#6a2bd8'); gr.addColorStop(1, '#13a7c9'); lg.fillStyle = gr; lg.fillRect(0, 0, 1024, 384); lg.fillStyle = '#ffd33a'; lg.strokeStyle = '#8a1a00'; lg.lineWidth = 14; lg.font = '900 120px Arial Black, Arial'; lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.lineJoin = 'round'; lg.strokeText('LA RULETA', 512, 120); lg.fillText('LA RULETA', 512, 120); lg.font = '900 96px Arial Black, Arial'; lg.strokeText('DE LA SUERTE', 512, 270); lg.fillText('DE LA SUERTE', 512, 270); }
  const plogo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.98), new THREE.MeshBasicMaterial({ map: tex(lc) })); const aSW = -Math.PI / 4; plogo.position.set(Math.cos(aSW) * 3.95, 1.62, Math.sin(aSW) * 3.95); plogo.lookAt(0, 1.62, 0); P.add(plogo);
  L.caja(2.7, 1.05, 0.22, M.morado, Math.cos(aSW) * 4.1, 1.6, Math.sin(aSW) * 4.1, -aSW + Math.PI / 2);
  // --- 4 panel de letras (norte) ---
  const PZ = -13, PY = 4.6; const TW = 0.74, TH = 0.98, GAP = 0.06; const ancho = 14 * (TW + GAP), alto = 4 * (TH + GAP);
  const [bc, bg] = lienzo(1400, 420); const btx = tex(bc);
  const tablero = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: btx })); tablero.position.set(0, PY, PZ + 0.12); P.add(tablero);
  // marco celeste escalonado (filas 1 y 4 más cortas)
  const mF = lam(0x8fe3ff, { emissive: 0x1d5a7a }); const mA = lam(0x123a9a);
  L.caja(ancho + 1.0, alto + 0.9, 0.3, mA, 0, PY, PZ - 0.05);
  L.caja(ancho + 1.2, 0.3, 0.45, mF, 0, PY + alto / 2 + 0.45, PZ); L.caja(ancho + 1.2, 0.3, 0.45, mF, 0, PY - alto / 2 - 0.45, PZ);
  L.caja(0.3, alto + 1.2, 0.45, mF, -(ancho / 2 + 0.6), PY, PZ); L.caja(0.3, alto + 1.2, 0.45, mF, ancho / 2 + 0.6, PY, PZ);
  L.caja(ancho + 3.4, 0.14, 0.5, M.neon, 0, PY + alto / 2 + 0.8, PZ + 0.1);
  // pie del panel y franja morada de la categoría
  L.caja(ancho + 1.2, PY - alto / 2 - 0.6, 0.6, M.muro, 0, (PY - alto / 2 - 0.6) / 2, PZ);
  const [cc, cg] = lienzo(1024, 96); const ctx2 = tex(cc);
  const cat = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 0.95, 0.62), new THREE.MeshBasicMaterial({ map: ctx2 })); cat.position.set(0, PY - alto / 2 - 0.95, PZ + 0.32); P.add(cat);
  function pintaCategoria(t) { const gr = cg.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, '#2a0a6a'); gr.addColorStop(0.5, '#7b1fd8'); gr.addColorStop(1, '#2a0a6a'); cg.fillStyle = gr; cg.fillRect(0, 0, 1024, 96); cg.fillStyle = '#fff'; cg.font = '900 60px Arial Black, Arial'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText(t, 512, 52); ctx2.needsUpdate = true; }
  // casillas: filas 0 y 3 tienen 12 (columnas 1..12), filas 1 y 2 tienen 14
  const valida = (f, c) => (f === 1 || f === 2) ? (c >= 0 && c < 14) : (c >= 1 && c <= 12);
  function pintaTablero(cas) {
    bg.fillStyle = '#071a52'; bg.fillRect(0, 0, 1400, 420); const tw = 1400 / 14, th = 420 / 4;
    for (let f = 0; f < 4; f++) for (let c = 0; c < 14; c++) { if (!valida(f, c)) continue; const cs = cas[f * 14 + c]; const x = c * tw + 4, y = f * th + 4, w = tw - 8, h = th - 8;
      if (!cs || cs.letra === null) { bg.fillStyle = '#17a88f'; bg.fillRect(x, y, w, h); bg.strokeStyle = '#7ff3dc'; bg.lineWidth = 3; bg.beginPath(); bg.arc(x + w / 2, y + h / 2, 17, 0, 7); bg.stroke(); bg.beginPath(); bg.arc(x + w / 2, y + h / 2, 7, 0, 7); bg.stroke(); }
      else { bg.fillStyle = cs.luz ? '#2f7dff' : '#fbfbf5'; bg.fillRect(x, y, w, h); if (cs.vista) { bg.fillStyle = '#111'; bg.font = '900 76px Arial Black, Arial'; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillText(cs.letra, x + w / 2, y + h / 2 + 4); } }
      bg.strokeStyle = '#04102e'; bg.lineWidth = 4; bg.strokeRect(x, y, w, h); }
    btx.needsUpdate = true;
  }
  // --- 5 arcos de neón sobre el panel y el techo ---
  for (const [r, z] of [[8.2, PZ + 0.3], [9.0, PZ - 0.3], [9.8, PZ - 0.9]]) L.add(new THREE.TorusGeometry(r, 0.07, 4, 40, Math.PI), M.neon, 0, 1.2, z);
  for (const r of [10, 11.5, 13]) L.add(new THREE.TorusGeometry(r, 0.06, 4, 36, Math.PI * 0.55), M.neon, 2, 12.2, 0, Math.PI, Math.PI / 2, Math.PI * 0.2);
  // --- 6 pantalla gigante del logo (oeste) ---
  const [sc, sg] = lienzo(1024, 1024); dibujaLogo(sg, 1024, true);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), new THREE.MeshBasicMaterial({ map: tex(sc) })); pantalla.position.set(11.2, 5.9, 0); pantalla.rotation.y = -Math.PI / 2; P.add(pantalla);
  L.caja(0.5, 10.0, 10.1, M.muro, 11.6, 5.9, 0);
  L.caja(0.6, 0.35, 10.1, M.blanco, 11.1, 1.3, 0); L.caja(0.6, 0.35, 10.1, M.blanco, 11.1, 10.5, 0);
  // --- 7 torres blancas con franjas azules y rosas ---
  const [tc, tg] = lienzo(128, 512); tg.fillStyle = '#eef1f6'; tg.fillRect(0, 0, 128, 512); for (const [x, col] of [[18, '#1e6bff'], [44, '#ff6fb5'], [70, '#1e6bff'], [96, '#9fd8ff']]) { tg.fillStyle = col; tg.fillRect(x, 0, 12, 512); } for (let y = 30; y < 512; y += 64) { tg.fillStyle = '#c5cbd6'; tg.fillRect(0, y, 128, 6); }
  const mT = lam(0xffffff, { map: tex(tc) });
  const torres = [[11.0, 5.7, 0], [11.0, -5.7, 0], [10.4, 7.6, -0.3], [10.4, -7.6, 0.3], [-8.2, PZ + 0.4, 0], [8.2, PZ + 0.4, 0], [-10.4, PZ + 1.4, 0.6], [10.4, PZ + 1.4, -0.6]];
  torres.forEach(([x, z, r]) => { L.caja(1.3, 10.5, 1.3, mT, x, 5.25, z, r); L.caja(0.16, 10.5, 0.16, M.neon, x + 0.7 * Math.sign(-x || 1) * 0.0 + 0.68, 5.25, z + 0.68, r); });
  // --- 8 arcos de cristal azul junto al panel ---
  const [gc, gg] = lienzo(256, 128); gg.fillStyle = 'rgba(40,120,255,0.38)'; gg.fillRect(0, 0, 256, 128); gg.strokeStyle = 'rgba(210,240,255,0.9)'; gg.lineWidth = 3; for (let x = 0; x <= 256; x += 32) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, 128); gg.stroke(); } for (let y = 0; y <= 128; y += 32) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(256, y); gg.stroke(); }
  const mG = new THREE.MeshBasicMaterial({ map: tex(gc, [6, 2]), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  L.add(new THREE.CylinderGeometry(4.2, 4.2, 5.5, 20, 1, true, Math.PI * 1.0, Math.PI * 0.5), mG, -11.0, 2.75, -10.6);
  L.add(new THREE.CylinderGeometry(4.2, 4.2, 5.5, 20, 1, true, Math.PI * 0.5, Math.PI * 0.5), mG, 11.0, 2.75, -10.6);
  for (const s of [-1, 1]) for (const r of [4.4, 5.0]) L.add(new THREE.TorusGeometry(r, 0.06, 4, 24, Math.PI * 0.5), M.neon, s * 11.0, 5.6, -10.6, s < 0 ? Math.PI : Math.PI / 2, Math.PI / 2);
  // --- 10 gradas azules (este y sur), dos alturas, paredes grises ---
  const [ac, ag] = lienzo(256, 64); ag.fillStyle = '#26324a'; ag.fillRect(0, 0, 256, 64); for (let x = 2; x < 256; x += 32) { ag.fillStyle = '#1f5fd6'; ag.fillRect(x, 6, 26, 44); ag.fillStyle = '#3d86ff'; ag.fillRect(x, 6, 26, 10); }
  const mAs = lam(0xffffff, { map: tex(ac, [12, 1]) }); const mPel = lam(0x8a909b);
  const grada = (x, z, ry, largo) => { for (let k = 0; k < 7; k++) { const sube = k * 0.55 + (k > 3 ? 1.2 : 0), aleja = k * 0.95; const dx = Math.cos(ry) * aleja, dz = -Math.sin(ry) * aleja;
      L.caja(1.0, 0.5 + sube, largo, mPel, x + dx, (0.5 + sube) / 2, z + dz, ry); L.add(new THREE.PlaneGeometry(largo, 0.6), mAs, x + dx - Math.cos(ry) * 0.3, 0.5 + sube + 0.3, z + dz + Math.sin(ry) * 0.3, ry - Math.PI / 2); }
    L.caja(0.6, 1.2, largo, M.muroGris, x + Math.cos(ry) * 3.3, 3.5, z - Math.sin(ry) * 3.3, ry);
    L.caja(0.6, 6, largo, M.muroGris, x + Math.cos(ry) * 7.2, 9, z - Math.sin(ry) * 7.2, ry); };
  grada(-14.5, 1.0, Math.PI, 20); grada(3.0, 15.0, -Math.PI / 2, 16);
  // marcador grande junto a las gradas (3b)
  const marc2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), marcador.material); marc2.position.set(-7.6, 2.3, -3.2); marc2.rotation.y = 1.18; P.add(marc2);
  L.caja(3.6, 1.3, 0.25, M.negro, -7.72, 2.3, -3.25, 1.18); L.caja(0.15, 1.7, 0.15, M.grisOsc, -7.75, 0.85, -3.25);
  // --- 11 monitor colgado (letras dichas) ---
  const [oc, og] = lienzo(512, 192); const otx = tex(oc);
  const monitor = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.12), new THREE.MeshBasicMaterial({ map: otx })); monitor.position.set(-9.5, 9.0, -6.0); monitor.rotation.y = 1.0; P.add(monitor);
  L.caja(3.3, 1.35, 0.3, M.negro, -9.62, 9.0, -6.08, 1.0); L.caja(0.08, 3.5, 0.08, M.viga, -9.65, 11.3, -6.1);
  function pintaMonitor(usadas) { og.fillStyle = '#0a2a9a'; og.fillRect(0, 0, 512, 192); og.fillStyle = '#ffd33a'; og.font = '900 26px Arial'; og.textAlign = 'left'; og.fillText('LETRAS DICHAS', 16, 30); og.fillStyle = '#fff'; og.font = '900 30px Arial'; const t = [...usadas].join(' '); og.fillText(t.slice(0, 26), 16, 90); og.fillText(t.slice(26, 52), 16, 140); otx.needsUpdate = true; }
  pintaMonitor([]);
  // --- 13 entrada: pasillo con marco rosa y muro azul con REGLAS (sala al sur-oeste) ---
  const EZ = 25.0, EX = -10;
  const mAzul = lam(0x22a6dc); const mRosa = lam(0xe9b3b0);
  L.caja(8.8, 5.5, 0.4, mAzul, EX - 5.6, 2.75, EZ - 1.6); L.caja(8.8, 5.5, 0.4, mAzul, EX + 5.6, 2.75, EZ - 1.6); L.caja(2.4, 1.3, 0.4, mAzul, EX, 4.85, EZ - 1.6); L.caja(0.4, 5.5, 12, mAzul, EX - 9, 2.75, EZ + 4); L.caja(0.4, 5.5, 12, mAzul, EX + 9, 2.75, EZ + 4); L.caja(20, 5.5, 0.4, M.muro, EX, 2.75, EZ + 10); L.caja(20, 0.3, 12.4, basic(0x020308), EX, 5.6, EZ + 4.2); L.caja(20, 9, 0.3, basic(0x020308), EX, 10, EZ - 1.6);
  L.caja(0.5, 4.2, 0.9, mRosa, EX - 1.45, 2.1, EZ - 1.4); L.caja(0.5, 4.2, 0.9, mRosa, EX + 1.45, 2.1, EZ - 1.4); L.caja(3.4, 0.5, 0.9, mRosa, EX, 4.45, EZ - 1.4);
  L.add(new THREE.PlaneGeometry(20, 12), M.suelo, EX, 0.01, EZ + 4, 0, -Math.PI / 2);
  const [rc, rg] = lienzo(1024, 384); rg.clearRect(0, 0, 1024, 384); rg.fillStyle = '#ffffff'; rg.textAlign = 'center';
  rg.font = '700 22px Arial'; ['Por favor, no ayudes a los concursantes', 'durante el juego: ni letras ni respuestas.', 'Gira, pide consonantes, compra vocales', 'y resuelve el panel antes que nadie.'].forEach((t, i) => rg.fillText(t, 220, 120 + i * 32));
  rg.fillStyle = '#123a8a'; rg.fillRect(690, 40, 330, 300); rg.fillStyle = '#fff'; rg.font = '900 54px Arial'; rg.fillText('REGLAS', 855, 100); rg.font = '700 19px Arial'; ['La ruleta tiene 24 gajos en euros.', 'Vocal: 50 €. ¡Cuidado con la', 'QUIEBRA y con PIERDE TURNO!', '🆕 INVENTADO · versión de Iker'].forEach((t, i) => rg.fillText(t, 855, 160 + i * 36));
  const reglas = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.9), new THREE.MeshBasicMaterial({ map: tex(rc), transparent: true })); reglas.position.set(EX - 0.1, 2.9, EZ - 1.38); P.add(reglas);
  L.add(new THREE.RingGeometry(1.2, 1.5, 32), M.neon, EX, 0.03, EZ + 5, 0, -Math.PI / 2);
  // puerta en el muro sur del plató (hacia la entrada)
  // --- luces: plató oscuro con focos ---
  scene.background = new THREE.Color(0x04060c); scene.fog = new THREE.Fog(0x04060c, 40, 90);
  scene.children.filter(o => o.isLight).forEach(l => { if (l.isHemisphereLight) l.intensity = 1.05; else l.intensity = 1.25; });
  const foco = new THREE.PointLight(0xbfe0ff, 40, 22, 1.6); foco.position.set(0, 9, -1); scene.add(foco);
  L.meter(P);
  return { P, ruleta, puestos, pintaMarcadores, pintaTablero, pintaCategoria, pintaMonitor, valida, PZ, PY };
}

// Cámaras copiadas de los planos del vídeo de Iker (K = fotograma clave en /keyframes)
export const CAMS = {
  K01: { p: [-10, 4.3, 34.4], m: [-10, 1.6, 22], fov: 66 },
  K02: { p: [7.5, 3.6, 6.0], m: [-6, 1.5, -3], fov: 62 },
  K04: { p: [5.5, 4.0, 8.5], m: [-4, 2.2, -8], fov: 62 },
  K08: { p: [0.1, 5.3, 0.5], m: [0, 0.8, 0], fov: 62 },
  K09: { p: [1.6, 2.45, 0], m: [11.2, 3.1, 0], fov: 70 },
  K10: { p: [0.2, 3.6, -0.2], m: [3.75, 2.2, -3.75], fov: 21 },
  K11: { p: [0.9, 2.3, 1.1], m: [6.5, 2.9, -3.2], fov: 60 },
  K12: { p: [0, 4.4, -6.9], m: [0, 4.35, -13], fov: 58 },
  K13: { p: [3.0, 2.8, 6.5], m: [11.2, 5.0, 0.5], fov: 62 },
  K15: { p: [-6.0, 2.5, -10.5], m: [11.2, 4.5, 0], fov: 62 },
  K16: { p: [-1.5, 3.0, 2.0], m: [4.5, 2.0, -2.5], fov: 62 },
};
