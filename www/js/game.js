import { THREE, crearEscena, cil, mat, persona, personaAzar, animarPersona, panel, ocultarPanel, rotulo, voz, sfx, espera, euros, $ } from './engine.js';
import { crearPlato, CAMS } from './plato.js';
import { mostrarMenu, opciones, VERSION } from './menu.js';
const Q = new URLSearchParams(location.search);
const { scene, cam, onFrame, REC } = crearEscena(0x04060c);
// Gajos de la ruleta: importes INVENTADOS (inspirados en el formato), con Quiebra y Pierde Turno.
const GAJOS = [25, 50, 'QUIEBRA', 75, 100, 25, 150, 'PIERDE TURNO', 50, 200, 75, 25, 'QUIEBRA', 100, 50, 300, 25, 75, 'PIERDE TURNO', 150, 50, 100, 25, 500];
// Frases: refranes populares (dominio público) y frases INVENTADAS
const FRASES = [['REFRÁN', 'MÁS VALE TARDE QUE NUNCA'], ['REFRÁN', 'A QUIEN MADRUGA DIOS LE AYUDA'], ['REFRÁN', 'NO HAY MAL QUE POR BIEN NO VENGA'], ['COMIDA Y BEBIDA', 'TORTILLA DE PATATAS CON CEBOLLA'],
  ['LUGAR', 'LA PLAZA MAYOR DE SALAMANCA'], ['REFRÁN', 'EN CASA DEL HERRERO CUCHILLO DE PALO'], ['COSA', 'UNA CAJA LLENA DE SORPRESAS'], ['DEPORTE', 'PARTIDO DE BALONCESTO'],
  ['REFRÁN', 'PERRO LADRADOR POCO MORDEDOR'], ['LUGAR', 'LA PUERTA DEL SOL DE MADRID'], ['COMIDA Y BEBIDA', 'PAELLA VALENCIANA'], ['REFRÁN', 'OJOS QUE NO VEN CORAZÓN QUE NO SIENTE']];
const VOC = 'AEIOUÁÉÍÓÚ', CONS = 'BCDFGHJKLMNÑPQRSTVWXYZ', COSTE_VOCAL = 50;
const base = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('N\u0303', 'Ñ');
// --- Plató copiado del vídeo de Roblox de Iker ---
const PL = crearPlato(scene, GAJOS); const ruleta = PL.ruleta;
// --- Personajes (se mueven libres; no copian poses) ---
const NOMBRES = ['Tú', 'Carmen', 'Javi'];
const atriles = PL.puestos.map((pu, i) => { const p = personaAzar(); p.scale.setScalar(1.12); p.position.set(pu.x, pu.y, pu.z); p.rotation.y = -Math.PI / 2; scene.add(p);
  return { p, pu, base: p.position.clone(), total: 0, ronda: 0, nombre: NOMBRES[i] }; });
