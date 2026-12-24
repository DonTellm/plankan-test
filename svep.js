// Tumstyrning för telefon. Lägg tummen var som helst: dra upp och håll för att gå, dra längre eller snabbare för att springa.
// Släng upp tummen för att hoppa, dra ner för att gå bakåt, dra åt sidan för att svänga och släpp för att stanna. Dubbeltryck och dra upp för att sprinta.
if (matchMedia('(pointer:coarse)').matches && !new URLSearchParams(location.search).has('test')) {
  // lage: 0 står, 1 går, 2 springer, -1 går bakåt, -2 springer bakåt. Avstånden är i skärmpunkter från platsen där tummen lades ner
  const S = globalThis.SVEP = { nere: false, t: 0, yaw: 0, lage: 0, sprint: false, flyg: 0, klocka: () => performance.now() }, SVANG = .0095, GA = 5, SPRING = 24, BAK = 16, LANGST = 34; // små rörelser räcker: tummen kan ligga kvar långt ner hela tiden
  let f = null, forra = -1e9;
  const fart = nu => { while (f.spar.length > 1 && nu - f.spar[0][0] > 90) f.spar.shift(); const a = f.spar[0]; return { X: f.x - a[1], Y: a[2] - f.y, v: (a[2] - f.y) / Math.max(16, nu - a[0]) }; };
  const hoppa = () => { S.flyg = S.lage && S.t > .06 ? S.lage : 0; jump(); };
  const nytt = u => { const l = S.lage, n = u > (l === 2 ? 13 : SPRING) || u > 14 && fart(S.klocka()).v > .3 ? 2 : u > (l > 0 ? 1 : GA) ? 1 : u < (l === -2 ? -24 : -32) ? -2 : u < (l < 0 ? -7 : -BAK) ? -1 : 0; if (n === l) return; if (n < 0 && l >= 0 && !P.seat && !tj) S.yaw += Math.PI; if (!l) S.t = 0; S.lage = n; };
  cv.onpointerdown = e => { if (state !== 'play' || f) return; const nu = S.klocka(); f = { i: e.pointerId, x: e.clientX, y: e.clientY, y0: e.clientY, spar: [[nu, e.clientX, e.clientY]], hopp: false, start: nu, langst: 0 }; S.nere = true; S.t = S.lage = S.flyg = 0; S.yaw = P.yaw; S.sprint = nu - forra < 320; try { cv.setPointerCapture(e.pointerId); } catch (_) {} };
  cv.onpointermove = e => {
    if (!f || f.i !== e.pointerId) return; const nu = S.klocka(), dx = e.clientX - f.x, sist = f.spar[f.spar.length - 1]; if (nu - sist[0] > 40) f.spar.push([nu - 16, f.x, f.y]); /* låg tummen stilla börjar svepet nu */ f.x = e.clientX; f.y = e.clientY; f.spar.push([nu, f.x, f.y]); const q = fart(nu); f.langst = Math.max(f.langst, Math.abs(q.X), Math.abs(q.Y));
    // ett kort snabbt svep uppåt hoppar direkt, tummen kan ligga kvar. De första ögonblicken är svepet starten på ett steg, då krävs ett snabbare
    if (q.Y > (nu - f.start > 220 ? 20 : 42) && q.v > (nu - f.start > 220 ? .4 : 1.1) && q.Y > Math.abs(q.X) * 1.2) { if (!f.hopp) { f.hopp = true; hoppa(); } } else if (q.v < .22) f.hopp = false;
    if (Math.abs(q.Y) < Math.abs(q.X) * 2.5 && !P.seat && !tj) S.yaw -= dx * SVANG;
    // tummens utgångsläge följer med, så att det alltid är nära till att stanna eller backa
    f.y0 = Math.max(f.y - LANGST, Math.min(f.y + LANGST, f.y0)); nytt(f.y0 - f.y);
  };
  const slapp = e => { if (!f || f.i !== e.pointerId) return; const nu = S.klocka(), q = fart(nu); if (e.type === 'pointerup' && !f.hopp && q.Y > 14 && q.v > .28 && q.Y > Math.abs(q.X) * 1.2) { f.hopp = true; hoppa(); } forra = nu - f.start < 260 && f.langst < 14 ? nu : -1e9; f = null; S.nere = false; S.lage = 0; };
  cv.onpointerup = cv.onpointercancel = slapp; addEventListener('blur', () => { f = null; S.nere = false; S.lage = S.flyg = 0; });
  // På en stående skärm går kameran lite längre bak, men nära i trappor och under låga tak
  globalThis.KAMB = 0; const lutar = () => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (const q of [-3.5, -2, 0, 1.5]) { const g = ground(P.x + fx * q, P.y + 1.4, P.z + fz * q); if (g && g.f && Math.abs(g.f.y1 - g.f.y0) > .3 || g && Math.abs(g.h - P.y) > .5 && P.gr) return true; } return P.y > EAST.S - .6 && P.x > EAST.X(EAST.street) - 6; };
  const s0 = step; step = dt => {
    { const m = P.tr || state !== 'play' || lutar() ? 0 : 1.7; KAMB += (m - KAMB) * (1 - Math.exp(-dt * (m < KAMB ? 9 : 2.5))); }
    if (state !== 'play' || tj) { S.nere = false; S.lage = S.flyg = 0; f = null; }
    // En kort paus först, så att ett snabbt kast inte blir ett steg. I ett hopp behåller han farten tills han landar
    if (S.nere) S.t += dt; if (S.flyg && P.gr && !(P.vy > 0)) S.flyg = 0; const l = S.nere && S.lage && S.t > .06 ? S.lage : S.flyg, kor = l !== 0; joy.x = 0; joy.y = kor ? -1 : 0; key.Sprint = l === 2 && S.sprint ? 1 : 0; key.KeyC = Math.abs(l) === 1 ? 1 : 0;
    if (S.nere && !P.seat) { P.look = .9; P.flip = P.turn = null; const d = Math.atan2(Math.sin(S.yaw - P.yaw), Math.cos(S.yaw - P.yaw)); P.yaw += Math.abs(d) > 1 ? Math.sign(d) * Math.min(Math.abs(d), dt * 9) : d * (1 - Math.exp(-dt * 26)); if (kor) P.pitch += ((P.tr ? -.16 : -.24) - P.pitch) * (1 - Math.exp(-dt * 3)); }
    s0(dt);
  };
  const b0 = begin, ny = () => { b0(); S.nere = false; S.lage = S.flyg = 0; f = null; setTimeout(() => { if (state === 'play') say('Skjut tummen lite uppåt för att gå, lite till för att springa', 5); }, 2600); };
  document.getElementById('go').onclick = document.getElementById('again').onclick = ny;
  document.getElementById('tk').innerHTML = '<b>Skjut tummen lite uppåt</b> gå <b>Lite till</b> spring <b>Snärta uppåt</b> hoppa <b>Neråt</b> gå bakåt <b>Åt sidan</b> sväng <b>Släpp</b> stanna <b>Dubbeltryck och skjut upp</b> sprinta';
}
