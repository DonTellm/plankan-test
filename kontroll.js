// Handkontroll (Xbox, PlayStation och andra) i webbläsaren. Den fungerar så fort den kopplas in och en knapp trycks. Tangentbord och mus fungerar hela tiden som vanligt
const KONTROLL = (() => {
  if (!navigator.getGamepads) return { pa: false };
  const S = { pa: false, ps: false, id: '' }, $k = i => document.getElementById(i), nere = [], fore = $k('keys').innerHTML; let finns = false, gick = false, sprang = false, smog = false, tyst = false;
  const NAMN = () => S.ps ? { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', RT: 'R2', LT: 'L2' } : { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', RT: 'RT', LT: 'LT' };
  const SVAR = { t0: ['1', 'X'], t1: ['2', 'Y'], t2: ['3', 'B'], pay: ['4', 'LB'], gow: ['5', 'RB'] };
  // Knapparnas namn på skärmen byts mellan tangentbord och handkontroll efter det som används
  const visa = pa => { if (S.pa === pa) return; S.pa = pa; const n = NAMN(), k = t => '<kbd>' + t + '</kbd>'; $k('keys').innerHTML = pa ? `${k('Vänster spak')} spring ${k('Höger spak')} titta runt ${k(n.LT)} sprinta ${k(n.RT)} titta bakåt ${k(n.B)} smyg ${k(n.A)} hoppa ${k(n.X)} slå, sitt, hiss, bildörr ${k(n.Y)} sparka ${k('Tryck in höger spak')} byt vy ${k(n.LB)} skateboard ${k('Start')} meny<br>Välj med spaken och tryck på ${k(n.A)} för att börja.` : fore; for (const i in SVAR) $k(i).querySelector('kbd').textContent = pa ? n[SVAR[i][1]] : SVAR[i][0]; };
  const tangent = (code, tk) => { const o = { code, key: tk || code, bubbles: true, cancelable: true }; dispatchEvent(new KeyboardEvent('keydown', o)); dispatchEvent(new KeyboardEvent('keyup', o)); };
  const spak = (x, y) => { const l = Math.hypot(x, y); const z = [.08, .16, .28][INST.V.dod]; if (!(l > z)) return [0, 0, 0]; const k = Math.min(1, (l - z) / (.88 - z)); return [x / l * k, y / l * k, k]; };
  // Webbläsaren släpper bara på ljudet efter ett klick eller en tangent, inte efter en knapp på handkontrollen
  const ljud = () => { if (ac && (tyst || ac.state !== 'running')) { tyst = false; ac.resume().catch(() => {}); } }; for (const h of ['pointerdown', 'keydown']) addEventListener(h, e => { if (!e.isTrusted) return; ljud(); if (S.pa && h === 'keydown') visa(false); }, true);
  setInterval(() => { if (S.pa && state === 'play' && ac && ac.state !== 'running') say('Klicka en gång med musen så kommer ljudet', 4); }, 6000);
  const hitta = () => { let b = null; for (const g of navigator.getGamepads()) if (g && g.connected && g.buttons.length > 3 && (!b || g.timestamp > b.timestamp)) b = g; return b; };
  // 8BitDo Ultimate 2 och liknande i läget D: webbläsaren känner inte igen knapparna, så de översätts här till samma ordning som en Xbox-kontroll
  const ORD = [0, 1, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14], TOM = { pressed: false, value: 0 }, PA = { pressed: true, value: 1 }; let R_ = 0, L_ = 0;
  const oversatt = g => { if (g.mapping === 'standard' || !(/2dc8|8bitdo/i.test(g.id) || g.buttons.length > 14) || g.buttons.length < 12) return g; const b = i => g.buttons[i] || TOM, a = i => g.axes[i] || 0, B = ORD.map(b), lang = g.axes.length > 5; if (lang) { if (a(3) < -.5) R_ = 1; if (a(4) < -.5) L_ = 1; if (L_ && a(4) > -.1) B[6] = PA; if (R_ && a(3) > -.1) B[7] = PA; } if ([2, 5, 16, 17].some(i => b(i).pressed)) B[10] = PA;
    const h = g.axes.length > 9 ? a(9) : 9, n = h >= -1.01 && h <= 1.01 && g.axes[9] !== 0 ? Math.round((h + 1) * 3.5) : -1; B[12] = n === 7 || n === 0 || n === 1 ? PA : TOM; B[15] = n > 0 && n < 4 ? PA : TOM; B[13] = n > 2 && n < 6 ? PA : TOM; B[14] = n > 4 && n < 8 ? PA : TOM; return { buttons: B, axes: [a(0), a(1), a(2), lang ? a(5) : a(3)], id: g.id }; };
  addEventListener('gamepadconnected', e => { finns = true; S.id = e.gamepad.id; S.ps = /054c|playstation|dualsense|dualshock|^wireless controller/i.test(S.id); S.pa = false; visa(true); });
  addEventListener('gamepaddisconnected', () => { finns = !!hitta(); if (!finns) { slapp(); visa(false); } });
  const slapp = () => { S.bak = false; if (gick) joy.x = joy.y = 0; if (sprang) key.Sprint = 0; if (smog) key.KeyC = 0; gick = sprang = smog = false; nere.length = 0; };
  function steg(dt) {
    if (!finns) return; const g0 = hitta(); if (!g0 || document.hidden) return slapp(); const g = oversatt(g0);
    const B = i => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .45); }, ny = []; for (let i = 0; i < 16; i++) { const d = B(i); ny[i] = d && !nere[i]; nere[i] = d; }
    const v = spak(g.axes[0] || 0, g.axes[1] || 0), h = spak(g.axes[2] || 0, g.axes[3] || 0); let x = v[0], y = v[1], l = v[2]; if (!l) { x = (B(15) ? 1 : 0) - (B(14) ? 1 : 0); y = (B(13) ? 1 : 0) - (B(12) ? 1 : 0); l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } }
    if (l || h[2] || ny.some(Boolean)) visa(true);
    if (INST.oppen) { slapp(); for (let i = 0; i < 16; i++) nere[i] = B(i); INST.styr(ny, v[0], v[1], dt); return; } if (ny[9] && state === 'play') { slapp(); for (let i = 0; i < 16; i++) nere[i] = B(i); return INST.meny(); }
    if (state !== 'play' && state !== 'brott') { if (gick || sprang || smog) { const n = nere.slice(); slapp(); nere.push(...n); }
      { const s = state === 'start' || state === 'end' ? INST.sidor(ny, v[0], v[1], h[1] * h[2], dt) : null; if (s && !s.disabled) { s.click(); setTimeout(() => { if (ac && ac.state !== 'running') { tyst = true; if (state === 'play') say('Klicka en gång med musen så kommer ljudet', 5); } }, 400); } } return; }
    if (state === 'brott') { if (ny.some(Boolean)) tangent('Space', ' '); return; }
    if (tj) { if (gick) { joy.x = joy.y = 0; gick = false; } if (ny[2]) tangent('Digit1', '1'); else if (ny[3]) tangent('Digit2', '2'); else if (ny[1]) tangent('Digit3', '3'); else if (ny[4]) tangent('Digit4', '4'); else if (ny[5]) tangent('Digit5', '5'); return; }
    if (l) { joy.x = x; joy.y = y; gick = true; } else if (gick) { joy.x = joy.y = 0; gick = false; }
    const V = INST.V; S.bak = B(V.byt ? 6 : 7); const hs = B(V.byt ? 7 : 6) || B(5) || B(10); if (V.sprint) { if (hs && !S.hs_) S.vx_ = !S.vx_; if (!l || P.tired) S.vx_ = false; } else S.vx_ = hs; S.hs_ = hs; const sp = !!S.vx_; if (sp || sprang) key.Sprint = sp ? 1 : 0; sprang = sp; const sm = B(1); if (sm || smog) key.KeyC = sm ? 1 : 0; smog = sm;
    if (h[2]) { const k = .4 + V.kans * .12; look((V.ix ? -1 : 1) * h[0] * h[2] * 60 * dt * k, (V.iy ? -1 : 1) * h[1] * h[2] * 60 * dt * .62 * k, .048); }
    if (ny[0]) jump(); if (ny[1] && !SKATE.ga) SLAG.vaj(); const uppe = SKATE.ga && !P.gr; if (ny[4]) SKATE.av_pa(); if (uppe) { if (ny[2]) SKATE.trick('kick'); if (ny[3]) SKATE.trick('shuv'); if (ny[1]) SKATE.trick('heel'); } else { if (ny[2] && !SLAG.sla() && !SLAG.nara) use(); if (ny[3]) SLAG.sla(1); if (ny[11]) first = !first; } if (ny[8]) tangent('KeyM', 'm');
  }
  S.skaka = (k, ms) => { if (!INST.V.vib) return; const g = hitta(), a = g && g.vibrationActuator; if (a && a.playEffect) try { const p = a.playEffect('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k * .7 }); if (p) p.catch(() => {}); } catch (e) {} };
  const s0 = step; step = dt => { INST.knapp(state === 'start'); try { steg(dt); } catch (e) { console.error(e); finns = false; slapp(); } if (!INST.oppen) s0(dt); };
  // Titta bakåt så länge R2 hålls inne. Gubben springer vidare åt samma håll
  const v0 = view; view = dt => { if (!S.bak || state !== 'play' || tj || P.glid) return v0(dt); const a = P.yaw, p = P.pitch; P.yaw = a + Math.PI; P.pitch = -.2; v0(dt); P.yaw = a; P.pitch = p; };
  return S;
})();
