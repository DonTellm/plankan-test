// Trängsel: hur mycket folk det är på varje station, nytt varje gång du spelar. Och flera vakter som kan jaga samtidigt, på stationer du inte vet i förväg.
const TRANG = (() => {
  const FULL = ST.map(() => .7), HET = new Set(), slump = (a, b) => a + Math.random() * (b - a);
  // alla som står och sitter, med sin vägg, sin plats på bänken och sin skugga
  const L = W.people.map((m, n) => { const p = m.position, i = ST.reduce((a, s, k) => Math.abs(s - p.x) < Math.abs(ST[a] - p.x) ? k : a, 0); return { m, i, tro: ((n * 61 + i * 23) % 97) / 97, v: walls.find(w => w.cam === 2 && !w.low && Math.abs((w.x0 + w.x1) / 2 - p.x) < .05 && Math.abs((w.z0 + w.z1) / 2 - p.z) < .05 && Math.abs(w.y0 - p.y) < .2), s: m.sitter ? seats.find(s => s.used && Math.hypot(s.x - p.x, s.z - p.z) < .3 && Math.abs(s.y - p.y) < 1) : null, sk: [], yy: null }; });
  scene.traverse(o => { if (o.kind !== 'skugga') return; const a = o.geometry.attributes.position; for (let t = 0; t < a.count; t += 3) { const x = (a.getX(t) + a.getX(t + 1) + a.getX(t + 2)) / 3, z = (a.getZ(t) + a.getZ(t + 1) + a.getZ(t + 2)) / 3, y = a.getY(t); let b = null, d = .5; for (const q of L) { const p = q.m.position, e = Math.hypot(p.x - x, p.z - z); if (e < d && Math.abs(p.y - y) < .3) { d = e; b = q; } } if (b) b.sk.push([a, t, y]); } });
  // publikens skuggor: alla i ett svep per band
  for (const B of BAND) { const F = W.people.filter(m => m.pub && Math.abs(m.position.x - B.x) < 12); if (!F.length) continue; const s = shadow(.5), g = s.geometry.clone().rotateX(-Math.PI / 2), I = new T.InstancedMesh(g, s.material, F.length), M4 = new T.Matrix4(); F.forEach((m, k) => I.setMatrixAt(k, M4.makeTranslation(m.position.x - B.x, .02, m.position.z))); g.boundingSphere = new T.Sphere(new T.Vector3(), 10); I.position.x = B.x; scene.add(I); }
  function visa(q, ja) { q.m.tom = !ja; if (q.v) { if (q.yy === null) q.yy = [q.v.y0, q.v.y1]; q.v.y0 = ja ? q.yy[0] : -500; q.v.y1 = ja ? q.yy[1] : -498; } if (q.s) q.s.used = ja; for (const [a, t, y] of q.sk) { for (let k = 0; k < 3; k++) a.setY(t + k, ja ? y : -900); a.needsUpdate = true; } if (!ja) q.m.visible = false; }
  function ny() { // slumpar kvällen: T-Centralen är alltid full, någon annan station är ofta nästan tom
    [[.5, 1], [.12, .6], [.3, .95], [.8, 1], [.15, .85], [.35, 1]].forEach(([a, b], i) => { FULL[i] = slump(a, b); }); const tom = [1, 2, 4][Math.random() * 3 | 0]; if (Math.random() < .7) FULL[tom] = slump(0, .08); const full = [1, 2, 4, 5].filter(i => i !== tom)[Math.random() * 3 | 0]; if (Math.random() < .6) FULL[full] = slump(.9, 1);
    for (const q of L) visa(q, q.m.pub || q.tro < FULL[q.i]); HET.clear(); for (const i of [1, 2, 3, 4]) if (Math.random() < .5) HET.add(i); if (!HET.size) HET.add(1 + (Math.random() * 4 | 0)); for (const e of EXTRA) bort(e); forra = 'gone'; hets = 0; }
  const antal = i => Math.round(NFOLK * (.12 + .88 * FULL[Math.max(0, Math.min(5, i))]));
  // ---- Kollegorna: när vakten kommer kan det komma en eller två till
  const EXTRA = (matchMedia('(pointer:coarse)').matches ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6, 7, 8]).map(k => { addGuard({ boss: 1, extra: k + 1, sp: 6.05 - k * .2, see0: 12.5, far: 11, hold: 4, path: [[0, 0]], x: 0, z: 0, y: -500, ox: 0 }); const g = guards[guards.length - 1]; g.G.scale.setScalar(1.07 + k * 23 % 7 / 90); g.mode = 'gone'; g.G.visible = false; return g; });
  const bort = e => { e.mode = 'gone'; e.tr = null; e.y = -500; e.see = 0; e.G.visible = false; }; let forra = 'gone', hets = 0;
  function steg(dt) {
    const nu = boss.mode; if (forra === 'gone' && nu !== 'gone') { const n = Math.min(EXTRA.length, Math.max(JAKT.antal() - 1, Math.random() < (HET.has(at_(P.x)) ? .75 : .35) ? Math.random() < .45 ? 2 : 1 : 0)); for (let k = 0; k < n; k++) { const e = EXTRA[k], b = boss, sd = b.tr ? Math.sign(b.lx - P.lx) || 1 : Math.sign(b.x - P.x) || 1; Object.assign(e, e.start, { x: b.x, y: b.y, z: b.z, ox: b.ox, tr: b.tr, lx: b.lx, lz: 0, path: b.path, i: b.i, mode: b.mode, lost: b.lost, see: 0, wait: 0, out: false, off: 0, react: -.25 * (k + 1), face: b.face, want: b.want, side: 0, dn: 1, st: 0, stun: b.stun });
        if (b.tr) e.lx = Math.max(-INNE, Math.min(INNE, b.lx + sd * 1.3 * (k + 1))); else for (const [u, z] of [[1.3 * (k + 1), k ? -.8 : .8], [1.3 * (k + 1), 0], [-1.3 * (k + 1), .8], [0, k ? -1 : 1]]) if (gfree(b.x + sd * u, b.y, b.z + z)) { e.x = b.x + sd * u; e.z = b.z + z; break; } if (!b.tr && k !== 1) JAKT.plats(e); }
      if (n && nu === 'chase') say(n > 2 ? 'Vakter från alla håll. Hitta luckan!' : n > 1 ? 'Tre vakter kommer efter dig. Sprinta!' : 'Två vakter kommer efter dig. Sprinta!', 3); }
    if (nu === 'gone') { for (const e of EXTRA) if (e.mode !== 'gone') bort(e); } else for (const e of EXTRA) if (e.mode !== 'gone') { if (nu === 'back' && boss.out && e.mode !== 'back' && e.mode !== 'chase') Object.assign(e, { mode: 'back', out: true, path: boss.path, i: 0, hy: boss.hy }); if (e.y < -100) bort(e); }
    forra = nu;
    // på vissa stationer håller kontrollanterna extra koll: springer du förbi dem på perrongen börjar de jaga och ropar på vakt
    if (state === 'play' && !P.tr && P.run && Math.abs(P.y) < 1 && boss.mode === 'gone' && !call && !hets) { const i = at_(P.x); if (HET.has(i)) { const g = guards.find(g => !g.tr && !g.boss && !g.line && g.mode === 'patrol' && Math.abs(g.y) < 1 && Math.hypot(g.x - P.x, g.z - P.z) < 8.5 && sight(g)); if (g) { hets = 1; HET.delete(i); for (const q of guards) if (!q.tr && !q.boss && !q.line && q.mode === 'patrol' && Math.abs(q.x - g.x) < 5 && Math.abs(q.y - g.y) < 1) { q.mode = 'follow'; q.lost = 0; q.runT = 0; q.cool = 6; q.asked = true; q.hotat = 14; } call = { ox: ST[i], t: 5 }; say('Kontrollanterna såg dig springa och ropar på vakterna!', 3); } } } else if (hets && P.tr) hets = 0; }
  const rg = resetGuards; resetGuards = function () { rg(); ny(); }; const sg = stepGuards; stepGuards = function (dt) { sg(dt); steg(dt); };
  return { FULL, HET, antal, EXTRA, L, ny };
})();