const presentador = persona({ ropa: 0x1c1f26, pant: 0x1c1f26, pelo: 0x5a3418, piel: 0xf1c27d }); presentador.scale.setScalar(1.12);
{ const corbata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.02), mat(0xc62828)); corbata.position.set(0, 1.25, 0.16); presentador.add(corbata); }
const aSW = -Math.PI / 4; presentador.position.set(Math.cos(aSW) * 5.3, 0.3, Math.sin(aSW) * 5.3); presentador.lookAt(0, 0.3, 0); scene.add(presentador);
const azafata = persona({ ropa: 0xf5f5f5, pant: 0xf5f5f5, pelo: 0xd9b26a, piel: 0xf1c27d }); azafata.scale.setScalar(1.08); azafata.position.set(6.3, 0, PL.PZ + 1.0); scene.add(azafata);
// Público en las gradas (opción 🆕, apagada por defecto): instancias = 2 llamadas de dibujo
let publico = null;
function ponerPublico(on) { if (publico) { scene.remove(publico); publico = null; } if (!on) return; publico = new THREE.Group(); const N = 120;
  const cuerpo = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.7, 0.35), new THREE.MeshLambertMaterial(), N), cab = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshLambertMaterial(), N);
  const o = new THREE.Object3D(), c = new THREE.Color(); const ROP = [0xc0392b, 0x2980b9, 0x27ae60, 0x8e44ad, 0xf39c12, 0x16a085, 0xe84393, 0xecf0f1], PIE = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
  for (let i = 0; i < N; i++) { const este = i < 70, k = este ? i : i - 70, fila = k % 7, col = Math.floor(k / 7); const sube = fila * 0.55 + (fila > 3 ? 1.2 : 0) + 1.0, aleja = fila * 0.95 - 0.2;
    const x = este ? -14.5 - aleja : -4.5 + col * 1.5, z = este ? -8 + col * 1.75 : 15 + aleja; o.position.set(x, sube + 0.35, z); o.rotation.y = este ? Math.PI / 2 : Math.PI; o.updateMatrix(); cuerpo.setMatrixAt(i, o.matrix); cuerpo.setColorAt(i, c.setHex(ROP[i % ROP.length]));
    o.position.y += 0.6; o.updateMatrix(); cab.setMatrixAt(i, o.matrix); cab.setColorAt(i, c.setHex(PIE[i % PIE.length])); }
  publico.add(cuerpo, cab); scene.add(publico); }
// --- Panel: 4 filas (12, 14, 14, 12) ---
const casillas = []; for (let f = 0; f < 4; f++) for (let c = 0; c < 14; c++) casillas.push({ f, c, letra: null, vista: false, dicha: false, luz: false });
const repinta = () => PL.pintaTablero(casillas);
let frase = '', usadas = new Set(), turno = 0, modo = 'idle', giro = { v: 0 }, gajo = null, partida = 0;
function colocar(txt, cat) { usadas.clear(); PL.pintaMonitor([]); casillas.forEach(c => { c.letra = null; c.vista = c.dicha = c.luz = false; });
  const pal = txt.split(' '); const cap = [12, 14, 14, 12];
  let filas = null; for (const ini of [1, 0]) { const fs = [[]]; let r = ini, ok = true; for (const p of pal) { const l = fs[fs.length - 1]; if ((l.concat(p).join(' ')).length <= cap[r]) l.push(p); else { r++; if (r > 3 || p.length > cap[r]) { ok = false; break; } fs.push([p]); } } if (ok) { filas = { fs, ini }; break; } }
  if (!filas) filas = { fs: [[txt.slice(0, 14)]], ini: 1 };
  filas.fs.forEach((ws, fi) => { const r = filas.ini + fi, s = ws.join(' '); const c0 = (r === 0 || r === 3 ? 1 : 0) + Math.floor((cap[r] - s.length) / 2); [...s].forEach((ch, k) => { if (ch !== ' ') casillas[r * 14 + c0 + k].letra = ch; }); });
  repinta(); PL.pintaCategoria(cat); }
function destapa(L) { const lista = casillas.filter(c => c.letra && !c.dicha && base(c.letra) === L); lista.forEach(c => { c.dicha = true; c.luz = true; }); repinta();
  lista.forEach((c, k) => setTimeout(() => { c.luz = false; c.vista = true; repinta(); sfx.tic(); }, 700 + k * 450)); return lista.length; }
