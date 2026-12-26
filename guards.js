// Biljettkontrollanter. Uniformen följer pressbilder: mörkblå jacka med huva, vitt SL-märke och BILJETTKONTROLL
// på ryggen, reflexband, mörka arbetsbyxor med benfickor och handläsare.
const SEE = 9, HALFV = .6, guards = [];
const shadow = r => { const t = GFX.wrap(GFX.cv(64, 64, g => { const k = g.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(0,0,0,.66)'); k.addColorStop(.22, 'rgba(0,0,0,.5)'); k.addColorStop(.5, 'rgba(0,0,0,.17)'); k.addColorStop(.75, 'rgba(0,0,0,.05)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); })); const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .02; return m; };
const BLK = new T.BoxGeometry(.05, .085, .008), BLM = new T.MeshBasicMaterial({ color: new T.Color(.4, 4.2, 1.2) }); // grön lampa på läsaren
// Handläsaren som kontrollanterna håller i höger handen
const LASARE = (() => { const b = new Batch(); b.soft('col', -.036, .036, -.1, .09, -.018, .012, .01, 0x15181b); b.box('glow', -.028, .028, -.02, .075, .0121, .0135, 0x6fb4c6); b.box('col', -.026, .026, -.085, -.03, .0121, .014, 0x3a4046); return b; })();
function guardBody(i, boss) {
  const h = HUMAN.make(boss ? 'vakt' : i % 2 ? 'kkvinna' : 'kman'), G = h.G, sk = shadow(.55); h.stil = { arm: boss ? -.04 : .02, arms: -1, vagg: boss ? .045 : .015, vrid: .03, nick: .006, rygg: boss ? -.03 : .01, ficka: -1 }; G.scale.setScalar(boss ? 1.02 : .97 + (i * 37 % 7) / 100); if (!boss) { h.lasare = new T.Group(); LASARE.build(h.lasare); h.L.la[1].add(h.lasare); }
  G.add(sk); const L = h; BLAND.vakt(h, i);
  const cg = new T.CircleGeometry(SEE, 18, Math.PI / 2 - HALFV, HALFV * 2); cg.rotateX(-Math.PI / 2);
  const cone = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide })); cone.position.y = .035; G.add(cone);
  const bar = new T.Mesh(new T.BoxGeometry(.4, .035, .035), new T.MeshBasicMaterial({ color: 0xffd23c })); bar.position.y = 2; G.add(bar);
  scene.add(G); return { G, L, cone, bar, sk };
}
// path: punkter att gå mellan. home: för tåg används vagnens egna koordinater.
function addGuard(o) { const g = Object.assign(guardBody(guards.length, o.boss), { scan: 0, chk: -1, ljus: 0, tr: null, y: 0, i: 0, wait: 0, face: 0, see: 0, mode: 'patrol', lost: 0, walk: 0, st: 0, off: 0, sp: 5.8, see0: SEE, far: 20, hold: 2.2 }, o); g.start = Object.assign({}, { x: g.x, y: g.y, z: g.z, lx: g.lx, i: 0, face: g.face, tr: g.tr, path: g.path, ox: g.ox, dn: 1, scan: 0, chk: -1, ljus: 0 }); if (!g.boss) { g.blink = new T.Mesh(BLK, BLM); g.blink.position.set(0, .03, .017); g.blink.visible = false; g.L.L.la[1].add(g.blink); } guards.push(g); }
function pair(path, y, ox) { path.length && [0, 1].forEach(k => addGuard({ path: path.map(([x, z]) => [x + k * 1.1, z + k * .5]), x: path[0][0] + k * 1.1, z: path[0][1] + k * .5, y, ox })); }
const round = (ox, k, e = 46.6) => k ? [[ox + e, -2.6], [ox + e, 2.1], [ox - 47, 2.1], [ox - 47, -2.6]] : [[ox - 47, 2.1], [ox + e, 2.1], [ox + e, -2.6], [ox - 47, -2.6]];
ST.forEach((ox, i) => i && pair(round(ox, i % 2), 0, ox));
pair([[GOAL.X(GOAL.gu - 4.5), 6.3], [GOAL.X(GOAL.gu - 4.5), -6.3]], GOAL.H, GS);
trains.forEach((r, i) => [0, 1].forEach(k => addGuard({ tr: r, lx: [-62, 10, 50, -20, 30, -45, 18][i] - k * 1.3, dn: 1, st: k * 1.3, lz: 0, x: 0, z: 0, y: 0, face: -Math.PI / 2, ox: 0 })));

