// Vídeo de demostración (solo con ?demo&rec): cámara en movimiento por los planos del vídeo de Iker
export function crearDemo(J) {
  const { camObj, camMira, setFov, CAMS, colocar, casillas, repinta, PL, giro, base, setModo, usadas } = J;
  colocar('TORTILLA DE PATATAS CON CEBOLLA', 'COMIDA Y BEBIDA'); ['T', 'L'].forEach(l => casillas.forEach(c => { if (c.letra && base(c.letra) === l) c.vista = c.dicha = true; })); repinta(); PL.pintaMarcadores([300, 0, 150]); usadas.add('T'); usadas.add('L'); PL.pintaMonitor(usadas);
  const C = k => ({ p: CAMS[k].p, m: CAMS[k].m, fov: CAMS[k].fov });
  const P = (p, m, fov = 62) => ({ p, m, fov });
  // tramos: [inicio, fin, desde, hasta]
  const T = [
    [0, 2.6, C('K01'), P([-10, 2.2, 24.5], [-9, 2.4, 14], 62)],
    [2.6, 6.0, P([-10, 2.2, 24.5], [-9, 2.4, 14], 62), C('K02')],
    [6.0, 9.0, C('K02'), C('K04')],
    [9.0, 11.2, P([0.6, 8.2, 1.6], [0, 0.8, 0], 60), C('K08')],
    [11.2, 14.6, C('K11'), P([-0.4, 2.5, 1.0], [8, 3.2, -3.0], 58)],
    [14.6, 19.0, P([0, 4.2, -4.4], [0, 4.4, -13], 62), C('K12')],
    [19.0, 22.0, P([1.6, 2.8, 0.4], [3.75, 2.3, -3.75], 56), C('K10')],
    [22.0, 25.0, C('K09'), P([-0.6, 3.0, 0], [11.2, 5.6, 0], 50)],
    [25.0, 28.5, C('K13'), C('K15')],
  ];
  const ease = x => x * x * (3 - 2 * x); const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  let t0 = null, girado = false, luz = false, rev = 0, lista = [];
  return (dt, t) => {
    if (t0 === null) t0 = t; const s = t - t0; window.__demoT = s;
    const tr = T.find(x => s >= x[0] && s < x[1]) || T[T.length - 1]; const k = ease(Math.min(1, (s - tr[0]) / (tr[1] - tr[0])));
    camObj.set(...lerp(tr[2].p, tr[3].p, k)); camMira.set(...lerp(tr[2].m, tr[3].m, k)); setFov(tr[2].fov + (tr[3].fov - tr[2].fov) * k);
    if (s >= 9.3 && !girado) { girado = true; giro.v = 9.5; giro.fr = 2.0; }
    if (s >= 15.0 && !luz) { luz = true; lista = casillas.filter(c => c.letra && !c.dicha && base(c.letra) === 'A'); lista.forEach(c => { c.dicha = true; c.luz = true; }); repinta(); usadas.add('A'); PL.pintaMonitor(usadas); }
    while (luz && rev < lista.length && s >= 15.9 + rev * 0.45) { const c = lista[rev++]; c.luz = false; c.vista = true; repinta(); if (rev === lista.length) PL.pintaMarcadores([300 + 300 * lista.length, 0, 150]); }
    setModo(s >= 19 && s < 22 ? 'habla' : s >= 22 ? 'celebra' : 'idle');
    window.__demoFin = s >= 28.5;
  };
}
