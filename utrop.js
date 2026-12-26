// Utropen: en pling och en textrad som på skyltarna i taket. Egna formuleringar, inga genererade röster.
// Egen inspelning: lägg filen i mappen ljud/ och skriv namnet i INSPELAT, till exempel nasta2: 'ljud/nasta2.mp3'.
// Namnen: nasta0 till nasta5 (Odenplan till Slussen), spar1, spar2, vander, dorrar
const UTROP = (() => {
  const INSPELAT = {};
  const BYTE = ['Byt här till pendeltåg.', 'Uppgång Handelshögskolan och Tegnérgatan.', 'Uppgång Sergelgatan och Tunnelgatan.', 'Byt här till röd linje, blå linje och pendeltåg.', 'Byt här till röd linje.', 'Byt här till röd linje, bussar och båt.'];
  const e = document.createElement('div'); e.id = 'utrop'; e.setAttribute('role', 'status'); document.getElementById('hud').append(e);
  let nu = null, t = 0, vanta = 0, lugn = 0, sist = null; const fil = {};
  const hinder = () => { const m = document.getElementById('msg'); return !!m.textContent && !m.classList.contains('replik') || document.getElementById('plats').classList.contains('pa') || document.getElementById('hud').classList.contains('talk'); };
  const visa = q => { e.textContent = ''; if (q) { const b = document.createElement('b'), s = document.createElement('span'); b.textContent = q.rad; e.append(b); if (q.mer) { s.textContent = q.mer; e.append(s); } } e.classList.toggle('pa', !!q); };
  function rop(id, rad, mer, tid = 4.6) { nu = { id, rad, mer }; t = tid; vanta = 5; visa(null); if (INSPELAT[id] && ac) { if (BUF['u_' + id]) clip('u_' + id, paBus, 'pa', .95, 1, 0, 1.2); else if (!fil[id]) { fil[id] = 1; fetch(INSPELAT[id]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => ac.decodeAudioData(b, q => { BUF['u_' + id] = q; })).catch(() => {}); } } return !!(INSPELAT[id] && BUF['u_' + id]); }
  return {
    INSPELAT,
    nasta(j) { return rop('nasta' + j, 'Nästa ' + NAMES[j], BYTE[j], 5.4); },
    dorrar() { return rop('dorrar', 'Se upp för dörrarna', 'Dörrarna stängs', 2.4); },
    tag(q) { // ett tåg kommer in där du står
      if (lugn > 0 || Math.abs(P.y) > 1 || P.tr) return; const i = at_(P.x), sp = q.z < 0 ? 1 : 2, slut = q.dir > 0 && i === 5 || q.dir < 0 && i === 0; if (Math.abs(q.x - P.x) > 190) return; lugn = 38; if (ac) { HOG.forEach((p, n) => p.setPosition(Math.round(P.x / 16) * 16 + (n ? 5 : -5), 3.6, 0)); clip('jingel', paBus, 'jingel', .34); }
      if (slut) rop('vander', 'Tåget på spår ' + sp + ' vänder här', 'Gå inte ombord'); else rop('spar' + sp, 'Spår ' + sp + '. Tåg mot ' + (q.dir > 0 ? 'Slussen' : 'Odenplan'), 'Stå bakom linjen'); },
    steg(dt) { lugn -= dt; if (state !== 'play') { if (nu) { nu = null; visa(null); } return; } if (!nu) return; const h = hinder(); if (h) { if ((vanta -= dt) < 0) { nu = null; } if (sist) visa(sist = null); return; } if (sist !== nu) visa(sist = nu); if ((t -= dt) < 0) { nu = null; visa(sist = null); } },
    nolla() { nu = sist = null; lugn = 8; visa(null); }, get nu() { return nu; }, get syns() { return !!sist; }
  };
})();
globalThis.UTROP_ = UTROP;