// Kontrollanterna är nya varje gång: vilka stationer de går på, hur många de är, vart de går, hur fort och när de kliver på ditt tåg.
const KOLL = (() => {
  const slump = (a, b) => a + Math.random() * (b - a), PERR = guards.filter(g => !g.tr && !g.boss && !g.line && g.y === 0), HALL = guards.filter(g => !g.tr && !g.boss && !g.line && g.y !== 0), TAG = guards.filter(g => g.tr); let nasta = 0, stopp = null, borta = 0, sett = false, tid = 0;
  const tvars = (x, a, b) => { for (let z = Math.min(a, b); z <= Math.max(a, b); z += .3) if (!gfree(x, 0, z)) return false; return true; };
  function vag(ox) { // några slumpade platser, byter sida bara där det är fritt tvärs över
    const V = []; let z = Math.random() < .5 ? 2.1 : -2.6; for (let n = 3 + (Math.random() * 4 | 0), f = 0; V.length < n && f < 60; f++) { const x = ox + slump(-46, 46), l = V[V.length - 1]; if (l && Math.abs(x - l[0]) < 9 || !gfree(x, 0, z)) continue; V.push([x, z]); if (Math.random() < .55) { const m = z > 0 ? -2.6 : 2.1; if (tvars(x, z, m)) V.push([x, z = m]); } }
    return V.length > 1 ? V : null; }
  function ny() {
    // perrongerna: en och en eller två och två, på vilka stationer som helst
    const antal = ST.map(() => 0); let q = PERR.slice(); for (const g of q) g.mode = 'gone';
    for (let k = 4 + (Math.random() * (q.length - 3) | 0); k > 0 && q.length;) { const i = Math.random() * 6 | 0, par = Math.random() < .5 && q.length > 1 ? 2 : 1; if (antal[i] + par > 3) { k -= .2; continue; } antal[i] += par; k -= par; const v = vag(ST[i]) || round(ST[i], Math.random() < .5), sp = slump(1.05, 1.65), w = Math.random() * 4;
      for (let j = 0; j < par; j++) { const g = q.pop(), path = v.map(([x, z]) => gfree(x + j * 1.1, 0, z + j * .5) ? [x + j * 1.1, z + j * .5] : [x, z]), s = { x: path[0][0], z: path[0][1], y: 0, ox: ST[i], path, i: 1, wait: w }; Object.assign(g, s, { mode: 'patrol', gang: sp }); Object.assign(g.start, s); } }
    if (Math.random() < .4) for (const g of HALL) g.mode = 'gone';
    for (const g of PERR.concat(HALL, TAG)) { g.see0 = slump(7, 11); g.sp = slump(5.4, 6.1); g.hold = slump(1.6, 3); } boss.sp = slump(5.95, 6.5);
    for (const g of TAG) g.mode = 'gone'; nasta = Math.random() < .7 ? slump(2, 24) : 1e9; stopp = null; borta = 0; sett = false; tid = 0; }
  const ombord = () => TAG.concat(PERR, HALL).filter(g => g.mode !== 'gone' && g.tr === P.tr);
  function paTaget() { // kommer gående från andra änden av tåget
    const L = TAG.filter(g => g.mode === 'gone').sort(() => Math.random() - .5), n = Math.random() < .16 ? 6 : Math.random() < .35 ? 1 : Math.random() < .8 ? 2 : 3, plats = [-1, 1].filter(s => INNE - s * P.lx > 30), s = plats[Math.random() * plats.length | 0] || (P.lx > 0 ? -1 : 1), a = P.lx + s * slump(28, Math.max(29, INNE - s * P.lx - 1)), sp = slump(.95, 1.75);
    L.slice(0, n).forEach((g, k) => Object.assign(g, g.start, { tr: P.tr, st: k * 1.3, lx: Math.max(-INNE, Math.min(INNE, a + s * k * 1.3)), lz: 0, off: 0, dn: Math.random() < .8 ? -s : s, mode: 'patrol', see: 0, lost: 0, fed: false, asked: false, near: false, runT: 0, cool: 0, stun: 0, tip: 0, scan: 0, chk: -1, sett: null, gang: sp, want: undefined, ptr: null, late: false })); CK.tag = false; }
  function steg(dt) {
    if (!P.tr) { stopp = null; if (nasta < 1e8) nasta = Math.max(nasta, slump(3, 9)); return; } if (P.far < 1 && P.tr.stop) return;
    const r = P.tr, o = ombord(); tid = o.length ? tid + dt : 0;
    if (r.stop !== stopp) { if (r.stop && r.open > .6) { stopp = r.stop; const lugna = o.length && tid > 25 && o.every(g => g.mode === 'patrol' && g.see < .1 && Math.abs(g.lx - P.lx) > 24); if (lugna && Math.random() < .45) for (const g of o) { g.mode = 'gone'; g.tr = g.start.tr; } if (!o.length || lugna) nasta = Math.random() < .7 || !sett && P.far > 0 ? slump(1, 28) : 1e9; } else if (!r.stop) stopp = null; }
    if (P.far >= 1 && !o.length && boss.mode === 'gone' && (nasta -= dt) < 0) { paTaget(); sett = true; nasta = 1e9; }
    if ((borta -= dt) < 0) { borta = slump(6, 16); const g = o.find(g => g.mode === 'patrol' && g.see < .05 && Math.abs(g.lx - P.lx) > 6); if (g && Math.random() < .35) for (const k of o) if (k.mode === 'patrol' && Math.abs(k.lx - g.lx) < 5) k.dn = -k.dn; } // ibland vänder de tvärt
  }
  const rg = resetGuards; resetGuards = function () { rg(); ny(); };
  return { steg, ny, PERR, TAG, vag };
})();

