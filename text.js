// Texterna på skärmen: små, lugna och högst upp. Små mörka rundade rutor som fjädrar fram
{
  const R = document.documentElement, fjader = 'cubic-bezier(.34,1.5,.5,1)', css = document.createElement('style');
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
html[data-text] #plats,html[data-text] #msg:not(:empty){background:#0b0d10d9;color:#fff;border-radius:22px!important;padding:9px 18px!important;text-shadow:none}
html[data-text] #top,html[data-text] #cash{background:#0b0d10b3;border-radius:99px!important;padding:4px 12px!important;text-shadow:none}html[data-text] #pl{color:#7ee08d}html[data-text] #msg.hot{background:#e5382c!important}html[data-text] #msg.replik .vem{color:#ffd257}
html[data-text] #cash.pop{animation:kling .5s ${fjader}}@keyframes kling{40%{transform:scale(1.18)}}
@media(prefers-reduced-motion:reduce){#msg:not(:empty){animation:none!important}#plats{transition:opacity .2s!important}}`;
  document.head.append(css);
  R.dataset.text = 'kapsel';
}
