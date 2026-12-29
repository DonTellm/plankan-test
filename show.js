// Showen: artisterna drar med publiken. Alla på samma station följer samma ögonblick i låten: hoppa, klappa, vinka, peka och ropa tillbaka
const SHOW = (() => {
  const { arm, ax, mul, knyt, flat, mjukhand } = HUMAN, TAU = 6.28318, klm = (v, a, b) => Math.max(a, Math.min(b, v)), mj = (a, b, x) => { x = klm((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, frac = x => x - Math.floor(x), TYP = ['hopp', 'klapp', 'vinka', 'pek', 'mick'], L = {};
  // Ett ögonblick är sexton slag: tolv med en rörelse, sedan dans eller mikrofonen ut mot publiken. Lugna delar får lugna rörelser
  function lage(i) { const S = SANG[i], T_ = BRON.TAKT[i], l = L[i] || (L[i] = {}); if (l.t === T_.t) return l; l.t = T_.t; const b = l.b = (T_.t - S.fas) * S.bpm / 60 * (S.bpm > 130 ? .5 : 1), nr = Math.floor(b / 16), p = b - nr * 16, D = l.D = BRON.driv(i), kvar = (T_.slut || S.langd) - T_.t, V = D < .55 ? ['vinka', 'pek', 'vinka'] : ['hopp', 'klapp', 'pek', 'hopp', 'vinka', 'klapp'], n = ((nr * 7 + i * 5) % V.length + V.length) % V.length; l.nr = nr;
    if (kvar < 5 || T_.t < 0) { l.typ = 'mick'; l.k = 1; l.slut = true; } else { l.slut = false; if (p < 12) { l.typ = V[n]; l.k = mj(0, 1.2, p) * (1 - mj(11, 12, p)); } else { l.typ = nr % 2 ? 'mick' : 'dans'; l.k = mj(12, 12.6, p) * (1 - mj(15.2, 16, p)); } if (T_.t < 3) l.k = 0; } return l; }
  const glid = (p, dt, s, del) => { const w = p.sw || (p.sw = { hopp: 0, klapp: 0, vinka: 0, pek: 0, mick: 0 }); for (const t of TYP) w[t] += ((s.typ === t ? s.k * del(t) : 0) - w[t]) * (1 - Math.exp(-dt * 6)); return w; }, studs = (b, h) => { const f = frac(b); return h * 4 * f * (1 - f); };

  // ---- Artisterna. Den som sjunger håller mikrofonen kvar vid munnen och gör showen med den andra handen
  const LYFT = { sang: .12, gitarr: .06 };
  function artist(a, dt, i) { const s = lage(i), w = glid(a, dt, s, () => 1), sj = a.roll === 'sang' && a.id !== 'satti' && BRON.sjunger(i, a.id, .25); a.fri = (a.fri === undefined ? 1 : a.fri) + ((sj ? 0 : 1) - (a.fri === undefined ? 1 : a.fri)) * (1 - Math.exp(-dt * 7)); const b = s.b, roll = a.id === 'satti' ? 'sang' : a.roll; a.hoj = studs(b, (LYFT[roll] || 0) * w.hopp);
    const P = a.h.plus; if (P) { const H = HUMAN.HEAD, n = Math.pow(.5 + .5 * Math.cos(b * TAU), 1.6); if (P[3]) P[3] = mul([], ax(1, 0, 0, -.1 * w.mick - .07 * w.pek + .05 * w.klapp), mul([], ax(0, 1, 0, .22 * Math.sin(b * Math.PI / 2 + a.n) * (w.vinka + .6 * w.klapp) + .3 * Math.sin(clock * .7 + a.n) * w.pek), P[3])); if (P[H]) P[H] = mul([], ax(1, 0, 0, -.16 * n * w.hopp + .1 * (w.klapp + w.vinka)), P[H]); }
    if (!a.show) a.show = (q, lyft) => visa(a, q, lyft, roll); a.sh = s; return s; }
  function visa(a, q, lyft, roll) { const s = a.sh, w = a.sw; if (!s || !w) return; const b = s.b, kk = q.A.gp[6][1] / 1.6, n = Math.pow(.5 + .5 * Math.cos(b * TAU), 1.4), sv = Math.sin(b * Math.PI / 2), op = .5 - .5 * Math.cos(b * TAU), t = clock + a.fas;
    if (roll === 'gitarr') return; const sang = roll === 'sang', v = sang ? 1 : .8, fri = sang ? a.fri : 0;
    if (w.hopp > .02) { arm(q, 0, [-.27 + .03 * sv, (1.7 + .17 * n) * kk, -.26 + .05 * n], [-.55, -.35, -.75], [.05, .95, -.25], w.hopp * v); knyt(q, 0, .2 + .7 * w.hopp); }
    if (w.klapp > .02) { if (fri > .02) for (const e of [0, 1]) { const g = e ? 1 : -1; { arm(q, e, [g * (.035 + .15 * op), (1.88 - .03 * op) * kk, -.24], [g * .62, -.25, -.7], [-g * .12, .95, -.2], w.klapp * fri); if (e === 0) { flat(q, 0, [.12, .95, -.2], [1, 0, 0], .7 * w.klapp * fri); knyt(q, 0, .05); } } } if (fri < .98) arm(q, 0, [-.25 - .09 * op, (1.72 + .1 * n) * kk, -.27], [-.55, -.35, -.75], [.1, .95, -.2], w.klapp * (1 - fri) * v); }
    if (w.vinka > .02) { arm(q, 0, [-.22 + .2 * sv, (1.9 - .05 * Math.abs(sv)) * kk, -.16], [-.62, -.25, -.7], [.5 * sv - .12 * Math.cos(b * Math.PI / 2), .9, -.1], w.vinka * v); knyt(q, 0, .04); }
    if (w.pek > .02) { arm(q, 0, [-.18 + .24 * Math.sin(t * .7), (1.4 + .05 * n) * kk, -.6], [-.7, -.65, .2], [.3 * Math.sin(t * .7), .1, -1], w.pek * v); }
    if (w.mick > .02 && sang) { arm(q, 1, [.13, 1.4 * kk, -.55], [.7, -.7, .1], [-.75, .25, -.5], w.mick * fri); arm(q, 0, [-.19, 1.6 * kk, -.03], [-.9, .1, -.4], [.3, .9, .1], w.mick * fri); }
    else if (w.mick > .02) arm(q, 0, [-.27, (1.82 + .05 * Math.sin(t * 7)) * kk, -.2], [-.6, -.25, -.7], [0, .95, -.1], w.mick * v);
    mjukhand(q, 0);
    // mikrofonen följer med handen när den lämnar munnen
    const f = Math.max(w.mick, w.klapp) * fri; if (sang && a.mic && f > .02) { const h = q.w[HUMAN.HA[1]], e = a.mic.matrix.elements, u0 = [e[4], e[5], e[6]], m = w.mick > w.klapp, mal = m ? [-.12, .4, -.9] : [-.2, .95, -.15], u = u0.map((x, j) => x + (mal[j] - x) * f), l = Math.hypot(...u) || 1, g = m ? [-.6, .1, -.1] : [-.1, .8, -.3], gl = Math.hypot(...g), p0 = [e[12], e[13] - lyft, e[14]], p1 = h.map((x, j) => x + g[j] / gl * .07 + u[j] / l * .1), r = mj(0, .5, f); BRON.lagg(a.mic, [0, 1, 2].map(j => p0[j] + (p1[j] - p0[j]) * r + (j === 1 ? lyft : 0)), u.map(x => x / l), [0, .2, 1]); } }

  // ---- Publiken: ingen gör exakt likadant, men alla hör samma slag
  const del = p => t => { const r = frac(((p.k || 0) * 7 + TYP.indexOf(t) * 3) * .618); return t === 'hopp' ? r < .7 ? 1 : .25 : t === 'pek' ? r < .3 ? 1 : 0 : t === 'mick' ? r < .75 ? 1 : .5 : r < .8 ? 1 : .15; };
  function fan(p, dt, i) { const s = lage(i), w = glid(p, dt, s, p.del || (p.del = del(p))); p.sh = s; p.hoj = studs(s.b + frac(p.k * .37) * .1 - .05, (.06 + .05 * frac(p.k * .61)) * w.hopp); return s; }
  function fanhand(p, q, lyft, m = 1) { const s = p.sh, w = p.sw; if (!s || m < .02) return; const kk = q.A.gp[6][1] / 1.6, k = p.k || 0, b = s.b + frac(k * .37) * .08 - .04, op = .5 - .5 * Math.cos(b * TAU), sv = Math.sin(b * Math.PI / 2), f = Math.sin(b * Math.PI + k), t = clock + k * 1.7, hog = frac(k * .43) < .45, g2 = .5 + .5 * Math.sin(t * .35), st = .55 + .45 * frac(k * .71), hojd = y => 1.42 + (y - 1.42) * st, lat = (frac(k * .53) - .5) * .1;
    for (const e of [0, 1]) { const g = e ? 1 : -1, A = (x, y, z, pol, fing, v) => { if (v > .02) arm(q, e, [x, y * kk, z], pol, fing, v * m); };
      A(g * (.24 + .05 * f * g), 1.02 + .14 * g2 + .07 * f * g, -.25 - .05 * f * g, [g * .5, -.8, .35], null, .55 + .35 * s.D);
      if (e || k % 2) { A(g * (.25 + .03 * f) + lat, hojd(1.72 + .2 * op), -.27 + .05 * op, [g * .55, -.35, -.75], [0, .95, -.25], w.hopp); if (w.hopp > .3 && k % 3 === 0) knyt(q, e, .85); }
      { A(g * (.035 + .13 * op), hog ? 1.88 - .03 * op : 1.18 + .06 * st, hog ? -.24 : -.36, hog ? [g * .62, -.25, -.7] : [g * .5, -.85, .15], [-g * .12, hog ? .95 : .6, hog ? -.2 : -.75], w.klapp); if (w.klapp > .3 && m > .3) { flat(q, e, hog ? [-g * .12, .95, -.2] : [-g * .12, .6, -.75], [-g, 0, 0], .7 * w.klapp * m); knyt(q, e, .06); } }
      if (e === k % 2 || k % 3 === 0) { A(g * .22 + .18 * sv, hojd(1.92 - .05 * Math.abs(sv)), -.16, [g * .62, -.25, -.7], [.5 * sv - .15 * Math.cos(b * Math.PI / 2), .9, -.1], w.vinka); if (w.vinka > .3) knyt(q, e, .05); }
      if (e) A(.16, 1.46 + .05 * op, -.56, [.7, -.6, .2], [-.1, .2, -1], w.pek);
      if (k % 4 === 3) A(g * (.04 + .1 * Math.abs(Math.sin(t * 9))), 1.26, -.32, [g * .75, -.6, .2], [-g * .15, .7, -.6], w.mick); else A(g * (.28 + .04 * Math.sin(t * 5 + e)), hojd(1.88 + .05 * Math.sin(t * 9 + e * 1.4)), -.2, [g * .58, -.3, -.72], [g * .1, .95, -.15], w.mick); mjukhand(q, e); } }

  // De längre bak rörs av grafikkortet, så att hela publiken dansar utan att spelet blir långsamt
  const U = { a: { value: new THREE.Vector4() }, b: { value: new THREE.Vector4() } }, F = { sw: null, k: 0 };
  const SK = { huvud: 'attribute float arm_; uniform vec4 uPa,uPb;\n', kropp: `
  { float fh=fract(modelMatrix[3].x*1.7+modelMatrix[3].z*2.3), b=uPa.x+fh*.12-.06, st=.65+.7*fract(fh*7.3), y=position.y, am=abs(arm_), sl=.24*smoothstep(.85,1.7,y)+.1*am, n=pow(.5+.5*cos((b-sl*.6)*6.28318),1.5), s=sin((b-sl)*3.14159+(fh>.5?3.14159:0.)), D=uPa.y*st, f=fract(b);
    float an=.17*s*D*smoothstep(.75,1.4,y), c=cos(an), si=sin(an); transformed.xz=mat2(c,-si,si,c)*transformed.xz;
    transformed.x+=.045*s*D*smoothstep(.08,.95,y)-.02*s*D*smoothstep(1.2,1.6,y); transformed.y-=.05*n*D*smoothstep(.1,.85,y); transformed.z-=.07*n*D*smoothstep(.12,.5,y)*(1.-smoothstep(.5,.95,y)); transformed.z-=.035*n*D*smoothstep(1.45,1.7,y);
    transformed.x+=sign(arm_)*am*(.05*(.5-.5*cos(b*6.28318))*(1.+uPa.z)-.02)+am*(.16*uPb.x*sin(b*1.5708)+.03*uPb.y*sin(uPb.z*11.+fh*20.)); transformed.y+=am*(.05*n*D+.06*uPa.w*(1.-n)+.05*uPb.y*sin(uPb.z*13.+fh*9.));
    transformed.y+=uPa.w*(.05+.05*fract(fh*3.1))*step(.3,fract(fh*5.7))*4.*f*(1.-f); }` };

  // ---- Riktiga jubel från små spelningar, aldrig två gånger samma i rad. De hörs från publikens plats och följer musikens avstånd
  const STOR = ['pj4', 'pj5', 'pj2', 'pj3'], KORT = ['pj6', 'pj7', 'pj8', 'pj1']; let sist = '';
  const valj = V => { const K = V.filter(k => BUF[k] && k !== sist); return K.length ? sist = K[Math.random() * K.length | 0] : null; };
  function rop(i, stort, vol) { if (!ac || ac.state !== 'running' || mute) return; let ut, hall, x, y, z, g0; if (i < 5) { const k = BRON.KAN[i], b = BAND[i]; if (!k || k.el.paused) return; ut = k.torr; hall = k.hall; g0 = SANG[i].gain; x = b.x; y = 1.6; z = b.z - 2.9; } else { const k = SATTI_.kanal; if (!k || k.el.paused) return; ut = k.g; g0 = SATTI_.LAT[SATTI_.nr][2]; x = SATTIPLATS.X - 3.6; y = SATTIPLATS.Y + 1.6; z = SATTIPLATS.Z; }
    const t = ac.currentTime, LAG = stort ? [[STOR, 0, 1], [KORT, .4, .7], [STOR, 2.6, .85]] : [[KORT, 0, 1], [STOR, .1, .5]]; for (const [V, om, v] of LAG) { const k = valj(V); if (!k) continue; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createPanner(), l = stort ? 9 : 3.4 + Math.random(), r = .96 + Math.random() * .08; s.buffer = BUF[k]; s.playbackRate.value = r; p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 3.5; p.rolloffFactor = .8; p.setPosition(x + (Math.random() - .5) * (i < 5 ? 7 : 1), y, z + (Math.random() - .5) * (i < 5 ? .6 : 5)); const N = vol * v / g0, e = Math.min(l, BUF[k].duration / r); g.gain.setValueAtTime(0, t + om); g.gain.linearRampToValueAtTime(N, t + om + .15); g.gain.setValueAtTime(N, t + om + e * .6); g.gain.linearRampToValueAtTime(.0001, t + om + e); s.connect(g); g.connect(p); p.connect(ut); if (hall) g.connect(hall); s.start(t + om); s.stop(t + om + e + .05); s.onended = () => { p.disconnect(); g.disconnect(); }; }
    SLOG.push(stort ? 'JUBEL' : 'ROP'); }

  // Vilken scen som är närmast kameran, och vad som händer där
  const nara = () => { const c = cam.position, q = SATTIPLATS; if (Math.hypot(c.x - q.X, c.z - q.Z) < 45 && Math.abs(c.y - q.Y - 1.6) < 3.4) return 5; const i = ST.reduce((a, s, k) => Math.abs(s - c.x) < Math.abs(ST[a] - c.x) ? k : a, 0); return i < 5 && Math.abs(c.x - BAND[i].x) < 70 && Math.abs(c.y) < 7.5 ? i : -1; };
  let sen = '', smaT = 14; function steg(dt) { const i = nara(); if (i < 0) { sen = ''; return; } const s = lage(i), w = glid(F, dt, s, () => 1); U.a.value.set(s.b, .45 + .65 * s.D, w.klapp, w.hopp); U.b.value.set(w.vinka, w.mick, clock % 1000, 0);
    if (state !== 'play' && state !== 'brott') return; const nu = i + s.typ + s.nr + (s.slut ? 's' : ''); if (nu !== sen && s.k > .3) { if (sen) { if (s.slut) rop(i, true, 1.35); else if (s.typ === 'mick') rop(i, false, 1.25); else if (s.typ === 'hopp' || Math.random() < .35) rop(i, false, .9); } sen = nu; smaT = 9 + Math.random() * 12; } if ((smaT -= dt) < 0) { smaT = 12 + Math.random() * 18; rop(i, false, .55); } }
  // En dansande person med hel kropp, för de i publiken som står allra närmast dig
  function levande(p, dt, i, x, y, z, rot, sc) { fan(p, dt, i); BRON.gung(p, .55 + .55 * p.sh.D * (.7 + .5 * frac(p.k * .77)), p.sh.b, p.k); p.h.G.position.set(x, y + p.hoj, z); p.h.G.rotation.y = rot; BRON.golv(p, dt, x, z, rot, sc); HUMAN.pose(p.h, 0, 0, 0, dt, 0, rot); }
  return { lage, artist, fan, fanhand, levande, U, SK, rop, steg, nara };
})();
