// Poäng, kombo och topplista. Filen läser bara av vad som händer i spelet och ändrar inget i det.
// Varje trick ger poäng gånger kombon. Ett nytt slags trick höjer kombon ett steg, och den faller efter nio sekunder utan trick.
const POANG = (() => {
  const TID = 9, MAX = 5, NYCKEL = 'plankaren-topp', num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
  const TRICK = { hopp: [100, 'Hopp över spärren'], smet: [150, 'Smet in bakom'], glid: [120, 'Glid'], bank: [50, 'Över bänken'], station: [500, 'Ny station'], vakt: [400, 'Skakade av vakten'], snall: [300, 'Schysst gjort'] };
  let p, x, basta, t, gjort, senast, f, jakt, fri, tric;
  const las = () => { try { const L = JSON.parse(localStorage.getItem(NYCKEL)); return Array.isArray(L) ? L.filter(r => r && isFinite(r.p)).slice(0, 10) : []; } catch (e) { return []; } }, skriv = L => { try { localStorage.setItem(NYCKEL, JSON.stringify(L)); } catch (e) {} };
  const css = document.createElement('style'); css.textContent = `
#poang{position:absolute;right:12px;top:52px;display:flex;flex-direction:column;align-items:flex-end;gap:5px;font-variant-numeric:tabular-nums;font-weight:700}
#poang>span{border-radius:99px;background:#101214c4;padding:5px 12px;font-size:14px;line-height:1.25;white-space:nowrap}
#pk_{position:relative;overflow:hidden;background:#1f8a4c!important;font-size:16px!important}#pk_ i{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#fff;transform-origin:0 50%}
#pt{position:absolute;right:0;top:132px;opacity:0;transform:translateY(-5px);transition:opacity .25s,transform .25s}#pt.pa{opacity:1;transform:none}
.talk #poang{display:none}
#rek{font-weight:700;font-size:15px;margin:10px 0 0}
#topp{margin:0 0 20px;width:100%}#topp h2{margin:0 0 6px;font-size:21px;line-height:1.2}#topp ol{list-style:none;margin:0;padding:0;font-variant-numeric:tabular-nums}
#topp li{display:grid;grid-template-columns:24px 1fr auto;gap:10px;align-items:center;min-height:36px;padding:3px 10px;font-size:16px;border-radius:6px}#topp li.du{background:#1f8a4c;color:#fff}#topp li small{opacity:.75;font-size:13px;margin-left:6px}
#topp input{width:9.5em;max-width:100%;font:700 16px/1.2 inherit;font-family:inherit;color:#fff;background:#ffffff24;border:1px solid #ffffff80;border-radius:5px;padding:4px 8px;-webkit-user-select:text;user-select:text}#topp input::placeholder{color:#ffffffc0}
#psum{font-weight:800;font-size:clamp(34px,9vw,44px);line-height:1.05;margin:0 0 2px;font-variant-numeric:tabular-nums}#prad{margin:0 0 16px}
@media(prefers-reduced-motion:reduce){#pt{transition:none}}`; document.head.append(css);
  const nod = (tag, id, text) => { const e = document.createElement(tag); if (id) e.id = id; if (text !== undefined) e.textContent = text; return e; };
  const rut = nod('div', 'poang'), ps = nod('span', 'ps', '0 p'), pk = nod('span', 'pk_'), pkt = nod('b'), pki = nod('i'), pt = nod('span', 'pt'); pk.append(pkt, pki); pk.hidden = true; pt.setAttribute('aria-hidden', 'true'); rut.append(ps, pk, pt); $('hud').append(rut);
  const rek = nod('p', 'rek'); $('go').after(rek); const rekord = () => { const L = las(); rek.hidden = !L.length; if (L.length) rek.textContent = 'Rekord att slå: ' + num(L[0].p) + ' p' + (L[0].n ? ' (' + L[0].n + ')' : ''); };
  function nolla() { p = 0; x = 1; basta = 1; t = 0; gjort = {}; senast = ''; tric = 0; jakt = fri = 0; f = null; ps.textContent = '0 p'; pk.hidden = true; pt.className = ''; }
  function ge(typ) { const [v, namn] = TRICK[typ], i = at_(P.x), k = typ + i, n = gjort[k] = (gjort[k] || 0) + 1; // samma trick på samma station ger mindre för varje gång
    if (t > 0 && typ !== senast) x = Math.min(MAX, x + 1); senast = typ; t = TID; tric++; basta = Math.max(basta, x); const q = Math.max(5, Math.round(v / n / 5) * 5) * x; p += q; ps.textContent = num(p) + ' p'; pt.textContent = namn + ' +' + num(q); pt.className = 'pa'; pt.t = 2; visa();
    if (ac && !mute) tone(fBus, 'triangle', 523 * 2 ** ([0, 2, 4, 7, 9][x - 1] / 12), ac.currentTime, .12, .12); }
  const bonus = (v, namn) => { TRICK['b' + namn] = [v, namn]; ge('b' + namn); };
  const visa = () => { const h = x < 2 || t <= 0; if (pk.hidden !== h) pk.hidden = h; const s = 'Kombo ×' + x; if (pkt.textContent !== s) pkt.textContent = s; };
  function steg(dt) { if (state !== 'play') return; const smet = P.smet || 0, nu = { hopp: P.jumped, smet, glid: P.glid ? 1 : 0, bank: P.over === 2 ? 1 : 0, sett: P.sett.size, hitte: P.hitte || 0 };
    if (f) { if (nu.smet > f.smet) ge('smet'); else if (nu.hopp > f.hopp) ge('hopp'); if (nu.glid && !f.glid) ge('glid'); if (nu.bank && !f.bank) ge('bank'); if (nu.sett > f.sett) ge('station'); if (nu.hitte > f.hitte) ge('snall'); } f = nu;
    // vakten räknas som avskakad när den har jagat ett tag och sedan varit borta i två sekunder
    if (P.boss && hunted) { jakt += dt; fri = 0; } else if (jakt > 0 && (fri += dt) > 2) { if (jakt > 2) ge('vakt'); jakt = fri = 0; }
    if (t > 0) { if (!P.tr && !tj) t -= dt; if (t <= 0) { t = 0; x = 1; visa(); } else pki.style.transform = `scaleX(${(t / TID).toFixed(3)})`; } // på tåget och i tjafs står tiden still
    if (pt.t > 0 && (pt.t -= dt) <= 0) pt.className = ''; }
  const sekt = nod('section', 'topp'), sum = nod('p', 'psum'), prad = nod('p', 'prad'); $('res').after(sum, prad, sekt);
  function slut(won) { const tb = won ? Math.max(0, Math.round((900 - time) / 10) * 10 * 2) : 0, bonus = won ? 1000 : 0, tot = p + bonus + tb, L = las(), forr = L.length ? L[0].p : 0; let namn = ''; try { namn = localStorage.getItem('plankaren-namn') || ''; } catch (e) {}
    sum.textContent = num(tot) + ' poäng'; prad.textContent = (tot > forr && forr ? 'Nytt rekord! ' : '') + (won ? `Inte fångad +${num(bonus)}. Snabb resa +${num(tb)}. ` : 'Klarar du hela resan får du 1 000 poäng extra, och mer om du är snabb. ') + `Bästa kombo ×${basta}.`;
    const ny = { p: tot, n: namn, s: P.far, k: basta, d: Date.now() }; let R = [...L, ny].sort((a, b) => b.p - a.p || a.d - b.d); const plats = R.indexOf(ny); R = R.slice(0, 10); if (tot > 0) skriv(R); sekt.textContent = ''; if (!tot && !L.length) { rekord(); return; } sekt.append(nod('h2', '', 'Topplista')); const ol = nod('ol'); sekt.append(ol);
    const rad = (r, i) => { const li = nod('li'), m = nod('span'); li.append(nod('b', '', i + 1), m, nod('b', '', num(r.p))); if (r === ny && tot > 0) { li.className = 'du'; if (i < 10) { const e = nod('input'); e.maxLength = 12; e.value = namn; e.placeholder = 'Skriv ditt namn'; e.setAttribute('aria-label', 'Ditt namn på topplistan'); e.autocomplete = 'off'; e.enterKeyHint = 'done'; for (const h of ['keydown', 'keyup']) e.addEventListener(h, q => { q.stopPropagation(); if (q.key === 'Enter') e.blur(); }); e.oninput = () => { ny.n = e.value.trim(); skriv(R); try { localStorage.setItem('plankaren-namn', ny.n); } catch (_) {} }; m.append(e); } else m.append('Du'); } else { m.append(r.n || 'Utan namn', nod('small', '', r.s + (r.s === 1 ? ' station' : ' stationer'))); } ol.append(li); };
    R.slice(0, 5).forEach(rad); if (plats > 4 && tot > 0) rad(ny, plats); rekord(); }
  nolla(); rekord(); return { steg, slut, nolla, ge, bonus, las, get p() { return p; }, get x() { return x; }, get t() { return t; } };
})();
globalThis.POANG_ = POANG;
