const puppeteer = require('/workspace/menu_unificado/node_modules/puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const dir = '/tmp/ruleta_t_' + process.pid;
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: dir, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const p = await b.newPage(); await p.setViewport({ width: 854, height: 480 }); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto('http://127.0.0.1:28417/www/index.html', { waitUntil: 'load' }); await sleep(2500); await p.mouse.click(427, 240); await sleep(1000); await p.click('#mJugar'); await sleep(9000);
  const log = [];
  for (let i = 0; i < 6; i++) { const st = await p.evaluate(() => ({ panel: document.querySelector('#panel').innerText.slice(0, 60), hud: document.querySelector('#hl').innerText, rot: document.querySelector('#rotulo').innerText }));
    log.push(st);
    const tap = async sel => { const el = await p.$(sel); if (!el) return false; const bb = await el.boundingBox(); if (!bb) return false; await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); return true; };
    if (st.panel.includes('Tu turno')) { await tap('#g'); await sleep(9000); }
    else if (st.panel.includes('Elige letra')) { await tap('[data-l]:not(.off)'); await sleep(5000); }
    else await sleep(5000); }
  await p.screenshot({ path: '/workspace/ruleta_wof_roblox/entrega/menu/juego_partida.png' });
  console.log(JSON.stringify(log, null, 0)); console.log('ERRORES', JSON.stringify(errs)); await b.close(); require('fs').rmSync(dir, { recursive: true, force: true }); })();
