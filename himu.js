// Himu, the guide. He walks in, says one short thing per section, and shows people around if they ask.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth <= 860, $ = s => document.querySelector(s);
  const save = v => { try { localStorage.setItem('ivt_himu', v); } catch {} }, saved = () => { try { return localStorage.getItem('ivt_himu'); } catch {} };
  const box = document.createElement('aside'); box.id = 'himu'; box.className = 'away'; box.setAttribute('aria-label', 'Himu, the guide');
  box.innerHTML = '<div class="bub" hidden><button class="x" type="button" aria-label="Close">×</button><p role="status"></p><div class="opt"></div></div><button class="yeti" type="button" aria-label="Himu, the guide. Open his menu"><span><img alt="" width="2048" height="1014"></span></button><button class="hat" type="button" aria-label="Wake Himu up" title="Wake Himu up" hidden><svg viewBox="0 0 60 52" aria-hidden="true"><circle cx="30" cy="9" r="8" fill="#ff6a62"/><path d="M8 38C8 6 52 6 52 38z" fill="#e5322d"/><path d="M20 34c0-10 2-16 5-20M40 34c0-10-2-16-5-20M30 34V13" stroke="#b81f22" stroke-width="2.4" stroke-linecap="round" fill="none"/><rect x="4" y="33" width="52" height="14" rx="7" fill="#ff5a52"/><path d="M15 36v8M25 36v8M35 36v8M45 36v8" stroke="#c9282a" stroke-width="2.4" stroke-linecap="round"/></svg></button>';
  const bub = box.querySelector('.bub'), line = bub.querySelector('p'), opt = bub.querySelector('.opt'), yeti = box.querySelector('.yeti'), img = box.querySelector('img'), hat = box.querySelector('.hat');
  $('main').after(box);

  // ---- his pictures: one sheet of 8 by 3
  const WALK = [8, 9, 10, 11, 12, 13, 14, 15], TALK = [0, 5, 7, 4, 6, 5, 0, 4, 7, 6, 4, 5];
  let act = 'rest', at = 0, blink = 30, shown = -1, talkEnd = 0;
  const show = n => { if (n !== shown) { shown = n; img.style.transform = `translate(${-(n % 8) * 12.5}%,${-(n >> 3) * 100 / 3}%)`; } };
  const play = a => { act = a; at = 0; };
  function frame() { // about 11 pictures a second
    const night = Sky.night; at++;
    if (act === 'walk') return show(WALK[Math.floor(at * .75) % 8]);
    if (act === 'yawn') { if (at < 5) return show(2); if (at < 22) return show(3); if (at < 27) return show(1); act = 'rest'; }
    if (performance.now() < talkEnd) return show(TALK[(at >> 0) % TALK.length]);
    if (--blink < 0) blink = night ? 16 + Math.random() * 24 : 28 + Math.random() * 34;
    show(night ? (blink < 7 ? 17 : 16) : blink < 2 ? 1 : 0);
  }
  let timer = 0; const run = () => { clearInterval(timer); if (!still && !document.hidden && !box.classList.contains('away')) timer = setInterval(frame, 90); }; document.addEventListener('visibilitychange', run);

  // ---- the bubble
  let shut = 0, menu = false, tour = -1, busy = false;
  function close() { clearTimeout(shut); bub.hidden = true; menu = false; talkEnd = 0; }
  function say(text, buttons = [], stay = 0) {
    clearTimeout(shut); const had = bub.contains(document.activeElement); menu = false; line.textContent = text; opt.replaceChildren(...buttons.map(([label, go, main]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (main) b.className = 'main'; b.addEventListener('click', go); return b; }));
    bub.hidden = false; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); talkEnd = performance.now() + Math.min(3200, 500 + text.length * 45); if (had) (opt.querySelector('.main') || bub.querySelector('.x')).focus({ preventScroll: true });
    if (stay !== Infinity) { const wait = stay || 2600 + text.length * 60, end = () => { if (bub.matches(':hover') || bub.contains(document.activeElement)) shut = setTimeout(end, 1500); else close(); }; shut = setTimeout(end, wait); }
  }
  const goTo = (s, block = 'start') => $(s).scrollIntoView({ block, behavior: still ? 'auto' : 'smooth' });

  // ---- what he says, once for each part of the page
  const SAID = new Set(), PART = [['.lingo', 'Hey, I live in this one!'], ['.lion', 'The lion is still learning. Got an idea for him?'], ['#ideas', 'Tell us anything. I’ll carry it to the post box.'], ['#creations', 'These are the things we made.'], ['.team', 'These are my humans. Be nice to them!'], ['#about', 'Four friends, four threads. That’s the whole team!'], ['#studio', 'This is how an idea becomes an app.']], TEXT = Object.fromEntries(PART);
  const where = () => { const y = innerHeight * .55; for (const [s] of PART) { const r = $(s).getBoundingClientRect(); if (r.top < y && r.bottom > y) return s; } return scrollY < innerHeight * .4 ? 'top' : ''; };
  let was = '', since = 0, topAt = 0;
  function look() {
    lift(); if (busy || tour >= 0 || box.classList.contains('away') || !hat.hidden) return; const s = where(); if (s !== was) { was = s; since = 0; return; } since++;
    if (menu || since < 1 || box.classList.contains('duck')) return;
    if (s === 'top') { if (SAID.has('hi') && !SAID.has('sun') && bub.hidden && ++topAt > 4) { SAID.add('sun'); say(Sky.night ? 'Psst, press the moon.' : 'Psst, press the sun.'); } return; }
    if (s && !SAID.has(s) && (bub.hidden || since > 1)) { SAID.add(s); say(TEXT[s], s === '.lion' ? [['I have one!', () => { $('.lion .go').click(); close(); }, 1]] : []); }
  }
  // on wide screens he stands on top of the footer, so the buttons there stay free
  const foot = $('footer'); function lift() { box.style.setProperty('--up', small() ? 0 : Math.max(0, innerHeight - foot.getBoundingClientRect().top)); }
  addEventListener('scroll', lift, { passive: true }); addEventListener('resize', lift);

  // ---- the tour
  const STOP = [['#studio'], ['#about'], ['.team', 'center'], ['#creations'], ['.lingo', 'center'], ['.lion', 'center'], ['#ideas']];
  function step(i) {
    if (i >= STOP.length) { tour = -1; close(); return; }
    tour = i; const [s, b] = STOP[i], last = i === STOP.length - 1; SAID.add(s); goTo(s, small() ? 'start' : b); say(TEXT[s], last ? [['Done', () => { stop(); }, 1]] : [['Next', () => step(i + 1), 1], ['Stop', stop]], Infinity);
  }
  function stop() { tour = -1; close(); was = where(); }
  function open() {
    tour = -1; say('What would you like to do?', [['Show me around', () => step(0), 1], ['See our creations', () => { SAID.add('#creations'); goTo('#creations'); say(TEXT['#creations']); }], ['I have an idea', () => { SAID.add('#ideas'); goTo('#ideas'); say(TEXT['#ideas']); }], ['Go to sleep', sleep]], Infinity); menu = true;
  }
  yeti.addEventListener('click', () => { if (busy) return; if (menu) close(); else open(); });
  bub.querySelector('.x').addEventListener('click', () => { const back = document.activeElement; tour = -1; close(); if (back === bub.querySelector('.x')) yeti.focus({ preventScroll: true }); }); box.addEventListener('keydown', e => { if (e.key === 'Escape' && !bub.hidden) { tour = -1; close(); yeti.focus({ preventScroll: true }); } });

  // ---- walking in, and going to sleep
  function come(then) { busy = true; hat.hidden = true; yeti.hidden = false; void box.offsetWidth; box.classList.remove('away', 'leave'); play('walk'); run(); setTimeout(() => { busy = false; play('rest'); then(); }, still ? 0 : 1900); }
  function sleep() { save('asleep'); tour = -1; busy = true; say('Good night! Tap my hat if you need me.', [], Infinity); play('yawn'); setTimeout(() => { close(); play('walk'); box.classList.add('away', 'leave'); setTimeout(() => { clearInterval(timer); yeti.hidden = true; hat.hidden = false; busy = false; hat.focus({ preventScroll: true }); }, still ? 0 : 1900); }, still ? 1500 : 2700); }
  hat.addEventListener('click', () => { save('awake'); come(() => { say('I’m up, I’m up! What did I miss?'); yeti.focus({ preventScroll: true }); }); });
  const hello = () => { SAID.add('hi'); say('Hi, I’m Himu! Want me to show you around?', [['Yes please', () => step(0), 1], ['Not now', close]], 9000); };

  // ---- night, a sent idea, and typing on a phone
  let dark = Sky.night; Sky.on(() => { if (dark === Sky.night) return; dark = Sky.night; SAID.add('sun'); if (busy || tour >= 0 || !hat.hidden || box.classList.contains('away')) return; setTimeout(() => { if (busy || tour >= 0 || menu) return; if (dark) { play('yawn'); say('Look at that moon. I’m a bit sleepy now…'); talkEnd = 0; } else say('Good morning!'); }, 1500); });
  document.addEventListener('idea-sent', () => { box.classList.remove('duck'); if (busy || box.classList.contains('away')) return; SAID.add('#ideas'); tour = -1; say('Got it! Off to the post box!'); yeti.classList.remove('joy'); void yeti.offsetWidth; yeti.classList.add('joy'); });
  const form = $('#form'); form.addEventListener('focusin', () => { if (small()) { close(); tour = -1; box.classList.add('duck'); } }); form.addEventListener('focusout', () => setTimeout(() => { if (!form.contains(document.activeElement)) box.classList.remove('duck'); }, 200));

  const begin = () => { img.src = 'assets/himu.webp'; img.decode().catch(() => 0).then(() => { show(0); setInterval(look, 600); lift(); if (saved() === 'asleep') { yeti.hidden = true; hat.hidden = false; return; } setTimeout(() => come(() => { if (where() === 'top') hello(); else SAID.add('hi'); }), 2600); }); };
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
})();
