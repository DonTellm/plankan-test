// Spelkonsol för telefon: en genomskinlig joystick nere i mitten, sprint till vänster och hopp till höger.
// Lite ut med spaken går, längre ut springer. Håll kvar tummen så fortsätter han. Dra någon annanstans på skärmen för att titta runt.
if (matchMedia('(pointer:coarse)').matches && !new URLSearchParams(location.search).has('test')) {
  const S = globalThis.SVEP = { nere: false, x: 0, y: 0, lage: 0, sprint: false }, R = 46, DOD = 7, SPRING = .56, HUD = document.getElementById('hud');
  const css = document.createElement('style'); css.textContent = `
#stick,#jump,#run{display:none!important}
#konsol{position:absolute;left:0;right:0;bottom:14px;height:148px;pointer-events:none;touch-action:none}
#spak{position:absolute;left:50%;bottom:-14px;width:212px;height:184px;margin-left:-106px;pointer-events:auto;touch-action:none}
#spak svg{position:absolute;left:36px;top:22px;width:140px;height:140px;overflow:visible;opacity:.82;transition:opacity .15s}#spak.pa svg{opacity:1}
#spak i{position:absolute;left:76px;top:62px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#fffffff2,#e2e6eae0);box-shadow:0 2px 10px #0006,inset 0 0 0 1px #0002;will-change:transform}
#spak:not(.pa) i{transition:transform .12s ease-out}
.kn{position:absolute;bottom:32px;width:76px;height:76px;padding:0!important;min-height:0!important;border-radius:50%!important;border:1.5px solid #ffffff80!important;background:#0b0d1070!important;color:#fff!important;pointer-events:auto;touch-action:none;font:600 14px/1 var(--fn,system-ui)!important;text-shadow:none!important}
.kn.pa{background:#ffffffd9!important;color:#111!important}.kn:disabled{opacity:.45}#khopp{right:16px}#ksprint{left:16px}
.talk #konsol{display:none}#act{left:auto!important;right:16px!important;bottom:132px!important;transform:none!important}
#sprint{left:16px!important;right:auto!important;bottom:134px!important;top:auto!important}#sprint div{width:76px!important}#sl{display:none}
#msg.replik{bottom:198px!important}
@media(max-width:350px){.kn{width:62px;height:62px}#khopp{right:8px}#ksprint{left:8px}}
@media(max-height:500px){#spak{left:14px;margin-left:0}#ksprint{left:auto;right:106px}#msg.replik{bottom:22px!important}#sprint{left:auto!important;right:106px!important}}`; document.head.append(css);
  const K = document.createElement('div'); K.id = 'konsol';
  K.innerHTML = '<div id="spak" role="application" aria-label="Joystick"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="68" fill="#0b0d1059" stroke="#ffffff80" stroke-width="1.5"/><path d="M56 14h28a5 5 0 0 1 5 5v32h32a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H89v32a5 5 0 0 1-5 5H56a5 5 0 0 1-5-5V89H19a5 5 0 0 1-5-5V56a5 5 0 0 1 5-5h32V19a5 5 0 0 1 5-5z" fill="#ffffff1f" stroke="#ffffff59"/><path d="M70 21l7 10H63zM70 119l7-10H63zM21 70l10-7v14zM119 70l-10-7v14z" fill="#ffffffc8"/></svg><i></i></div><button id="ksprint" class="kn" type="button">Sprint</button><button id="khopp" class="kn" type="button">Hoppa</button>';
  HUD.append(K); const spak = K.firstChild, knopp = spak.querySelector('i'), kh = K.lastChild, ks = kh.previousSibling;
  // ---- Spaken. Den tar emot tummen även om man träffar lite bredvid, och ringen står alltid still
  let f = null;
  const satt = (dx, dy) => { const l = Math.hypot(dx, dy), k = l > R ? R / l : 1; knopp.style.transform = `translate(${dx * k}px,${dy * k}px)`; if (l < DOD) { S.x = S.y = S.lage = 0; return; }
    let v = Math.atan2(dx, -dy); const a = Math.abs(v); v = a < .16 ? 0 : a < .5 ? Math.sign(v) * (a - .16) * .5 / .34 : v; /* nästan rakt upp är rakt fram */ S.x = Math.sin(v); S.y = -Math.cos(v); const n = l / R; S.lage = n > (S.lage === 2 ? SPRING - .08 : SPRING) ? 2 : 1; };
  const slapp = () => { f = null; S.nere = false; S.x = S.y = S.lage = 0; joy.x = joy.y = 0; key.KeyC = 0; spak.classList.remove('pa'); knopp.style.transform = ''; };
  spak.onpointerdown = e => { if (state !== 'play' || f) return; e.preventDefault(); const r = spak.getBoundingClientRect(), mx = r.left + 106, my = r.top + 92, dx = e.clientX - mx, dy = e.clientY - my, l = Math.hypot(dx, dy); /* mitten av spaken: börja där tummen är. Ute på ringen: gå åt det hållet direkt */ const m = l < 26 ? 1 : 0; f = { i: e.pointerId, x: mx + dx * m, y: my + dy * m }; S.nere = true; spak.classList.add('pa'); try { spak.setPointerCapture(e.pointerId); } catch (_) {} satt(e.clientX - f.x, e.clientY - f.y); };
  spak.onpointermove = e => { if (f && f.i === e.pointerId) satt(e.clientX - f.x, e.clientY - f.y); };
  spak.onpointerup = spak.onpointercancel = spak.onlostpointercapture = e => { if (f && f.i === e.pointerId) slapp(); };
  // ---- Hopp och sprint. Ett tryck på sprint räcker, eller håll in den
  kh.onpointerdown = e => { e.preventDefault(); kh.classList.add('pa'); if (state === 'play' && !tj) jump(); }; kh.onpointerup = kh.onpointercancel = kh.onpointerleave = () => kh.classList.remove('pa');
  let st = 0, vil = 0; ks.onpointerdown = e => { e.preventDefault(); try { ks.setPointerCapture(e.pointerId); } catch (_) {} S.sprint = !S.sprint; st = performance.now(); }; ks.onpointerup = ks.onpointercancel = () => { if (performance.now() - st > 350) S.sprint = false; };
  for (const el of [K, cv]) for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => { if (state === 'play' && e.cancelable && e.target.id !== 'act') e.preventDefault(); }, { passive: false });
  addEventListener('blur', () => { slapp(); S.sprint = false; });
  // På en stående skärm går kameran lite längre bak, men nära i trappor och under låga tak
  globalThis.KAMB = 0; const lutar = () => { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (const q of [-3.5, -2, 0, 1.5]) { const g = ground(P.x + fx * q, P.y + 1.4, P.z + fz * q); if (g && g.f && Math.abs(g.f.y1 - g.f.y0) > .3 || g && Math.abs(g.h - P.y) > .5 && P.gr) return true; } return P.y > EAST.S - .6 && P.x > EAST.X(EAST.street) - 6; };
  let tl = 0; const s0 = step; step = dt => {
    { if ((tl -= dt) < 0) { tl = .1; S.lut = P.tr || state !== 'play' || lutar(); } const m = S.lut ? 0 : 1.7; KAMB += (m - KAMB) * (1 - Math.exp(-dt * (m < KAMB ? 9 : 2.5))); }
    if (state !== 'play' || tj) { if (f) slapp(); S.sprint = false; }
    const ut = S.lage > 0; if (ut) vil = 0; else if ((vil += dt) > .4 && performance.now() - st > 400) S.sprint = false; if (P.tired) S.sprint = false;
    joy.x = ut ? S.x : 0; joy.y = ut ? S.y : 0; key.KeyC = S.lage === 1 ? 1 : 0; key.Sprint = S.sprint ? 1 : 0; if (ks.w_ !== S.sprint) ks.classList.toggle('pa', ks.w_ = S.sprint); if (ks.disabled !== !!P.tired) ks.disabled = !!P.tired;
    // Kameran svänger med åt det håll spaken pekar, så att en tumme räcker för att styra
    if (ut && !P.seat && P.flip === null && P.look < .3) { const v = Math.atan2(S.x, -S.y), a = Math.abs(v); if (a > .001 && a < 2.68) P.yaw -= Math.sign(v) * Math.min(a * 2.1, 2.5) * dt; P.look = .12; P.pitch += ((P.tr ? -.16 : -.24) - P.pitch) * (1 - Math.exp(-dt * 1.5)); }
    s0(dt);
  };
  const b0 = begin, ny = () => { b0(); slapp(); S.sprint = false; setTimeout(() => { if (state === 'play' && P.sp === 0) say('Håll spaken åt det håll du vill gå', 3.5); }, 2600); };
  document.getElementById('go').onclick = document.getElementById('again').onclick = ny;
  document.getElementById('tk').innerHTML = '<b>Spaken lite ut</b> gå <b>Längre ut</b> spring <b>Släpp</b> stanna <b>Dra på skärmen</b> titta runt';
}