// Vakten: tillkallas av kontrollanterna när du vägrar betala. Springer fortare och ger sig inte lika lätt.
// Kontrollraden: fem kontrollanter längs spärrarna i biljetthallen och två vakter bakom. Samma rad flyttas till den station du är vid.
const CK = { at: {}, on: -1, s: null, t: -1, warn: false }, LZ = [-5.4, -3.2, -1, 1.2, 3.4];
LZ.forEach((z, k) => addGuard({ line: 1, slot: k, path: [[0, z]], x: 0, z, y: -500, ox: 0 }));
[-2.1, .1].forEach((z, k) => addGuard({ line: 2, slot: k, boss: k + 2, sp: 6.7, far: 11, hold: 4, path: [[0, z]], x: 0, z, y: -500, ox: 0 }));
const HALL_CHECKS = false; // biljetten kontrolleras bara på tåget. true ställer tillbaka raden vid spärrarna
const crew_ = guards.filter(g => g.line), pax = (!HALL_CHECKS ? [] : [{ jacket: 0x7a2f28, pants: 0x20242b, skin: 0xe2b597, hair: 0x6b4526, hairStyle: 'long', fem: 1 }, { jacket: 0x59674a, pants: 0x2a3040, skin: 0x7a4c33, hair: 0x15100d, pack: 0x20262a }, { jacket: 0x8f959a, pants: 0x1c2027, skin: 0xd9a583, hair: 0x8a8580 }]).map((o, k) => { const h = HUMAN.make('l' + (k * 2 + 1)); h.G.add(shadow(.5)); h.G.visible = false; scene.add(h.G); return { h, k, x: 0, y: 0, z: 0, walk: 0, face: 0, n: 0, wait: 0 }; });
let lineU = 0; // raden står strax innanför spärrarna, räknat från stationens mitt
function pickChecks() { CK.at = {}; CK.on = -1; CK.s = null; CK.t = -1; if (!HALL_CHECKS) return; const m = [1, 2, 3]; m.splice(Math.random() * 3 | 0, 1); for (const i of [...m, 4]) CK.at[i] = true; }
const sideOf = i => sites.find(q => q.ox === ST[i] && (P.x - ST[i]) * q.dir > 0) || sites.find(q => q.ox === ST[i]);
function placeCheck(i) { // ställ ut raden i den hall som ligger åt ditt håll, eller plocka undan den
  CK.on = i; CK.s = CK.at[i] ? sideOf(i) : null; CK.t = -1; CK.warn = false; CK.was = false; const s = CK.s, mid = i === 4 ? 1 : 0; if (s) lineU = s.gu - 3.1;
  for (const g of guards) if (!g.tr && !g.boss && !g.line && ST.indexOf(g.ox) === i) g.mode = s ? 'gone' : 'patrol'; // stationens vanliga rond står i raden
  for (const g of crew_) { if (!s) { g.mode = 'gone'; continue; } let x = s.X(g.boss ? s.gu - 1.5 : lineU), z = g.start.z + mid; for (let k = 0; k < 8 && !gfree(x, s.H, z); k++) z += z > 0 ? -.25 : .25; const f = s.dir * Math.PI / 2; Object.assign(g, { x, z, y: s.H, ox: ST[i], path: [[x, z]], i: 0, tr: null, mode: 'line', face: f, want: f, see: 0, lost: 0, side: 0, off: 0, lz: 0, near: false, fed: false, out: false }); }
  pax.forEach((p, k) => { p.h.G.visible = false; if (s) { p.lane = LZ[k * 2] + mid; p.z = p.lane; p.x = s.X(lineU - 1 - k * 2); p.y = s.H; p.n = k ? 1 : 2; p.wait = 0; } });
}
const stroll = (p, x, z, dt) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .1) return true; const m = Math.min(d, 1.35 * dt); p.x += dx / d * m; p.z += dz / d * m; p.want = Math.atan2(-dx, -dz); const f = ground(p.x, p.y, p.z); if (f) p.y = f.h; p.walk += dt * 3.1; return false; };
const alarm = (t, txt) => { if (CK.t >= 0) return; CK.t = t; say(txt, 3); if (typeof bossSting === 'function') bossSting(); };
function stepCheck(dt) {
  const i = at_(P.x); if (CK.on !== i || CK.s && CK.t < 0 && Math.abs(P.x - ST[i]) > 8 && sideOf(i) !== CK.s) placeCheck(i); const s = CK.s; if (!s) return;
  const u = (P.x - s.ox) * s.dir, flat = !P.tr && Math.abs(P.y - s.H) < 1.2 && u > s.hs - 3, d = lineU - u;
  if (flat && d > 0 && d < 17 && !CK.warn) { CK.warn = true; say('Biljettkontroll! Vakterna står bakom. Sprinta igenom eller vänd om.', 4.5); }
  if (CK.t < 0 && !P.tr) { if (flat && CK.was && u > lineU + .4) alarm(P.run ? .45 : .05, 'Du smet förbi kontrollen! Vakterna jagar dig!'); else if (flat && !P.run && crew_.some(g => !g.boss && g.mode === 'line' && Math.hypot(g.x - P.x, g.z - P.z) < 1.7)) alarm(1.1, 'Biljetten, tack! Ingen biljett? Då tar vakterna dig.'); }
  if (CK.t < 0 && flat && !P.run && P.sp > 4 && d > 0 && d < 3.4) alarm(.05, 'Stanna! Biljettkontroll!');
  CK.was = flat && u <= lineU + .4;
  if (CK.t > 0 && (CK.t -= dt) <= 0) { CK.t = 0; for (const g of crew_) if (g.mode === 'line' && g.boss) { g.mode = 'chase'; g.lost = 0; g.fed = true; } }
  if (CK.t === 0 && crew_.every(g => g.mode === 'line')) { CK.t = -1; CK.warn = false; }
  // resenärerna går fram, visar biljetten och släpps förbi
  for (const p of pax) { const z = p.lane, q = gates.find(q => q.x === s.X(s.gu)), gz = q.z0 + (Math.floor((z + .9 - q.z0) / .93) + .5) * .93, way = [[E0 - 2, 0], s.hal ? [lineU - 1.4, -.4] : [s.hs + .8, 0], [lineU - 1, z], [lineU + .3, gz], [s.gu + 1.6, gz], [s.he - 1, 1]]; if (p.wait > 0) { if (p.wait >= 1.3 && p.wait - dt < 1.3) { const d = Math.hypot(p.x - P.x, p.z - P.z); if (!P.tr && d < 26) pip(d, p.x, s.H, p.z); const q = crew_.find(q => !q.boss && Math.hypot(q.x - p.x, q.z - p.z) < 2.6); if (q) q.ljus = .55; } p.wait -= dt; p.want = -s.dir * Math.PI / 2; } else if (stroll(p, s.X(way[p.n][0]), way[p.n][1], dt)) { if (p.n === 2) p.wait = 2.6 + p.k * .5; if (++p.n >= way.length) { p.n = 1; p.x = s.X(E0 - 2); p.z = 0; p.y = 0; } } if (p.want !== undefined) p.face += wrap(p.want - p.face) * Math.min(1, dt * 5); p.gate = q; }
}
// På tågen kliver kontrollanterna på först efter Odenplan
addGuard({ boss: 1, sp: 6.3, see0: 12.5, far: 11, hold: 5, path: [[0, 0]], x: 0, z: 0, y: -500, ox: 0 });
// Utan vakt får kontrollanterna bara fråga. De följer efter i lugn takt och ringer en vakt. Springer du börjar jakten.
let call = null; // vakten är på väg: { r: tåget, from, posted, angry } eller { ox, t }
function callBoss(g) { if (boss.mode !== 'gone' || call || P.tr && P.tr.djup) return; call = P.tr ? { r: P.tr, from: P.tr.stop, posted: false, angry: false, side: Math.sign(g.lx - P.lx) || 1 } : { ox: g.ox, t: 15 + Math.random() * 16 }; if (!P.tr) say('De har ringt en vakt. Gå lugnt härifrån innan den kommer.', 4); }
function stepCall(dt) {
  if (!call) return; const r = call.r;
  if (!r) { if (P.tr) { call = null; if (guards.some(g => g.tr === P.tr && g.mode === 'follow')) callBoss(guards.find(g => g.tr === P.tr && g.mode === 'follow')); return; } if (at_(P.x) !== ST.indexOf(call.ox)) { call = null; return; }
    if ((call.t -= dt) <= 0) { const s = siteOf(call.ox, P.x), up = Math.abs(P.y) > 2, x = up ? s.X(E0 - 1.5) : s.X(s.hs + 2.5); Object.assign(boss, boss.start, { x, z: 0, y: up ? 0 : s.H, ox: call.ox, path: round(call.ox, 0), i: 0, mode: 'chase', tr: null, lost: -16, see: 0, wait: 0, out: false, off: 0, want: undefined, side: 0 }); bossLeft = 60; bossN++; call = null; say('Vakten är här! Nu får de stoppa dig. Sprinta!', 3); if (typeof bossSting === 'function') bossSting(); } return; }
  if (P.tr !== r) { const g = guards.find(q => q.mode === 'follow' && !q.tr && !q.boss && Math.abs(q.x - P.x) < 30); if (!call.posted) call = g ? { ox: ST[at_(P.x)], t: 11 + Math.random() * 13 } : null; else call = null; return; }
  const left = toDoors(r), next = r.stop && r.stop !== call.from ? r.stop : null;
  if (!call.posted && r.v < 9 && left < 9 && !r.stop) { const g = segs.find(q => q.ox !== undefined && q.side === Math.sign(r.z) && Math.abs(q.ox - (r.x + r.dir * r.v * r.v / 2 / ACC)) < 6); if (g) { call.posted = true; postBoss(r, g.ox); } }
  if (next && r.open > .75) { if (!call.posted) postBoss(r, r.stop.ox); call = null; const d = DOORS.reduce((p, q) => Math.abs(q - P.lx) < Math.abs(p - P.lx) ? q : p), talk = !!tj;
    if (talk) { P.aim = { yaw: Math.atan2(-(d - P.lx), -((r.z < 0 ? 1 : -1) * 1.6 - P.lz)), t: .7 }; P.pitch = -.12; P.face = P.aim.yaw; }
    for (const q of guards) if (q.tr === r && !q.boss && (q.mode === 'argue' || q.mode === 'follow')) Object.assign(q, { mode: 'stun', stun: 4.2, fed: true, see: 0, lz: 0 }); if (talk) closeArgue(); P.st = 5; P.tired = false; say('Dörrarna är öppna. Vakten kliver på, spring ut!', 2.4); if (typeof bossSting === 'function') bossSting(); }
}
// Vakten kommer direkt: bakom ryggen på dig, eller från trappan om du är i en hall
function bossNow() {
  if (boss.mode !== 'gone') return; call = null; const back = Math.sin(P.face) > 0 ? 1 : -1, o = { y: 0, i: 0, mode: 'chase', tr: null, lost: -9, see: 0, wait: 0, out: false, off: 0, want: undefined, side: 0, lz: 0, dn: 1, st: 0 };
  if (P.tr) { let l = P.lx + back * 22; if (Math.abs(l) > INNE) l = P.lx - back * 26; Object.assign(boss, boss.start, o, { tr: P.tr, lx: l, x: P.tr.x + l, z: P.tr.z, ox: ST[at_(P.x)] }); }
  else { const ox = ST[at_(P.x)], c = []; if (Math.abs(P.y) < 1) for (const k of [back, -back]) for (const m of [17, 21, 25]) for (const z of [0, 1.4, -1.4, 2.6, -2.6]) c.push([P.x + k * m, z]); const p = c.find(([x, z]) => Math.abs(x - ox) < E0 - 2 && gfree(x, 0, z)), s = siteOf(ox, P.x);
    if (p) Object.assign(boss, boss.start, o, { x: p[0], z: p[1], ox }); else { const up = Math.abs(P.y) > 1; Object.assign(boss, boss.start, o, { x: up ? s.X(E0 - 1.5) : s.X(s.hs + 2.5), z: 0, y: up ? 0 : s.H, ox }); } boss.path = round(ox, 0); }
  bossLeft = 60; bossN++; if (typeof bossSting === 'function') bossSting(); }