// Gripandet: vakten tar tag bakifrån, brottar ner dig på mage och håller fast dig med ett knä i golvet. Sedan kommer slutsidan.
const BROTT = (() => {
  let b = null, sk = null; const mj = (a, c, t) => { t = Math.max(0, Math.min(1, (t - a) / (c - a))); return t * t * (3 - 2 * t); }, mix = (a, c, t) => a + (c - a) * t, TID = 4.2, LANG = .86;
  function fri(ux, uz) { let n = 0; if (P.tr) return Math.abs(uz) < .1 ? Math.max(0, Math.min(1.9, INNE - Math.sign(ux) * P.lx)) : 0; for (let s = .3; s < 1.95; s += .2, n = s - .2) { const x = P.x + ux * s, z = P.z + uz * s, f = ground(x, P.y, z); if (!f || Math.abs(f.h - P.y) > .1 || !gfree(x, f.h, z)) break; } return n; }
  function start(g, fed) {
    if (state !== 'play') return; if (P.seat) standUp(); const h0 = Math.hypot(P.x - g.x, P.z - g.z) > .15 ? Math.atan2(-(P.x - g.x), -(P.z - g.z)) : P.face; let a = h0, m = -1;
    if (P.tr) { const s = -Math.sin(h0) < 0 ? -1 : 1; a = (fri(s, 0) >= 1.7 ? s : -s) > 0 ? -Math.PI / 2 : Math.PI / 2; } else for (let k = 0; k < 16 && m < 1.7; k++) { const v = h0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, q = fri(-Math.sin(v), -Math.cos(v)); if (q > m + .15) { m = q; a = v; } }
    const ux = -Math.sin(a), uz = -Math.cos(a), x0 = P.tr ? P.lx : P.x, z0 = P.tr ? P.lz : P.z, ok = s => P.tr ? 1 : gfree(P.x + ux * .8 - uz * s * .5, P.y, P.z + uz * .8 + ux * s * .5);
    let s = P.tr ? (z0 > 0 ? -1 : 1) * Math.sign(ux) : Math.random() < .5 ? 1 : -1; if (!ok(s)) s = -s; const nx = -uz * s, nz = ux * s, sida = [a + .8, a - .8].sort((v, w) => (Math.sin(v) * nx + Math.cos(v) * nz) - (Math.sin(w) * nx + Math.cos(w) * nz)); /* kameran på andra sidan om vakten */ const f1 = P.tr ? null : ground(P.x + ux * 1.6, P.y, P.z + uz * 1.6), lut = f1 ? Math.max(-.6, Math.min(.6, Math.atan2(f1.h - P.y, 1.6))) : 0;
    b = { g, fed, t: 0, a, ux, uz, s, x0, z0, y0: P.y, lut, tr: P.tr, gx: P.tr ? g.x - P.tr.x : g.x, gz: P.tr ? g.z - P.tr.z : g.z, gy: g.y, gf: g.face, yaw: P.yaw, vy: P.tr ? a + (sida[0] - a) * .45 : sida[0], forst: first, slag: 0, slut: TID, tryck: 0, kraft: 0, hall: 0, hj: [], n: 0 };
    first = false; closeArgue(); state = 'brott'; Object.assign(g, { mode: 'brott', see: 0, off: 0, tr: P.tr }); P.vx = P.vz = P.vy = P.sp = P.an = 0; P.gr = true; P.run = false; texten('Vakten brottar ner dig!'); $('fara').className = 'pa'; $('hud').classList.add('brott'); if (ac) tone(fBus, 'triangle', 110, ac.currentTime, .12, .5);
  }
  // Motstånd: tryck snabbt för att sprattla. Då ropar vakten på hjälp och två till trycker ner dig, en över axlarna och en över benen.
  function motstand() { if (!b || state !== 'brott' || b.t < .7) return; b.kraft = Math.min(1, b.kraft + .4); b.tryck++; if (ac && b.tryck % 2) tone(fBus, 'triangle', 70, ac.currentTime, .1, .3); if (b.tryck === 3) forstark(); }
  function forstark() {
    const { g, ux, uz, s } = b, nx = -uz * s, nz = ux * s, bak = [Math.sin(P.yaw), Math.cos(P.yaw)], t0 = b.t; b.slut = t0 + 5; texten('Du gör motstånd! Fler vakter kommer!');
    [boss, ...TRANG.EXTRA].filter(q => q !== g).slice(0, 2).forEach((q, k) => {
      const mx = b.x0 + (k ? -ux * .34 : ux * 1.32 - nx * .56), mz = b.z0 + (k ? -uz * .34 : uz * 1.32 - nz * .56), tx = b.tr ? b.tr.x : 0, tz = b.tr ? b.tr.z : 0; let x = q.x - tx, z = q.z - tz; const d = Math.hypot(x - mx, z - mz);
      if (q.mode === 'gone' || q.tr !== b.tr || d > 12 || Math.abs(q.y - b.y0) > 1) { x = undefined; // kommer springande, helst bakom kameran
        if (b.tr) { const e = k ? -1 : 1, l = mx + e * 9; x = Math.abs(l) < INNE ? l : mx - e * 9; z = 0; } else { let best = -9; for (const l of [8.5, 6.5, 4.5]) { for (let a = 0; a < 16; a++) { const c = Math.sin(a * Math.PI / 8), e = Math.cos(a * Math.PI / 8), X_ = mx + c * l, Z_ = mz + e * l, f = ground(X_, b.y0, Z_); if (!f || Math.abs(f.h - b.y0) > 2.2 || !gfree(X_, f.h, Z_)) continue; let fritt = true; for (let u = .15; u < 1 && fritt; u += .1) { const x1 = mx + c * l * u, z1 = mz + e * l * u, h = ground(x1, f.h, z1); if (!h || !gfree(x1, h.h, z1)) fritt = false; } const v = c * bak[0] + e * bak[1] + (fritt ? 2 : 0) + Math.random() * .3 - (b.hj[0] && Math.hypot(b.hj[0].x - X_, b.hj[0].z - Z_) < 1.5 ? 1 : 0); if (v > best) { best = v; x = X_; z = Z_; } } if (best > 1) break; } if (x === undefined) return; }
        Object.assign(q, q.start, { tr: b.tr, y: b.tr ? 0 : ground(x, b.y0, z).h, off: 0, want: undefined, ptr: undefined }); q.face = Math.atan2(x - mx, z - mz); }
      Object.assign(q, { mode: 'brott', see: 0, lost: 0 }); b.hj.push({ g: q, x, z, mx, mz, k, t0: t0 + k * .25, tid: Math.hypot(x - mx, z - mz) / 6, n: 0 }); });
    if (typeof bossSting === 'function') bossSting(); }
  const g_boss = () => b.g.boss;
  function hjalpare(dt) { const { ux, uz, s } = b; for (const h of b.hj) { const q = h.g, u = Math.max(0, Math.min(1, (b.t - h.t0) / h.tid)), x = mix(h.x, h.mx, u), z = mix(h.z, h.mz, u), dx = h.mx - h.x, dz = h.mz - h.z; h.n = mj(h.t0 + h.tid - .1, h.t0 + h.tid + .5, b.t);
      if (b.tr) { q.lx = x; q.lz = z; q.x = b.tr.x + x; q.z = b.tr.z + z; } else { q.x = x; q.z = z; const f = ground(x, q.y, z); if (f) q.y = f.h; } const w = u < .92 ? Math.atan2(-dx, -dz) : h.k ? b.a : Math.atan2(uz * s, -ux * s); q.face += wrap(w - q.face) * Math.min(1, dt * 12); q.want = q.face; }
    const h = b.hj.length ? Math.min(...b.hj.map(h => h.n)) : 0; if (h > .5 && b.hall <= .5) { P.dip = .08; texten(!g_boss() ? 'Vakterna trycker ner dig!' : b.hj.length > 1 ? 'Tre vakter trycker ner dig!' : 'Två vakter trycker ner dig!'); b.slut = Math.max(b.slut, b.t + 2.2); if (ac) tone(fBus, 'triangle', 60, ac.currentTime, .18, .5); } b.hall = h; b.kraft = Math.max(0, b.kraft - dt * 1.1); }
  addEventListener('pointerdown', motstand, true); addEventListener('keydown', e => { if (!e.repeat && b && state === 'brott') { motstand(); if (e.code === 'Space') e.preventDefault(); } }, true);
  function steg(dt) {
    if (!b) return; const { g, ux, uz, s } = b; b.t += dt; const t = b.t, k = mj(.4, 1, t), tx = b.tr ? b.tr.x : 0, tz = b.tr ? b.tr.z : 0, nx = -uz * s, nz = ux * s;
    const lx = b.x0 + ux * LANG * k, lz = b.z0 + uz * LANG * k; P.x = tx + lx; P.z = tz + lz; if (b.tr) { P.lx = lx; P.lz = lz; } P.y = b.y0 + Math.tan(b.lut) * LANG * k; P.face = b.a; P.an = .2;
    // vakten: fram och ta tag, sedan ner på knä bredvid ryggen
    const g1 = mj(0, .32, t), g2 = mj(.5, 1.25, t), ax_ = b.x0 - ux * .42, az_ = b.z0 - uz * .42, bx = b.x0 + ux * .92 + nx * .5, bz = b.z0 + uz * .92 + nz * .5, x = mix(mix(b.gx, ax_, g1), bx, g2), z = mix(mix(b.gz, az_, g1), bz, g2); g.x = tx + x; g.z = tz + z; if (b.tr) { g.lx = x; g.lz = z; } else { const f = ground(g.x, g.y, g.z); if (f) g.y = f.h; }
    const v = Math.atan2(nx, nz), w = b.a + wrap(v - b.a) * g2; g.face += wrap(w - g.face) * Math.min(1, dt * 14); g.want = g.face;
    if (P.look < 1) P.look = 1; const c = 1 - Math.exp(-dt * 2.6); P.yaw += wrap(b.vy - P.yaw) * c; P.pitch += (-.5 - P.pitch) * c;
    hjalpare(dt); if (!b.tips && t > 1.25 && !b.tryck) { b.tips = 1; texten(matchMedia('(pointer:coarse)').matches ? 'Tryck snabbt för att göra motstånd!' : 'Tryck på mellanslag för att göra motstånd!'); }
    if (!b.slag && t > .92) { b.slag = 1; P.dip = .13; if (ac) { tone(fBus, 'triangle', 78, ac.currentTime, .16, .6); tone(fBus, 'triangle', 52, ac.currentTime + .1, .22, .55); } if (navigator.vibrate) try { navigator.vibrate(90); } catch (e) {} }
    for (const q of guards) if (q !== g && q.mode !== 'brott' && !q.tr && !b.tr && (q.mode === 'chase' || q.mode === 'follow' || q.mode === 'stopp') && Math.abs(q.y - P.y) < .6) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d > 1.7 && d < 14) goTowards(q, P.x, P.z, 2.6, dt); q.want = Math.atan2(q.x - P.x, q.z - P.z); q.face += wrap(q.want - q.face) * Math.min(1, dt * 6); }
    if (state === 'brott' && t > b.slut) { finish(false, g, b.fed); const e = $('again'); e.disabled = true; setTimeout(() => { e.disabled = false; if (state === 'end') e.focus(); }, 800); } // så att den som sprattlar inte råkar starta om
  }
  function vy() { // läggs på efter att kameran och gubben är ställda
    if (!b) { if (P.glid) return; if (hero.rotation.x || hero.rotation.z) { hero.rotation.x = hero.rotation.z = 0; } HSK.visible = true; if (sk) sk.visible = false; return; }
    if (!sk) { sk = shadow(1); scene.add(sk); } const t = b.t, k = mj(.42, 1, t) ** 1.4, kamp = t < 1 ? 0 : Math.sin(t * 11) * .07 * Math.max(0, 1 - (t - 1) / 2.6), y = Math.max(-1, Math.min(1, k)), kr = b.kraft * (1 - .65 * b.hall) * mj(.8, 1.1, t), bang = Math.sin(t * 15) * .2 * kr;
    hero.rotation.order = 'YXZ'; hero.rotation.y = P.tr ? b.a : hero.rotation.y + wrap(b.a - hero.rotation.y) * .5; hero.rotation.x = -(Math.PI / 2 - .03 - b.lut) * y; hero.rotation.z = kamp + bang; const kf = mj(.4, 1, t); hero.position.set(P.x - b.ux * LANG * kf, b.y0 + .13 * y + .07 * kr * Math.abs(Math.sin(t * 9)), P.z - b.uz * LANG * kf); hero.visible = cd > .6; HSK.visible = k < .25;
    sk.visible = k > .25; sk.position.set(P.x, P.y + .025, P.z); sk.rotation.set(-Math.PI / 2, 0, b.a); sk.scale.set(.55, 1.05, 1); }
  const p0 = HUMAN.pose, H = HUMAN, X = a => H.ax(1, 0, 0, a), Y = a => H.ax(0, 1, 0, a), med = (h, plus, f) => { const o = h.plus; h.plus = Object.assign({}, o, plus); f(); h.plus = o; };
  HUMAN.pose = function (h, ph, sp, air, dt, busy, yaw) {
    const hj = b && b.hj.find(q => q.g.L === h); if (!b || h !== HH && h !== b.g.L && !hj) return p0.apply(this, arguments); const t = b.t, k = mj(.42, 1, t), T_ = H.TH, C = H.CA, F = H.FO;
    if (h === HH) { const spark = t > 1 ? Math.max(0, 1 - (t - 1) / 2.4, 1.5 * b.kraft * (1 - .6 * b.hall)) : 0, q = Math.sin(t * 9) * spark, bak = mj(1.05, 1.5, t), fram = mj(.3, .6, t) * (1 - bak);
      h.grepp = h.grepp || []; for (const i of [0, 1]) { const e = i ? 1 : -1; if (bak > .01) h.grepp.push({ s: i, p: [e * .05 + q * .02, 1.03, .19], pol: [e, .1, .5], fing: [-e * .8, .3, .2], kn: .5, k: bak }); else if (fram > .01) h.grepp.push({ s: i, p: [e * .3, 1.35, -.42], pol: [e * .8, -.6, 0], fing: [0, .8, -.4], kn: .1, k: fram }); }
      return med(h, { [T_[0]]: X(.05 * k + q * .08), [T_[1]]: H.mul([], H.ax(0, 0, 1, .22 * k), X(.12 * k - q * .1)), [C[0]]: X(-.12 * k - Math.max(0, q) * .8), [C[1]]: X(-.3 * k - Math.max(0, -q) * .8), [F[0]]: X(-1 * k), [F[1]]: X(-1 * k), 3: X(.06 * k), [H.NECK]: H.mul([], Y(.45 * k), X(.12 * k)), [H.HEAD]: Y(.55 * k) }, () => p0.call(H, h, ph, 0, false, dt, 1, yaw)); }
    const n = hj ? hj.n : mj(.6, 1.2, t), tag = hj ? 0 : mj(.08, .3, t) * (1 - mj(.55, .85, t)), ryck = .05 * b.kraft * (1 - b.hall) * Math.sin(t * 15); h.grepp = h.grepp || []; for (const i of [0, 1]) { const e = i ? 1 : -1; if (tag > .01) h.grepp.push({ s: i, p: [e * .17, 1.36, -.44], pol: [e * .7, -.7, 0], fing: [0, .2, -1], kn: .6, k: tag }); if (n > .3) h.grepp.push({ s: i, p: [e * .13, .34 + ryck, -.47], pol: [e, .2, .3], fing: [0, -.5, -.8], kn: .4, k: hj ? mj(.3, 1, n) : mj(.75, 1.2, t) }); }
    return med(h, { [T_[0]]: X(1.5 * n), [C[0]]: X(-1.5 * n), [T_[1]]: X(-.05 * n), [C[1]]: X(-1.6 * n), [F[1]]: X(-.5 * n), 2: X(-.25 * n), 3: X(-.3 * n + ryck), [H.HEAD]: X(-.2 * n) }, () => p0.call(H, h, ph, hj ? n < .1 ? sp : 0 : t < .35 ? sp : 0, false, dt, 1, yaw)); };
  const rg = resetGuards; resetGuards = function () { if (b) { first = b.forst; b = null; $('hud').classList.remove('brott'); } rg(); };
  return { start, steg, vy, motstand, get pa() { return b; } };
})();

