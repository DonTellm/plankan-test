// Fingerstyrning för telefon. Ett finger var som helst på skärmen: håll för att springa, dra åt sidan för att svänga, släpp för att stanna.
// Ett snabbt svep upp hoppar och ett snabbt svep ner smyger. Dubbeltryck och håll kvar för att sprinta.
if (matchMedia('(pointer:coarse)').matches && !new URLSearchParams(location.search).has('test')) {
  const S = globalThis.SVEP = { nere: false, t: 0, yaw: 0, smyg: false, sprint: false, gjort: 0 }, SVANG = .0075;
  let f = null, forra = 0;
  cv.onpointerdown = e => { if (state !== 'play' || f) return; const nu = performance.now(); f = { i: e.pointerId, x: e.clientX, y: e.clientY, spar: [[nu, e.clientX, e.clientY]], svept: false, start: nu, langst: 0 }; S.nere = true; S.t = 0; S.yaw = P.yaw; S.smyg = false; S.sprint = nu - forra < 320; try { cv.setPointerCapture(e.pointerId); } catch (_) {} };
  cv.onpointermove = e => {
    if (!f || f.i !== e.pointerId) return; const nu = performance.now(), dx = e.clientX - f.x; f.x = e.clientX; f.y = e.clientY; f.spar.push([nu, f.x, f.y]); while (f.spar.length > 2 && nu - f.spar[0][0] > 110) f.spar.shift();
    const X = f.x - f.spar[0][1], Y = f.y - f.spar[0][2]; f.langst = Math.max(f.langst, Math.abs(X), Math.abs(Y));
    if (Math.abs(Y) > 34 && Math.abs(Y) > Math.abs(X) * 1.4) { if (!f.svept) { f.svept = true; S.gjort++; if (Y < 0) { S.smyg = false; jump(); } else { S.smyg = true; S.sprint = false; } } return; }
    if (Math.abs(Y) < 8) f.svept = false; if (!f.svept && !P.seat && !tj) S.yaw -= dx * SVANG;
  };
  const slapp = e => { if (!f || f.i !== e.pointerId) return; const nu = performance.now(); forra = nu - f.start < 260 && f.langst < 14 ? nu : 0; f = null; S.nere = S.smyg = S.sprint = false; };
  cv.onpointerup = cv.onpointercancel = slapp; addEventListener('blur', () => { f = null; S.nere = false; });
  // På en stående skärm går kameran lite längre bak, men nära i trappor och under låga tak
  globalThis.KAMB = 0; const lutar = () => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (const q of [-3.5, -2, 0, 1.5]) { const g = ground(P.x + fx * q, P.y + 1.4, P.z + fz * q); if (g && g.f && Math.abs(g.f.y1 - g.f.y0) > .3 || g && Math.abs(g.h - P.y) > .5 && P.gr) return true; } return P.y > EAST.S - .6 && P.x > EAST.X(EAST.street) - 6; };
  const s0 = step; step = dt => {
    { const m = P.tr || state !== 'play' || lutar() ? 0 : 1.7; KAMB += (m - KAMB) * (1 - Math.exp(-dt * (m < KAMB ? 9 : 2.5))); }
    if (state !== 'play' || tj) { S.nere = false; f = null; }
    // En kort paus först, så att ett snabbt svep eller tryck inte blir ett steg
    if (S.nere) S.t += dt; const spring = S.nere && S.t > .11; joy.x = 0; joy.y = spring ? -1 : 0; key.Sprint = spring && S.sprint ? 1 : 0; key.KeyC = spring && S.smyg ? 1 : 0;
    if (S.nere && !P.seat) { P.look = .9; P.flip = P.turn = null; const d = Math.atan2(Math.sin(S.yaw - P.yaw), Math.cos(S.yaw - P.yaw)); P.yaw += d * (1 - Math.exp(-dt * 16)); if (spring) P.pitch += ((P.tr ? -.16 : -.24) - P.pitch) * (1 - Math.exp(-dt * 3)); }
    s0(dt);
  };
  const b0 = begin, ny = () => { b0(); S.nere = false; S.gjort = 0; f = null; setTimeout(() => { if (state === 'play') say('Håll fingret på skärmen för att springa. Dra åt sidan för att svänga.', 5); }, 2600); };
  document.getElementById('go').onclick = document.getElementById('again').onclick = ny;
  document.getElementById('tk').innerHTML = '<b>Håll fingret på skärmen</b> spring <b>Släpp</b> stanna <b>Dra åt sidan</b> sväng <b>Svep upp</b> hoppa <b>Svep ner</b> smyg <b>Dubbeltryck och håll</b> sprinta';
}