// Sprintar du rakt in i en kontrollant ramlar den, snuddar du hoppar den undan
function tackle(g, d) {
  if (!P.run || g.boss || g.mode === 'down' || d > (g.tr ? 1.05 : 1)) return false; const hx = -Math.sin(P.face), hz = -Math.cos(P.face), dx = g.x - P.x, dz = g.z - P.z, k = d > .05 ? (dx * hx + dz * hz) / d : 1; if (k < .1) return false;
  const side = Math.sign(hx * dz - hz * dx) || 1, hard = k > .72; Object.assign(g, { mode: 'down', hard, down: hard ? 4.4 : 1.7, fell: hard ? 4.4 : 1.7, see: 0, lost: 0, near: false, asked: true, fed: true, want: P.face + Math.PI, px: hx * (hard ? 1.6 : .3) - hz * side * (hard ? .5 : 2.2), pz: hz * (hard ? 1.6 : .3) + hx * side * (hard ? .5 : 2.2) });
  if (ac) { tone(fBus, 'triangle', 92, ac.currentTime, .14, .5); if (hard) tone(fBus, 'triangle', 60, ac.currentTime + .16, .2, .5); }
  for (const q of guards) if (!q.boss && !q.line && q !== g && q.tr === g.tr && Math.abs(q.x - g.x) < 7 && ['follow', 'patrol', 'back'].includes(q.mode)) { q.mode = 'follow'; q.lost = 0; q.asked = true; q.cool = 6; q.hotat = 14; q.near = false; }
  g.fram_ = false; JAKT.stot(1, true); if (g.line) { if (CK.t < 0) CK.t = .6; } else bossNow(); say(hard ? 'Du sprang omkull en kontrollant! Vakten kommer direkt!' : 'Kontrollanten hoppade undan! Vakten kommer direkt!', 3); return true; }
