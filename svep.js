// Svepstyrning för telefon: hjälten springer själv framåt, och man sveper för att byta fil, hoppa, smyga och svänga.
if (matchMedia('(pointer:coarse)').matches && !new URLSearchParams(location.search).has('test')) {
  const Q = Math.PI / 2, FIL = 1.35, S = globalThis.SVEP = { gar: false, hd: Q, fil: 0, sprint: 0, smyg: 0, dorr: null, ut: false, stopp: 0, tr: null, nyss: 0, lart: 0 };
  // Riktningen är alltid ett av fyra väderstreck. Fram är (fx, fz), höger är (hx, hz) och filen mäts längs höger.
  const fram = h => [-Math.round(Math.sin(h)), -Math.round(Math.cos(h))], hoger = h => [Math.round(Math.cos(h)), -Math.round(Math.sin(h))];
  const sida = () => { const [a, b] = hoger(S.hd); return (P.tr ? P.lx : P.x) * a + (P.tr ? P.lz : P.z) * b; };
  const spring = () => { if (!S.gar) { S.gar = true; S.fil = sida(); S.stopp = 0; } }, stanna = () => { S.gar = false; S.dorr = null; S.ut = false; S.sprint = 0; };
  const vrid = h => { S.hd = wrap(h); S.fil = sida(); };
  const ledig = (x, z) => { const g = !hit(x, P.y, z) && ground(x, P.y, z); return !!g && P.y - g.h < 1.2; };
  // Fri väg några meter fram i en fil
  const fri = (fil, l = 1.6) => { const [fx, fz] = fram(S.hd), [a, b] = hoger(S.hd), d = fil - sida(); for (let q = .4; q <= l; q += .4) if (!ledig(P.x + a * d + fx * q, P.z + b * d + fz * q)) return false; return true; };
  const vidSparr = () => { const [fx] = fram(S.hd); return gates.some(q => Math.abs(P.y - q.H) < 1 && Math.abs(q.x - P.x) < 4.5 && P.z > q.z0 - 1 && P.z < q.z1 + 1 && (q.x - P.x) * fx > -1); };
  const tag = dz => { let b = null, m = 9; for (const r of trains) if (r.open > .8 && Math.sign(r.z) === dz && Math.abs(P.y) < .6 && Math.abs(P.z) < 5) for (const d of DOORS) { const q = Math.abs(r.x + d - P.x); if (q < m) { m = q; b = r.x + d; } } return b; };
  // På perrongen finns tre fasta filer, som i ett löparspel
  const FILER = S.FILER = [-2.7, 0, 2.7], narst = () => ST.reduce((m, x) => Math.abs(x - P.x) < Math.abs(m - P.x) ? x : m), perrong = S.perrong = () => !P.tr && Math.abs(P.y) < .6 && Math.abs(P.z) < 4.6 && Math.abs(P.x - narst()) < 72 && Math.round(Math.cos(S.hd)) === 0;
  const sidled = d => { S.runtom = null;
    const [a, b] = hoger(S.hd), dz = b * d;
    if (P.tr) { const r = P.tr, ut = r.z < 0 ? 1 : -1; if (dz === ut && r.open > .8) { S.fore = S.hd; S.dorr = DOORS.reduce((m, q) => Math.abs(q - P.lx) < Math.abs(m - P.lx) ? q : m, 99); S.hd = wrap(S.hd - d * Q); S.ut = S.gar = true; S.stopp = 0; return; } if (!S.gar) vrid(S.hd - d * Q); return; }
    const x = dz && (!S.gar || P.z * dz > 2.3) ? tag(dz) : null; if (x !== null) { // i farten kliver han bara på från filen närmast tåget
      S.fore = S.hd; S.dorr = x; S.hd = wrap(S.hd - d * Q); S.gar = true; S.stopp = 0; return; }
    if (!S.gar) { vrid(S.hd - d * Q); return; }
    if (perrong()) { const nu = FILER.reduce((m, z, k) => Math.abs(z - (S.vill ?? P.z)) < Math.abs(FILER[m] - (S.vill ?? P.z)) ? k : m, 0), k = Math.max(0, Math.min(2, nu + b * d)); S.vill = FILER[k]; S.fil = S.vill * b; return; }
    // Går hela filbytet inte så tas så mycket som får plats
    for (const k of [1, .7, .4]) { const f = S.fil + d * FIL * k, e = f - sida(); if (ledig(P.x + a * e, P.z + b * e)) { S.fil = f; return; } }
  };
  const svep = r => {
    if (state !== 'play' || tj) return; S.lart++;
    if (P.seat) { if (r === 'upp') { spring(); joy.y = -1; } return; }
    if (r === 'upp') { if (S.gar) { S.smyg = 0; jump(); } else { const hinder = !P.tr && !fri(sida(), 1.2); spring(); if (hinder) jump(); } } else if (r === 'ner') { S.sprint = 0; if (!S.gar) vrid(S.hd + 2 * Q); else if (P.tr) S.smyg = 2.5; else { S.duck = .8; if (!P.gr) P.vy = Math.min(P.vy, -9); } } else sidled(r === 'v' ? -1 : 1);
  };
  const tryck = () => { if (state !== 'play' || tj || P.seat) return; const nu = performance.now(); if (nu - S.nyss < 320) { S.nyss = 0; S.smyg = 0; spring(); S.sprint = 5; } else { S.nyss = nu; if (S.gar) stanna(); else spring(); } };
  let f = null; cv.onpointerdown = e => { if (state !== 'play') return; f = { i: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), k: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} };
  cv.onpointermove = e => { if (!f || f.i !== e.pointerId || f.k) return; const x = e.clientX - f.x, y = e.clientY - f.y; if (Math.max(Math.abs(x), Math.abs(y)) < 30) return; f.k = 1; svep(Math.abs(x) > Math.abs(y) ? x < 0 ? 'v' : 'h' : y < 0 ? 'upp' : 'ner'); };
  cv.onpointerup = e => { if (f && !f.k && performance.now() - f.t < 350) tryck(); f = null; }; cv.onpointercancel = () => { f = null; };
  // I trappor och under låga tak går kameran nära, annars hamnar den ovanför taket
  globalThis.KAMB = 0; const lutar = () => { for (const q of [-3.5, -2, 0, 1.5]) { const [fx, fz] = fram(S.hd), g = ground(P.x + fx * q, P.y + 1.4, P.z + fz * q); if (g && g.f && Math.abs(g.f.y1 - g.f.y0) > .3 || g && Math.abs(g.h - P.y) > .5 && P.gr) return true; } return P.y > EAST.S - .6 && P.x > EAST.X(EAST.street) - 6; };
  const vaj = () => { S.titt = .12; if (!vidSparr() && !fri(S.fil, perrong() ? 4 : 2.4)) { const s = sida(), [a, b] = hoger(S.hd); let val = null; if (perrong()) { const f = FILER.filter(z => Math.abs(z - P.z) > .6 && fri(z * b, 6) && fri((z * b + s) / 2, 1.2)).sort((u, v) => Math.abs(u - P.z) - Math.abs(v - P.z))[0]; if (f !== undefined) { S.vill = f; S.fil = f * b; return null; } } for (const k of (S.sidan || 1) > 0 ? [1, -1] : [-1, 1]) for (let q = .3; q <= 6; q += .3) { const e = k * q; if (!ledig(P.x + a * e, P.z + b * e)) break; if (fri(s + e, 3.2)) { if (val === null || q < Math.abs(val) - .9) val = e; break; } } if (val !== null) { S.sidan = Math.sign(val); S.fil = s + val + Math.sign(val) * .15; if (!fri(S.fil, 3)) S.fil = s + val; } } };
  const s0 = step; step = dt => {
    { const m = P.tr || state !== 'play' || lutar() ? 0 : 1.7; KAMB += (m - KAMB) * (1 - Math.exp(-dt * (m < KAMB ? 9 : 2.5))); }
    if (state !== 'play') { S.gar = false; joy.x = joy.y = 0; s0(dt); return; }
    if (S.tr !== P.tr) { const av = !P.tr; S.tr = P.tr; S.dorr = null; S.ut = false; S.gar = false; if (S.fore !== undefined) S.hd = S.fore; S.fore = undefined; S.fil = sida(); if (av) { if (Math.abs(P.x - END) < 90) S.hd = -Q; else { // spring åt det håll där den som jagar är längst bort, med ett litet försprång
        const fria = [Q, -Q].map(h => { const fx = -Math.round(Math.sin(h)); return guards.reduce((m, g) => g.mode === 'chase' || g.mode === 'post' ? (g.x - P.x) * fx > -1 && Math.abs(g.y - P.y) < 3 ? Math.min(m, Math.abs(g.x - P.x)) : m : m, 40) - (Math.abs(P.x + fx * 25 - narst()) > 60 ? 6 : 0); });
        if (hunted && fria[0] !== fria[1]) S.hd = fria[0] > fria[1] ? Q : -Q; for (const g of guards) if (g.mode === 'chase' && !g.tr && Math.abs(g.x - P.x) < 5) { const fx = -Math.round(Math.sin(S.hd)), x = P.x - fx * 5; if (gfree(x, 0, g.z)) g.x = x; } }
      S.gar = true; S.fil = sida() - Math.sign(P.z || 1) * hoger(S.hd)[1] * 1.6; } }
    if (tj || P.seat && !joy.y) { S.gar = false; joy.x = joy.y = 0; key.Sprint = 0; s0(dt); if (P.seat) { S.hd = Math.round(P.yaw / Q) * Q; } return; }
    S.sprint = Math.max(0, S.sprint - dt); S.smyg = Math.max(0, S.smyg - dt); key.Sprint = S.gar && (S.sprint > 0 || hunted && !P.tr && !LOPP.jakt) ? 1 : 0; // jagad: han sprintar själv
     key.KeyC = S.gar && S.smyg > 0 ? 1 : 0;
    P.look = .9; P.flip = P.turn = null; P.yaw += wrap(S.hd - P.yaw) * (1 - Math.exp(-dt * 9)); P.pitch += ((P.tr ? -.16 : -.24) - P.pitch) * (1 - Math.exp(-dt * 4));
    S.duck = Math.max(0, (S.duck || 0) - dt);
    if (S.gar && S.dorr === null && perrong()) { const [fx] = fram(S.hd), m = narst();
      // Framme vid perrongens slut vänder han och springer tillbaka tills tåget kommer. I Slussen är det dit man ska.
      if (m !== END && (P.x - m) * fx > 57) { S.hd = wrap(S.hd + 2 * Q); S.fil = sida(); LOPP.station = -1; let av = 0; for (const g of guards) if (g.mode === 'chase' && !g.tr && Math.abs(g.x - P.x) < 60) { g.mode = 'back'; g.see = 0; g.lost = 0; av = 1; if (g === boss) { g.out = false; bossLeft = 0; } } if (av) { LOPP.jakt = false; say('Du sprang ifrån vakten!', 2); } }
      const [, b] = hoger(S.hd); if (S.vill === null || S.vill === undefined) S.vill = FILER.reduce((q, z) => Math.abs(z - P.z) < Math.abs(q - P.z) ? z : q); const f = S.vill * b; if (Math.abs(S.fil - f) > .05 && fri(f, 3) && fri((f + sida()) / 2, 1)) S.fil = f; } else if (!perrong()) S.vill = null;
    // I biljetthallen siktar han på spärrarna
    if (S.gar && !P.tr && S.dorr === null && Math.abs(P.y) > 1 && Math.round(Math.cos(S.hd)) === 0) { const [fx] = fram(S.hd), [, b] = hoger(S.hd), q = gates.find(q => Math.abs(q.H - P.y) < 1 && (q.x - P.x) * fx > 0 && (q.x - P.x) * fx < 16); if (q) { const z = S.fil * b, m = Math.max(q.z0 + .5, Math.min(q.z1 - .5, z)); if (Math.abs(m - z) > .05) S.fil = m * b; } }
    if (S.gar && P.y > 2 && P.x > END + 93 && S.hd < 0) { const b = hoger(S.hd)[1]; S.fil = Math.max(-.2, Math.min(2.4, S.fil * b)) * b; } // trappan upp till gatan i Slussen
    // Har han svängt själv runt ett hörn tar han upp den gamla riktningen så fort det är fritt
    if (S.runtom !== undefined && S.runtom !== null) { if (!S.gar || P.tr || S.dorr !== null) S.runtom = null; else if (Math.hypot(P.x - S.runtX, P.z - S.runtZ) > .8) { const g = S.hd; S.hd = S.runtom; if (fri(sida(), 5)) { S.fil = sida(); S.runtom = null; } else S.hd = g; } }
    // Bänkar, stolpar och kiosker väjer hjälten för själv. Spärrarna får han hoppa över.
    if (S.gar && !P.tr && S.dorr === null && P.gr && (S.titt = (S.titt || 0) - dt) <= 0) vaj();
    if (S.gar) {
      S.runt = Math.max(0, (S.runt || 0) - dt); const [a, b] = hoger(S.hd), mal = S.runt ? S.runtFil : S.dorr !== null ? S.dorr * a : S.fil, e = mal - sida(), vand = Math.abs(wrap(S.hd - P.yaw)) > .5;
      // Vägen räknas i världen, så att han svänger i farten i stället för att stanna och vrida sig
      const [fx, fz] = fram(S.hd), sid = Math.max(-.75, Math.min(.75, e * 2.6)), fr = S.dorr !== null && Math.abs(e) > .35 ? 0 : 1, wx = fx * fr + a * sid, wz = fz * fr + b * sid, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), wl = Math.max(1, Math.hypot(wx, wz));
      joy.y = (wx * sn + wz * cs) / wl; joy.x = (wx * cs - wz * sn) / wl; if (Math.hypot(joy.x, joy.y) < .05) joy.x = joy.y = 0;
      const x0 = P.tr ? P.lx : P.x, z0 = P.tr ? P.lz : P.z, tr0 = P.tr; s0(dt);
      if (P.tr === tr0) { const v = Math.hypot((P.tr ? P.lx : P.x) - x0, (P.tr ? P.lz : P.z) - z0) / dt; S.stopp = v < .7 && !vand && P.gr ? S.stopp + dt : 0;
        // Tar det emot letar hjälten efter en fri fil bredvid, annars stannar han
        if (S.stopp > .3 && S.dorr !== null && !P.tr && !S.runt && (S.forsok = (S.forsok || 0) + 1) < 7) for (let q = .3; q <= 3 && !S.runt; q += .3) for (const k of [1, -1]) if (!S.runt && fri(sida() + k * q, 1.8)) { S.runtFil = sida() + k * (q + .2); S.runt = .9 + q * .25; S.stopp = 0; }
        if (S.dorr === null) S.forsok = 0;
        if (S.stopp > .3 && S.dorr === null && !P.tr) { S.stopp = 0; let hittat = false; for (let q = .3; q <= 2.7 && !hittat; q += .3) for (const k of [1, -1]) if (fri(sida() + k * q)) { S.fil = sida() + k * q; hittat = true; break; } if (!hittat || (S.letat = (S.letat || 0) + 1) > 4) { S.letat = 0; if (!vidSparr() && !perrong()) for (const h of [S.hd + Q, S.hd - Q]) { const g = S.hd; S.hd = wrap(h); if (fri(sida(), 5)) { S.fil = sida(); hittat = 'sväng'; S.runtom = g; S.runtX = P.x; S.runtZ = P.z; break; } S.hd = g; } if (hittat !== 'sväng') stanna(); } } else if (S.stopp > (S.dorr !== null ? 1.5 : .5)) stanna(); else if (v > 2) S.letat = 0; }
    } else { joy.x = joy.y = 0; s0(dt); }
  };
  const b0 = begin; const ny = () => { b0(); S.hd = Math.round(P.yaw / Q) * Q; S.gar = false; S.fil = sida(); S.tr = null; S.dorr = null; S.fore = undefined; S.lart = 0; setTimeout(() => { if (state === 'play') spring(); }, 700); setTimeout(() => { if (state === 'play' && S.lart < 2) say('Svep åt sidan för att byta fil, uppåt för att hoppa och neråt för att ducka.', 6); }, 3200); };
  document.getElementById('go').onclick = document.getElementById('again').onclick = ny;
  document.getElementById('tk').innerHTML = '<b>Svep upp</b> hoppa <b>Svep ner</b> ducka <b>Svep åt sidan</b> byt fil <b>Tryck</b> stanna och gå <b>Dubbeltryck</b> sprinta<br>Står du still svänger du åt sidan och vänder om med svep ner. Svep mot ett öppet tåg för att kliva på.';
}
