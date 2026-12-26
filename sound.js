// Allt ljud: riktiga utrop, varningar och riktiga stationsljud. Den enda musiken är banden på perrongerna (broncos.js).
let ac, musBus, bilBus, world_, mute = false, out, aBus, vBus, fBus, paBus; const BUF = {}, NOW = {}, SLOG = [];
let S = {}, HOG = [];
function setupAudio(c) {
  ac = c; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; out = ac.createGain(); world_ = { f: ac.createBiquadFilter(), g: ac.createGain() }; world_.f.type = 'lowpass'; world_.f.frequency.value = 20000; out.connect(world_.f); musBus = ac.createGain(); musBus.connect(world_.f); /* banden går förbi miljöljudets nivå, så att miljön kan sänkas nära scenen */ world_.f.connect(world_.g); world_.g.connect(comp); bilBus = ac.createGain(); bilBus.connect(comp); comp.connect(ac.destination);
  const g = v => { const n = ac.createGain(); n.gain.value = v; n.connect(out); return n; }; aBus = g(1); fBus = g(.8); vBus = g(1.1);
  // högtalarna på stationen: smalare klang och ett kort eko
  paBus = ac.createGain(); const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), d = ac.createDelay(.5), fb = ac.createGain(), w = ac.createGain(); hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 4200; d.delayTime.value = .11; fb.gain.value = .28; w.gain.value = .3;
  paBus.connect(hp); hp.connect(lp); LR.start(); // utropen kommer ur högtalarna i vagnens tak
  HOG = [0, 1].map(() => { const p = ac.createPanner(), g = ac.createGain(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1.7; p.rolloffFactor = .9; g.gain.value = .8; lp.connect(g); g.connect(p); p.connect(out); return p; }); const e = ac.createGain(); e.gain.value = .35; lp.connect(e); e.connect(LR.eko);
}
function audio() {
  if (ac) { ac.resume(); return; }
  try { setupAudio(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { ac = null; return; }
  avkoda();
}
// Ljudfilerna kan komma efter att spelet har startat. Varje ljud packas upp en gång
const uppackat = {}; function avkoda() { if (!ac || typeof VOICE === 'undefined') return;
  for (const k in VOICE) { if (uppackat[k]) continue; uppackat[k] = 1; const s = atob(VOICE[k]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); ac.decodeAudioData(a.buffer, b => { BUF[k] = k === 'rull' ? somlos(b, 7.6, 1.2) : b; }, () => {}); }
}
// gör en inspelning till en slinga utan skarv: slutet tonas in under början. Styrkan jämnas till samma nivå som maskinljuden
function somlos(b, L, x) { const sr = b.sampleRate, n = L * sr | 0, m = x * sr | 0, o = .1 * sr | 0, y = b.getChannelData(0), r = ac.createBuffer(1, n, sr), d = r.getChannelData(0); let e = 0; for (let i = 0; i < n; i++) { const k = i < m ? i / m : 1, v = i < m ? y[o + i] * Math.sqrt(k) + (y[o + n + i] || 0) * Math.sqrt(1 - k) : y[o + i]; d[i] = v; e += v * v; } const g = .1 / Math.sqrt(e / n || 1); for (let i = 0; i < n; i++) d[i] *= g; return r; }
function tone(bus, type, f, t, len, vol, f2, cut) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .008); a.gain.exponentialRampToValueAtTime(.0004, t + len);
  if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); q.connect(a); } else o.connect(a); a.connect(bus); o.start(t); o.stop(t + len + .02); }