const boss = guards[guards.length - 1]; boss.G.scale.setScalar(1.13); let bossLeft = 0, bossN = 0;
const bossGone = () => { boss.mode = 'gone'; boss.tr = null; boss.y = -500; boss.see = 0; boss.G.visible = false; };
function stepBoss(dt) {
  if (boss.mode === 'gone') return; // kommer bara när kontrollanterna ringer
  if (boss.mode === 'chase' || boss.mode === 'post' || boss.mode === 'stopp') return; bossLeft -= dt;
  if (Math.abs(boss.x - P.x) > 170) return bossGone();
  if (bossLeft < 0) { if (boss.tr) { if (boss.tr !== P.tr || boss.tr.stop && boss.tr.open > .5 && boss.tr.open < .98) bossGone(); }
    else if (!boss.out) { const s = siteOf(boss.ox, boss.ox + 9); boss.out = true; boss.path = [[s.X(s.hs + 3), 0]]; boss.i = 0; boss.hy = s.H; boss.mode = 'back'; }
    else if (boss.mode === 'patrol') bossGone(); }
}
function resetGuards() { call = null; resetAll(); bossGone(); bossN = 0; pickChecks(); for (const g of guards) { if (g.tr) { g.late = true; g.mode = 'gone'; } if (g.line) g.mode = 'gone'; } }
function resetAll() { CK.tag = false; for (const g of guards) Object.assign(g, g.start, { lz: 0, see: 0, mode: 'patrol', lost: 0, wait: 0, off: 0, fed: false, stun: 0, cool: 0, tip: 0, asked: false, runT: 0, near: false }); }
function gfree(x, y, z) {
  if (Math.abs(z) > 4.3 - indrag(x) && Math.abs(y) < 1) return false;
  for (const b of walls) if ((b.cam !== 2 || b.pub) && !(b.low && b.off) && x + .24 > b.x0 && x - .24 < b.x1 && z + .24 > b.z0 && z - .24 < b.z1 && y < b.y1 - .03 && y + 1.7 > b.y0) return false;
  return !!ground(x, y, z);
}
function sight(g) { if (P.seat && P.seat.bil) return false; // fri sikt: väggar och pelare skymmer, glas gör det inte
  const n = 8; for (let i = 1; i < n; i++) { const k = i / n, x = g.x + (P.x - g.x) * k, y = g.y + 1.45 + (P.y - g.y) * k, z = g.z + (P.z - g.z) * k; for (const b of walls) if (!b.cam && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1) return false; } return true; }
const inPaid = () => !!P.tr || !DJUP.gatan() && !gates.some(q => P.y - q.H > -.5 && P.y - q.H < 5 && (P.x - q.x) * q.dir > 0 && P.z > q.a0 && P.z <= q.a1 && Math.abs(P.x - q.x) < 60);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// Går runt pelare, bänkar och automater. Är det fritt rakt fram används det, annars söks den kortaste vägen i ett litet rutnät runt figuren
let vagT = 0; function rakt(g, x, z, max = 3.4) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz), m = Math.min(d, max); for (let k = .22; k < m; k += .22) if (!gfree(g.x + dx / d * k, g.y, g.z + dz / d * k)) return false; return true; }
function runt(g, tx, tz, dt) {
  g.vt = (g.vt || 0) - dt; const V = g.vag, gam = V && V.length && Math.hypot(tx - g.vx_, tz - g.vz_) < 3 ? V : null, d = Math.hypot(tx - g.x, tz - g.z);
  if (V && V.length) { if (g.vt > 0 && Math.hypot(tx - g.vx_, tz - g.vz_) < 1.6) { if (Math.hypot(V[0][0] - g.x, V[0][1] - g.z) < .2) V.shift(); if (V.length) return V[0]; } g.vag = null; }
  if (d < .5 || g.vk > 0 && (g.vk -= dt) > 0) return [tx, tz]; if (rakt(g, tx, tz)) { g.vk = .12; return [tx, tz]; }
  if (clock === vagT) { if (gam && gam.length) { g.vag = gam; return gam[0]; } return [tx, tz]; } vagT = clock; /* en sökning per bildruta, den som får vänta följer sin gamla väg */
  const S = .3, N = 25, W = 2 * N + 1, y = g.y, X0 = g.x - N * S, Z0 = g.z - N * S, B = walls.filter(b => (b.cam !== 2 || b.pub) && !(b.low && b.off) && b.x1 > X0 - .3 && b.x0 < X0 + W * S && b.z1 > Z0 - .3 && b.z0 < Z0 + W * S && y < b.y1 - .03 && y + 1.7 > b.y0), G = floors.filter(f => f.x1 > X0 && f.x0 < X0 + W * S && f.z1 > Z0 && f.z0 < Z0 + W * S);
  const fri = (x, z) => { if (Math.abs(z) > 4.26 - indrag(x) && Math.abs(y) < 1) return false; for (const b of B) if (x + .27 > b.x0 && x - .27 < b.x1 && z + .27 > b.z0 && z - .27 < b.z1) return false; for (const f of G) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) { const h = f.y0 + (f.y1 - f.y0) * Math.min(1, Math.max(0, (x - f.x0) / (f.x1 - f.x0))); if (Math.abs(h - y) < .5) return true; } return false; };
  const k = Math.min(1, (N - 1) * S / d), mx = g.x + (tx - g.x) * k, mz = g.z + (tz - g.z) * k, kost = new Float32Array(W * W).fill(1e9), fran = new Int32Array(W * W).fill(-1), klar = new Uint8Array(W * W), st = N * W + N; kost[st] = 0; let ko = [[0, st]], best = st, bh = 1e9;
  for (let n = 0; ko.length && n < 1500; n++) { let m = 0; for (let i = 1; i < ko.length; i++) if (ko[i][0] < ko[m][0]) m = i; const c = ko[m][1]; ko[m] = ko[ko.length - 1]; ko.pop(); if (klar[c]) continue; klar[c] = 1; const i = c % W, j = c / W | 0, h = Math.hypot(X0 + i * S - mx, Z0 + j * S - mz); if (h < bh) { bh = h; best = c; } if (h < S * .8) break;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const I = i + a, J = j + b, q = J * W + I; if (I < 0 || J < 0 || I >= W || J >= W || klar[q]) continue; const v = kost[c] + (a && b ? 1.414 : 1) * S; if (v >= kost[q] || !fri(X0 + I * S, Z0 + J * S)) continue; kost[q] = v; fran[q] = c; ko.push([v + Math.hypot(X0 + I * S - mx, Z0 + J * S - mz), q]); } }
  const L = []; for (let c = best; c !== st && c >= 0; c = fran[c]) L.unshift([X0 + (c % W) * S, Z0 + (c / W | 0) * S]); g.langd = kost[best]; g.fram = bh < .7 && k > .99; if (!L.length) { g.vk = .3; return [tx, tz]; }
  const ut = []; let p = g, i = 0; while (i < L.length) { let j = i; for (let q = Math.min(L.length - 1, i + 14); q > i; q--) if (rakt({ x: p.x, y, z: p.z }, L[q][0], L[q][1], 9)) { j = q; break; } ut.push(L[j]); p = { x: L[j][0], z: L[j][1] }; i = j + 1; }
  g.vag = ut; g.vt = 1.1; g.vx_ = tx; g.vz_ = tz; return ut[0]; }