// ---- Jakten, som när någon springer in på en fotbollsplan: vakterna kommer från olika håll, går mot dit du är på väg, kastar sig och missar.
// Det finns alltid en lucka. Ju mer folk du springer omkull, desto fler vakter kommer. Inget av det syns i någon mätare.
const JAKT = (() => {
  let het = 0, ring = 0, lucka = 0, luckT = 0, nasta = 0, sagt = 0, fler = 0; const S = (a, b) => a + Math.random() * (b - a), EX = TRANG.EXTRA;
  const antal = () => het < 1.6 ? 1 : het < 2.4 ? 2 : het < 3.3 ? 3 : het < 4.3 ? 4 : 6;
  function stot(v, kontr) { if (state !== 'play' || P.tr && P.tr.djup) return; const f = het; het = Math.min(6, het + v); if (kontr) return; if (boss.mode === 'gone' && !ring && het >= .85) { ring = S(2.5, 5); if (sagt < 1) { sagt = 25; say('Folk ringer efter vakter!', 2.2); } } }
  // Var en vakt kommer ifrån: nerför någon av trapporna, eller bakom ryggen på dig där du inte ser
  function plats(e) { const ox = ST[at_(P.x)], L = [], up = Math.abs(P.y) > 1; for (const s of sites) if (s.ox === ox) { const x = up ? s.X(E0 - 1.5) : s.X(s.hs + 2.5); if (Math.abs(x - P.x) < 75 && Math.abs(x - P.x) > 9 && (!up || (P.x - ox) * s.dir > 0)) L.push([x, up ? 0 : s.H, S(-.6, .6)]); }
    if (!up) for (let n = 0; n < 14 && L.length < 4; n++) { const x = P.x + (Math.sin(P.yaw) > 0 ? 1 : -1) * S(13, 24), z = S(-3.2, 3.2); if (Math.abs(x - ox) < E0 - 2 && gfree(x, 0, z)) L.push([x, 0, z]); }
    if (!L.length) return false; const p = L[Math.random() * L.length | 0]; Object.assign(e, { x: p[0], y: p[1], z: p[2], ox, lost: -16, i: 0, path: round(ox, 0) }); return true; }
  function kalla() { const e = EX.find(e => e.mode === 'gone'); if (!e || P.tr) return; Object.assign(e, e.start, { mode: 'chase', tr: null, see: 0, wait: 0, out: false, off: 0, lz: 0, react: 0, face: boss.face, want: undefined, side: 0, vila: 0, dyk: 0 }); if (!plats(e)) { e.mode = 'gone'; return; } say('Fler vakter!', 1.6); }
  function steg(dt) {
    sagt -= dt; const L = [boss, ...EX].filter(g => g.mode === 'chase' && !g.tr), jagad = boss.mode === 'chase'; het = Math.max(0, het - dt * (jagad ? .02 : .055)); if (ring && (ring -= dt) <= 0) { ring = 0; if (boss.mode === 'gone' && !(P.tr && P.tr.djup)) { bossNow(); say('Vakten är här! Sprinta!', 2.4); } }
    if (jagad && !P.tr && (fler -= dt) < 0) { fler = S(2.5, 5); if (1 + EX.filter(e => e.mode !== 'gone').length < antal()) kalla(); }
    const V = L.filter(g => Math.abs(g.y - P.y) < .8), D = g => Math.hypot(g.x - P.x, g.z - P.z); for (const g of L) { g.jm = null; if (!(g.dyk > 0) && g.L.scen) g.L.scen = null; } if (P.tr || !V.length) return; V.sort((a, b) => D(a) - D(b));
    // luckan: åt det håll där det är längst fritt, helst framåt. Den flyttar sig då och då
    if ((luckT -= dt) < 0) { luckT = S(2.5, 4.5); let b = -9; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, x = -Math.sin(a), z = -Math.cos(a); let n = 0; while (n < 7 && gfree(P.x + x * (n + 1), P.y, P.z + z * (n + 1))) n++; const v = n + 2.5 * Math.cos(a - P.face) + S(0, 2); if (v > b) { b = v; lucka = a; } } }
    const vx = P.vx || 0, vz = P.vz || 0, sp = Math.hypot(vx, vz); V.forEach((g, n) => { const d = D(g); g.dykV = (g.dykV || 0) - dt; g.halk = (g.halk || 0) - dt;
      if (n < 2) { const T = Math.min(.7, d * .09), x = P.x + vx * T * (n ? 1.5 : .8), z = P.z + vz * T * (n ? 1.5 : .8); g.jm = gfree(x, P.y, z) ? [x, z, n ? 1.03 : 1] : null; }
      else { let a = lucka + Math.PI + (n % 2 ? 1 : -1) * (.75 + .45 * (n >> 1)); const r = 3.4 + n * .5, x = P.x - Math.sin(a) * r + vx * .4, z = P.z - Math.cos(a) * r + vz * .4; g.jm = d > 7 ? null : gfree(x, P.y, z) ? [x, z, .97] : null; if (!g.jm && d < 3) g.jm = [g.x, g.z, .1]; }
      // finten: vänder du tvärt precis framför en vakt halkar den till
      if (d < 3.4 && sp > 4.5 && g.halk < 0 && !(g.vila > 0) && Math.abs(wrap(Math.atan2(-vx, -vz) - g.face)) > 1.9) { g.halk = 3.2; g.vila = .55; }
      // kastar sig när du är nära och på väg bort. Missar den blir den liggande en stund
      if (!(g.dyk > 0) && d < 2.3 && d > 1 && sp > 4.5 && g.dykV < 0 && !(g.vila > 0) && n < 2 && !V.some(q => q.dyk > 0)) { const T = .34 + d * .06, X = P.x + vx * T - g.x, Z = P.z + vz * T - g.z, l = Math.hypot(X, Z) || 1; g.dyk = .7; g.sats = .3; g.dykV = S(4.5, 8); g.dx = X / l; g.dz = Z / l; } });
    // de står inte i varandra
    for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) { const g = V[a], q = V[b], x = q.x - g.x, z = q.z - g.z, l = Math.hypot(x, z) || .01; if (l < .75) { const m = Math.min(.75 - l, dt * 2.5), X = q.x + x / l * m, Z = q.z + (z / l || .1) * m; if (gfree(X, q.y, Z)) { q.x = X; q.z = Z; } } } }
  function dyk(g, dt) { if (g.sats > 0) { g.sats -= dt; g.dyk -= dt; const m = 4 * dt; g.want = Math.atan2(-g.dx, -g.dz); g.L.scen = { knuff: 1, t: .35, f: 0 }; if (gfree(g.x + g.dx * m, g.y, g.z + g.dz * m)) { g.x += g.dx * m; g.z += g.dz * m; } return; } const m = 8.6 * dt, X = g.x + g.dx * m, Z = g.z + g.dz * m; g.want = g.face = Math.atan2(-g.dx, -g.dz); g.walk += dt * 14; let fri = true; if (gfree(X, g.y, Z)) { g.x = X; g.z = Z; } else fri = false; g.dyk -= dt;
    if ((g.dyk <= 0 || !fri) && Math.hypot(g.x - P.x, g.z - P.z) > .66) { g.dyk = 0; g.L.scen = null; Object.assign(g, { mode: 'down', hard: true, fram_: true, down: 2.1, fell: 2.1, px: g.dx * 1.5, pz: g.dz * 1.5, near: false }); if (ac && !P.tr) tone(fBus, 'triangle', 70, ac.currentTime, .16, .4); } }
  const rg = resetGuards; resetGuards = function () { rg(); het = ring = 0; fler = 3; for (const g of [boss, ...EX]) { g.dyk = g.vila = 0; g.jm = null; } }; const sg = stepGuards; stepGuards = function (dt) { steg(dt); sg(dt); };
  return { stot, antal, plats, dyk, kalla, get het() { return het; }, set het(v) { het = v; } };
})();
