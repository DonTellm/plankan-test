// Gör testversionen till en app på telefonens hemskärm. Spelets egna filer är desamma, utom en rad i world.js som håller reda på byggdatan.
{
  const mobil = matchMedia('(pointer:coarse)').matches, app = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone || !!window.NATIV;
  if (mobil) {
    // Källorna byter plats med texten, så att inget behöver scrollas
    const kb = document.createElement('button'), st = document.getElementById('start'); kb.id = 'kallor'; kb.type = 'button'; kb.textContent = 'Källor'; kb.onclick = () => { kb.textContent = st.classList.toggle('kallor') ? 'Om spelet' : 'Källor'; }; st.append(kb);
    if (!app) { const p = document.createElement('p'); p.id = 'hem'; p.textContent = /iPhone|iPad/.test(navigator.userAgent) ? 'Som app: tryck på Dela och välj Lägg till på hemskärmen.' : 'Som app: öppna webbläsarens meny och välj Installera app eller Lägg till på startskärmen.'; document.getElementById('tk').after(p); }
    // Android: helskärm när spelet startar. Telefonen får hållas hur som helst.
    for (const b of ['go', 'again']) document.getElementById(b).addEventListener('click', async () => { try { if (!app && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {} lasvakt(); });
    // Skärmen släcks inte mitt i en låt
    let vakt = null; const lasvakt = async () => { try { vakt = await navigator.wakeLock.request('screen'); } catch (e) {} };
    // iPhone: ljudet hörs även när telefonen står på ljudlöst, och kommer tillbaka efter ett samtal eller appbyte
    try { navigator.audioSession.type = 'playback'; } catch (e) {}
    const ljud = () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); };
    addEventListener('pointerdown', ljud, true); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ac) ac.suspend().catch(() => {}); } else { ljud(); if (state === 'play') lasvakt(); } });
  }
  // På telefon ligger de ritade bilderna bara i grafikminnet. Avgångstavlorna och skärmen i tåget ritas om hela tiden och behåller sina.
  const slapp = () => {
    if (!TYP.klar || !OMSL.complete) return setTimeout(slapp, 500);
    const kvar = new Set([SKT, ...boards.map(b => b.t)]), alla = new Set(), se = m => { for (const k in m) if (m[k] && m[k].isTexture) alla.add(m[k]); };
    scene.traverse(o => [].concat(o.material || []).forEach(se)); Object.values(M).forEach(m => m && se(m));
    const duk = [...alla].filter(t => t.image instanceof HTMLCanvasElement && !kvar.has(t)); let i = 0;
    const steg = () => { const t0 = performance.now(); while (i < duk.length && performance.now() - t0 < 6) ren.initTexture(duk[i++]); if (i < duk.length) return setTimeout(steg, 16); for (const t of duk) t.image.width = t.image.height = 0; };
    steg();
  };
  // Byggdatan för stationerna tog nästan 1 GB och behövs inte när allt är byggt
  { const t = setInterval(() => { if (document.getElementById('go').disabled) return; clearInterval(t); if (window.LJUDET) LJUDET(); for (const b of Batch.alla) b.m.clear(); Batch.alla.length = 0; if (mobil) setTimeout(slapp, 800); }, 300); }
  // Ljuden hämtas så fort stationen är byggd, så att startknappen inte behöver vänta på dem
  if (typeof VOICE === 'undefined') window.LJUDET = () => { let n = 0; for (const f of ['voices.js', 'applad.js', 'foley.js', 'ljud2.js', 'publikljud.js']) { const s = document.createElement('script'); s.src = f; s.async = false; s.onload = () => { if (++n) avkoda(); }; document.body.append(s); } };
  // Filerna sparas en stund efter att spelet har laddats, så att appen startar snabbt och fungerar utan nät men inte stör starten
  if (!window.NATIV && 'serviceWorker' in navigator) { const t = setInterval(() => { if (document.getElementById('go').disabled) return; clearInterval(t); setTimeout(() => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { if (window.LADTID < 15) setTimeout(() => r.active.postMessage('spara'), 45000); }).catch(() => {}), 15000); }, 1000); }
}
