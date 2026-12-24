// Mynt att samla, hinder att hoppa över och en fart som ökar ju längre man springer utan att snubbla. Hör ihop med svepstyrningen.
if (globalThis.SVEP) {
  const F = globalThis.LOPP = { mynt: [], hinder: [], svit: 0, antal: 0, tid: 0, klara: new Set() }, MAX = 220, tom = new THREE.Matrix4().makeScale(0, 0, 0), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), upp = new THREE.Vector3(0, 1, 0), ett = new THREE.Vector3(1, 1, 1), v3 = new THREE.Vector3();
  const guld = new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0x5a3a00, roughness: .35, metalness: .2 }), geo = new THREE.CylinderGeometry(.21, .21, .05, 20); geo.rotateX(Math.PI / 2);
  const skiva = new THREE.InstancedMesh(geo, guld, MAX); skiva.frustumCulled = false; for (let i = 0; i < MAX; i++) skiva.setMatrixAt(i, tom); scene.add(skiva);
  // Tre sorters hinder: låg bom (hoppa), hög bom (ducka) och avspärrning (byt fil). Varje sort ritas i ett svep.
  const bygg = delar => { const p = [], n = [], c = [], ix = [], f = new THREE.Color(); for (const [h, w, H, d, x, y, z] of delar) { const g = new THREE.BoxGeometry(w, H, d), b = p.length / 3, a = g.attributes; f.set(h).convertSRGBToLinear(); for (let i = 0; i < a.position.count; i++) { p.push(a.position.getX(i) + x, a.position.getY(i) + y, a.position.getZ(i) + z); n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); c.push(f.r, f.g, f.b); } for (const q of g.index.array) ix.push(q + b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; };
  const RO = 0xd8261c, VI = 0xf4f4f0, SV = 0x24282b, GU = 0xffc400, rand = (y, h, a, b) => [0, 1, 2, 3, 4, 5].map(i => [i % 2 ? b : a, .06, h, .34, 0, y, -.85 + i * .34]), LAG = 0, HOG = 1, STOPP = 2;
  const SORT = [
    [...rand(.62, .22, RO, VI), [VI, .07, .74, .07, 0, .37, -.95], [VI, .07, .74, .07, 0, .37, .95], [SV, .5, .06, .12, 0, .03, -.95], [SV, .5, .06, .12, 0, .03, .95]],
    [...rand(1.42, .34, GU, SV), [SV, .08, 1.9, .08, 0, .95, -1.05], [SV, .08, 1.9, .08, 0, .95, 1.05], [SV, .6, .06, .16, 0, .03, -1.05], [SV, .6, .06, .16, 0, .03, 1.05]],
    [...rand(1.72, .3, RO, VI), ...rand(1.1, .3, RO, VI), ...rand(.48, .3, RO, VI), [VI, .05, 1.8, 2, .05, .95, 0], [SV, .5, .08, 2, 0, .04, 0]]
  ].map(d => { const m = new THREE.InstancedMesh(bygg(d), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), 24); m.frustumCulled = false; for (let i = 0; i < 24; i++) m.setMatrixAt(i, tom); scene.add(m); return m; });
  const eul = new THREE.Euler(), rita = h => { SORT[h.s].setMatrixAt(h.i, m4.compose(v3.set(h.x, 0, h.z), q4.setFromEuler(eul.set(0, 0, h.ner ? h.r * h.ner * 1.45 : 0)), ett.setScalar(1))); SORT[h.s].instanceMatrix.needsUpdate = true; };
  const plats = (x, z) => { const g = ground(x, 1, z); return g && Math.abs(g.h) < .3 && !hit(x, 0, z); }, bred = (x, z) => [-.5, 0, .5].every(a => [-.7, 0, .7].every(b => plats(x + a, z + b)));
  // En rad med hinder var elfte meter. Minst en fil går alltid att ta sig igenom, och mynten visar vägen.
  const lagg = i => {
    F.mynt = []; F.hinder = []; const n = [0, 0, 0], FI = SVEP.FILER, band = BRON.BAND.filter(Boolean).map(b => b.x); for (const m of SORT) { for (let k = 0; k < 24; k++) m.setMatrixAt(k, tom); m.instanceMatrix.needsUpdate = true; }
    let fil = 1; for (let x = ST[i] + 52; x > ST[i] - 54; x -= 11) {
      if (band.some(b => Math.abs(b - x) < 9)) continue; const nara = Math.abs(x - P.x) < 12 && Math.abs(P.y) < 2, oppna = [0, 1, 2].filter(k => bred(x, FI[k])); if (!oppna.length) continue;
      if (Math.random() < .6 || !oppna.includes(fil)) fil = oppna[Math.random() * oppna.length | 0]; const vag = Math.random() < .3 ? -1 : Math.random() < .55 ? LAG : HOG;
      if (!nara) for (const k of oppna) { const s = k === fil ? vag : Math.random() < .5 ? STOPP : Math.random() < .5 ? LAG : Math.random() < .5 ? HOG : -1; if (s < 0 || n[s] >= 24) continue; const h = { s, i: n[s]++, x, z: FI[k], ner: 0 }; F.hinder.push(h); rita(h); }
      for (let k = -3; k <= 3 && F.mynt.length < MAX; k++) { const X = x + k * 1.35; if (plats(X, FI[fil])) F.mynt.push({ x: X, z: FI[fil], y: vag === LAG && !nara ? .85 + Math.max(0, 1.05 - Math.abs(k) * .5) : vag === HOG && Math.abs(k) < 2 && !nara ? .55 : .85, tagen: 0 }); }
    }
    for (let k = 0; k < MAX; k++) skiva.setMatrixAt(k, tom); skiva.instanceMatrix.needsUpdate = true; F.station = i;
  };
  // Första snubblingen lockar fram vakten bakom dig. Snubblar du igen medan han är nära är det kört.
  const vakten = i => { const fx = Math.sign(-Math.sin(SVEP.hd)) || 1; if (boss.mode === 'chase' && !boss.tr && Math.hypot(boss.x - P.x, boss.z - P.z) < 10) { caught(boss); return true; } if (boss.mode !== 'gone' && !boss.tr && Math.abs(boss.x - P.x) < 40) return; let d = 7; while (d > 3.5 && !gfree(P.x - fx * d, 0, P.z)) d -= .5;
    Object.assign(boss, boss.start, { x: P.x - fx * d, z: P.z, y: 0, ox: ST[i], path: round(ST[i], 0), i: 0, mode: 'chase', tr: null, lost: 0, see: 0, wait: 0, out: false, off: 0, stun: 0, fed: false }); bossLeft = 30; call = null; F.jakt = true; if (typeof bossSting === 'function') bossSting(); };
  // I tåget ligger mynten längs mittgången, så att man måste våga sig förbi kontrollanterna
  const laggTag = r => { F.tagmynt = []; for (let x = -INNE + 3; x < INNE - 3; x += 1.5) if (((x + 99) / 9 | 0) % 2 && Math.abs(x - P.lx) > 4) F.tagmynt.push({ r, lx: x, tagen: 0 }); F.tagIn = r; F.hall = null; };
  const pling = () => { if (!ac) return; const n = [76, 78, 80, 83, 85, 88][Math.min(5, F.svit / 4 | 0)]; tone(fBus, 'triangle', 440 * 2 ** ((n - 69) / 12), ac.currentTime, .13, .11); };
  const s0 = step; let vr = 0; step = dt => {
    if (state !== 'play') { s0(dt); return; }
    const x0 = P.x; s0(dt); if (state !== 'play') return;
    F.nad = P.tr ? 1.2 : Math.max(0, (F.nad || 0) - dt); if (F.jakt && (boss.mode !== 'chase' || boss.tr || P.tr)) F.jakt = false;
    // Farten ökar upp till en tredjedel och börjar om när man snubblar eller stannar
    F.tid = SVEP.gar && !P.tr ? F.tid + dt : Math.max(0, F.tid - dt * 6); globalThis.FART = 1 + .34 * Math.min(1, F.tid / 28);
    const i = ST.reduce((m, x, k) => Math.abs(x - P.x) < Math.abs(ST[m] - P.x) ? k : m, 0); if (F.station !== i && Math.abs(ST[i] - P.x) < 110) lagg(i);
    vr += dt * 3.2; q4.setFromAxisAngle(upp, vr);
    if (P.tr) { const h = P.tr.stop ? P.tr.stop.ox : null; if (F.tagIn !== P.tr || h === null && F.hall) laggTag(P.tr); F.hall = h !== null;
      for (let k = 0; k < MAX; k++) { const c = F.tagmynt[k]; if (!c || c.tagen) { skiva.setMatrixAt(k, tom); continue; } if (Math.abs(c.lx - P.lx) < .6) { c.tagen = 1; F.svit++; F.antal++; P.cash += 10; pling(); } skiva.setMatrixAt(k, m4.compose(v3.set(c.r.x + c.lx, .95, c.r.z), q4, ett.setScalar(.8))); }
      ett.setScalar(1); skiva.instanceMatrix.needsUpdate = true; return; }
    if (F.tagIn) { F.tagIn = null; for (let k = 0; k < MAX; k++) skiva.setMatrixAt(k, tom); }
    if (Math.abs(P.x - ST[i]) > 130) return;
    for (let k = 0; k < F.mynt.length; k++) { const c = F.mynt[k]; if (c.tagen === 2) continue; if (!c.tagen && !P.tr && Math.abs(c.x - P.x) < .6 + Math.abs(P.x - x0) && Math.abs(c.z - P.z) < .62 && Math.abs(c.y - .85 - P.y) < 1) { c.tagen = 1; c.t = .18; F.svit++; F.antal++; P.cash += 10; pling(); }
      if (c.tagen) { c.t -= dt; if (c.t <= 0) { c.tagen = 2; skiva.setMatrixAt(k, tom); continue; } } const s = c.tagen ? Math.max(.05, c.t / .18) : 1; skiva.setMatrixAt(k, m4.compose(v3.set(c.x, c.y + (c.tagen ? (1 - s) * .5 : 0), c.z), q4, ett.setScalar(s))); }
    ett.setScalar(1); skiva.instanceMatrix.needsUpdate = true;
    for (const h of F.hinder) { if (h.ner) { if (h.ner < 1) { h.ner = Math.min(1, h.ner + dt * 4); rita(h); } continue; }
      if (F.nad > 0 || P.seat || Math.abs(h.x - P.x) > .4 + Math.abs(P.x - x0) || Math.abs(h.z - P.z) > .95 || h.s === LAG && P.y > .42 || h.s === HOG && SVEP.duck > 0) continue;
      h.ner = .01; h.r = Math.sign(P.x - x0) < 0 ? 1 : -1; F.svit = 0; F.tid = 0; F.nad = .9; P.vx *= .25; P.vz *= .25; snubbla(.8, P.yaw); if (vakten(i)) return; say('Aj! Vakten är efter dig. Snubbla inte igen!', 2); }
  };
  const f0 = finish; finish = function (...a) { f0(...a); if (F.antal) document.getElementById('s1').textContent += ` + ${F.antal} mynt`; };
  // Glider på rygg under den höga bommen
  let ner = 0; hero.rotation.order = 'YXZ'; const v0 = view; view = dt => { const d = state === 'play' && SVEP.duck > .12 && P.gr ? 1 : 0; ner += (d - ner) * (1 - Math.exp(-dt * (d ? 16 : 11))); if (ner > .3) P.walk -= Math.min(1, ner) * dt * 6.28318 * HUMAN.cad(Math.max(.2, P.an)); v0(dt); hero.rotation.x = ner > .01 ? 1.12 * ner : 0; if (ner > .01) hero.position.y += .16 * ner; };
  const b0 = document.getElementById('go').onclick; document.getElementById('go').onclick = document.getElementById('again').onclick = () => { F.svit = F.antal = F.tid = 0; F.jakt = false; F.station = -1; b0(); };
}