const resuelto = () => casillas.every(c => !c.letra || c.dicha);
const pendientes = t => [...new Set(casillas.filter(c => c.letra && !c.dicha).map(c => base(c.letra)))].filter(l => t.includes(l));
function hud() { $('#hl').textContent = 'Panel ' + (partida + 1) + '/3 · Turno: ' + atriles[turno].nombre; $('#hr').textContent = atriles.map(a => a.nombre + ' ' + a.ronda + '€').join(' · '); PL.pintaMarcadores(atriles.map(a => a.ronda)); }
// --- Cámara ---
const camObj = new THREE.Vector3(7.6, 4.6, 12.5), camMira = new THREE.Vector3(0, 1.5, -2), camPos = camObj.clone(), mira = camMira.clone(); let fovObj = 62;
const vista = (k) => { const c = CAMS[k]; camObj.set(...c.p); camMira.set(...c.m); fovObj = c.fov; };
const fijar = (k) => { vista(k); camPos.copy(camObj); mira.copy(camMira); cam.fov = fovObj; cam.updateProjectionMatrix(); };
let orbita = false, demo = null, fpsEl = null, fpsN = 0, fpsT = 0;
// paseo de la azafata por delante del panel y movimientos libres
const paseo = { x: 6.3, obj: 6.3, espera: 0 };
onFrame((dt, t) => {
  if (demo) demo(dt, t);
  else if (orbita) { const a = t * 0.07; camObj.set(Math.cos(a) * 9.2, 5.4 + Math.sin(t * 0.2) * 0.8, Math.sin(a) * 9.2); camMira.set(0, 2.2, -1.5); }
  const k = 1 - Math.pow(0.03, dt); if (demo) { camPos.copy(camObj); mira.copy(camMira); } else { camPos.lerp(camObj, k); mira.lerp(camMira, k); } cam.position.copy(camPos); cam.lookAt(mira); if (Math.abs(cam.fov - fovObj) > 0.05) { cam.fov += (fovObj - cam.fov) * (demo ? 1 : k); cam.updateProjectionMatrix(); }
  if (giro.v > 0) { ruleta.rotation.y += giro.v * dt; giro.v = Math.max(0, giro.v - giro.fr * dt); if (Math.random() < giro.v * dt * 3) sfx.tic(); if (giro.v === 0 && giro.fin) { const f = giro.fin; giro.fin = null; f(); } }
  // azafata: va y viene por delante del panel
  if (Math.abs(paseo.obj - paseo.x) < 0.05) { paseo.espera -= dt; if (paseo.espera <= 0) { paseo.obj = -5.5 + Math.random() * 11; paseo.espera = 1.5 + Math.random() * 2.5; } animarPersona(azafata, t); azafata.rotation.y += (0 - azafata.rotation.y) * k; }
  else { const s = Math.sign(paseo.obj - paseo.x); paseo.x += s * Math.min(1.3 * dt, Math.abs(paseo.obj - paseo.x)); azafata.rotation.y = s * Math.PI / 2; animarPersona(azafata, t * 0.45, 'corre'); }
  azafata.position.x = paseo.x;
  animarPersona(presentador, t, modo === 'habla' ? 'habla' : 'idle'); presentador.position.y = 0.3 + Math.abs(Math.sin(t * 1.3)) * 0.02;
  atriles.forEach((a, i) => { animarPersona(a.p, t + i, modo === 'celebra' && i === turno ? 'celebra' : 'idle'); a.p.position.z = a.base.z + Math.sin(t * 0.7 + i * 2) * 0.08; a.p.rotation.y = -Math.PI / 2 + Math.sin(t * 0.5 + i) * 0.25; });
  if (publico) { publico.children[0].position.y = publico.children[1].position.y = Math.abs(Math.sin(t * 3)) * 0.04; }
  if (fpsEl) { fpsN++; fpsT += dt; if (fpsT > 1) { fpsEl.textContent = Math.round(fpsN / fpsT) + ' fps'; fpsN = 0; fpsT = 0; } }
});
// --- Flujo del juego ---
function menu() { modo = 'idle'; orbita = true; ocultarPanel(); $('#hud').style.visibility = 'hidden'; partida = 0; atriles.forEach(a => { a.total = 0; a.ronda = 0; }); colocar('LA RULETA DE LA SUERTE', 'CONCURSO'); casillas.forEach(c => { c.vista = c.dicha = true; }); repinta(); PL.pintaMarcadores([0, 0, 0]);
  mostrarMenu({ jugar: () => { orbita = false; $('#hud').style.visibility = ''; sfx.sintonia(); voz('rul_bienvenida'); vista('K02'); setTimeout(nuevoPanel, 1800); }, opciones: aplicaOpciones }); }