// Har något ställts upp där figuren står går den lugnt ut till närmaste lediga plats
function lossa(g, dt) { if (gfree(g.x, g.y, g.z)) { g.ut_ = null; return false; } let u = g.ut_; if (!u) { for (let r = .15; r < 2.6 && !u; r += .15) for (let k = 0; k < 16 && !u; k++) { const x = g.x + Math.cos(k * Math.PI / 8) * r, z = g.z + Math.sin(k * Math.PI / 8) * r, f = ground(x, g.y, z); if (f && Math.abs(f.h - g.y) < .4 && gfree(x, g.y, z)) u = [x, z]; } if (!u) return false; g.ut_ = u; g.vag = null; }
  const X = u[0] - g.x, Z = u[1] - g.z, l = Math.hypot(X, Z), m = Math.min(l, dt * 1.6); if (l < .02) { g.ut_ = null; return false; } g.x += X / l * m; g.z += Z / l * m; g.want = Math.atan2(-X, -Z); return true; }
function goTowards(g, tx, tz, sp, dt) {
  if (g.ht > .5 && lossa(g, dt)) return false;
  if (Math.hypot(tx - g.x, tz - g.z) < .12) return true; [tx, tz] = runt(g, tx, tz, dt); const dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz) || 1e-6;
  sp *= TRAPPA.fart(g.x, g.y, g.z, sp, dx); const m = Math.min(d, sp * dt), ux = dx / d, uz = dz / d; g.want = Math.atan2(-ux, -uz); let moved = 0;
  if (g.side > 0) { g.side -= dt; const s = g.sd; if (gfree(g.x - uz * s * m, g.y, g.z + ux * s * m)) { g.x -= uz * s * m; g.z += ux * s * m; moved = 1; } else g.sd = -s; if (gfree(g.x + ux * m * .5, g.y, g.z + uz * m * .5)) { g.x += ux * m * .5; g.z += uz * m * .5; } }
  else { if (gfree(g.x + ux * m, g.y, g.z)) { g.x += ux * m; moved += Math.abs(ux); } if (gfree(g.x, g.y, g.z + uz * m)) { g.z += uz * m; moved += Math.abs(uz); } if (moved < .35) { g.side = .5; g.sd = (g.sd || 1); } }
  const f = ground(g.x, g.y, g.z); if (f) g.y = f.h; g.walk += dt * sp * 2.3; return false;
}
const siteOf = (ox, x) => sites.find(s => s.ox === ox && (x - ox) * s.dir > 0) || sites.find(s => s.ox === ox);
function viaStairs(g, up, x, sp, dt) { // up: mot biljetthallen, annars mot perrongen
  const s = siteOf(g.ox, up ? x : g.x), u = (g.x - g.ox) * s.dir, on = u > E0 - .4 && u < s.hs + .3 && Math.abs(g.z) < 1.4, hall = s.X(s.hs + .9), plat = s.X(E0 - .9);
  goTowards(g, up ? on || u > E0 - 1.2 && Math.abs(g.z) < .7 ? hall : plat : on || u < s.hs + 1.2 && Math.abs(g.z) < .7 ? plat : hall, 0, sp, dt);
}
const nearDoor = (r, x) => r.x + DOORS.reduce((a, b) => Math.abs(r.x + b - x) < Math.abs(r.x + a - x) ? b : a);
// T-Centralen under gröna linjen: trappan mellan gröna och röda perrongen. Längre ner följer de inte med
const nere = y => y < -.8 && y > -8, tcx = x => Math.abs(x - ST[3]) < 76;
function viaRod(g, ner, sp, dt) { const t = ST[3] - 34.9, b = ST[3] - 21.1, on = Math.abs(g.z + .65) < .75 && g.x > t - .5 && g.x < b + .5 && Math.abs(g.y + 6.5 * Math.max(0, Math.min(1, (g.x - t - 1.4) / 11.26))) < 1; goTowards(g, ner ? on ? b : t : on ? t : b, -.65, sp, dt); }
function chase(g, dt, sp = g.sp) {
  if (!P.tr && tcx(g.x) && (P.y < -.8 && g.y > -8 || nere(g.y))) { if (P.y < -8) { g.lost += dt * 1.5; return; } if (Math.abs(P.y - g.y) > .8) { viaRod(g, P.y < g.y, sp, dt); return; } goTowards(g, P.x, P.z, sp, dt); return; }
  if (P.tr && nere(g.y)) { g.lost += dt; viaRod(g, false, sp, dt); return; }
  if (P.tr) { const r = P.tr, d = nearDoor(r, g.x), sd = Math.sign(r.z); if (r.open < .8 || r.left < 1.3 || Math.abs(g.y) > .8) return; // hoppa på efter
    goTowards(g, d, sd * (4.05 - indrag(g.x)), sp, dt); if (Math.abs(g.x - d) < .4 && Math.abs(g.z) > 3.7 - indrag(g.x)) { g.off = g.z - r.z; g.tr = r; g.lx = g.x - r.x; g.lz = 0; g.dn = 1; g.st = 0; } return; }
  if (Math.abs(P.y - g.y) > .8) viaStairs(g, Math.abs(P.y) > Math.abs(g.y), P.x, sp, dt); else if (g.boss && g.jm && !P.tr) goTowards(g, g.jm[0], g.jm[1], sp * (g.jm[2] || 1), dt); else goTowards(g, P.x, P.z, sp, dt);
}
// Kontrollanterna på tåget tar varsin sida och kollar biljetten hos varenda en i vagnen, både de som sitter och de som står
function nastaKoll(g) { const sd = g.st ? 1 : -1; if (g.kdn !== g.dn || !g.sett) { g.kdn = g.dn; g.sett = new Set(); } const p = resen.concat(FOLK.filter(w => w.st === 'ak' && w.tr === g.tr)).find(p => !g.sett.has(p) && (p.lz === undefined ? p.z : p.lz) * sd > 0 && ((p.lx === undefined ? p.x : p.lx) - g.lx) * g.dn > -.05 && Math.abs((p.lx === undefined ? p.x : p.lx) - g.lx) < .16); if (!p) return false; g.sett.add(p); g.mal = p; g.chk = 1; g.scan = 2.2 + Math.random() * .7; g.bip = false; if (p.h) p.tit = 3; return true; }
// Kontrollanterna får bara prata: de ber dig stanna, följer efter och hotar med vakten. Bara vakterna får ta i dig, och bara om du springer ifrån dem.
const flyr = () => P.run || P.sp > (P.tr ? 4 : 5);
function hotaVakt(g) { if (g.hotat > 0) return; for (const q of guards) if (!q.boss && q.mode === 'follow' && Math.abs(q.x - g.x) < 6) q.hotat = 14; PRAT.sag(g, 'ringer', 1.95, 3); if (boss.mode === 'gone') { callBoss(g); if (call && !call.r) call.t = Math.min(call.t, 5 + Math.random() * 3); } say('Du springer. Kontrollanterna får inte röra dig, men de ringer en vakt!', 3); }
let hunted = false, asked = false; const calmBy = () => guards.some(g => g.mode === 'follow' && g.near);
function stepGuards(dt) {
  hunted = asked = false; P.boss = false; const paid = inPaid(); stepBoss(dt); stepCall(dt); KOLL.steg(dt); stepCheck(dt); if (state !== 'play') return;
  for (const g of guards) { if (g.mode === 'gone' || state !== 'play') continue;
    if (g.tr) { g.x = g.tr.x + g.lx; g.z = g.tr.z + g.lz; }
    g.off -= Math.sign(g.off) * Math.min(Math.abs(g.off), dt * 3.5); if (Math.abs(g.x - P.x) > 170 && g.mode !== 'post') { if (g.line) continue; if (g.mode !== 'patrol') { g.mode = 'patrol'; g.see = 0; if (!g.tr && !g.boss && nere(g.y)) { g.x = g.start.x; g.z = g.start.z; g.y = g.start.y; g.i = 0; g.lost = 0; } } if (!g.tr) continue; }
    const dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz), same = g.tr === P.tr && Math.abs(P.y - g.y) < 2;
    const ang = Math.abs(wrap(Math.atan2(-dx, -dz) - g.face)), seen = !!g.tr && !g.boss && !g.line && paid && same && d < g.see0 && (ang < HALFV || d < 1.3) && (g.tr || sight(g));
    if (same && !tj && (g.mode === 'line' || g.mode === 'patrol' || g.mode === 'follow' || g.mode === 'chase' || g.mode === 'back' || g.mode === 'stun') && tackle(g, d)) { hunted = true; continue; }
    if (g.mode === 'down') { hunted = true; g.down -= dt; const m = Math.min(1, dt * 6), ex = g.px * m, ez = g.pz * m; g.px -= ex; g.pz -= ez; if (g.tr) { g.lx = Math.max(-INNE, Math.min(INNE, g.lx + ex)); g.lz = Math.max(-.2, Math.min(.2, (g.lz || 0) + ez)); } else { if (gfree(g.x + ex, g.y, g.z)) g.x += ex; if (gfree(g.x, g.y, g.z + ez)) g.z += ez; } if (g.down <= 0 && g.boss) { g.mode = 'chase'; g.lost = Math.min(g.lost, 0); g.vila = .3; } else if (g.down <= 0) { g.mode = g.tr === P.tr || !g.tr && !P.tr ? 'follow' : g.tr ? 'patrol' : 'back'; g.lost = 0; g.runT = 0; g.cool = 6; g.asked = true; g.hotat = 14; } }
    else if (g.mode === 'line') { g.want = d < 5 && same && !g.boss ? Math.atan2(-dx, -dz) : CK.s ? CK.s.dir * Math.PI / 2 : g.want; }
    else if (g.mode === 'argue') { if (!tj) g.mode = 'patrol'; }
    else if (g.mode === 'stun') { g.want = Math.atan2(-dx, -dz); if ((g.stun -= dt) <= 0) { g.mode = g.tr === P.tr ? g.boss ? 'chase' : 'follow' : 'patrol'; g.lost = 0; g.runT = 0; g.cool = 6; } }
    else if (g.mode === 'stopp') { // vakten har hunnit ikapp och du springer inte: prat, ingen brottning
      P.boss = hunted = true; g.want = Math.atan2(-dx, -dz); if (!same) { g.mode = 'chase'; g.lost = 0; continue; } if (flyr() && !P.seat) { if ((g.ryck += dt) > .3) { g.mode = 'chase'; g.lost = 0; g.vila = .8; say('Du springer ifrån vakten! Nu får den brotta ner dig!', 2.4); } continue; } g.ryck = 0;
      if (d > 1.5) { if (g.tr) { const m = P.lx - g.lx; g.lx += Math.sign(m) * Math.min(Math.abs(m), dt * 3); } else chase(g, dt, 3.6); } else if ((g.tala -= dt) <= 0) { caught(g); return; } }
    else if (g.mode === 'post') { g.want = Math.atan2(-dx, -dz); P.boss = true; if (!tj && !(P.tr && P.tr.open < .75)) { hunted = true; g.react += dt; if (g.react > .35) { g.mode = 'chase'; g.lost = 0; } } }
    else if (g.mode === 'patrol') {
      g.see = seen ? g.see + dt / (.3 + d * .075) * (P.seat ? .45 : 1) : Math.max(0, g.see - dt * .6); // den som sitter still märks mindre
      if (g.see >= 1) { g.mode = 'follow'; g.lost = g.runT = 0; g.cool = 0; g.asked = false; blip(g); }
      if (g.tr && g.see < .15 && g.scan > 0) { const p = g.mal, st = p.lx !== undefined; g.scan -= dt; if (st && (p.st !== 'ak' || p.tr !== g.tr)) { g.scan = 0; continue; } if (st) p.tel = true; g.want = Math.atan2(g.lx - (st ? p.lx : p.x), (g.lz || 0) - (st ? p.lz : p.z)); if (!g.bip && g.scan < 1.05) { g.bip = true; g.ljus = .55; if (g.tr === P.tr) pip(d, g.x, 0, g.z); } } // håller fram läsaren, den piper när biljetten är giltig
      else if (g.tr && g.see < .15 && g.scan !== undefined && nastaKoll(g)) { if (g.tr === P.tr && d < 18 && !CK.tag && !P.seat) { CK.tag = true; say('Kontrollanterna kollar allas biljetter i vagnen. Smyg förbi eller gå åt andra hållet!', 4.5); } }
      else if (g.tr) { if (g.see >= .15) g.scan = 0; if (g.see < .15) { const to = g.dn * 66 - g.st, m = to - g.lx; if (Math.abs(m) < .1) g.dn = -g.dn; else { g.lx += Math.sign(m) * Math.min(Math.abs(m), dt * (g.boss ? 1.7 : g.gang || 1.2)); g.walk += dt * 2.6; } g.want = m > 0 ? -Math.PI / 2 : Math.PI / 2; } else g.want = Math.atan2(-dx, -dz); }
      else if (g.see > .15) g.want = Math.atan2(-dx, -dz);
      else if (g.wait > 0) { g.wait -= dt; if (!isFinite(g.want)) g.want = g.face; g.want += Math.sin(clock * 1.3) * dt * .7; }
      else { const p = g.path[g.i], fl = Math.hypot(g.x - (g.hx || 0), g.z - (g.hz || 0)) > .5; g.ht = fl ? 0 : (g.ht || 0) + dt; if (fl) { g.hx = g.x; g.hz = g.z; } if (goTowards(g, p[0], p[1], g.boss ? 2.6 : g.gang || 1.35, dt) || g.ht > 2.5) { g.ht = 0; g.i = (g.i + 1) % g.path.length; g.wait = g.boss ? 2.6 : .4 + Math.random() ** 2 * 9; } }
    } else if (g.mode === 'follow') { // lugnt: frågar, följer med, får inte hålla kvar
      g.near = same && d < 3.6; g.cool = Math.max(0, (g.cool || 0) - dt); asked = asked || (same && d < 12);
      const run = P.sp > (P.tr ? 4 : 5) && same && (d < 14); g.runT = run ? g.runT + dt : Math.max(0, g.runT - dt * 2);
      g.hotat = Math.max(0, (g.hotat || 0) - dt); if (g.runT > (g.asked ? .45 : 1.5)) hotaVakt(g);
      if (g.tr && same) { const m = P.lx - g.lx, keep = g.cool > 0 ? 1.5 + (g.st || 0) * .7 : 1.1; if (Math.abs(m) > keep) { g.lx += Math.sign(m) * Math.min(Math.abs(m) - keep, dt * 2.6); g.walk += dt * 4; } g.want = m > 0 ? -Math.PI / 2 : Math.PI / 2; if (d < 1.6 && !P.run && canArgue(g) && !g.cool && !(P.tr.stop && P.tr.open > .1)) { startArgue(g); return; } }
      else if (g.tr) { const r = g.tr; if (r.open > .8 && !P.tr) { const m = nearDoor(r, g.x) - g.x; if (Math.abs(m) > .1) { g.lx += Math.sign(m) * Math.min(Math.abs(m), dt * 3); g.walk += dt * 5; } else { const sd = Math.sign(r.z); g.z = sd * (4.1 - indrag(r.x)); g.off = r.z - g.z; g.x = r.x + g.lx; g.y = 0; g.tr = null; g.ox = r.stop ? r.stop.ox : ST[at_(g.x)]; g.path = round(g.ox, 0); g.i = 0; } } }
      else if (P.tr || !same || d > 1.35 + (g.x > P.x ? .5 : 0)) chase(g, dt, d < 4 ? 3 : flyr() ? 4.6 : 3.6); else g.want = Math.atan2(-dx, -dz);
      if (!g.asked && g.tr && same && paid && d < 2.2) { for (const q of guards) if (q.mode === 'follow' && Math.abs(q.x - g.x) < 6) q.asked = true; } // frågar bara ombord
      const cut = g.tr !== P.tr && (g.tr ? g.tr.open < .1 : P.tr.open < .1); g.lost = cut ? 9 : !paid || d > 13 ? g.lost + dt : Math.max(0, g.lost - dt);
      if (g.lost > 3) { g.mode = g.tr ? 'patrol' : 'back'; g.see = 0; g.near = false; say('Du gick ifrån kontrollanterna'); }
    } else if (g.mode === 'chase') {
      hunted = true; if (g.boss) P.boss = true; if (g.boss && same) { const s = SLAG.strid(g, d, dt); if (state !== 'play') return; if (s) continue; }
      if (g.tr && same) { const m = P.lx - g.lx; g.lx += Math.sign(m) * Math.min(Math.abs(m), dt * (g.boss ? 3.2 : 3)); g.want = m > 0 ? -Math.PI / 2 : Math.PI / 2; g.walk += dt * 6.5; }
      else if (g.tr) { const r = g.tr; if (r.open > .8 && !P.tr) { const m = nearDoor(r, g.x) - g.x; if (Math.abs(m) > .1) { g.lx += Math.sign(m) * Math.min(Math.abs(m), dt * 3.5); g.walk += dt * 6.5; } else { const sd = Math.sign(r.z); g.z = sd * (4.1 - indrag(r.x)); g.off = r.z - g.z; g.x = r.x + g.lx; g.y = 0; g.tr = null; g.ox = r.stop ? r.stop.ox : ST[at_(g.x)]; g.path = round(g.ox, 0); g.i = 0; } } } // hoppar av efter dig
      else if (g.dyk > 0) JAKT.dyk(g, dt); else if (g.ont > 0) ; else chase(g, dt, g.vila > 0 ? g.sp * .25 : g.sp);
      if (!g.boss) { g.mode = 'follow'; g.runT = 0; continue; } // kontrollanter jagar aldrig ner någon
      if (g.vila > 0) g.vila -= dt; g.flykt = flyr() ? 1 : Math.max(0, (g.flykt || 0) - dt);
      if (d < (g.dyk > 0 ? .66 : .85) && same && (paid || g.line || SLAG.arg > clock) && !(g.vila > 0) && clock > SLAG.skydd) { if (g.flykt > 0) { caught(g); return; } Object.assign(g, { mode: 'stopp', vila: 0, tala: 4.2, ryck: 0, lost: 0 }); PRAT.sag(g, 'stopp', 2.1, 3.4); say('Vakten har stoppat dig. Spring eller slåss, annars tar den tag i dig!', 3.4); continue; }
      const cut = g.tr !== P.tr && (g.tr ? g.tr.open < .1 : P.tr.open < .1); // dörrarna gick igen emellan er
      g.lost = cut ? g.boss ? g.lost + dt : 9 : !paid && !g.line || d > g.far ? g.lost + dt : Math.max(0, g.lost - dt);
      if (g.lost > g.hold) { g.mode = g.tr ? 'patrol' : 'back'; g.see = 0; if (g === boss) { g.out = false; bossLeft = 0; } say(g.boss ? 'Du skakade av dig vakten!' : 'Du skakade av dig kontrollanterna'); }
    } else { // gå tillbaka till sin runda
      const p = g.path[g.i], hy = g.line ? CK.s ? CK.s.H : g.y : g.boss ? g.out ? g.hy : 0 : g.path === g.start.path ? g.start.y : 0; if (nere(g.y) && tcx(g.x)) viaRod(g, false, g.boss ? 3 : 2, dt); else if (Math.abs(g.y - hy) > .8) viaStairs(g, Math.abs(hy) > 1, p[0], g.boss ? 3 : 2, dt); else if (goTowards(g, p[0], p[1], g.boss ? 3 : 2, dt)) g.mode = g.line ? 'line' : 'patrol';
      if (Math.hypot(g.x - (g.hx || 0), g.z - (g.hz || 0)) > .5) { g.hx = g.x; g.hz = g.z; g.ht = 0; } else if ((g.ht = (g.ht || 0) + dt) > 4 && !g.line && !g.boss && !fBild(g)) { g.x = p[0]; g.z = p[1]; g.y = hy; g.ht = 0; g.mode = 'patrol'; } // kom inte loss: tillbaka på ronden när ingen ser
      g.see = seen ? g.see + dt / (.3 + d * .075) : 0; if (g.see >= 1) { g.mode = 'follow'; g.lost = g.runT = 0; g.cool = 0; g.asked = false; blip(g); }
    }
    if (isFinite(g.want)) { if (!isFinite(g.face)) g.face = g.want; const a = wrap(g.want - g.face); g.face += a * Math.min(1, dt * (g.mode === 'down' ? 16 : g.mode === 'chase' ? 10 : 4)); }
    if (g.tr) { g.x = g.tr.x + g.lx; g.z = g.tr.z + g.lz; }
  }
}
const G_ = g => g.G.scale.y;
function drawGuards(dt) {
  for (const p of pax) { const v = !!CK.s && Math.abs(p.x - cam.position.x) < 110; p.h.G.visible = v; if (!v) continue; HUMAN.lod(p.h.G, Math.hypot(p.x - cam.position.x, p.z - cam.position.z)); if (p.gate && Math.abs(p.x - p.gate.x) < 1.1) for (const f of p.gate.list) if (Math.abs(f.position.z - p.z) < .4) leafs(f, 1); // spärren öppnas för den som går ut
    p.h.G.position.set(p.x, p.y, p.z); p.h.G.rotation.y = p.face; const m = Math.abs(p.walk - (p.pw || 0)) > .001; p.pw = p.walk; reagera(p.h, p.x, p.y, p.z, p.face, !P.tr, dt, 2); HUMAN.pose(p.h, p.walk, m ? 1.4 : 0, false, dt, !m); }
  for (const g of guards) { if (g.mode === 'gone') { g.G.visible = false; continue; } if (g.tr) { g.x = g.tr.x + g.lx; g.z = g.tr.z + g.lz; } const v = Math.abs(g.x - cam.position.x) < 130; g.G.visible = v; if (!v) continue; HUMAN.lod(g.G, Math.hypot(g.x - cam.position.x, g.z - cam.position.z));
    g.G.position.set(g.x, g.y, g.z + g.off); g.sk.visible = g.mode !== 'down'; { const t = g.mode === 'down' ? Math.min(1, (g.fell - g.down) * 3.2, g.down * 1.6) : 0, e = Math.max(0, t) ** 2 * (3 - 2 * Math.max(0, t)); g.tip = g.mode === 'down' ? e : 0; g.G.rotation.set(g.hard ? e * 1.5 * (g.fram_ ? -1 : 1) : e * .3, g.face, g.hard ? 0 : e * .35, 'YXZ'); g.G.position.y = g.y + (g.hard ? e * .17 : 0); } { const px = g.tr ? g.lx : g.x, pz = g.tr ? 0 : g.z, m = dt > 1e-4 && g.ptr === g.tr ? Math.hypot(px - g.px0, pz - g.pz0) / dt : 0; g.ptr = g.tr; g.px0 = px; g.pz0 = pz; g.fart = (g.fart || 0) + ((m < 11 ? m : 0) - (g.fart || 0)) * (1 - Math.exp(-dt * 12)); } const v2 = g.fart > .12 ? g.fart : 0; g.ph = (g.ph || g.st * 2 || 0) + dt * 6.28318 * (v2 ? HUMAN.cad(v2) : 0); if (g.mode === 'follow' || g.mode === 'argue' || g.mode === 'line' || g.see > .15 || P.an > 5 && Math.hypot(g.x - P.x, g.z - P.z) < 12 && Math.abs(g.y - P.y) < 1.5) g.L.se = wrap(Math.atan2(g.x - P.x, g.z - P.z) - g.face); if (!g.tr && !g.tip) g.ph = TRAPPA.steg(g.L, g.x, g.y, g.z, g.face, G_(g), dt, g.ph); HUMAN.pose(g.L, g.ph, v2, g.tip > .15 ? 2 : false, dt, v2 < 3 && !g.boss && !g.tip && (g.mode === 'patrol' && g.scan > 0 ? 2 : 1), g.mode === 'down' ? undefined : g.face); if (g.blink) { g.blink.visible = g.ljus > 0; if (g.ljus > 0) g.ljus -= dt; }
    const c = g.mode === 'chase' || g.mode === 'post' || g.mode === 'stopp' ? 0xe8432e : g.mode === 'follow' ? 0xff9a2e : g.see > .02 ? 0xffc02e : 0xffffff; g.cone.visible = state === 'play' && (!!g.tr || g.mode !== 'patrol' && g.mode !== 'back') && g.mode !== 'argue' && g.mode !== 'line' && g.mode !== 'down' && g.mode !== 'stun' && (!!g.tr === !!P.tr); g.cone.material.color.setHex(c); g.cone.material.opacity = c === 0xffffff ? .1 : .16; { const k = g.boss ? 1.23 : 1; g.cone.scale.set(g.tr ? .28 : k, 1, k); }
    const slass = SLAG.arg > clock && Math.hypot(g.x - P.x, g.z - P.z) < 9; g.bar.visible = !slass && (g.mode === 'chase' || g.see > .02); if (slass) g.cone.visible = false; g.bar.scale.x = g.mode === 'chase' ? 1 : Math.max(.05, Math.min(1, g.see)); g.bar.material.color.setHex(g.mode === 'chase' ? 0xe8432e : 0xffc02e); }
}
