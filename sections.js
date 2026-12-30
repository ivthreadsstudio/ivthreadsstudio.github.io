// The parts below the village: what each thread does, and the letter box.
(() => {
  const { man, stride, box, path, sign, JOB, C, INK, FILL, NAVY, S, still, mix, clamp } = Village, HAT = { growth: C.purple, trust: C.green, support: C.pink, care: C.yellow };
  const small = () => innerWidth <= 860, dpr = Math.min(devicePixelRatio || 1, 2);
  // runs draw(seconds) only while the element is on the screen
  function loop(el, draw) {
    let on = false, t = still ? 3 : 0, last = 0; if (still) { Sky.on(() => draw(t)); return draw(t); }
    const tick = now => { if (!on) return; t += Math.min(.05, (now - (last || now)) / 1000); last = now; draw(t); requestAnimationFrame(tick); };
    new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; last = 0; requestAnimationFrame(tick); } on = v; }, { threshold: .1 }).observe(el);
  }
  const fit = (cv, w, h) => { cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; };

  // ---- about the studio: an idea, building it, and listening
  const studio = document.getElementById('studio'), PIC = [...studio.querySelectorAll('canvas')].map(c => { c.width = 180 * 2; c.height = 160 * 2; return c.getContext('2d'); });
  const readers = (g, t) => { man(g, 0, 0, .8, { hat: C.green, hands: [[24, -60], [18, -54]], look: .15 }); man(g, 72, 0, .8, { dir: -1, hat: C.pink, look: .1 + Math.sin(t * 1.7) * .08, hands: [[22, -58], [16, -52]] }); g.lineWidth = 3; box(g, 20, -68, 31, 38, 4, FILL, INK); for (let i = 0; i < 4; i++) box(g, 26, -60 + i * 7, i === 3 ? 10 : 19, 3, 1.5, i ? '#cfd4ec' : C.pink); const v = (t * .35) % 1; g.globalAlpha = Math.sin(v * Math.PI); sign(g, 1, 36 + Math.sin(v * 6) * 5, -86 - v * 26, 9, C.pink); g.globalAlpha = 1; };
  const drawStudio = t => PIC.forEach((g, i) => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 180, 160); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3; path(g, [[8, 156], [172, 156]], '#cfd4ec'); g.translate([34, 36, 54][i], 154); if (i === 2) readers(g, t); else JOB[i ? 'code' : 'idea'](g, t + 1.5); });

  // ---- the reel: four friends, each holding one thread
  const about = document.getElementById('about'), reel = document.getElementById('reel'), [yc, pc] = about.querySelectorAll('canvas'), gy = yc.getContext('2d'), gp = pc.getContext('2d');
  const OUT = { growth: .22, trust: .36, support: .53, care: .69 };
  let Y = [], M = [], w = 0, h = 0, painted = false;
  function layout() {
    w = about.clientWidth; h = about.clientHeight; fit(yc, w, h); fit(pc, w, h); painted = false;
    const o = about.getBoundingClientRect(), r = reel.getBoundingClientRect(), sm = small(), th = sm ? 8 : 11; Y = []; M = [];
    [...about.querySelectorAll('li')].forEach((li, i) => {
      const n = li.dataset.t, b = li.getBoundingClientRect(), lane = 3 - i, x = r.left - o.left + r.width * (sm ? OUT[n] : 1 - OUT[n]), y = r.top - o.top + r.height * .8, foot = r.bottom - o.top, p = [[x, y], [x, y + r.height * .3]];
      if (sm) {
        const X = 24 + lane * 14, B = b.top - o.top + b.height / 2 + 32, s = .62, m = 122, hy = B - 60 * s, q = 18; // the friend stands left of the line
        p.push([X + 6, foot + 32 + lane * 6], [X, foot + 58 + lane * 4], [X, Math.max(foot + 62, hy - q)], [X + q * .35, hy - q * .25], [X + q, hy], [m - 17 * s, hy]);
        M.push({ n, x: m, y: B, s, dir: -1, i });
      } else {
        const X = b.left - o.left + b.width / 2, B = b.top - o.top - 20, s = .98, d = Math.sign(X - x), hx = X - d * 19 * s, hy = B - 66 * s;
        p.push([mix(x, hx, .3), foot + 34], [mix(x, hx, .72), hy - 26], [hx, hy], [hx + d * 5, hy + 20], [hx - d * 1, hy + 40]);
        M.push({ n, x: X, y: B, s, dir: -d, i });
      }
      Y.push(Yarn.yarn(n, [Yarn.smooth(p)], th, i * 130));
    });
  }
  // ---- meet the four: each friend busy with their own thing
  const team = document.querySelector('.team'), mates = [...team.querySelectorAll('canvas')].map(c => c.getContext('2d')), MS = .95, me = o => ({ ink: NAVY, eyes: 1, ...o });
  const MATE = [
    // Tally keeps a calculator, a glass of chiya and a coin in the air
    (g, t) => {
      const T = 2.7, at = i => { const u = ((t / T + i / 3) % 1) * 2, half = u >= 1, v = clamp(((u % 1) - .12) / .88), d = half ? -1 : 1; return [d * mix(-25, 25, v), -56 - Math.sin(v * Math.PI) * 69, v]; };
      const up = k => Math.max(0, Math.sin(t * Math.PI * 2 / T * 3 + k)) * 7; man(g, 90, 0, MS, me({ hat: C.yellow, look: -.1, hands: [[-25, -53 - up(0)], [25, -53 - up(3.1)]] }));
      for (let i = 0; i < 3; i++) { const [x, y, v] = at(i); g.save(); g.translate(90 + x, y - 9); g.lineWidth = 2.6;
        if (i === 0) { g.rotate(Math.sin(v * Math.PI * 2) * .35); box(g, -11, -14, 22, 28, 4, C.purple, NAVY); box(g, -7, -10, 14, 6, 1.5, '#dff7ea'); g.fillStyle = '#fff'; for (let k = 0; k < 6; k++) g.fillRect(-7 + k % 3 * 5.2, 0 + (k / 3 | 0) * 6, 3.6, 3.6); }
        else if (i === 1) { g.beginPath(); g.moveTo(-9, -11); g.lineTo(9, -11); g.lineTo(6.5, 12); g.lineTo(-6.5, 12); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.moveTo(-8.2, -5); g.lineTo(8.2, -5); g.lineTo(6.5, 11); g.lineTo(-6.5, 11); g.closePath(); g.fillStyle = '#c98545'; g.fill(); g.beginPath(); g.moveTo(-9, -11); g.lineTo(9, -11); g.lineTo(6.5, 12); g.lineTo(-6.5, 12); g.closePath(); g.strokeStyle = NAVY; g.stroke(); g.lineWidth = 2; g.strokeStyle = INK; for (const e of [-3, 3]) { g.beginPath(); g.moveTo(e, -15); g.quadraticCurveTo(e + 3 * Math.sin(t * 5), -19, e, -23); g.stroke(); } }
        else { const f = Math.abs(Math.cos(t * 5)) * .85 + .15; g.scale(f, 1); g.beginPath(); g.arc(0, 0, 9.5, 0, 7); g.fillStyle = '#ffcf4d'; g.fill(); g.strokeStyle = NAVY; g.stroke(); g.fillStyle = '#c47f0a'; g.fillRect(-1.6, -4.5, 3.2, 9); }
        g.restore(); }
    },
    // Rosie waters a bud until it turns into a rose
    (g, t) => {
      const u = (t % 7) / 7, S2 = v => { v = clamp(v); return v * v * (3 - 2 * v); }, tilt = S2(u / .1) * (1 - S2((u - .5) / .1)), open = S2((u - .22) / .34) * (1 - S2((u - .92) / .08)), hx = 44 + 32 * MS, hy = -58 * MS;
      const top = -58 - open * 12, sw = Math.sin(t * 1.6) * 2; g.lineWidth = 3.4; g.strokeStyle = C.green; g.beginPath(); g.moveTo(134, -24); g.quadraticCurveTo(130 + sw, -40, 134 + sw, top); g.stroke(); g.fillStyle = C.green; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(133 + d * 8, -38 - (d > 0 ? 5 : 0), 7.5, 3.8, -d * .5, 0, 7); g.fill(); }
      const r = 6 + open * 9; g.save(); g.translate(134 + sw, top - r * .5); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; g.fillStyle = i % 2 ? '#ff6f9d' : '#ff86ad'; g.beginPath(); g.arc(Math.cos(a) * r * .55, Math.sin(a) * r * .5, r * .62, 0, 7); g.fill(); } g.fillStyle = C.pink; g.beginPath(); g.arc(0, 0, r * .6, 0, 7); g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#ffd0df'; g.beginPath(); for (let a = 0; a < 9; a += .4) { const q = r * .055 * a; g[a ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.restore();
      g.lineWidth = 3; g.beginPath(); g.moveTo(119, -24); g.lineTo(149, -24); g.lineTo(144, 0); g.lineTo(124, 0); g.closePath(); g.fillStyle = C.yellow; g.fill(); g.strokeStyle = NAVY; g.stroke();
      man(g, 44, 0, MS, me({ hat: C.pink, look: .12, hands: [[32, -58], [24, -52]] }));
      g.save(); g.translate(hx, hy); g.rotate(tilt * .55); g.lineWidth = 3; g.strokeStyle = NAVY; path(g, [[14, 4], [30, -8]]); box(g, -4, -8, 21, 19, 4, C.purple, NAVY); g.beginPath(); g.arc(-4, 1, 7, 1.6, 4.7); g.stroke(); g.restore();
      if (tilt > .8) { g.fillStyle = '#58b7ff'; for (let i = 0; i < 6; i++) { const v = (t * 1.7 + i / 6) % 1; g.beginPath(); g.arc(hx + 31 + v * 13 + (i % 3 - 1) * 2, hy + 11 + v * v * 21, 2.1, 0, 7); g.fill(); } }
      const h = clamp((u - .56) / .3); if (h > 0 && h < 1) { g.globalAlpha = Math.sin(h * Math.PI); sign(g, 1, 154, top - 16 - h * 24, 8, C.pink); g.globalAlpha = 1; }
    },
    // Little Dino saves up: one coin at a time into the piggy bank
    (g, t) => {
      const T = 2.4, u = (t % T) / T, x = 50, hop = u > .62 ? Math.sin(clamp((u - .62) / .22) * Math.PI) * 7 : 0, reach = u < .34 ? Math.sin(clamp(u / .34) * Math.PI / 2) : 1 - clamp((u - .42) / .3), wag = Math.sin(t * 4) * 4, hand = [mix(18, 33, reach), mix(-46, -76, reach)];
      g.save(); g.translate(x, 0); g.scale(MS, MS); g.lineWidth = 3; g.strokeStyle = NAVY; // tail and hood go behind the stickman
      g.fillStyle = '#ffcf4d'; for (const [a, b] of [[-15, -37], [-24, -26 + wag * .4]]) { g.beginPath(); g.moveTo(a - 5, b + 5); g.lineTo(a - 5, b - 8); g.lineTo(a + 6, b); g.closePath(); g.fill(); }
      g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(-20, -34, -36, -14 + wag); g.quadraticCurveTo(-16, -18, 0, -34); g.closePath(); g.fillStyle = C.green; g.fill(); g.stroke();
      g.fillStyle = '#ffcf4d'; for (const a of [-2.95, -2.4, -1.85]) { const c = Math.cos(a), q = Math.sin(a); g.beginPath(); g.moveTo(c * 16 - q * 7, -88 + q * 16 + c * 7); g.lineTo(c * 28, -88 + q * 28); g.lineTo(c * 16 + q * 7, -88 + q * 16 - c * 7); g.closePath(); g.fill(); g.stroke(); }
      g.beginPath(); g.arc(0, -88, 18.5, 0, 7); g.fillStyle = C.green; g.fill(); g.stroke(); for (const e of [2, 13]) { g.beginPath(); g.arc(e, -106 + (e > 5 ? 3 : 0), 4.6, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = '#1f1b40'; g.beginPath(); g.arc(e + 1.4, -106 + (e > 5 ? 3 : 0), 1.8, 0, 7); g.fill(); } g.restore();
      man(g, x, 0, MS, me({ hands: [hand, [11, -42]] }));
      g.save(); g.translate(124, -hop); g.lineWidth = 3; g.strokeStyle = NAVY; g.fillStyle = '#ff9dbd'; for (const e of [-14, 12]) box(g, e - 4, -11, 9, 11, 2, '#ff9dbd', NAVY); g.beginPath(); g.moveTo(26, -26); g.bezierCurveTo(36, -28, 34, -38, 29, -33); g.stroke(); g.beginPath(); g.ellipse(0, -25, 27, 19, 0, 0, 7); g.fillStyle = '#ff9dbd'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-18, -38); g.lineTo(-19, -51); g.lineTo(-7, -43); g.closePath(); g.fillStyle = '#ff7ba6'; g.fill(); g.stroke(); box(g, -33, -30, 10, 13, 4, '#ff7ba6', NAVY); g.fillStyle = '#1f1b40'; g.beginPath(); g.arc(-15, -29, 2.1, 0, 7); g.fill(); g.lineWidth = 3.6; path(g, [[1, -43.5], [13, -42]], '#1f1b40'); g.restore();
      const sx = x + hand[0] * MS, sy = hand[1] * MS, v = clamp((u - .34) / .28), cx = v > 0 ? mix(x + 33 * MS, 131, v) : sx, cy = v > 0 ? -76 * MS - Math.sin(v * Math.PI) * 26 + v * v * 30 : sy; if (v < 1) { g.lineWidth = 2.4; g.beginPath(); g.arc(cx + 2, cy - 7, 8, 0, 7); g.fillStyle = '#ffcf4d'; g.fill(); g.strokeStyle = NAVY; g.stroke(); g.fillStyle = '#c47f0a'; g.fillRect(cx + .6, cy - 11, 2.8, 8); }
    },
    // Tinker hammers the app flat, and it pops back up as something new
    (g, t) => {
      const T = 2.8, n = Math.floor(t / T), u = (t % T) / T, hit = .3, wind = u < .2 ? clamp(u / .2) : u < hit ? 1 - clamp((u - .2) / (hit - .2)) * 1.0 : 0, down = u < hit ? 0 : u < .52 ? 1 : 0, pop = clamp((u - .52) / .3), y = down ? 0 : pop > 0 && pop < 1 ? Math.sin(pop * Math.PI) * 34 : 0, k = n + (u >= .52 ? 1 : 0), col = [C.pink, C.green, C.yellow, C.purple][k % 4], sy = down ? .22 : pop > 0 && pop < 1 ? 1 + Math.sin(pop * Math.PI) * .18 : 1;
      g.lineWidth = 3; for (const e of [104, 148]) path(g, [[e, -36], [e, 0]], NAVY); box(g, 96, -42, 60, 8, 4, NAVY);
      g.save(); g.translate(126, -43 - y); g.rotate(pop > 0 && pop < 1 ? pop * Math.PI * 2 * (n % 2 ? 1 : -1) * (y > 0 ? 1 : 0) : 0); g.scale(1 + (1 - Math.min(1, sy)) * .35, sy); if (y > 0) g.translate(0, 0); box(g, -16, -32, 32, 32, 8, col); if (!down) sign(g, k % 4, 0, -16, 9, '#fff'); g.restore();
      const a = mix(.95, -.75, wind), hx = mix(28, 10, wind), hy = mix(-62, -92, wind); man(g, 50, 0, MS, me({ hat: C.purple, lean: mix(.12, -.08, wind), hands: [[hx, hy], [hx - 5, hy + 7]] }));
      g.save(); g.translate(50 + hx * MS, hy * MS); g.rotate(a); g.lineWidth = 4; path(g, [[0, 8], [0, -30]], '#b9793f'); box(g, -11, -40, 23, 13, 3, NAVY); g.restore();
      const f = clamp((u - hit) / .14); if (f > 0 && f < 1) { g.lineWidth = 3; g.globalAlpha = 1 - f; for (let i = 0; i < 6; i++) { const q = -Math.PI * (.08 + i * .168), r1 = 24 + f * 9, r2 = r1 + 8; path(g, [[126 + Math.cos(q) * r1, -46 + Math.sin(q) * r1], [126 + Math.cos(q) * r2, -46 + Math.sin(q) * r2]], C.yellow); } g.globalAlpha = 1; }
    }
  ];
  const drawTeam = t => mates.forEach((g, i) => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 180, 160); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3; path(g, [[8, 156], [172, 156]], Sky.n > .5 ? 'rgba(255,255,255,.3)' : 'rgba(43,38,84,.25)'); g.translate(0, 154); MATE[i](g, t + i * .8); });

  function drawAbout(t) {
    if (!painted) { gy.setTransform(1, 0, 0, 1, 0, 0); gy.clearRect(0, 0, yc.width, yc.height); let all = true; for (const y of Y) { const cur = still ? y.len : clamp((t * 1000 - y.wait) * .26, 0, y.len); if (cur < y.len) all = false; Yarn.paint(gy, y, cur, dpr); } painted = all; }
    gp.setTransform(dpr, 0, 0, dpr, 0, 0); gp.clearRect(0, 0, w, h);
    for (const m of M) { const k = Math.sin(t * 1.5 + m.i * 1.7), sm = small(); man(gp, m.x, m.y, m.s, { dir: m.dir, ink: NAVY, eyes: 1, hat: HAT[m.n], lean: -.1 - k * .07, feet: [[-13, 0], [9, 0]], hands: sm ? [[17, -60], [10, -56]] : [[19, -66], [14, -52]] }); }
  }

  // ---- the two apps, with the crew still working on them
  const FLOOR = 46, CREW = {
    // LifeTapestry: one sits on the phone, one polishes it from a ladder, one brings photos for the page
    life(g, t, W, H, [tab, pho], s) {
      const f = H - FLOOR, sl = Math.sin(t * 1.9), wv = Math.sin(t * 4.5), top = pho.y;
      man(g, pho.x + pho.w * .42, top + 41 * s, s, { ink: NAVY, eyes: 1, hat: C.yellow, look: -.05, feet: [[19 + sl * 6, -Math.abs(sl)], [23 - sl * 6, -1]], hands: [[-12, -43], [24 + wv * 5, -92]] });
      // the ladder leans on the side of the phone, and he reaches over to wipe the screen
      const edge = pho.x + pho.w, lh = pho.h * .9, hw = 12 * s, tilt = lh * .1, at = y => edge + 1 + hw + tilt * (1 + y / lh); g.lineWidth = 3; // y runs from 0 down to -lh
      for (const e of [-1, 1]) path(g, [[at(0) + e * hw, f], [at(-lh) + e * hw, f - lh]], '#b98aa0'); for (let y = -12; y > -lh + 6; y -= 15) path(g, [[at(y) - hw, f + y], [at(y) + hw, f + y]]);
      const cy = -lh * (.58 + .1 * Math.sin(t * .5)), rub = Math.sin(t * 5) * 10, px = at(cy) - 3 * s, hx = px - 41 * s, hy = f + cy + (-74 + rub) * s; man(g, px, f + cy, s, { ink: NAVY, dir: -1, hat: C.pink, lean: .3, feet: [[-3, -5], [3, 5]], hands: [[41, -74 + rub], [-6, -46]] }); box(g, hx - 8 * s, hy - 10 * s, 14 * s, 20 * s, 4, '#fff', NAVY);
      for (let i = 0; i < 2; i++) { const v = (t * .7 + i / 2) % 1, z = Math.sin(v * Math.PI) * 6 * s, X = hx - (20 + i * 9) * s, Y0 = f + cy + (-92 + i * 34) * s; g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? z * .3 : z; g.lineTo(X + Math.cos(a) * q, Y0 + Math.sin(a) * q); } g.fill(); } // it shines
      const A = Math.max(24 * s, tab.x - 112 * s), B = tab.x - 26 * s, T = t % 9, there = clamp((T - .5) / 3), back = clamp((T - 5) / 3), x = mix(A, B, there - back), go = (T > .5 && T < 3.5) || (T > 5 && T < 8), has = T < 4.2; // photo runner
      if (B - A > 24) { man(g, x, f, s, { ink: NAVY, dir: T >= 5 && T < 8.4 ? -1 : 1, hat: C.green, feet: go ? stride(t * 6) : undefined, hands: has ? [[20, -62], [14, -54]] : !go ? [[-18, -96], [18, -96]] : undefined }); if (has) { g.save(); g.translate(x + 21 * s, f - 66 * s); g.rotate(-.08); g.lineWidth = 2.4; box(g, -14 * s, -18 * s, 34 * s, 40 * s, 2, '#fff', NAVY); box(g, -9 * s, -13 * s, 24 * s, 22 * s, 1, C.purple); g.fillStyle = C.yellow; g.beginPath(); g.arc(8 * s, -6 * s, 4 * s, 0, 7); g.fill(); g.restore(); } }
      else man(g, tab.x + tab.w * .3, tab.y + 1, s * .9, { ink: NAVY, eyes: 1, hat: C.green, hands: [[-20 - wv * 4, -98], [14, -44]] }); // no room to run: he waves from the top of the tablet
    },
    // Fun Lingo: letters are pulled up by rope, one conducts from the roof, one paints the edge
    lingo(g, t, W, H, [d], s) {
      const f = H - FLOOR, P = 6.5, n = Math.floor(t / P), u = t / P - n, L = ['A', '\u3042', '\uAC00', '\u0905'], cs = [C.pink, C.yellow, C.green, C.purple], q = 34 * Math.max(.8, s), rx = d.x + d.w + 8 + q / 2, up = clamp(u / .62), top = d.y - q - 2, y = mix(f, top + q, up * up * (3 - 2 * up)), gone = clamp((u - .84) / .12);
      const mx = d.x + d.w - 26 * s, pull = Math.sin(t * 5) * (up < 1 ? 7 : 0); g.lineWidth = 2.4; g.globalAlpha = 1 - gone; if (up < 1) path(g, [[mx + 20 * s, d.y - 62 * s], [rx, d.y - 58 * s], [rx, y - q]], '#6d8fb5');
      g.lineWidth = 3; box(g, rx - q / 2, y - q, q, q, 8, cs[n % 4]); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `600 ${q * .62}px Fredoka,"Hiragino Maru Gothic ProN","Apple SD Gothic Neo","Kohinoor Devanagari","Noto Sans JP","Noto Sans KR","Noto Sans Devanagari",sans-serif`; g.fillText(L[n % 4], rx, y - q * .28); g.textAlign = 'left'; g.globalAlpha = 1;
      man(g, mx, d.y, s, { ink: NAVY, eyes: 1, hat: C.pink, lean: up < 1 ? -.2 - pull * .008 : 0, feet: [[-12, 0], [9, 0]], hands: up < 1 ? [[20 + pull * .5, -62 + pull], [13 - pull * .5, -56 - pull]] : [[-20, -97], [20, -97]] });
      const k = Math.sin(t * 2.2), m = Math.sin(t * 2.2 + 1.2); man(g, d.x + d.w * .28, d.y - Math.max(0, k) * 4, s, { ink: NAVY, eyes: 1, hat: C.green, look: k * .08, hands: [[-22, -78 - m * 16], [22, -78 + k * 16]] }); // the conductor
      g.fillStyle = Sky.n > .5 ? '#bdb0ff' : C.purple; for (let i = 0; i < 2; i++) { const v = (t * .3 + i / 2) % 1; g.globalAlpha = Math.sin(v * Math.PI); g.font = `600 ${26 * s}px Fredoka,sans-serif`; g.fillText(i ? '\u266A' : '\u266B', d.x + d.w * .28 + (22 + v * 26) * s, d.y - (96 + v * 44) * s); } g.globalAlpha = 1;
      if (d.x > 60 * s) { const r = Math.sin(t * 2.4) * 15, x = d.x - 30 * s; man(g, x, f, s, { ink: NAVY, hat: C.yellow, hands: [[26, -74 + r], [16, -62 + r * .6]] }); box(g, d.x - 8 * s, f + (-90 + r) * s, 8 * s, 22 * s, 3, C.pink, NAVY); box(g, x - 34 * s, f - 20 * s, 20 * s, 20 * s, 3, C.pink, NAVY); }
      else man(g, d.x + d.w * .55, d.y + 41 * s, s, { ink: NAVY, eyes: 1, hat: C.yellow, feet: [[19 + k * 6, 0], [23 - k * 6, -1]], hands: [[-12, -43], [24 + m * 5, -92]] }); // no room beside it: he sits on top
    },
    // the accountants: one piles up coins, one ticks off a list, one relaxes on the phone
    firm(g, t, W, H, [lap, cell], s) {
      const f = H - FLOOR, N = 6, P = 1.5, T = t % (N * P + 3), n = Math.min(N, Math.floor(T / P)), u = T < N * P ? T / P - n : 0, fade = 1 - clamp((T - N * P - 2.3) / .6), cw = 32 * s, ch = 9 * s, px = lap.x - 20 * s - cw / 2 - 14 * s, mx = px - 46 * s;
      const coin = (x, y, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.lineWidth = 2.2; box(g, -cw / 2, -ch, cw, ch, ch / 2.4, C.yellow, '#b87410'); g.restore(); };
      g.globalAlpha = fade; for (let i = 0; i < n; i++) coin(px + Math.sin(i * 2.3) * 2.4 * s, f - i * ch); g.globalAlpha = 1;
      const go = clamp((u - .3) / .5), done = T >= N * P, hx = mx + 17 * s, hy = f - 74 * s; if (!done) { const X = hx + (px - hx) * go, Y = hy + (f - n * ch - hy) * go - Math.sin(go * Math.PI) * 26 * s; coin(X, Y, go * Math.PI * 2); }
      const j = done && T < N * P + 2.3 ? Math.abs(Math.sin(t * 5)) * 8 * s : 0, up = go > 0 && go < 1 ? 1 : 0; man(g, mx, f - j, s, { ink: NAVY, eyes: 1, hat: C.green, hands: done ? [[-20, -97], [20, -97]] : [[17 + up * 6, -70 - up * 14], [11 + up * 6, -64 - up * 14]] });
      const lx = lap.x + lap.w * .34, k = Math.sin(t * 6) * 2.4, row = Math.floor(t * .7) % 5; man(g, lx, lap.y, s, { ink: NAVY, eyes: 1, hat: C.purple, look: .14, hands: [[23, -60], [21 + k, -70 + row * 3 + k]] });
      g.save(); g.translate(lx + 23 * s, lap.y - 82 * s); g.scale(s, s); g.lineWidth = 3; box(g, 0, 0, 34, 44, 4, '#fff', NAVY); box(g, 11, -4, 12, 7, 2, NAVY); for (let i = 0; i < 4; i++) { box(g, 15, 10 + i * 8, 13, 3, 1.5, '#cfd4ec'); if (i < row) { g.lineWidth = 2.6; path(g, [[5, 11 + i * 8], [7.5, 13.5 + i * 8], [12, 8 + i * 8]], C.green); } } g.restore();
      const sl = Math.sin(t * 1.9), wv = Math.sin(t * 4.2); man(g, cell.x + cell.w * .4, cell.y + 41 * s, s, { ink: NAVY, eyes: 1, hat: C.pink, look: wv * .05, feet: [[19 + sl * 6, -Math.abs(sl)], [23 - sl * 6, -1]], hands: [[-12, -43], [24 + wv * 5, -92]] });
    },
    // the kids' app: a paper plane goes from Japan to Nepal and back, over the one doing jumping jacks in London
    kids(g, t, W, H, [a, b, c], s) {
      const f = H - FLOOR, P = 4.2, n = Math.floor(t / P), u = t / P - n, back = n % 2, fly = clamp((u - .16) / .62), A = [a.x + a.w * .45, a.y], B = [c.x + c.w * .55, c.y], from = back ? B : A, to = back ? A : B, dir = back ? -1 : 1;
      const thrower = (p, d, now, got) => man(g, p[0], p[1], s, { ink: NAVY, eyes: 1, dir: d, hat: d > 0 ? C.pink : C.purple, lean: now ? mix(-.18, .2, clamp(u / .16)) : 0, look: -.12, hands: now ? [[mix(-16, 26, clamp(u / .16)), -88], [14, -54]] : got ? [[22, -84], [15, -88]] : u > .45 && u < .8 ? [[24, -92], [16, -96]] : [[-20, -90 - Math.sin(t * 5) * 6], [12, -44]] });
      const aNow = !back && u < .3, bNow = back && u < .3; thrower(A, 1, aNow, back && u >= .8); thrower(B, -1, bNow, !back && u >= .8);
      const x0 = from[0] + dir * 24 * s, x1 = to[0] - dir * 22 * s, y0 = from[1] - 90 * s, top = b.y - 124 * s, q = fly, px = mix(x0, x1, q), py = mix(y0, to[1] - 88 * s, q) - Math.sin(q * Math.PI) * (y0 - top), q2 = Math.min(1, q + .02), dx = mix(x0, x1, q2) - px, dy = mix(y0, to[1] - 88 * s, q2) - Math.sin(q2 * Math.PI) * (y0 - top) - py, an = q <= 0 || q >= 1 ? 0 : Math.atan2(dy, dx * dir);
      if (q > .05 && q < 1) { g.lineWidth = 2; g.setLineDash([4, 7]); g.strokeStyle = '#7fbfa3'; g.beginPath(); for (let i = 0; i <= 12; i++) { const v = Math.max(0, q - .34) + (q - Math.max(0, q - .34)) * i / 12; g[i ? 'lineTo' : 'moveTo'](mix(x0, x1, v), mix(y0, to[1] - 88 * s, v) - Math.sin(v * Math.PI) * (y0 - top)); } g.stroke(); g.setLineDash([]); }
      g.save(); g.translate(px, py); g.scale(dir * s, s); g.rotate(an); g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = NAVY; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(19, 0); g.lineTo(-15, -11); g.lineTo(-8, 1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = C.yellow; g.beginPath(); g.moveTo(19, 0); g.lineTo(-8, 1); g.lineTo(-11, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
      const k = (1 - Math.cos(t * 5)) / 2; man(g, b.x + b.w / 2, b.y - Math.sin(k * Math.PI) * 9 * s, s * .92, { ink: NAVY, eyes: 1, hat: C.yellow, feet: [[mix(-5, -17, k), 0], [mix(5, 17, k), 0]], hands: [[mix(-20, -12, k), mix(-46, -102, k)], [mix(20, 12, k), mix(-46, -102, k)]] });
      const p = Math.sin(t * 2.4) * 2; man(g, a.x - 27 * s + p, f, s, { ink: NAVY, hat: C.green, lean: .34, feet: [[-22, 0], [-4, 0]], hands: [[27, -72], [27, -58]] }); // makes sure the phones stand straight
    },
    // the parent avatar: he moves in front of the phone, the lion on the TV does the same, and the little one copies the lion
    lion(g, t, W, H, [tv], s) {
      const f = H - FLOOR, P = 5.6, ease = k => k * k * (3 - 2 * k), hold = (T, a, b) => ease(clamp((T - a) / .5)) * (1 - ease(clamp((T - b) / .5)));
      const at = q => { const T = ((q % P) + P) % P, a = hold(T, .6, 4.1); return { a, w: a > .99 ? Math.sin((T - 1.1) * 6.2832) : 0 }; };
      const arm = (k, up, w = 0) => [-(mix(11, up[0], k) + Math.sin(k * Math.PI) * 14 + w * 6), mix(-40, up[1], k) + w * 6];
      const pose = m => [arm(m.a, [27, -92], m.w), [11, -40]];
      const me = at(t), L = at(t - .16), kid = at(t - .55), n = L.a > .99 ? [6, 7, 5, 8, 9][Math.round(L.w * 2) + 2] : Math.round(L.a * 5); if (n !== act.n) { act.n = n; act.style.transform = `translate(${-(n % 4) * 25}%,${-(n >> 2) * 25}%)`; }
      const id = Math.floor(t / P) % 3; if (id !== word.n) { word.n = id; word.lastChild.textContent = WORDS[id]; }
      const b = tv.y + tv.h; g.lineWidth = 5 * Math.max(.8, s); for (const e of [-1, 1]) path(g, [[tv.x + tv.w * (.5 + e * .2), b - 4], [tv.x + tv.w * (.5 + e * .27), f]], '#2b2654'); // the TV's legs
      const room = tv.x + tv.w, px = room + 104 * s, cx = room + 38 * s, cy = f - 70 * s; // the phone on its stand
      g.lineWidth = 3; path(g, [[cx, cy], [cx, f - 24 * s]], NAVY); for (const e of [-13, 0, 13]) path(g, [[cx, f - 26 * s], [cx + e * s, f]], NAVY);
      g.save(); g.translate(cx, cy); g.scale(s, s); g.lineWidth = 3; box(g, -9, -36, 18, 36, 4, C.purple, NAVY); g.fillStyle = '#fff'; g.beginPath(); g.arc(3, -28, 2.6, 0, 7); g.fill(); g.restore();
      for (let i = 0; i < 2; i++) { const v = (t * .8 + i / 2) % 1; g.globalAlpha = Math.sin(v * Math.PI); g.lineWidth = 2.6; g.strokeStyle = '#6a48f5'; g.beginPath(); g.arc(cx, cy - 40 * s, (8 + v * 16) * s, -2.5, -.64); g.stroke(); } g.globalAlpha = 1;
      man(g, px, f, s, { ink: NAVY, eyes: 1, dir: 1, hat: C.pink, hands: pose(me) });
      man(g, tv.x - 34 * s, f, s * .7, { ink: NAVY, eyes: 1, hat: C.yellow, hands: pose(kid) });
    }
  };
  const act = document.querySelector('.act img'), word = document.querySelector('.word'), WORDS = ['नमस्ते', 'こんにちは', '안녕하세요'];
  function crew(el, kind) {
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'); let W = 0, H = 0, D = [], s = .7;
    const size = () => { W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const o = el.getBoundingClientRect(); D = [...el.querySelectorAll('.dev')].map(e => { const b = e.getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height }; }); s = small() ? .56 * Math.min(1.75, innerWidth / 390) : .78; };
    const draw = t => { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; const f = H - (small() ? 40 : FLOOR); g.fillStyle = { life: '#f1c3d3', lingo: '#b4dcf8', firm: '#f7d698', kids: '#a6ddc3', lion: '#c9baf6' }[kind]; g.fillRect(0, f, W, H); g.save(); if (small()) g.translate(0, FLOOR - 40); if (small()) D2 = D.map(d => ({ ...d, y: d.y - (FLOOR - 40) })); CREW[kind](g, t, W, H, small() ? D2 : D, s); g.restore(); };
    let D2 = []; size(); new ResizeObserver(() => { if (el.clientWidth !== W || el.clientHeight !== H) { size(); if (still) draw(3); } }).observe(el); loop(el, draw);
  }

  // ---- the letter box
  const post = document.getElementById('post'), gl = post.getContext('2d'), form = document.getElementById('form'), note = document.getElementById('note'), ask = document.getElementById('ask');
  let pw = 0, PH = 210, sent = -1, now_ = 0;
  const sizePost = () => { pw = post.parentElement.clientWidth; PH = post.clientHeight; post.width = pw * dpr; post.height = PH * dpr; };
  const letter = (g, x, y, c) => { g.lineWidth = 2.6; box(g, x, y, 30, 20, 3, FILL, NAVY); path(g, [[x + 1, y + 2], [x + 15, y + 12], [x + 29, y + 2]], NAVY); g.fillStyle = c; g.beginPath(); g.arc(x + 15, y + 12, 3.2, 0, 7); g.fill(); };
  function drawPost(t) {
    now_ = t; const g = gl, f = PH - 46, sm = small(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, pw, PH); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#d3daf2'; g.fillRect(0, f, pw, PH); g.lineWidth = 3; path(g, [[0, f], [pw, f]], INK);
    const bx = sm ? pw - 66 : pw * .8, u = sent < 0 ? -1 : t - sent, full = u > 1.35 && u < 5; // the box
    path(g, [[bx, f], [bx, f - 44]], INK); box(g, bx - 26, f - 84, 52, 40, [20, 20, 5, 5], C.pink); box(g, bx - 15, f - 66, 30, 5, 2.5, NAVY); path(g, [[bx + 26, f - 62], [bx + 26, f - (full ? 92 : 62)]], NAVY); if (full) box(g, bx + 26, f - 94, 15, 11, 2, C.yellow); else box(g, bx + 26, f - 67, 15, 11, 2, C.yellow);
    const from = sm ? pw * .42 : pw * .5, to = bx - 48; // the postman
    if (u >= 0 && u < 1.35) { const x = mix(from, to, clamp(u / 1.2)); man(g, x, f, .7, { ink: NAVY, eyes: 1, hat: C.yellow, lean: .3, feet: stride(u * 17), hands: [[26, -72], [22, -68]] }); letter(g, x + 14, f - 64, C.pink); }
    else if (u >= 1.35 && u < 4) { const j = Math.abs(Math.sin(u * 6)) * 9; man(g, to, f - j, .7, { ink: NAVY, eyes: 1, hat: C.yellow, hands: [[-20, -98], [20, -98]] }); }
    else { if (u >= 4) sent = -1; const k = Math.sin(t * 4); man(g, from, f, .7, { ink: NAVY, eyes: 1, hat: C.yellow, look: Math.sin(t * .9) * .08, hands: [[-20 - k * 3, -96], [20, -58]] }); letter(g, from + 6, f - 54, C.pink); }
    // two reading a letter, and one with an idea of his own (on phones he gets a small platform above them)
    const x = sm ? 30 : pw * .16; man(g, x, f, .7, { hat: C.green, hands: [[24, -60], [18, -54]], look: .15 }); man(g, x + 62, f, .7, { dir: -1, hat: C.purple, look: .1 + Math.sin(t * 1.7) * .08, hands: [[22, -58], [16, -52]] }); box(g, x + 18, f - 58, 26, 32, 3, FILL, INK); for (let i = 0; i < 4; i++) box(g, x + 23, f - 51 + i * 6, i === 3 ? 9 : 16, 2.6, 1.3, i ? '#cfd4ec' : C.pink);
    const ix = sm ? pw * .5 - 50 : pw * .3, iy = sm ? f - 122 : f; if (sm) { g.lineWidth = 2.6; for (const e of [ix - 22, ix + 122]) path(g, [[e, iy], [e, f]], '#cfd4ec'); box(g, ix - 36, iy, 172, 9, 4, FILL, INK); }
    g.save(); g.translate(ix, iy); JOB.idea(g, t); g.restore();
  }
  const name_ = () => { const idea = form.elements.kind.value === 'Idea'; ask.textContent = idea ? 'Your idea' : 'Your feedback'; form.elements.message.placeholder = !idea ? 'What did you like? What went wrong?' : form.elements.about.value === 'Parent avatar' ? 'What should the lion do or teach?' : 'What if there was an app that…'; };
  for (const a of document.querySelectorAll('[data-about]')) a.addEventListener('click', () => { form.elements.about.value = a.dataset.about; form.elements.kind.value = 'Idea'; name_(); });
  form.addEventListener('change', name_);
  const FORM = 'https://formspree.io/f/xkjbywpj', MAIL = 'hello.lifetapestry@gmail.com', send = form.querySelector('.send');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)); if (!d.message) { form.elements.message.focus(); return; }
    send.disabled = true; note.textContent = 'Sending…';
    try {
      const r = await fetch(FORM, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, site: 'IV Threads Studio', _subject: d.kind + (d.about ? ' about ' + d.about : '') + ' for IV Threads Studio' }) }); if (!r.ok) throw r.status;
      sent = now_; document.dispatchEvent(new Event('idea-sent')); form.reset(); name_(); note.textContent = d.kind === 'Idea' ? 'Your idea is in our post box. Thank you!' : 'Your feedback is in our post box. Thank you!';
    } catch { note.textContent = `That didn’t go through, and your words are still here. Try again, or write to ${MAIL}.`; }
    send.disabled = false;
  });

  Promise.all([Yarn.ready, document.fonts.ready, reel.decode().catch(() => 0), ...[...document.querySelectorAll('.dev img')].map(i => i.decode().catch(() => 0))]).then(() => {
    layout(); sizePost(); loop(studio, drawStudio); loop(about, drawAbout); loop(team, drawTeam); loop(post, drawPost); crew(document.querySelector('.life'), 'life'); crew(document.querySelector('.lingo'), 'lingo'); crew(document.querySelector('.firm'), 'firm'); crew(document.querySelector('.kids'), 'kids'); crew(document.querySelector('.lion'), 'lion');
    let z; new ResizeObserver(() => { clearTimeout(z); z = setTimeout(() => { if (about.clientWidth !== w || about.clientHeight !== h) { layout(); if (still) drawAbout(3); } if (post.parentElement.clientWidth !== pw) { sizePost(); if (still) drawPost(3); } }, 100); }).observe(about);
  });
})();