function aplicaOpciones() { const o = opciones(); ponerPublico(o.publico); if (o.fps && !fpsEl) { fpsEl = document.createElement('div'); fpsEl.style.cssText = 'position:fixed;left:8px;bottom:22px;z-index:99;font:800 12px Arial;color:#0f0;text-shadow:0 1px 2px #000'; document.body.appendChild(fpsEl); } if (!o.fps && fpsEl) { fpsEl.remove(); fpsEl = null; } }
function nuevoPanel() { const [cat, f] = FRASES[Math.floor(Math.random() * FRASES.length)]; frase = f; colocar(f, cat); atriles.forEach(a => a.ronda = 0); turno = partida % 3; hud(); vista('K12'); setTimeout(jugar, 1500); }
const vistaPanel = () => vista('K12');
function jugar() { hud(); modo = 'habla'; if (turno === 0) miTurno(); else cpu(); }
function miTurno() { vista('K09'); const a = atriles[0];
  panel(`<h2>Tu turno · Llevas ${a.ronda} €</h2><span class="btn" id="g">🎡 GIRAR</span><span class="btn sec ${a.ronda < COSTE_VOCAL ? 'off' : ''}" id="v">COMPRAR VOCAL</span><span class="btn ok" id="r">RESOLVER</span>`, [['#g', () => girar(pedirConsonante)], ['#v', () => { if (a.ronda >= COSTE_VOCAL) pedirLetra(VOC.slice(0, 5), L => { a.ronda -= COSTE_VOCAL; letra(L, 0); }); }], ['#r', resolver]]); }
function gajoBajo(k) { const n = GAJOS.length, s = Math.PI * 2 / n; let a = (PL.puestos[k].phi + ruleta.rotation.y) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return GAJOS[Math.floor(a / s) % n]; }
function girar(cb) { ocultarPanel(); vista('K08'); voz('rul_gira'); giro.v = 7 + Math.random() * 5; giro.fr = 2.2 + Math.random(); setTimeout(() => { if (giro.v > 0) vista('K11'); }, 1800);
  giro.fin = () => { gajo = gajoBajo(turno); rotulo(typeof gajo === 'number' ? gajo + ' €' : gajo, 1500); setTimeout(() => cb(gajo), 1500); }; }
function sigTurno() { turno = (turno + 1) % 3; hud(); setTimeout(jugar, 900); }
function pedirLetra(set, cb) { let h = '<h2>Elige letra</h2><div class="rej">'; for (const L of set) h += `<span class="btn ${usadas.has(L) ? 'off' : ''}" data-l="${L}">${L}</span>`; panel(h + '</div>', [['[data-l]', b => { if (usadas.has(b.dataset.l)) return; ocultarPanel(); cb(b.dataset.l); }]]); }
function pedirConsonante(g) { if (g === 'QUIEBRA') { atriles[0].ronda = 0; sfx.mal(); voz('rul_quiebra'); hud(); return sigTurno(); } if (g === 'PIERDE TURNO') { sfx.mal(); return sigTurno(); } pedirLetra(CONS, L => letra(L, g)); }
function letra(L, valor) { usadas.add(L); PL.pintaMonitor(usadas); vistaPanel(); const n = destapa(L); const a = atriles[turno];
  if (n) { sfx.bien(); a.ronda += valor * n; rotulo(`${n} × ${L}` + (valor ? ` = ${valor * n} €` : ''), 1400); hud(); if (resuelto()) return setTimeout(() => gana(turno), 1300 + n * 450); setTimeout(() => turno === 0 ? miTurno() : cpu(), 1600 + n * 450); }
  else { sfx.mal(); rotulo('No hay ' + L, 1200); voz('rul_nohay'); sigTurno(); } }
function resolver() { const ops = [frase]; const otras = FRASES.map(f => f[1]).filter(f => f !== frase && Math.abs(f.length - frase.length) < 10).sort(() => Math.random() - 0.5); ops.push(...otras.slice(0, 2)); let k = 0; while (ops.length < 3) { const f = FRASES[k++][1]; if (!ops.includes(f)) ops.push(f); } ops.sort(() => Math.random() - 0.5);
  panel('<h2>¿Cuál es el panel?</h2>' + ops.map((o, i) => `<span class="btn" data-o="${i}" style="display:block">${o}</span>`).join(''), [['[data-o]', b => { if (ops[+b.dataset.o] === frase) gana(0); else { sfx.mal(); rotulo('¡No es correcto!'); sigTurno(); } }]]); }
