const FLYTTADE = [];
// Var banden står. Körs innan folket får sina vägar, så att alla går runt.
// Bandet står mitt på perrongen med ryggen mot spår 2 och spelar mot spår 1. u = längs perrongen, z = tvärs över.
const BAND = [3, 1.25, 1.25, 1.25, -44.5].map((dx, i) => ({ i, x: ST[i] + dx, z: .15 }));
for (const b of BAND) {
  const inne = (x, z) => x > b.x - 4.6 && x < b.x + 5.4 && z > -3.1 && z < 2.3;
  for (const m of W.people.slice()) if (Math.abs(m.position.y) < 1 && inne(m.position.x, m.position.z)) { W.people.splice(W.people.indexOf(m), 1); FLYTTADE.push([m.position.x, m.position.z]); scene.remove(m); const p = m.position; for (const w of walls) if (w.cam === 2 && w.x0 < p.x && w.x1 > p.x && w.z0 < p.z && w.z1 > p.z && Math.abs(w.y0 - p.y) < 1) w.off = true; }
  b.vagg = []; const hinder = (u, z, w, d) => { const q = { x0: b.x + u - w / 2, x1: b.x + u + w / 2, y0: 0, y1: 1.7, z0: z - d / 2, z1: z + d / 2, cam: 2 }; walls.push(q); b.vagg.push(q); };
  const S = SANG[b.i], n = S.gaster.filter(g => !S.instr[g]).length, klav = !!S.instr.nisj, U = klav ? [-2.7, -.95, .95] : { 2: [-1.7, 1.7], 3: [-1.95, 0, 1.95], 4: [-2.45, -.85, .85, 2.45] }[n], B = klav ? [-1.85, 0, 1.85] : { 2: [-.62, .62], 3: [-1, 1], 4: [-1.65, 1.65] }[n];
  // Gästerna står längst fram. Otto, Otman och Nisj spelar i luckorna bakom, så att alla syns
  b.fram = S.gaster.filter(g => !S.instr[g]).map((g, k) => [g, U[k], b.z - .75, 0]); b.bak = Object.keys(S.instr).map((g, k) => [g, B[k], b.z + .75, 0]);
  for (const [, u, z] of b.fram) hinder(u, z, .5, .5); for (const [, u, z] of b.bak) hinder(u, z - .15, .9, .6); hinder(4.25, b.z + .42, 1.4, 1.1); for (const u of [-3.4, 3.15]) hinder(u, b.z - .55, .4, .4);
  // Ingen kan kliva in mellan sångarna, borden och högtalarna och bli stående där: hela spelplatsen är ett enda jämnt hinder
  walls.push({ x0: b.x - 3.6, x1: b.x + 4.95, y0: 0, y1: 1.7, z0: b.z - .75, z1: b.z + 1.05, cam: 2, band: 1 });
}

// Ta Satti spelar mitt i biljetthallen på T-Centralen, en bit utanför spärrarna
const SATTIPLATS = (() => { const s = sites.find(q => q.ox === ST[3] && q.dir < 0), X = s.X(s.gu + 8), Y = s.H, Z = -.4; walls.push({ x0: X - .75, x1: X + 1.4, y0: Y, y1: Y + 1.9, z0: Z - 2.15, z1: Z + 2.15, cam: 2 });
  // Publiken står i tre bågar framför honom. Mitt i är det öppet, så att man ser honom från starten och kan gå fram
  let r = 211, n = 0; const q = () => (r = r * 16807 % 2147483647) / 2147483647, tel = matchMedia('(pointer:coarse)').matches;
  for (let rad = 0; rad < 3; rad++) { const R = 3.5 + rad * .95; for (const e of [-1, 1]) for (let v = 1.35 / R + rad % 2 * .1; v < 1.62 - rad * .06; v += (tel ? 1.45 : 1.08) / R) { const V = e * v + (q() - .5) * .05, L = R + (q() - .5) * .4, x = X - Math.cos(V) * L, z = Z + Math.sin(V) * L; if (q() < .07 || walls.some(w => !w.off && w.y0 < Y + 1.5 && w.y1 > Y + .1 && x + .3 > w.x0 && x - .3 < w.x1 && z + .3 > w.z0 && z - .3 < w.z1)) continue;
    person(W, x, Y, z, Math.atan2(x - X, z - Z) + (q() - .5) * .3, 0, n++ * 5 + 3 + rad, 1 + n * 7 % 4); const m = W.people[W.people.length - 1]; m.pub = m.satti = true; scene.add(m); walls.push({ x0: x - .2, x1: x + .2, y0: Y, y1: Y + 1.7, z0: z - .2, z1: z + .2, cam: 2, pub: true }); } }
  GFX.SC.value.set(X, Y, Z); return { X, Y, Z }; })();

// Bilen på Slussen får samma fria yta som banden
{ const x0 = ST[5] - 1.4, x1 = ST[5] + 4.4; for (const m of W.people.slice()) if (Math.abs(m.position.y) < 1 && m.position.x > x0 && m.position.x < x1 && Math.abs(m.position.z) < 3.2) { const p = m.position; W.people.splice(W.people.indexOf(m), 1); FLYTTADE.push([m.position.x, m.position.z]); scene.remove(m); for (const w of walls) if (w.cam === 2 && w.x0 < p.x && w.x1 > p.x && w.z0 < p.z && w.z1 > p.z && Math.abs(w.y0 - p.y) < 1) w.off = true; }
  walls.push({ x0: ST[5] - .86, x1: ST[5] + 3.86, y0: 0, y1: 1.56, z0: -.93, z1: .93 }); arts.push({ x: ST[5] + 1, y: 0, z: -2, txt: 'Installation: Bilsnack. Öppna dörren och sätt dig i baksätet.' }); }

// Saker som syntes men gick att gå rakt igenom: stolpar, plastbitarna på Hötorget och de vågiga stenbänkarna på T-Centralen
for (const o of [ST[4]]) for (let x = -53.5; x < 70; x += 24) walls.push({ x0: o + x - .07, x1: o + x + .07, y0: 0, y1: 2.5, z0: -.07, z1: .07, cam: 1 });
for (const x of [-38.3, 9.7]) walls.push({ x0: ST[2] + x - .35, x1: ST[2] + x + .95, y0: 0, y1: 1.05, z0: -.66, z1: -.38, cam: 1 });
walls.push({ x0: ST[2] + 20.9, x1: ST[2] + 21.1, y0: 0, y1: 1.5, z0: -.1, z1: .1, cam: 1 });
for (const w of walls) if (Math.abs(w.x0 - ST[3]) < 70 && w.y0 === 0 && w.cam === 1 && Math.abs(w.x1 - w.x0 - 2.4) < .05 && Math.abs(w.y1 - .9) < .02) { w.z0 = -.55; w.z1 = .55; }
// Skuggor efter folk som flyttats undan för scenerna och bilen tas bort
for (const o of scene.children) if (o.isMesh && M.skugga && o.material === M.skugga && !o.geometry.index) { const p = o.geometry.attributes.position; for (let i = 0; i + 5 < p.count; i += 6) { const x = (p.getX(i) + p.getX(i + 1)) / 2, z = (p.getZ(i + 1) + p.getZ(i + 2)) / 2; if (p.getY(i) < 1 && p.getY(i) > -1 && FLYTTADE.some(m => Math.hypot(m[0] - x, m[1] - z) < .1)) for (let k = 0; k < 6; k++) p.setXYZ(i + k, x, -900, z); } p.needsUpdate = true; }
