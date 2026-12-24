// Tjafset: kontrollanterna hinner ikapp dig på tåget. Håll dem upptagna tills dörrarna öppnas, sen kliver vakten de ringt på tåget.
const TJ = [ // fråga, bra svar (drar ut på tiden), halvdant, dåligt
  ['Biljetten, tack.', 'Visst, den ska ligga i appen. Vänta lite.', 'Vilken biljett?', 'Jag har ingen.'],
  ['Går det trögt med appen?', 'Den uppdaterar sig. 62 procent nu.', 'Lite, ja.', 'Jag har ingen app.'],
  ['Då tar vi ditt namn.', 'Gärna. Det är långt och stavas konstigt.', 'Varför det?', 'Det har ni inte med att göra!'],
  ['Har du legitimation?', 'Längst ner i ryggsäcken. Jag packar upp.', 'Den ligger hemma.', 'Nej, och nu går jag.'],
  ['Var klev du på?', 'Där hissen luktade konstigt. Var var det nu?', 'Minns inte.', 'Jag hoppade över spärren på Odenplan.'],
  ['Boten är 1 850 kronor.', 'Kan du visa exakt hur ni räknar ut det?', 'Det var dyrt.', 'Den tänker jag aldrig betala.'],
  ['Försöker du dra ut på tiden?', 'Jag? Jag vill bara att allt blir rätt.', 'Kanske lite.', 'Ja, till nästa station.'],
  ['Har du ett kvitto, då?', 'Ja, i en av mina elva fickor.', 'Det slängde jag.', 'Lägg av med ert tjat!'],
  ['Stå still, tack.', 'Absolut. Är det bra här, eller lite åt vänster?', 'Tåget gungar.', 'Jag springer snart.'],
  ['Vi har ringt en vakt.', 'Bra, vakten kanske kan hjälpa mig med appen.', 'Måste ni?', 'Jag hinner sticka ändå.'],
  ['Min kollega skriver ner det här.', 'Blev det rätt stavat? Läs upp från början.', 'Okej.', 'Skriv vad ni vill, det är påhittat.'],
  ['Månadskortet kostar 1 060 kronor.', 'I november kostade det 530. Kan ni förklara skillnaden?', 'Det var billigare före valet.', 'Då plankar jag.'],
  ['Halva priset är slut nu.', 'Var kan jag klaga? Jag vill skriva ett långt brev.', 'Typiskt.', 'Valfläsket är väl uppätet då.'],
  ['Din telefon är ju avstängd.', 'Den startar nu. Titta, den lyser snart.', 'Batteriet dog.', 'Ja, jag lurade er.'],
];
const SAID = [['Okej, vi väntar.', 'Jaha. Ta den tid du behöver.', 'Hm. Låt gå.'], ['Jaså.', 'Det var inget bra svar.', 'Mm.'], ['Nu räcker det snart!', 'Vad sa du?', 'Akta dig nu.']];
const TURNS = 7; // sekunder på sig att svara
let tj = null;
const canArgue = g => P.tr && g.tr === P.tr && !g.boss && !g.fed && !tj;
// Sekunder tills dörrarna öppnas på nästa station
function toDoors(r) { const t = (((clock + r.off) % PERIOD) + PERIOD) % PERIOD; let i = 0; segs.forEach((q, k) => { if (q.t <= t) i = k; }); const g = segs[i]; let left = g.t + g.dw + g.run - t; i = (i + 1) % segs.length; while (segs[i].ox === undefined) { left += segs[i].dw + segs[i].run; i = (i + 1) % segs.length; } return left + 1.6; }
const nextStop = r => { const t = clock + toDoors(r) - 1.5 + r.off, k = ((t % PERIOD) + PERIOD) % PERIOD; let g = segs[0]; for (const q of segs) if (q.t <= k + .1) g = q; return Math.max(0, ST.indexOf(g.ox)); };
function startArgue(g) {
  const crew = guards.filter(q => q.tr === P.tr && !q.boss && Math.abs(q.lx - P.lx) < 9), side = Math.sign(g.lx - P.lx) || 1; if (boss.tr === P.tr) bossGone();
  const deck = TJ.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); deck.splice(deck.indexOf(TJ[0]), 1); deck.unshift(TJ[0]);
  tj = { g, crew, side, deck, n: 0, mood: P.mood || 100, t: 0, wait: 0, called: !!P.mood }; callBoss(g); for (const q of crew) { q.mode = 'argue'; q.see = 0; q.lost = 0; }
  joy.x = joy.y = 0; P.sp = 0; $('hud').classList.add('talk'); $('tj').hidden = false; $('tv').textContent = ''; ask();
}
function ask() { const q = tj.deck[tj.n++ % tj.deck.length]; tj.t = TURNS; tj.wait = 0; tj.map = [1, 2, 3].map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(k => k[1]); $('tq').textContent = q[0]; tj.map.forEach((k, i) => { const b = $('t' + i); b.lastChild.textContent = q[k]; b.className = ''; b.disabled = false; }); }
function answer(i) {
  if (!tj || tj.wait > 0) return; const k = i < 0 ? 2 : tj.map[i] - 1; tj.mood = Math.min(100, tj.mood + [19, 1, -18][k]); if (!tj.called) { tj.called = true; const j = nextStop(P.tr); $('tv').textContent = 'Du vägrar betala. De har ringt en vakt som kliver på vid ' + NAMES[j] + '.'; }
  $('tq').textContent = i < 0 ? 'Hallå? Svara när vi pratar med dig.' : SAID[k][Math.floor(Math.random() * 3)]; for (let j = 0; j < 3; j++) { $('t' + j).disabled = true; $('t' + j).className = j === i ? ['good', 'meh', 'bad'][k] : ''; } tj.wait = 1.3;
  if (ac) tone(fBus, 'triangle', [880, 520, 220][k], ac.currentTime, .16, .2);
}
// Du får gå därifrån: de följer efter och frågar igen, men får inte hålla dig utan vakt
function walkAway() { if (!tj) return; P.mood = Math.max(12, tj.mood - 12); for (const q of tj.crew) Object.assign(q, { mode: 'follow', cool: 6, asked: true, runT: 0, lost: 0, lz: 0, near: true }); closeArgue(); say('Du går därifrån. Utan vakt får de inte hålla kvar dig.', 3); }
function closeArgue() { tj = null; $('tj').hidden = true; $('hud').classList.remove('talk'); }
// Vakten står vid dörren bredvid din när tåget rullar in och kliver på när den öppnas
function postBoss(r, ox) { const angry = call && call.angry, away = call ? call.side : 1;
  const sd = Math.sign(r.z), D = DOORS.slice().sort((a, b) => Math.abs(a - P.lx) - Math.abs(b - P.lx)), mine = D[0], side = ox === GS || ox === END ? -1 : Math.abs(mine) > 25 ? Math.sign(mine) : -away; // aldrig mellan dig och den långa vägen ut
  const lx = (angry ? D.find(d => Math.abs(d - mine) > 5 && Math.abs(d - mine) < 8 && Math.sign(d - mine) !== side) : undefined) ?? D.find(d => Math.abs(d - mine) > 5 && Math.sign(d - mine) === side) ?? D.find(d => Math.abs(d - mine) > 12), x = ox + lx, z = sd * (3.6 - indrag(ox));
  for (const q of guards) if (!q.tr && !q.boss && q.ox === ox && Math.abs(q.y) < .5 && q.mode !== 'chase') q.mode = 'gone'; // vakten har tagit över stationen
  Object.assign(boss, boss.start, { x, z, y: 0, ox, path: round(ox, z > 0 ? 1 : 0), i: 0, mode: 'post', tr: null, lost: 0, see: 0, wait: 0, react: 0, out: false, off: 0, face: sd < 0 ? 0 : Math.PI, want: undefined, side: 0 }); bossLeft = 60; bossN++;
}
function stepArgue(dt) {
  if (!tj) return; const r = P.tr; if (!r) return closeArgue();
  tj.crew.forEach((q, i) => { const to = Math.max(-INNE, Math.min(INNE, P.lx + tj.side * (1.15 + i * .75))), m = to - q.lx; if (Math.abs(m) > .03) { q.lx += Math.sign(m) * Math.min(Math.abs(m), dt * 2.4); q.walk += dt * 3; } q.lz = i % 2 ? .3 : -.12; q.want = Math.atan2(-(P.lx - q.lx), -(P.lz - q.lz)); });
  if (Math.abs(P.lx) > 45 && !r.stop) { P.lx -= Math.sign(P.lx) * dt * 1.4; P.lz *= .95; P.x = r.x + P.lx; P.walk += dt * 2.7; P.sp = 1.4; } // de leder dig in från tågets ände
  const a = tj.side > 0 ? -Math.PI / 2 : Math.PI / 2; P.face = a; if (P.look <= 0) P.yaw += wrap(a - .28 * tj.side - P.yaw) * Math.min(1, dt * 4);
  if (P.look <= 0) P.pitch += (-.4 - P.pitch) * Math.min(1, dt * 3);
  tj.mood -= dt * 4; if (tj.wait > 0) { if ((tj.wait -= dt) <= 0) ask(); } else if ((tj.t -= dt) <= 0) answer(-1);
  const left = toDoors(r), next = r.stop && call && r.stop !== call.from;
  $('tm').style.width = Math.max(0, tj.mood) + '%'; $('tm').className = tj.mood < 30 ? 'low' : ''; $('tt').style.width = (tj.wait > 0 ? 0 : tj.t / TURNS * 100) + '%'; set('td', next || left < 1 ? 'Dörrarna öppnas nu' : 'Dörrarna öppnas om ' + Math.ceil(left) + ' s');
  if (tj.mood <= 0) { P.mood = 0; if (call) call.angry = true; for (const q of tj.crew) Object.assign(q, { mode: 'follow', cool: 999, asked: true, runT: 0, lost: 0, lz: 0, near: true }); closeArgue(); say('De har tröttnat. Nu väntar de på vakten, som ställer sig på din väg ut.', 4); }
}
document.getElementById('pay').onclick = () => { if (tj) { const g = tj.g; closeArgue(); finish(false, g, 'paid'); } };
document.getElementById('gow').onclick = () => walkAway();
[0, 1, 2].forEach(i => { document.getElementById('t' + i).onclick = () => answer(i); });
addEventListener('keydown', e => { if (tj && state === 'play' && !e.repeat && (e.key === '5' || /^(Key[WASD]|Arrow)/.test(e.code))) return walkAway(); const i = ['1', '2', '3'].indexOf(e.key); if (tj && state === 'play' && e.key === '4') document.getElementById('pay').click(); else if (tj && state === 'play' && i >= 0 && !e.repeat) answer(i); });
