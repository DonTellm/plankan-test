// Testläge, bara i testversionen. Slås på med ?test i adressen. Spelets egna filer är oförändrade.
if (new URLSearchParams(location.search).has('test')) {
  const step0 = step, view0 = view, H = 1 / 30, fel = []; let kvar = 0, hall = [], real = false, senast = 0, bild = 0, ny = 1;
  addEventListener('error', e => fel.push(e.message)); addEventListener('unhandledrejection', e => fel.push(String(e.reason)));
  // Spelet står still mellan knapptrycken. Går datorn långsamt räknas flera små steg per bild, så att speltiden ändå blir rätt.
  step = () => {}; view = () => {
    const nu = performance.now(), raw = Math.min(3, (nu - senast) / 1000); senast = nu; bild += (raw * 1000 - bild) * .15;
    if (state !== 'play') { ny = 1; ko.length = 0; step0(H); view0(H); return; } if (ny) { ny = 0; kvar = Math.max(kvar, .5); }
    if (!real && !kvar) nasta(); let t = real ? raw : Math.min(raw * (hall.length ? 1 : 3), kvar); if (t <= 0) { view0(.001); return; }
    if (!real) for (const k of hall) key[k] = 1;
    while (t > 1e-4 && state === 'play') { const d = Math.min(H, t); step0(d); view0(d); t -= d; if (!real) kvar -= d; }
    if (!real && kvar <= 1e-3) { kvar = 0; for (const k of hall) key[k] = 0; hall = []; }
  };
  const ko = [], nasta = () => { const n = ko.shift(); if (!n) return; if (n.f) n.f(); hall = n.k; kvar = n.s; };
  // Trycken läggs i kö, högst tio, så att inget tryck avbryter ett annat
  const kor = (s, ...k) => gor(null, s, ...k), gor = (f, s, ...k) => { if (state !== 'play') return; if (!real) { if (ko.length < 10) ko.push({ f, s, k }); return; } if (f) f(); { for (const q of k) key[q] = 1; setTimeout(() => { for (const q of k) key[q] = 0; }, s * 1000); } };
  const vand = g => { if (state !== 'play') return; gor(() => { P.look = 0; P.flip = null; P.yaw -= g * Math.PI / 180; }, .3); };
  const till = i => { gor(() => { HUMAN.unsit(HH); closeArgue(); Object.assign(P, { tr: null, seat: null, x: ST[i] + 24, y: 0, z: -2.5, vx: 0, vz: 0, vy: 0, gr: true, yaw: -Math.PI / 2, face: -Math.PI / 2 }); }, .5); };
  const css = document.createElement('style'); css.textContent = '#test{position:fixed;left:8px;bottom:8px;z-index:99;background:#000c;color:#fff;font:13px/1.35 Barlow,Arial;padding:8px;border-radius:8px;width:min(430px,94vw)}#test button,#test select{all:revert;font:600 13px Barlow,Arial;margin:0 3px 4px 0;padding:5px 8px;cursor:pointer}#test pre{margin:4px 0 0;white-space:pre-wrap;font:12px/1.35 ui-monospace,monospace}#stick,#jump,#run,#sprint{display:none!important}'; document.head.append(css);
  const ruta = document.createElement('div'); ruta.id = 'test'; const pre = document.createElement('pre'); pre.setAttribute('aria-label', 'Läge i spelet');
  const knapp = (n, f) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { f(b); b.blur(); }; ruta.append(b); return b; };
  knapp('Fram 1 s', () => kor(1, 'KeyW')); knapp('Fram 3 s', () => kor(3, 'KeyW')); knapp('Sprinta 2 s', () => kor(2, 'KeyW', 'ShiftLeft')); knapp('Bakåt 1 s', () => kor(1, 'KeyS'));
  knapp('Vänster 45°', () => vand(-45)); knapp('Höger 45°', () => vand(45)); knapp('Vänster 15°', () => vand(-15)); knapp('Höger 15°', () => vand(15));
  knapp('Hoppa', () => { gor(jump, 1); }); knapp('Hoppa framåt', () => gor(jump, 1, 'KeyW')); knapp('Använd (E)', () => { gor(use, .5); });
  knapp('Vänta 2 s', () => kor(2)); knapp('Vänta 10 s', () => kor(10));
  knapp('Tid: stegvis', b => { for (const q of hall) key[q] = 0; hall = []; kvar = ko.length = 0; real = !real; b.textContent = real ? 'Tid: verklig' : 'Tid: stegvis'; });
  const val = document.createElement('select'); val.setAttribute('aria-label', 'Hoppa till station'); val.innerHTML = '<option value="">Flytta till station …</option>' + NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join(''); val.onchange = () => { if (val.value !== '') till(+val.value); val.value = ''; val.blur(); }; ruta.append(val, pre); document.body.append(ruta);
  for (const h of ['pointerdown', 'mousedown', 'touchstart']) ruta.addEventListener(h, e => e.stopPropagation());
  // Korta tangenttryck räcker: varje tryck ger en sekund
  const T = { KeyW: ['KeyW'], ArrowUp: ['KeyW'], KeyS: ['KeyS'], ArrowDown: ['KeyS'] };
  addEventListener('keydown', e => { if (real || state !== 'play') return; if (T[e.code]) kor(1, ...T[e.code], ...(e.shiftKey ? ['ShiftLeft'] : [])); else if (/^(KeyA|ArrowLeft)$/.test(e.code)) vand(-15); else if (/^(KeyD|ArrowRight)$/.test(e.code)) vand(15); else if (e.code === 'Space') { gor(jump, 1); } else if (e.code === 'KeyE') { gor(use, .5); } else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  const syn = i => { const e = document.getElementById(i); return e && !e.hidden ? e.textContent.trim() : ''; };
  setInterval(() => { ruta.style.display = state === 'play' ? '' : 'none'; const n = ST.reduce((m, x, k) => Math.abs(x - P.x) < Math.abs(ST[m] - P.x) ? k : m, 0), g = ((Math.round(-P.yaw * 180 / Math.PI) % 360) + 360) % 360;
    pre.textContent = [`Läge: ${state === 'play' ? kvar > 0 || ko.length ? 'kör' : real ? 'verklig tid' : 'väntar på nästa knapp' : state === 'start' ? 'startsidan' : 'slut'}${P.tr ? ', i tåget' : ''}${P.seat ? ', sitter' : ''}${P.gr ? '' : ', i luften'}`, `Station: ${NAMES[n]}   Plats: x ${(P.x - ST[n]).toFixed(1)}  y ${P.y.toFixed(1)}  z ${P.z.toFixed(1)}   Riktning: ${g}°`, `Fart: ${(+P.sp || 0).toFixed(1)}   Ork: ${(+P.st || 0).toFixed(1)}   Speltid: ${time.toFixed(0)} s   Kassa: ${syn('cash')}`, `Mål: ${syn('goal')}`, `Meddelande: ${syn('msg') || '–'}   Går att göra: ${syn('act') || '–'}`, `Tid per bild: ${bild.toFixed(0)} ms   Fel: ${fel.length ? fel.slice(-3).join(' | ') : 'inga'}`].join('\n'); }, 250);
}
