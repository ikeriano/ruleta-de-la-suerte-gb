// Menú principal con el mismo estilo que ¡Ahora Caigo!, Pasapalabra y Rueda la Letra:
// pantalla de título → logo a la izquierda y columna de botones a la derecha (primero dorado, resto azul).
import { logoDataURL } from './plato.js';
import { sfx, desbloquearAudio } from './engine.js';
export const VERSION = 'v1.2 PRUEBA';
const CLAVE = 'ruleta_opciones_v12';
// Opciones nuevas: TODAS apagadas por defecto
const DEF = { publico: false, fps: false };
export function opciones() { try { return { ...DEF, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch (e) { return { ...DEF }; } }
function guardar(o) { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) { } }
let logo = null, apsListo = false;
function iniciarAPS() { if (apsListo || !window.AntenaPS) return; apsListo = true;
  AntenaPS.init({ base: 'aps/', game: document.title || 'La Ruleta de la Suerte', hooks: { canPlay: () => false, play: () => Promise.resolve(), stop: () => { }, onClose: () => { const m = document.getElementById('menu'); if (m) m.classList.remove('hidden'); } } }); }
const boton = (id, titulo, sub, extra = '') => `<div class="mbtn ${extra}" id="${id}"><span class="fp"></span><div>${titulo}<small>${sub}</small></div></div>`;
export function mostrarMenu(acc, directo = false) {
  logo ||= logoDataURL(512);
  let m = document.getElementById('menu'); if (!m) { m = document.createElement('div'); m.id = 'menu'; document.body.appendChild(m); }
  m.classList.remove('hidden');
  const cerrar = () => { m.classList.add('hidden'); m.innerHTML = ''; };
  const principal = () => {
    m.innerHTML = `<div class="mbox"><div class="logo"><img class="mlogo" src="${logo}" alt=""><div class="mtag">EL JUEGO · 3D</div></div>
      <div class="col scroll" id="mcol">
        ${boton('mJugar', 'Jugar', 'Tú contra Carmen y Javi · 3 paneles · plató nuevo copiado de tu vídeo de Roblox')}
        ${boton('mComo', 'Cómo se juega', 'Gira, pide consonantes, compra vocales (50 €) y resuelve')}
        ${boton('mAps', '📺 AntenaPlayStation', 'La tele de AntenaPlayStation · 🆕 INVENTADO')}
        ${boton('mOpc', 'Opciones', 'Público en las gradas y rendimiento · todo apagado al empezar')}
      </div></div><div class="mver">${VERSION} · Ikeriano · Grok Bot</div>`;
    const on = (id, f) => m.querySelector('#' + id).addEventListener('click', () => { sfx.clic(); f(); });
    on('mJugar', () => { cerrar(); acc.jugar(); });
    on('mComo', como); on('mOpc', opc);
    on('mAps', () => { iniciarAPS(); if (window.AntenaPS) { m.classList.add('hidden'); AntenaPS.open(); } });
  };
  const como = () => { m.innerHTML = `<div class="mbox"><div class="logo"><img class="mlogo" src="${logo}" alt=""></div><div class="col text scroll"><div class="tbtn back" id="mVolver">← Volver</div><div class="mtext">
    <p><b>Gira la ruleta</b> y pide una consonante: si está en el panel, ganas lo que marque el gajo por cada letra.</p>
    <p><b>Compra vocales</b> por 50 € cuando tengas dinero.</p><p><b>Resuelve</b> el panel antes que Carmen y Javi.</p>
    <p>¡Cuidado con <b>QUIEBRA</b> (pierdes lo de la ronda) y <b>PIERDE TURNO</b>!</p>
    <p class="small">Plató copiado del vídeo de Roblox de Iker «Wheel of Fortune Roblox · Primer programa del canal». Gajos, paneles y rivales: 🆕 INVENTADO.</p></div></div></div>`;
    m.querySelector('#mVolver').addEventListener('click', () => { sfx.clic(); principal(); }); };
  const opc = () => { const o = opciones(); const fila = (k, t) => `<div class="orow"><label>${t}</label><div class="tbtn ${o[k] ? 'sel' : ''}" data-k="${k}">${o[k] ? 'SÍ' : 'NO'}</div></div>`;
    m.innerHTML = `<div class="mbox"><div class="logo"><img class="mlogo" src="${logo}" alt=""></div><div class="col scroll"><div class="tbtn back" id="mVolver">← Volver</div><h2>Opciones</h2>
      ${fila('publico', 'Público en las gradas 🆕 INVENTADO')}${fila('fps', 'Ver fotogramas por segundo')}</div></div>`;
    m.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { sfx.clic(); const k = b.dataset.k; o[k] = !o[k]; guardar(o); b.classList.toggle('sel', o[k]); b.textContent = o[k] ? 'SÍ' : 'NO'; acc.opciones(); }));
    m.querySelector('#mVolver').addEventListener('click', () => { sfx.clic(); principal(); }); };
  acc.opciones();
  if (directo) return principal();
  // pantalla de título
  m.innerHTML = `<div class="title"><img class="tlogo" src="${logo}" alt=""><div class="tsub">El juego · 3D</div><div class="ttap">TOCA PARA EMPEZAR</div></div><div class="mver">${VERSION}</div>`;
  m.querySelector('.title').addEventListener('click', () => { desbloquearAudio(); sfx.clic(); principal(); }, { once: true });
}
