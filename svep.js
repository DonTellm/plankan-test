// Joystick för en tumme. Den syns bara när tummen ligger på skärmen: lite ut går, längre ut springer, dra ut den som en slangbella så sprintar han, svep upp för att hoppa.
// Håll kvar tummen så fortsätter han. Dra högre upp på skärmen för att titta runt.
if (matchMedia('(pointer:coarse)').matches && !new URLSearchParams(location.search).has('test')) {
  const S = globalThis.SVEP = { nere: false, x: 0, y: 0, lage: 0, sprint: false }, R = 46, DOD = 7, SPRING = .56, DRA = 74, HUD = document.getElementById('hud'), hum = n => { if (navigator.vibrate) try { navigator.vibrate(n); } catch (e) {} };
  const css = document.createElement('style'); css.textContent = `
#stick,#jump,#run,#sprint{display:none!important}
#konsol{position:absolute;left:0;right:0;bottom:0;height:52%;pointer-events:auto;touch-action:none}
#spak{position:absolute;left:0;top:0;width:0;height:0;opacity:0;transition:opacity .45s ease;pointer-events:none;will-change:opacity,transform}
#spak.pa{opacity:1;transition-duration:.12s}#spak.lugn{opacity:.5;transition-duration:.8s}#spak.tips{opacity:.8}
#spak svg{position:absolute;left:-120px;top:-120px;width:240px;height:240px;overflow:visible;filter:drop-shadow(0 6px 18px #0005)}
#spak b{position:absolute;left:-27px;top:-27px;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 50% 22%,#fffffff0,#ffffffb8 55%,#ffffff94);box-shadow:0 3px 12px #0004,inset 0 1px 1px #fff,inset 0 -6px 12px #ffffff40;will-change:transform}
#spak:not(.pa) b{transition:transform .28s cubic-bezier(.2,1.7,.4,1)}#spak.sp b{background:radial-gradient(circle at 50% 22%,#fff,#fff 60%,#ffffffd9)}
#spak.tips b{animation:spaktips 1.8s ease-in-out infinite}@keyframes spaktips{0%,100%{transform:none}45%,60%{transform:translateY(-30px)}}
.talk #konsol{display:none}#act{left:auto!important;right:16px!important;bottom:112px!important;transform:none!important}
#msg.replik{bottom:150px!important}
@media(max-height:500px){#konsol{height:70%}#msg.replik{bottom:22px!important}}`; document.head.append(css);
  const K = document.createElement('div'); K.id = 'konsol'; K.setAttribute('role', 'application'); K.setAttribute('aria-label', 'Joystick. Håll tummen åt det håll du vill gå, svep upp för att hoppa');
  K.innerHTML = '<div id="spak"><svg viewBox="-120 -120 240 240" aria-hidden="true"><defs><radialGradient id="spg" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity=".09"/></radialGradient></defs><path fill="url(#spg)" stroke="#fff" stroke-opacity=".38" stroke-width="1"/><circle r="52" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3" stroke-linecap="round" transform="rotate(-90)" pathLength="100" stroke-dasharray="100 100" opacity="0"/></svg><b></b></div>';
  HUD.prepend(K); const spak = K.firstChild, knopp = spak.querySelector('b'), band = spak.querySelector('path'), ork = spak.querySelector('svg>circle'), RUND = 'M0-52A52 52 0 1 1 0 52A52 52 0 1 1 0-52Z'; band.setAttribute('d', RUND);
  // ---- Spaken kommer fram där tummen landar. Lite ut går, längre ut springer, dra ut den som en slangbella så sprintar han. Ett snabbt svep upp hoppar.
  let f = null, efter = 0, tyst = 0, spand = false; const T_ = [];
  const rita = (dx, dy) => { const l = Math.hypot(dx, dy), d = l <= R ? l : Math.min(92, R + (l - R) * .72), q = l ? d / l : 0, x = dx * q, y = dy * q; knopp.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    const drag = d > R + 5; if (!drag) { if (spand) { spand = false; band.setAttribute('d', RUND); } return; } spand = true; // bandet: från ringens sidor och in runt knoppen
    const v = Math.atan2(y, x), a = Math.acos(Math.max(-1, Math.min(1, 24 / d))), p = (r, w, X = 0, Y = 0) => (X + Math.cos(w) * r).toFixed(1) + ' ' + (Y + Math.sin(w) * r).toFixed(1), m = d * .55, c = 34 - (d - R) * .16, n = s_ => (Math.cos(v) * m + Math.cos(v + s_ * Math.PI / 2) * c).toFixed(1) + ' ' + (Math.sin(v) * m + Math.sin(v + s_ * Math.PI / 2) * c).toFixed(1);
    band.setAttribute('d', `M${p(52, v + a)}A52 52 0 1 1 ${p(52, v - a)}Q${n(-1)} ${p(30, v - a, x, y)}A30 30 0 0 1 ${p(30, v + a, x, y)}Q${n(1)} ${p(52, v + a)}Z`); };
  const satt = (dx, dy) => { const l = Math.hypot(dx, dy); rita(dx, dy); if (l < DOD) { S.x = S.y = S.lage = 0; S.sprint = false; return; }
    let v = Math.atan2(dx, -dy); const a = Math.abs(v); v = a < .16 ? 0 : a < .5 ? Math.sign(v) * (a - .16) * .5 / .34 : v; /* nästan rakt upp är rakt fram */ S.x = Math.sin(v); S.y = -Math.cos(v); const n = l / R; S.lage = n > (S.lage === 2 ? SPRING - .08 : SPRING) ? 2 : 1; const sp = l > (S.sprint ? DRA - 13 : DRA) && !P.tired; if (sp && !S.sprint) hum(12); S.sprint = sp; };
  const slapp = () => { f = null; S.nere = false; S.x = S.y = S.lage = 0; S.sprint = false; joy.x = joy.y = 0; key.KeyC = 0; T_.length = 0; spak.classList.remove('pa', 'lugn', 'sp'); knopp.style.transform = ''; if (spand) { spand = false; band.setAttribute('d', RUND); } };
  const hoppa = () => { if (state !== 'play' || tj) return; S.hopp = (S.hopp || 0) + 1; jump(); hum(8); };
  K.onpointerdown = e => { if (state !== 'play' || f || tj) return; e.preventDefault(); const r = K.getBoundingClientRect(), X = e.clientX, Y = e.clientY; f = { i: e.pointerId, x: X, y: Y, t0: performance.now(), sv: 0 }; efter = 0; S.nere = true; spak.classList.remove('tips'); spak.classList.add('pa'); spak.style.transform = `translate(${Math.max(72, Math.min(r.width - 72, X - r.left))}px,${Math.min(r.height - 72, Y - r.top)}px)`; try { K.setPointerCapture(e.pointerId); } catch (_) {} T_.length = 0; T_.push([f.t0, X, Y]); satt(0, 0); };
  K.onpointermove = e => { if (!f || f.i !== e.pointerId) return; const X = e.clientX, Y = e.clientY, t = performance.now(); T_.push([t, X, Y]); while (T_.length > 2 && t - T_[0][0] > 95) T_.shift();
    // svep upp med tummen kvar: hoppa, och låt spaken stå kvar som den stod innan
    const [t1, x1, y1] = T_[0], upp = y1 - Y; if (t - f.t0 > 240 && t - f.sv > 420 && upp > 36 && upp > Math.abs(X - x1) * 1.6 && upp / Math.max(12, Math.min(95, t - t1)) > .42) { f.sv = t; f.y -= upp; f.x += X - x1; T_.length = 0; T_.push([t, X, Y]); hoppa(); }
    let dx = X - f.x, dy = Y - f.y; const l = Math.hypot(dx, dy); if (l > 112) { const k = 1 - 112 / l; f.x += dx * k; f.y += dy * k; dx = X - f.x; dy = Y - f.y; } satt(dx, dy); };
  K.onpointerup = K.onpointercancel = K.onlostpointercapture = e => { if (!f || f.i !== e.pointerId) return; const t = performance.now(), a = T_.find(q => t - q[0] < 120) || [t, e.clientX, e.clientY], upp = a[2] - e.clientY, snabb = e.type === 'pointerup' && t - f.sv > 420 && (t - f.t0 < 240 ? f.y - e.clientY > 34 && f.y - e.clientY > Math.abs(e.clientX - f.x) * 1.3 : upp > 34 && upp > Math.abs(e.clientX - a[1]) * 1.6 && upp / Math.max(12, Math.min(95, t - a[0])) > .36); slapp(); if (snabb) { hoppa(); efter = .5; } }; // ett svep som släpps hoppar framåt
  for (const el of [K, cv]) for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => { if (state === 'play' && e.cancelable && e.target.id !== 'act') e.preventDefault(); }, { passive: false });
  addEventListener('blur', () => { slapp(); S.sprint = false; });
  // På en stående skärm går kameran lite längre bak, men nära i trappor och under låga tak
  globalThis.KAMB = 0; const lutar = () => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (const q of [-3.5, -2, 0, 1.5]) { const g = ground(P.x + fx * q, P.y + 1.4, P.z + fz * q); if (g && g.f && Math.abs(g.f.y1 - g.f.y0) > .3 || g && Math.abs(g.h - P.y) > .5 && P.gr) return true; } return P.y > EAST.S - .6 && P.x > EAST.X(EAST.street) - 6; };
  let tl = 0; const s0 = step; step = dt => {
    { if ((tl -= dt) < 0) { tl = .1; S.lut = P.tr || state !== 'play' || lutar(); } const m = S.lut ? 0 : 1.7; KAMB += (m - KAMB) * (1 - Math.exp(-dt * (m < KAMB ? 9 : 2.5))); }
    if (state !== 'play' || tj) { if (f) slapp(); S.sprint = false; efter = 0; } if (P.tired) S.sprint = false;
    if (efter > 0 && !f) { efter -= dt; if (efter > 0) { S.y = -1; S.x = 0; S.lage = 2; } else S.y = S.lage = 0; }
    const ut = S.lage > 0; joy.x = ut ? S.x : 0; joy.y = ut ? S.y : 0; key.KeyC = S.lage === 1 ? 1 : 0; key.Sprint = S.sprint ? 1 : 0;
    if (f) { const n = Math.round(P.st * 20), l = P.st < 4.95 || S.sprint; if (ork.n_ !== n) ork.setAttribute('stroke-dasharray', n + ' 100'), ork.n_ = n; if (ork.l_ !== l) ork.setAttribute('opacity', l ? '1' : '0'), ork.l_ = l; if (ork.t_ !== P.tired) ork.setAttribute('stroke', (ork.t_ = P.tired) ? '#ffb340' : '#fff'); if (spak.s_ !== S.sprint) spak.classList.toggle('sp', spak.s_ = S.sprint);
      tyst = S.lage === 2 && !S.sprint && P.st > 4.95 ? tyst + dt : 0; const q = tyst > 1.2; if (spak.q_ !== q) spak.classList.toggle('lugn', spak.q_ = q); } else spak.q_ = spak.s_ = false;
    // Kameran svänger med åt det håll spaken pekar, så att en tumme räcker för att styra
    if (ut && !P.seat && P.flip === null && P.look < .3) { const v = Math.atan2(S.x, -S.y), a = Math.abs(v); if (a > .001 && a < 2.68) P.yaw -= Math.sign(v) * Math.min(a * 2.1, 2.5) * dt; P.look = .12; P.pitch += ((P.tr ? -.16 : -.24) - P.pitch) * (1 - Math.exp(-dt * 1.5)); }
    s0(dt);
  };
  const b0 = begin, ny = () => { b0(); slapp(); const r = K.getBoundingClientRect(); spak.style.transform = `translate(${r.width / 2}px,${r.height - 110}px)`; spak.classList.add('tips'); setTimeout(() => { if (state === 'play' && P.sp === 0) say('Lägg tummen här nere och dra dit du vill gå', 3.5); }, 2600); setTimeout(() => spak.classList.remove('tips'), 8000); };
  document.getElementById('go').onclick = document.getElementById('again').onclick = ny;
  document.getElementById('tk').innerHTML = '<b>Dra tummen</b> gå och spring <b>Dra längre</b> sprinta <b>Svep upp</b> hoppa <b>Släpp</b> stanna';
}