function clip(k, bus, slot, vol = 1, rate = 1, pan = 0, delay = 0) { // en röst åt gången per plats
  if (!BUF[k]) return; if (NOW[slot]) try { NOW[slot].n.stop(); } catch (e) {} const n = ac.createBufferSource(), a = ac.createGain(); n.buffer = BUF[k]; n.playbackRate.value = rate; a.gain.value = vol; n.connect(a);
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; a.connect(p); p.connect(bus); } else a.connect(bus);
  const t = ac.currentTime + delay; n.start(t); NOW[slot] = { n, end: t + BUF[k].duration / rate }; SLOG.push(k); if (SLOG.length > 200) SLOG.shift();
}
const busy = slot => (NOW[slot] && NOW[slot].end > ac.currentTime);
function bossSting() { if (!ac) return; const t = ac.currentTime; SLOG.push('VAKT'); [[110, 0], [110, .22], [87, .44]].forEach(([f, d]) => { tone(fBus, 'sawtooth', f, t + d, d > .4 ? .9 : .2, .4, 0, 700); tone(fBus, 'sawtooth', f * 1.5, t + d, d > .4 ? .9 : .2, .2, 0, 700); }); }
// Riktiga steg med gympaskor: åtta olika gående och åtta springande. Dovare på tågets golv.
const STEG = {}; function foot(vol, hard, spring, pos, metall) { const k = spring ? pos && BUF.spring2 ? 'spring2' : 'spring' : 'steg', b = BUF[k]; if (!b) return; let o = STEG[k];
  if (!o) { const d = b.getChannelData(0), sr = b.sampleRate; o = STEG[k] = { n: 0, t: [] }; for (let i = 0; i < 8; i++) { let j = (i * .4 + .01) * sr | 0, e = Math.min(d.length, (i * .4 + .3) * sr); while (j < e && Math.abs(d[j]) < .1) j++; o.t.push(Math.max(0, j / sr - .006)); } }
  o.n = (o.n + 1 + (Math.random() * 6 | 0)) % 8; const n = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(), t = ac.currentTime; n.buffer = b; n.playbackRate.value = (hard ? 1 : .88) * (.95 + Math.random() * .1); q.type = 'lowpass'; q.frequency.value = hard ? 9000 : 1500; a.gain.setValueAtTime(vol * 2.3 * (.85 + Math.random() * .3), t); a.gain.setTargetAtTime(0, t + .24, .025); n.connect(q); let ut = q; if (metall) { const m = ac.createBiquadFilter(); m.type = 'peaking'; m.frequency.value = 1900; m.Q.value = 2.5; m.gain.value = 9; q.connect(m); ut = m; } ut.connect(a); if (pos) { const l = LR.plats(pos[0], pos[1] + .08, pos[2], 1.3, 1.35, !!P.tr, .45); LR.dampa(l, true); a.connect(l.i); n.onended = () => l.bort(); } else a.connect(LR.fot); n.start(t, o.t[o.n], .36); }
const pip = (d, x, y, z) => { if (ac) x === undefined ? clip('pip', fBus, 'pip', .85 / (1 + d / 4)) : LR.skott('pip', x, y + 1.15, z, .9, { ref: 1.5, inne: !!P.tr }); }; // biljettläsaren
const blip = g => { // röd: kontrollanten har sett dig
  if (!ac || ac.currentTime < (S.al || 0)) return; const t = ac.currentTime; S.al = t + 1.5; if (g && g.boss) return bossSting(); SLOG.push('ROD'); for (let i = 0; i < 3; i++) { tone(fBus, 'sawtooth', 880, t + i * .26, .13, .2, 0, 2600); tone(fBus, 'sawtooth', 587, t + i * .26 + .13, .13, .2, 0, 2600); } };
