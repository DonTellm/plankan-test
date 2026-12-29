// Prat på nära håll: kontrollanter, vakter, personalen i spärrbåset och folk i spärren säger något när du är nära, och det tonar bort när du går därifrån.
// Replikerna är skrivna för spelet. Finns en inspelning i VOICE med namnet 'r_' + nyckeln (se "Manus till röster.md") spelas den från den som talar.
const PRAT = (() => {
  const NARA = 3.2, BORTA = 7.5, lada = document.createElement('div'); lada.id = 'prat'; lada.setAttribute('aria-hidden', 'true'); document.getElementById('hud').prepend(lada);
  const R = {
    koll: [['koll1', 'Hej, biljettkontroll!'], ['koll2', 'Kan jag få se din biljett?'], ['koll3', 'Biljetten, tack.']],
    bra: [['bra1', 'Tack, det ser bra ut.'], ['bra2', 'Tackar. Ha en bra dag.'], ['bra3', 'Fint, tack.']],
    stanna: [['stanna1', 'Du, stanna!'], ['stanna2', 'Hallå, vänta där!'], ['stanna3', 'Vi behöver en vakt hit!']],
    folj2: [['', 'Kan du stanna, snälla? Vi vill bara prata.'], ['', 'Stanna, annars ringer vi vakten.'], ['', 'Vi får inte hålla dig, men det får vakten.'], ['', 'Visa biljetten så är det klart.'], ['folj1', 'Ursäkta, vi är inte klara.'], ['', 'Sista chansen, sen ringer jag vakten.']],
    ringer: [['stanna3', 'Vi behöver en vakt hit!'], ['', 'Nu ringer jag vakten!'], ['', 'Stanna! Vakten är på väg!']],
    stopp: [['', 'Stå still nu, så löser vi det lugnt.'], ['', 'Bra att du stannade. Biljett?'], ['', 'Stanna här. Spring inte.']],
    vakt: [['vakt1', 'Hallå! Stanna där!'], ['vakt2', 'Kom tillbaka!'], ['vakt3', 'Stanna, sa jag!']],
    folj: [['folj1', 'Ursäkta, vi är inte klara.'], ['folj2', 'Vänta lite, du.']],
    rad: [['rad1', 'Biljettkontroll. Ha biljetten redo.'], ['rad2', 'Håll fram biljetten, tack.'], ['rad3', 'En i taget, tack.']],
    fast: [['fast1', 'Lugna ner dig nu.'], ['fast2', 'Har du någon legitimation?'], ['fast3', 'Då blir det tilläggsavgift.'], ['fast4', '1 850 kronor. Du kan betala senare.']],
    omkull: [['omkull1', 'Aj! Se dig för!'], ['omkull2', 'Oj! Stoppa den där!']],
    bas: [['bas1', 'Hej! Behöver du hjälp?'], ['bas2', 'Biljetter köper du i appen eller automaten.'], ['bas3', 'Ner till höger för tågen mot Slussen.'], ['bas4', 'Hissen finns nere i hallen.']],
    hopp: [['hopp1', 'Hallå! Det där såg jag!'], ['hopp2', 'Du där! Du ska blippa!']],
    nej: [['nej1', 'Nej du. Köp en egen biljett.'], ['nej2', 'Går du bakom mig? Backa.'], ['nej3', 'Aldrig. Jag har betalat för min.']],
    nej2: [['nej4', 'Backa, sa jag.'], ['nej5', 'Jag kan stå här hela dagen.']],
    ok: [['ok1', 'Kom då, snabbt.'], ['ok2', 'Jag såg inget.'], ['ok3', 'Det är ju svindyrt. Kom.'], ['ok4', 'Du är skyldig mig en kaffe.']]
    , skata: [['', 'Vakt! Någon åker skateboard här inne!'], ['', 'Hallå, vakten! Kolla på den där!'], ['', 'Man får inte skata här! Jag ringer en vakt!'], ['', 'Ursäkta, kan någon hämta en vakt?']]
  }, IX = {}, B = [], v3 = new T.Vector3();
  for (let i = 0; i < 4; i++) { const e = document.createElement('p'); e.hidden = true; lada.append(e); B.push({ e, vem: null, t: 0, o: 0 }); }
  // vem: något med x, y, z (eller lx i ett tåg). hojd: huvudets höjd
  function sag(vem, typ, hojd = 1.95, tid = 2.8) { const b0 = B.find(b => b.vem === vem); if (b0 && b0.typ === typ) return false; const p = plats(vem); if (!p || p.d > BORTA + 2 || Math.abs(p.y - P.y) > 1.6) return false; const b = b0 || B.find(b => !b.vem) || B.reduce((a, b) => b.d > a.d ? b : a); const L = R[typ]; IX[typ] = IX[typ] === undefined ? Math.random() * L.length | 0 : (IX[typ] + 1) % L.length; const [k, txt] = L[IX[typ]];
    Object.assign(b, { vem, typ, t: tid + txt.length * .02, hojd, d: p.d, o: b0 ? b.o : 0 }); b.e.textContent = txt; b.e.hidden = false; if (k && typeof BUF !== 'undefined' && BUF['r_' + k]) LR.skott('r_' + k, p.x, p.y + 1.6, p.z, .9, { ref: 1.3, roll: 2, max: 12 }); return true; }
  function plats(w) { if (w.x === undefined || w.st === 'borta' || w.mode === 'gone') return null; if (!!w.tr !== !!P.tr || w.tr && w.tr !== P.tr) return null; const x = w.tr ? w.tr.x + w.lx : w.x, z = w.tr ? w.tr.z + (w.lz || 0) : w.z, y = w.y || 0; return { x, y, z, d: Math.hypot(x - P.x, z - P.z) }; }
  function rita(dt) { const W = innerWidth, H = innerHeight; for (const b of B) { if (!b.vem) continue; b.t -= dt; const p = plats(b.vem); let mal = 0; if (p) { b.d = p.d; mal = b.t > 0 && Math.abs(p.y - P.y) < 1.6 && !tj ? Math.max(0, Math.min(1, (BORTA - p.d) / (BORTA - NARA))) : 0; v3.set(p.x, p.y + b.hojd, p.z + GFX.boj(p.x, cam.position.x, cam.position.y)).project(cam); if (v3.z > 1 || Math.abs(v3.x) > 1.05) mal = 0; } b.o += (mal - b.o) * Math.min(1, dt * 9); if ((b.t < 0 || !p) && b.o < .03) { b.vem = null; b.e.hidden = true; continue; } const x = Math.max(120, Math.min(W - 120, (v3.x + 1) / 2 * W)), y = Math.max(70, Math.min(H - 60, (1 - v3.y) / 2 * H)); b.e.style.opacity = b.o.toFixed(2); if (p) b.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } }

  // ---- Personalen i spärrbåset: en person som finns i det bås du är närmast
  let S = null; const skapa = () => { const h = HUMAN.make('kkvinna'); h.stil = { arm: 0, arms: -1, vagg: .01, vrid: .03, nick: .01, rygg: .02, ficka: -1 }; h.G.add(shadow(.5)); h.G.visible = false; scene.add(h.G); S = { h, x: 0, y: 0, z: 0, b: null, cd: 0, face: 0 }; };
  function bas(dt) { if (!S || !BAS.length) return; const b = BAS.reduce((a, q) => Math.abs(q.x - P.x) < Math.abs(a.x - P.x) ? q : a), G = S.h.G; if (S.b !== b) { S.b = b; S.x = b.x; S.y = b.y; S.z = b.z; S.face = b.dir > 0 ? -Math.PI / 2 : Math.PI / 2; S.cd = 1.5; } const dx = P.x - S.x, dz = P.z - S.z, d = Math.hypot(dx, dz); G.visible = !P.tr && Math.abs(b.x - cam.position.x) < 42 && Math.abs(b.y - cam.position.y) < 6; if (!G.visible) return;
    const hem = b.dir > 0 ? -Math.PI / 2 : Math.PI / 2, mal = d < 9 && Math.abs(P.y - S.y) < 1.5 ? Math.atan2(-dx, -dz) : hem, a = wrap(mal - hem), kropp = hem + Math.max(-1.2, Math.min(1.2, Math.abs(a) > 1.9 ? 0 : a)) * .7; S.face += wrap(kropp - S.face) * Math.min(1, dt * 2.5); S.h.se = Math.max(-1.1, Math.min(1.1, wrap(mal - S.face))); G.position.set(S.x, S.y, S.z); G.rotation.y = S.face; HUMAN.lod(G, Math.hypot(S.x - cam.position.x, S.z - cam.position.z)); HUMAN.pose(S.h, 0, 0, false, dt, 0, S.face);
    S.cd -= dt; if (S.cd < 0 && d < 4.2 && P.sp < 3 && !hunted) { S.cd = 13; sag(S, 'bas', 1.9, 3.2); } }

  // ---- Lyssna av vad de andra gör, och säg något när det händer
  const m_ = g => g.mode === 'follow' && !g.boss && !tj; const FR = new Map(); let radT = 3, fastT = 0, fastN = 0;
  function steg(dt) { if (state !== 'play') { for (const b of B) { b.vem = null; b.e.hidden = true; } return; } rita(dt); bas(dt);
    for (const g of guards) { let f = FR.get(g); if (!f) FR.set(g, f = { mode: g.mode, scan: 0, bip: false, cd: 0 }); f.cd -= dt; if (g.mode === 'gone') { f.mode = g.mode; continue; } if (g.mode !== f.mode) { const m = g.mode; f.mode = m; if (m === 'chase') { sag(g, g.boss ? 'vakt' : 'stanna'); f.cd = 4.5; } else if (m === 'follow') { sag(g, 'folj'); f.cd = 5; } else if (m === 'down') sag(g, 'omkull', 1.2); } else if (g.mode === 'chase' && f.cd < 0) { f.cd = 5 + Math.random() * 3; sag(g, g.boss ? 'vakt' : 'stanna'); }
      if (m_(g) && f.cd < 0) { f.cd = 5 + Math.random() * 4; sag(g, 'folj2', 1.95, 3); } if (g.scan > f.scan + .5) sag(g, 'koll'); if (g.bip && !f.bip && g.scan > 0) sag(g, 'bra', 1.95, 1.6); f.scan = g.scan || 0; f.bip = g.bip; }
    if ((radT -= dt) < 0) { radT = 5 + Math.random() * 4; const g = guards.filter(g => g.mode === 'line' && Math.hypot(g.x - P.x, g.z - P.z) < BORTA).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (g) sag(g, 'rad'); }
    const n = PLANK.nu; if (n && n.stopp > .6 && n.v < .3 && n.jag.length) { if ((fastT -= dt) < 0) { fastT = 3.4; const j = n.jag[fastN++ % n.jag.length]; if (j.h.G.visible) sag(j, 'fast'); } } else if (n && !n.stopp && n.v > 1 && (fastT -= dt) < 0) { fastT = 4 + Math.random() * 3; const j = n.jag[0]; if (j && j.h.G.visible) sag(j, j.h === PLANK.JAG[2] ? 'vakt' : 'stanna'); }
  }
  // Hoppar du över spärren intill båset ropar de
  function hoppade() { if (S && S.h.G.visible && Math.hypot(S.x - P.x, S.z - P.z) < 9) { S.cd = 8; setTimeout(() => sag(S, 'hopp', 1.9, 2.6), 350); } }

  // ---- Folk i spärren: en del säger ifrån när du går tätt bakom på deras biljett
  const BENAGEN = [0, .2, .75, .1, .45, 0, .9, .3]; // hur gärna var och en säger nej
  function vagrar(w, dt) { const q = w.s && gates.find(q => q.x === w.s.X(w.s.gu)); if (!q || P.tr) return false; const bak = (P.x - w.x) * q.dir, nara = bak > -.2 && bak < 2.1 && Math.abs(P.z - w.z) < .75 && Math.abs(P.y - w.y) < .6 && P.gr;
    if (w.vt === undefined || w.vpath !== w.path) { w.vpath = w.path; w.vt = 0; w.vn = 0; w.prov = false; } if (!w.prov) { if (!nara) return false; w.prov = true; const nej = Math.random() < BENAGEN[(w.k * 5 + 3) % 8]; if (!nej) { if (Math.random() < .6) sag(w, 'ok', 1.95, 2.2); return false; } w.vt = 3.2; w.vn = 1; w.nekar = true; sag(w, 'nej', 1.95, 3); }
    if (w.vt <= 0) return false; w.vt -= dt; w.v *= 1 - Math.min(1, dt * 9); w.want = Math.atan2(w.x - P.x, w.z - P.z); w.tit = .4; if (w.vt <= 0 && nara && w.vn < 3) { w.vt = 2.6; w.vn++; sag(w, 'nej2', 1.95, 2.3); } if (!nara && w.vt > .7) w.vt = .7; return w.vt > 0; }
  // Handen upp mot dig när de säger nej
  function hand(w, dt) { w.vh = (w.vh || 0) + ((w.vt > .25 && w.vn ? 1 : 0) - (w.vh || 0)) * (1 - Math.exp(-dt * 7)); if (w.vh > .02) TRAPPA.greppa(w.h, 0, [-.12, 1.3, -.46], [-.8, -.6, .2], [.05, 1, -.15], w.vh); }
  return { sag, steg, skapa, vagrar, hand, hoppade, R, B, get S() { return S; } };
})();
