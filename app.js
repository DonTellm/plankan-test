// Gör testversionen till en app på telefonens hemskärm. Spelets egna filer är desamma, utom en rad i world.js som håller reda på byggdatan.
{
  const mobil = matchMedia('(pointer:coarse)').matches, app = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone || !!window.NATIV;
  const css = document.createElement('style'); css.textContent = 'html,body{overscroll-behavior:none;-webkit-text-size-adjust:100%}canvas,#hud,#hud *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}canvas{touch-action:none}#vrid{position:fixed;inset:0;z-index:200;background:#070a0c;color:#fff;display:none;place-content:center;justify-items:center;gap:18px;text-align:center;padding:24px;font:600 24px/1.3 "Barlow Condensed",Arial}#vrid i{width:54px;height:92px;border:4px solid #fff;border-radius:12px;animation:vrid 2.2s ease-in-out infinite}@keyframes vrid{0%,25%{transform:none}60%,100%{transform:rotate(-90deg)}}@media(prefers-reduced-motion:reduce){#vrid i{animation:none;transform:rotate(-90deg)}}#hem{margin:14px 0 0;font-size:15px}@media(pointer:coarse) and (max-height:500px){#start,#end{padding-left:max(22px,env(safe-area-inset-left))!important;justify-content:flex-start!important}#start h1{order:-3;font-size:44px;margin-bottom:12px}#start #go{order:-2;margin:0 0 6px}#start #tk,#start #hem{order:-1;margin:4px 0 0;line-height:1.5}#start #hem{margin-bottom:16px}}'; document.head.append(css);
  if (mobil) {
    const v = document.createElement('div'); v.id = 'vrid'; v.innerHTML = '<i></i><span>Vrid telefonen för att spela</span>'; document.body.append(v);
    // Stående telefon pausar spelet. Startsidan går att läsa åt båda hållen.
    const staende = () => state === 'play' && innerHeight > innerWidth, s0 = step, v0 = view; step = dt => { if (!staende()) s0(dt); }; view = dt => { v0(staende() ? .001 : dt); };
    setInterval(() => { v.style.display = staende() ? 'grid' : 'none'; }, 200);
    if (!app) { const p = document.createElement('p'); p.id = 'hem'; p.textContent = /iPhone|iPad/.test(navigator.userAgent) ? 'Som app: tryck på Dela och välj Lägg till på hemskärmen.' : 'Som app: öppna webbläsarens meny och välj Installera app eller Lägg till på startskärmen.'; document.getElementById('tk').after(p); }
    // Android: helskärm och liggande när spelet startar
    for (const b of ['go', 'again']) document.getElementById(b).addEventListener('click', async () => { try { if (!app && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) {} lasvakt(); });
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
  { const t = setInterval(() => { if (document.getElementById('go').disabled) return; clearInterval(t); for (const b of Batch.alla) b.m.clear(); Batch.alla.length = 0; if (mobil) setTimeout(slapp, 800); }, 300); }
  // Filerna sparas när spelet har laddats, så att appen startar snabbt och fungerar utan nät
  if (!window.NATIV && 'serviceWorker' in navigator) { const t = setInterval(() => { if (document.getElementById('go').disabled) return; clearInterval(t); navigator.serviceWorker.register('sw.js').catch(() => {}); }, 1000); }
}