// Slingor från riktiga inspelningar: inne i tåget och på perrongen
const LOOPS = {}; function loop(k, vol, rate = 1) { let l = LOOPS[k]; if (!l) { if (!BUF[k] || vol < .01) return; const n = ac.createBufferSource(), a = ac.createGain(); n.buffer = BUF[k]; n.loop = true; if (k === 'prat' || k === 'hall') { n.loopStart = .2; n.loopEnd = 20.2; } a.gain.value = 0; n.connect(a); a.connect(aBus); n.start(0, 0); l = LOOPS[k] = { n, a }; } l.a.gain.setTargetAtTime(vol, ac.currentTime, .25); l.n.playbackRate.setTargetAtTime(rate, ac.currentTime, .3); }
// Samtal: riktiga inspelade röster som sitter fast vid folk. Går du nära någon hör du dem därifrån, och tystare när du går vidare.
const SAMTAL = []; function samtal(dt) {
  if (!BUF.prat || !out) return; const t = ac.currentTime, on = state === 'play' && !mute, r = P.tr; if (!SAMTAL.length) for (let i = 0; i < 5; i++) { const n = ac.createBufferSource(), a = ac.createGain(), p = ac.createPanner(), f = ac.createBiquadFilter(); n.buffer = BUF.prat; n.loop = true; n.loopStart = .2; n.loopEnd = 20.2; n.playbackRate.value = [1, .93, 1.07, .97, 1.03][i]; f.type = 'highpass'; f.frequency.value = 170; p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1.3; p.rolloffFactor = 1.35; a.gain.value = 0; n.connect(f); f.connect(a); a.connect(p); p.connect(aBus); { const e = ac.createGain(); e.gain.value = .13; a.connect(e); e.connect(LR.eko); } n.start(0, [9.8, 4.6, 14.9, 1.7, 17.2][i]); SAMTAL.push({ n, a, p, id: null, kvar: 0 }); }
  if ((samtal.t = (samtal.t || 0) - dt) > 0) return; samtal.t = .12; const K = []; const lagg_ = (id, x, y, z) => { const d = Math.hypot(x - P.x, z - P.z); if (d < 13 && Math.abs(y - P.y) < 1.8) K.push({ id, x, y, z, d }); };
  if (on) { for (const w of FOLK) if (w.st !== 'borta' && !!w.tr === !!r) lagg_(w, w.x, w.y, w.z); if (r) for (const q of resen) lagg_(q, r.x + q.x, 0, r.z + q.z); else { for (const m of W.people) if (!m.tom) lagg_(m, m.position.x, m.position.y, m.position.z); for (const p of BRON.PUB) if (p.h.G.visible) lagg_(p, p.h.G.position.x, 0, p.h.G.position.z); } } for (const k of K) { k.ihop = K.some(q => q !== k && Math.hypot(q.x - k.x, q.z - k.z) < (r ? 1.15 : 1.5)); k.v = k.d; } K.sort((a, b) => a.v - b.v); // de som står tillsammans är de som pratar
  const val = []; for (const k of K) if (val.length < 5 && k.ihop && (!r || Math.abs(Math.sin(k.x * 7.3 - r.x * 7.3 + k.z * 3)) < .45) && !val.some(v => Math.hypot(v.x - k.x, v.z - k.z) < 1.9)) val.push(k); // de fem närmaste som inte står i samma klunga
  for (const s of SAMTAL) { const k = val.find(v => v.id === s.id); if (k) { val.splice(val.indexOf(k), 1); s.p.setPosition(k.x, k.y + 1.45, k.z); s.a.gain.setTargetAtTime(1.5 * Math.min(1, Math.max(0, (13 - k.d) / 4)) , t, .2); s.ny = 0; } else { s.a.gain.setTargetAtTime(0, t, .12); s.id = null; s.ny = (s.ny || 0) + 1; } }
  for (const s of SAMTAL) if (!s.id && s.ny > 3 && val.length) { const k = val.shift(); s.id = k.id; s.p.setPosition(k.x, k.y + 1.45, k.z); } }
