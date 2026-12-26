// Handkontroll (Xbox, PlayStation och andra) i webbläsaren. Den fungerar så fort den kopplas in och en knapp trycks. Tangentbord och mus fungerar hela tiden som vanligt
const KONTROLL = (() => {
  if (!navigator.getGamepads) return { pa: false };
  const S = { pa: false, ps: false, id: '' }, $k = i => document.getElementById(i), nere = [], fore = $k('keys').innerHTML; let finns = false, gick = false, sprang = false, smog = false, tyst = false;
  const NAMN = () => S.ps ? { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', RT: 'R2' } : { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', RT: 'RT' };
  const SVAR = { t0: ['1', 'X'], t1: ['2', 'Y'], t2: ['3', 'B'], pay: ['4', 'LB'], gow: ['5', 'RB'] };
  // Knapparnas namn på skärmen byts mellan tangentbord och handkontroll efter det som används
  const visa = pa => { if (S.pa === pa) return; S.pa = pa; const n = NAMN(), k = t => '<kbd>' + t + '</kbd>'; $k('keys').innerHTML = pa ? `${k('Vänster spak')} spring ${k('Höger spak')} titta runt ${k(n.RT)} sprinta ${k(n.B)} smyg ${k(n.A)} hoppa ${k(n.X)} sitt, hiss, bildörr ${k(n.Y)} byt vy<br>Tryck på ${k(n.A)} för att börja.` : fore; for (const i in SVAR) $k(i).querySelector('kbd').textContent = pa ? n[SVAR[i][1]] : SVAR[i][0]; };
  const tangent = (code, tk) => { const o = { code, key: tk || code, bubbles: true, cancelable: true }; dispatchEvent(new KeyboardEvent('keydown', o)); dispatchEvent(new KeyboardEvent('keyup', o)); };
  const spak = (x, y) => { const l = Math.hypot(x, y); if (!(l > .16)) return [0, 0, 0]; const k = Math.min(1, (l - .16) / .72); return [x / l * k, y / l * k, k]; };
  // Webbläsaren släpper bara på ljudet efter ett klick eller en tangent, inte efter en knapp på handkontrollen
  const ljud = () => { if (tyst && ac) { tyst = false; ac.resume().catch(() => {}); } }; for (const h of ['pointerdown', 'keydown']) addEventListener(h, e => { if (!e.isTrusted) return; ljud(); if (S.pa && h === 'keydown') visa(false); }, true);
  const hitta = () => { let b = null; for (const g of navigator.getGamepads()) if (g && g.connected && g.buttons.length > 3 && (!b || g.timestamp > b.timestamp)) b = g; return b; };
  addEventListener('gamepadconnected', e => { finns = true; S.id = e.gamepad.id; S.ps = /054c|playstation|dualsense|dualshock|^wireless controller/i.test(S.id); S.pa = false; visa(true); });
  addEventListener('gamepaddisconnected', () => { finns = !!hitta(); if (!finns) { slapp(); visa(false); } });
  const slapp = () => { if (gick) joy.x = joy.y = 0; if (sprang) key.Sprint = 0; if (smog) key.KeyC = 0; gick = sprang = smog = false; nere.length = 0; };
  function steg(dt) {
    if (!finns) return; const g = hitta(); if (!g || document.hidden) return slapp();
    const B = i => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > .45); }, ny = []; for (let i = 0; i < 16; i++) { const d = B(i); ny[i] = d && !nere[i]; nere[i] = d; }
    const v = spak(g.axes[0] || 0, g.axes[1] || 0), h = spak(g.axes[2] || 0, g.axes[3] || 0); let x = v[0], y = v[1], l = v[2]; if (!l) { x = (B(15) ? 1 : 0) - (B(14) ? 1 : 0); y = (B(13) ? 1 : 0) - (B(12) ? 1 : 0); l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } }
    if (l || h[2] || ny.some(Boolean)) visa(true);
    if (state !== 'play' && state !== 'brott') { if (gick || sprang || smog) { const n = nere.slice(); slapp(); nere.push(...n); }
      if (ny[0] || ny[9]) { const s = $k('start').hidden ? $k('end').hidden ? null : $k('again') : $k('go'); if (s && !s.disabled) { s.click(); setTimeout(() => { if (ac && ac.state !== 'running') { tyst = true; if (state === 'play') say('Klicka en gång med musen så kommer ljudet', 5); } }, 400); } } return; }
    if (state === 'brott') { if (ny.some(Boolean)) tangent('Space', ' '); return; }
    if (tj) { if (gick) { joy.x = joy.y = 0; gick = false; } if (ny[2]) tangent('Digit1', '1'); else if (ny[3]) tangent('Digit2', '2'); else if (ny[1]) tangent('Digit3', '3'); else if (ny[4]) tangent('Digit4', '4'); else if (ny[5]) tangent('Digit5', '5'); return; }
    if (l) { joy.x = x; joy.y = y; gick = true; } else if (gick) { joy.x = joy.y = 0; gick = false; }
    const sp = B(7) || B(6) || B(5) || B(10); if (sp || sprang) key.Sprint = sp ? 1 : 0; sprang = sp; const sm = B(1); if (sm || smog) key.KeyC = sm ? 1 : 0; smog = sm;
    if (h[2]) look(h[0] * h[2] * 60 * dt, h[1] * h[2] * 60 * dt * .62, .048);
    if (ny[0]) jump(); if (ny[2]) use(); if (ny[3] || ny[11]) first = !first; if (ny[8]) tangent('KeyM', 'm');
  }
  const s0 = step; step = dt => { try { steg(dt); } catch (e) { console.error(e); finns = false; slapp(); } s0(dt); };
  return S;
})();