async function cpu() { const a = atriles[turno]; ocultarPanel(); vista('K10'); rotulo('Turno de ' + a.nombre, 1200); await espera(1400);
  const tot = casillas.filter(c => c.letra).length, desc = casillas.filter(c => c.letra && c.dicha).length / tot;
  if (desc > 0.65 && Math.random() < 0.7) { rotulo(a.nombre + ' resuelve: ' + frase, 2200); await espera(2200); return gana(turno); }
  const vocs = pendientes('AEIOU'); if (a.ronda >= 100 && vocs.length && Math.random() < 0.4) { a.ronda -= COSTE_VOCAL; const L = vocs[0]; rotulo(a.nombre + ' compra la ' + L, 1200); await espera(1200); return letra(L, 0); }
  girar(async g => { if (g === 'QUIEBRA') { a.ronda = 0; sfx.mal(); hud(); return sigTurno(); } if (g === 'PIERDE TURNO') { sfx.mal(); return sigTurno(); }
    const buenas = pendientes(CONS), todas = [...CONS].filter(l => !usadas.has(l)); const L = Math.random() < 0.6 && buenas.length ? buenas[Math.floor(Math.random() * buenas.length)] : todas[Math.floor(Math.random() * todas.length)];
    rotulo(a.nombre + ' pide la ' + L, 1200); await espera(1300); letra(L, g); }); }
async function gana(i) { casillas.forEach(c => { if (c.letra) { c.vista = c.dicha = true; c.luz = false; } }); repinta(); const a = atriles[i]; turno = i; a.total += Math.max(a.ronda, 100); modo = 'celebra'; sfx.aplauso(); vistaPanel(); voz(i === 0 ? 'rul_resuelto' : 'rul_otro'); rotulo(a.nombre + ' resuelve el panel', 2000); hud(); await espera(2600); vista('K02');
  partida++; if (partida < 3) return panel(`<h2>Marcador</h2><p>${atriles.map(x => x.nombre + ': ' + euros(x.total)).join('<br>')}</p><span class="btn" id="s">SIGUIENTE PANEL</span>`, [['#s', nuevoPanel]]);
  const mej = atriles.reduce((m, x) => x.total > m.total ? x : m); panel(`<h1>${mej === atriles[0] ? '¡Has ganado!' : 'Gana ' + mej.nombre}</h1><p>${atriles.map(x => x.nombre + ': ' + euros(x.total)).join('<br>')}</p><span class="btn" id="o">MENÚ PRINCIPAL</span>`, [['#o', menu]]); }
// --- Modos de prueba: ?cam=K09 (plano fijo para comparar) y ?demo (vídeo en movimiento) ---
window.__juego = { fijar, colocar, casillas, repinta, PL, ruleta, giro, atriles, ponerPublico, vista, destapa, usadas };
if (Q.get('cam')) { document.body.classList.add('limpio'); colocar('TORTILLA DE PATATAS CON CEBOLLA', 'COMIDA Y BEBIDA'); ['A', 'T', 'N'].forEach(l => casillas.forEach(c => { if (c.letra && base(c.letra) === l) c.vista = c.dicha = true; })); repinta(); PL.pintaMarcadores([300, 0, 150]); fijar(Q.get('cam')); paseo.x = paseo.obj = 5.6; paseo.espera = 1e9; }
else if (Q.has('demo')) { import('./demo.js').then(m => { document.body.classList.add('limpio'); demo = m.crearDemo({ camObj, camMira, setFov: f => fovObj = f, CAMS, colocar, casillas, repinta, PL, giro, atriles, base, setModo: x => modo = x, usadas, paseo }); }); }
else menu();