const trapp_ = () => !P.tr && sites.some(s => s !== GOAL && s.ox === ST[at_(P.x)] && (P.x - s.ox) * s.dir > E0 && (P.x - s.ox) * s.dir < s.hs && P.z < -1.5 && P.z > -4.5); // på rulltrappans steg av metall
function sound(dt) {
  if (!ac || !out) return; const t = ac.currentTime, on = state === 'play'; out.gain.setTargetAtTime(mute ? 0 : 1, t, .03);
  let see = 0; for (const g of guards) if (g.mode !== 'chase') see = Math.max(see, g.see);
  const lv = !on ? 0 : hunted ? 2 : see > .08 ? 1 : 0;
  { const q = P.tr, fart = q ? Math.min(1, q.v / VM) : 0; loop('akt', on && q ? .1 + .55 * fart : 0, .82 + .22 * fart); samtal(dt); }
  // inget sorl från ingenstans: rösterna kommer från dem som står där, se samtal() här ovanför och klungor() i ljudrum.js
  LR.steg(dt); if (P.tr) { const q = P.tr, u = Math.round((P.x - q.x) / 5) * 5; HOG.forEach((p, n) => p.setPosition(q.x + u + (n ? 3.4 : -2.4), 2.25, q.z)); }
  if (!on) return;
  if (lv === 1 && t > (S.wt || 0)) { S.wt = t + .5 - .28 * Math.min(1, see); SLOG.push('GUL'); tone(fBus, 'sine', 740 + 260 * see, t, .13, .3); tone(fBus, 'triangle', 1480 + 520 * see, t, .08, .06); } // gul: tickar snabbare ju närmare rött
  const r = P.tr, i = at_(P.x); if (r !== S.tr) { S.tr = r; S.st = r && r.stop ? r.stop.ox : null; }
  // fotsteg: dina egna, och de som springer efter dig
  const st = Math.floor(P.walk / Math.PI); if (st !== S.st0) { if (S.st0 !== undefined && P.gr && (P.sp || P.an > .8)) { foot(P.an > 7 ? .34 : P.an > 3 ? .27 : .15, !P.tr, P.an > 4.5, null, trapp_()); S.nf = (S.nf || 0) + 1; } S.st0 = st; } if (P.gr && S.air) foot(.42, !P.tr, true); S.air = !P.gr;
  for (const g of guards) { if (g.mode !== 'chase') continue; const n = Math.floor((g.ph || 0) / Math.PI), d = Math.hypot(g.x - P.x, g.z - P.z); if (n !== g.fs && d < 16) foot(g.boss ? .5 : .34, !g.tr, true, [g.x, g.y, g.z]); g.fs = n; }
  // tåg som kommer in och åker ut
  for (const q of trains) { const d = q === r ? 0 : Math.max(0, Math.abs(q.x - P.x) - 30), hear = q === r || !r && Math.abs(P.y) < 5 && d < 130, down = q.v < q.v0; if (hear) { const vol = (q === r ? .3 : .5 / (1 + d / 45)) * (Math.abs(P.y) > 1 ? .4 : 1); const spela = k0 => { const k = trains.indexOf(q) % 2 && BUF[k0 + '2'] ? k0 + '2' : k0; return q === r ? clip(k, fBus, 'tag' + trains.indexOf(q), vol) : LR.tag(k, q, Math.abs(P.y) > 1 ? .45 : .82); }; if (down && q.v / ACC < 8.2 && q.v0 / ACC >= 8.2) { spela('in'); if (!r) UTROP.tag(q); } if (q.v > .1 && q.v0 <= .1) spela('ut'); } q.v0 = q.v; }
  let c = null; for (const q of trains) if (q.stop && q.left < 5.2 && q.left > -.4 && (r ? q === r : Math.abs(q.x - P.x) < 95 && Math.abs(P.y) < 1)) c = q;
  // riktiga dörrar: smällen när de öppnas, signalen som slutar med smällen när de går igen
  if (c && c.left < 3.15 && c.left > 2.4 && S.cl !== c) { S.cl = c; LR.dorr('stang', c, r ? .8 : .95, !!r); if (r) UTROP.dorrar(); } if (!c) S.cl = null;
  for (const q of trains) { if (q.open > .02 && q.was0 && (r ? q === r : Math.abs(q.x - P.x) < 95 && Math.abs(P.y) < 1)) LR.dorr(r ? 'oppna' : 'oppnau', q, r ? 1.05 : .9, !!r); q.was0 = q.open <= .02; }
  if (r) { const o = r.stop ? r.stop.ox : null;
    if (o !== null && r.open > .3 && S.st !== o) { S.st = o; }
    else if (o === null && r.v > 3 && S.st !== null) { S.st = null; const j = r.dir > 0 ? ST.findIndex(s => s > r.x + 5) : ST.length - 1 - ST.slice().reverse().findIndex(s => s < r.x - 5); if (ST[j] !== undefined && r.x > 0 && r.x < END + 5) { const egen = UTROP.nasta(j); if (egen) clip('jingel', paBus, 'jingel', .5); else if (j === 3) clip('n3', paBus, 'pa', .95); else { clip('jingel', paBus, 'jingel', .5); clip('avst', paBus, 'pa', .95, 1, 0, 1.3); } } }
    S.w = (S.w || 0) + r.v * dt; if (S.w > 23) { S.w = 0; for (const q of [0, .11]) tone(fBus, 'sine', 95, t + q, .09, .16, 55); } } // skarvarna i rälsen
}
