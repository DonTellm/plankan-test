// Texterna på skärmen: små, lugna och högst upp. Tre varianter att välja mellan på startsidan (1 Kapsel, 2 Ren, 3 Kort)
{
  const R = document.documentElement, NAMN = ['Kapsel', 'Ren', 'Kort'], fjader = 'cubic-bezier(.34,1.5,.5,1)', css = document.createElement('style');
  // Ingen suddig bakgrund bakom rutorna: den hade kostat fart i varje bild
  css.textContent = `
html{--fn:ui-rounded,"SF Pro Rounded",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
#hud,#hud button,#hud b{font-family:var(--fn)!important;-webkit-font-smoothing:antialiased}
#hud{text-shadow:0 1px 6px #0007,0 0 1px #0006}
#top{left:16px!important;top:10px!important;padding:0!important;width:max-content!important;max-width:calc(100% - 120px);max-height:none!important}
#goal{font:600 13px/20px var(--fn)!important;letter-spacing:-.005em;min-height:20px!important}#top.mini{max-height:22px!important}
#line{display:none!important}#top,#top.mini{opacity:1}#top.bort{opacity:0}
#cash{font:700 16px/20px var(--fn)!important;top:10px!important;right:18px!important;letter-spacing:-.01em}
#plats{top:50px!important;bottom:auto!important;left:50%!important;align-items:center;gap:1px;max-width:86%;transform:translate(-50%,-14px) scale(.92)!important;transition:opacity .22s,transform .45s ${fjader}!important}
#plats.pa{transform:translate(-50%,0) scale(1)!important}
#pn{font:700 19px/1.2 var(--fn)!important;letter-spacing:-.015em;white-space:nowrap}#pl{font:600 13px/1.25 var(--fn)!important;white-space:nowrap}
#msg{gap:0!important}#msg:not(.replik){top:50px!important;bottom:auto!important;width:max-content!important;max-width:min(270px,82%)!important}
body:has(#plats.pa) #msg:not(.replik){top:114px!important}
#msg .sagt,#msg.hot .sagt{font:600 15px/1.3 var(--fn)!important;letter-spacing:-.01em;color:inherit}
#msg.replik{bottom:15%!important;width:max-content!important;max-width:min(330px,84%)!important}#msg.replik .vem{font:700 12px/1.3 var(--fn)!important}#msg.replik .sagt{font:600 16px/1.32 var(--fn)!important}#msg.replik .kalla{font:500 11px/1.4 var(--fn)!important}
#msg:not(:empty){animation:tin .42s ${fjader}}#msg>span{animation:none!important}@keyframes tin{from{opacity:0;transform:translateX(-50%) translateY(-8px) scale(.94)}}
#act{font:600 15px/1 var(--fn)!important;background:#fff!important;color:#111!important;text-shadow:none!important;border-radius:99px!important;padding:0 18px!important;min-height:44px!important;box-shadow:0 3px 14px #0005}#act:active{transform:scale(.96)}
#prat p{font:600 13px/1.25 var(--fn)!important;max-width:180px!important}#sprint{font:600 12px/1 var(--fn)!important}
#tj{border-radius:26px!important;background:#0b0d10ea!important;padding:16px 16px 14px!important;bottom:14px!important}#tq{font:700 18px/1.28 var(--fn)!important;letter-spacing:-.01em;margin:10px 0 8px!important}#th,#tf{font:600 12px/1.35 var(--fn)!important}
#tj button{font:600 15px/1.3 var(--fn)!important;border-radius:16px!important;min-height:46px;margin-top:7px!important;padding:8px 14px!important}#tf button{min-height:40px!important;border-radius:99px!important;border-width:1px!important;font-size:13px!important}
/* 1 Kapsel: små mörka rundade rutor som fjädrar fram */
html[data-text="1"] #plats,html[data-text="1"] #msg:not(:empty){background:#0b0d10d9;color:#fff;border-radius:22px!important;padding:9px 18px!important;text-shadow:none}
html[data-text="1"] #top,html[data-text="1"] #cash{background:#0b0d10b3;border-radius:99px!important;padding:4px 12px!important;text-shadow:none}html[data-text="1"] #pl{color:#7ee08d}html[data-text="1"] #msg.hot{background:#e5382c!important}html[data-text="1"] #msg.replik .vem{color:#ffd257}
/* 2 Ren: bara text, inga rutor */
html[data-text="2"] #plats,html[data-text="2"] #msg{background:none;padding:0!important;text-shadow:0 1px 2px #000c,0 0 14px #000b}
html[data-text="2"] #hud{text-shadow:0 1px 2px #000c,0 0 12px #000b}html[data-text="2"] #pn{font-size:22px!important}html[data-text="2"] #pl{color:#a4f0b0}html[data-text="2"] #msg .sagt{font-size:16px!important}html[data-text="2"] #msg.hot .sagt{color:#ff8a7c!important}html[data-text="2"] #msg.replik .vem{color:#ffe08a}
/* 3 Kort: ljusa kort med en färgad prick, som en notis i telefonen */
html[data-text="3"] #plats,html[data-text="3"] #msg:not(:empty){background:#fbfbfdf2;color:#15171a;border-radius:18px!important;text-shadow:none;box-shadow:0 6px 22px #0004;align-items:flex-start!important;text-align:left!important;padding:9px 18px 9px 36px!important}
html[data-text="3"] #top,html[data-text="3"] #cash{background:#fbfbfde6;color:#15171a;border-radius:99px!important;padding:4px 12px!important;text-shadow:none}html[data-text="3"] #plats::before,html[data-text="3"] #msg:not(:empty)::before{content:"";position:absolute;left:14px;top:15px;width:11px;height:11px;border-radius:50%;background:#2fa84a}
html[data-text="3"] #pl{color:#23853a}html[data-text="3"] #msg:not(.replik):not(.hot)::before{background:#0a84ff}html[data-text="3"] #msg.hot::before{background:#ff3b30!important;animation:puls .7s ease-in-out infinite alternate}@keyframes puls{to{transform:scale(1.35)}}
html[data-text="3"] #msg.replik::before{background:#ff9f0a!important}html[data-text="3"] #msg.replik .vem{color:#6b6f76}
#stil{order:2;display:flex;flex-direction:column;gap:7px;width:100%;max-width:360px;margin:14px 0 0;font:600 13px/1.2 var(--fn)}#stil div{display:flex;background:#ffffff1f;border-radius:12px;padding:3px}
#stil button{flex:1;all:unset;box-sizing:border-box;flex:1;text-align:center;font:600 14px/38px var(--fn);color:#fff;border-radius:10px;cursor:pointer}#stil button[aria-pressed=true]{background:#fff;color:#111}#stil button:focus-visible{outline:2px solid #fff}
@media(max-height:500px){#stil{display:none}}html[data-text] #cash.pop{animation:kling .5s ${fjader}}@keyframes kling{40%{transform:scale(1.18)}}
@media(prefers-reduced-motion:reduce){#msg:not(:empty),#msg.hot::before{animation:none!important}#plats{transition:opacity .2s!important}}`;
  document.head.append(css);
  const ruta = document.createElement('div'); ruta.id = 'stil'; ruta.innerHTML = '<span>Prova texterna i spelet</span><div role="group" aria-label="Textstil"></div>';
  const valj = n => { R.dataset.text = n; try { localStorage.setItem('plankaren-text', n); } catch (e) {} [...ruta.lastChild.children].forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === n)); };
  NAMN.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => valj(i + 1); ruta.lastChild.append(b); }); document.getElementById('go').after(ruta);
  let n = 0; try { n = +localStorage.getItem('plankaren-text'); } catch (e) {} n = +new URLSearchParams(location.search).get('text') || n; valj(n >= 1 && n <= 3 ? n : 1);
}
