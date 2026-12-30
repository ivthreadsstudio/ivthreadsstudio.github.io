// The stickman village. Everything is drawn in code and loops.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const C = { purple: '#7b5bff', green: '#12b888', pink: '#ff3d7f', yellow: '#ffa51f' }, FOUR = [C.purple, C.pink, C.green, C.yellow];
  const INK = '#8a8eb8', PALE = '#cfd4ec', FILL = '#f7f8fe', NAVY = '#2b2654', SKY = '#eceffb';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, v) => a + (b - a) * v;
  const part = (t, a, b) => ease((t - a) / (b - a)); // how far t is between a and b, 0 to 1

  // ---- drawing helpers
  const box = (g, x, y, w, h, r, fill, line) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.stroke(); } };
  const path = (g, p, line) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (line) g.strokeStyle = line; g.stroke(); };
  function limb(g, a, b, l, bend) {
    const d = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), l * 2 - .1), an = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.acos(clamp(d / (2 * l), -1, 1));
    const k = [a[0] + Math.cos(an + bend * c) * l, a[1] + Math.sin(an + bend * c) * l]; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...k, a[0] + Math.cos(an) * d, a[1] + Math.sin(an) * d); 
    g.moveTo(...a); g.beginPath(); g.moveTo(...a); g.lineTo(...k); g.lineTo(a[0] + Math.cos(an) * d, a[1] + Math.sin(an) * d); g.stroke();
  }

  // ---- one stickman, 100 units tall, feet at 0,0, facing right (dir -1 = left)
  // hands and feet are places; the elbows and knees work themselves out
  let cheer = 0, party = 0, woke = 99; // woke = seconds since the sleeping one was woken up
  // cheer = seconds of cheering left after someone presses Start (only the village cheers)
  function man(g, x, y, s, o = {}) {
    if (o.hat === NAVY) o = { ...o, hat: '#2b2656' };
    if (cheer > 0 && !o.drop) { const j = Math.abs(Math.sin(cheer * 6 + x * .7)); y -= j * 16 * s / .6 * Math.min(1, cheer * 2); o = { ...o, lean: 0, feet: undefined, hands: [[-20, -98 + j * 5], [20, -98 + j * 5]] }; }
    const { dir = 1, lean = 0, sit = 0, drop = 0, feet = [[-7, 0], [7, 0]], hands = [[-11, -40], [11, -40]], hat, ink = INK, look = 0, eyes } = o;
    g.save(); g.translate(x, y); g.scale(dir * s, s); g.lineWidth = 4.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink;
    const hip = [sit, -41 + drop], sh = [hip[0] + Math.sin(lean) * 29, hip[1] - Math.cos(lean) * 29], hd = [sh[0] + Math.sin(lean + look) * 17, sh[1] - Math.cos(lean + look) * 17];
    feet.forEach(f => limb(g, hip, f, 21.5, -1)); path(g, [hip, [hd[0], hd[1] + 6]]); hands.forEach(h => limb(g, sh, h, 18, 1));
    g.beginPath(); g.arc(hd[0], hd[1], 11, 0, TAU); g.fillStyle = FILL; g.fill(); g.stroke();
    if (eyes === 'shut') { g.lineWidth = 2.2; for (const e of [-1, 6]) path(g, [[hd[0] + e - 2, hd[1] + 1.5], [hd[0] + e + 2, hd[1] + 1.5]]); }
    else if (eyes) { g.fillStyle = ink === NAVY ? '#2b2655' : ink; for (const e of [-1, 6]) { g.beginPath(); g.arc(hd[0] + e, hd[1] + 1, 1.7, 0, TAU); g.fill(); } }
    if (hat) { g.save(); g.translate(...hd); g.rotate(lean + look); g.beginPath(); g.arc(0, -3, 11.5, Math.PI, 0); g.closePath(); g.fillStyle = hat; g.fill(); g.lineWidth = 4; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(-12, -3); g.lineTo(17, -3); g.stroke(); g.restore(); }
    g.restore();
  }
  const stride = p => [[Math.cos(p) * 13, -Math.max(0, -Math.sin(p)) * 8], [-Math.cos(p) * 13, -Math.max(0, Math.sin(p)) * 8]];
  const S = .6; // how tall the villagers are

  // ---- little pictures that go on the things they build
  function sign(g, k, x, y, r, c) {
    g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = c; g.lineWidth = r * .32; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (k === 0) { g.moveTo(-r * .55, -r * .75); g.lineTo(r * .8, 0); g.lineTo(-r * .55, r * .75); g.closePath(); g.fill(); }
    if (k === 1) { g.moveTo(0, r * .8); g.bezierCurveTo(-r * 1.5, -r * .2, -r * .7, -r * 1.2, 0, -r * .35); g.bezierCurveTo(r * .7, -r * 1.2, r * 1.5, -r * .2, 0, r * .8); g.fill(); }
    if (k === 2) { g.moveTo(-r * .7, 0); g.lineTo(-r * .15, r * .55); g.lineTo(r * .75, -r * .6); g.stroke(); }
    if (k === 3) { g.moveTo(-r * .35, -r * .7); g.lineTo(-r, 0); g.lineTo(-r * .35, r * .7); g.moveTo(r * .35, -r * .7); g.lineTo(r, 0); g.lineTo(r * .35, r * .7); g.stroke(); }
    g.restore();
  }

  // ---- the jobs. Each draws around 0,0 on its own floor; t is seconds
  const JOB = {
    // carries blocks up a ladder and tosses them onto a giant phone until the app is finished
    phone(g, t) {
      const N = 6, ONE = 6, REST = 4, T = t % (N * ONE + REST), n = Math.floor(T / ONE), u = T - n * ONE, done = n >= N;
      const slot = i => [76 + (i % 2) * 42, -188 + Math.floor(i / 2) * 50], fade = done ? 1 - part(u, 3, 4) : 1;
      g.lineWidth = 3; box(g, 62, -216, 106, 216, 17, NAVY); box(g, 69, -206, 92, 196, 11, FILL); box(g, 100, -212, 30, 3, 2, INK);
      g.globalAlpha *= fade; const here = done ? N : n;
      for (let i = 0; i < here; i++) { const [x, y] = slot(i), up = done ? Math.sin(clamp(u * 2 - i * .25) * Math.PI) * 7 : 0; box(g, x, y - up, 36, 40, 9, FOUR[(i * 3 + (i >> 1)) % 4]); sign(g, i % 4, x + 18, y + 20 - up, 9, '#fff'); }
      if (done) { g.globalAlpha *= part(u, .4, .9); box(g, 76, -38, 78, 20, 10, C.green); sign(g, 2, 115, -28, 7, '#fff'); }
      g.globalAlpha = 1; g.lineWidth = 3; // ladder
      const lad = y => 26 - y * .12; path(g, [[lad(0) - 9, 0], [lad(-178) - 9, -178]], INK); path(g, [[lad(0) + 9, 0], [lad(-178) + 9, -178]]); for (let y = -14; y > -176; y -= 16) path(g, [[lad(y) - 9, y], [lad(y) + 9, y]]);
      for (let i = 0; i < 3; i++) box(g, -78 + (i % 2) * 26 + (i > 1 ? 13 : 0), i > 1 ? -44 : -22, 23, 21, 5, [C.yellow, C.purple, C.pink][i]); // the pile
      if (done) { const j = Math.abs(Math.sin(u * 5)) * 10 * (u < 3 ? 1 : 0); man(g, -10, -j, S, { hat: C.yellow, hands: [[-20, -96], [20, -96]] }); return; }
      const [sx, sy] = slot(n), top = clamp(sy + 74, -120, -8), c = FOUR[(n * 3 + (n >> 1)) % 4], hold = u > .4 && u < 3.3;
      const wx = u < 3 ? mix(-34, lad(0), part(u, .5, 1.6)) : mix(lad(0), -34, part(u, 4.7, 5.8)), cy = u < 3.6 ? top * part(u, 1.6, 3) : top * (1 - part(u, 3.7, 4.7));
      const on = cy < -1 || (u > 1.55 && u < 4.72), x = on ? lad(cy) : wx, p = on ? cy * .2 : (x + 34) * .16, back = u > 4.7;
      const up = [[14, -92 + Math.sin(p) * 8], [14, -84 - Math.sin(p) * 8]], pose = on ? { feet: [[4, Math.sin(p) * 8 - 6], [8, -Math.sin(p) * 8 - 6]], hands: hold ? [up[0], [-16, -90]] : up } : { dir: back ? -1 : 1, feet: (u > .5 && u < 1.6) || (back && u < 5.8) ? stride(p) : undefined, hands: hold ? [[14, -62], [18, -58]] : undefined };
      man(g, x - (on ? 9 : 0), cy, S, { hat: C.yellow, ...pose });
      if (u > .4) { const f = part(u, 3.3, 3.9), bx = on ? x - 9 - 16 * S - 11 : x + 16 * S - 3, by = cy - (on ? 98 * S + 18 : 60 * S + 14); if (hold) box(g, bx, by, 23, 21, 5, c); else if (f > 0) { const w = mix(23, 36, f), h = mix(21, 40, f); box(g, mix(lad(top) - 30, sx, f), mix(top - 77, sy, f) - Math.sin(f * Math.PI) * 34, w, h, mix(5, 9, f), c); if (f > .6) sign(g, n % 4, sx + 18, sy + 20, 9, '#fff'); } }
    },
    // a crane lifts a web page while someone below waves it up
    crane(g, t) {
      const k = (1 - Math.cos(t * .42)) / 2, y = mix(-74, -168, k), sway = Math.sin(t * 1.3) * .035; g.lineWidth = 3; g.lineCap = 'round';
      path(g, [[-10, 0], [-10, -262]], INK); path(g, [[10, 0], [10, -262]]); for (let i = 0; i < 10; i++) path(g, [[i % 2 ? 10 : -10, -i * 26], [i % 2 ? -10 : 10, -(i + 1) * 26]]);
      path(g, [[-58, -262], [158, -262]]); path(g, [[-58, -262], [0, -294], [158, -262]]); path(g, [[0, -262], [0, -294]]); box(g, -58, -260, 26, 20, 4, C.yellow); box(g, -14, -258, 28, 24, 5, FILL, INK);
      g.save(); g.translate(112, -262); g.rotate(sway); path(g, [[0, 0], [0, y + 262 - 26]], INK); path(g, [[-46, y + 262], [0, y + 236], [46, y + 262]]);
      g.translate(0, y + 262); box(g, -56, 0, 112, 78, 9, FILL, INK); box(g, -56, 0, 112, 16, [9, 9, 0, 0], NAVY); [C.pink, C.yellow, C.green].forEach((c, i) => { g.beginPath(); g.arc(-46 + i * 9, 8, 2.8, 0, TAU); g.fillStyle = c; g.fill(); });
      box(g, -46, 25, 42, 42, 6, C.purple); sign(g, 1, -25, 47, 10, '#fff'); box(g, 6, 27, 40, 6, 3, C.pink); box(g, 6, 40, 32, 5, 3, PALE); box(g, 6, 50, 36, 5, 3, PALE); box(g, 6, 60, 20, 8, 4, C.green); g.restore();
      const a = t * 2.4; g.lineWidth = 3; box(g, -52, -26, 22, 26, 4, FILL, INK); path(g, [[-41, -34], [-41 + Math.cos(a) * 9, -34 + Math.sin(a) * 9]], INK); // winch
      man(g, -76, 0, S, { hat: C.pink, lean: .18, hands: [[35 / S * .98 + Math.cos(a) * 15, -56 + Math.sin(a) * 15].map((v, i) => i ? v : v - 6), [35 / S * .9 + Math.cos(a) * 15, -56 + Math.sin(a) * 15].map((v, i) => i ? v : v - 6)] });
      const w = Math.sin(t * 3.2); man(g, 190, 0, S, { dir: -1, hat: C.green, look: -.25, hands: [[18 + w * 5, -98], [-16 - w * 3, -94 + w * 6]] });
    },
    // hammers app icons into shape; a new one every few hits
    hammer(g, t) {
      const P = 1.25, n = Math.floor(t / P), u = t / P - n, icon = Math.floor(n / 5), hit = n % 5, sw = u < .62 ? part(u, 0, .62) : 1 - Math.pow((u - .62) / .12, 2), up = clamp(sw), bang = u > .74 ? 1 - (u - .74) / .26 : 0, sq = bang * 3 * (hit < 4 ? 1 : 0);
      g.lineWidth = 3; box(g, 24, -26, 62, 9, 3, NAVY); path(g, [[34, -17], [30, 0]], INK); path(g, [[76, -17], [80, 0]]);
      box(g, 38 - sq / 2, -62 + sq, 34 + sq, 36 - sq, 9, FOUR[icon % 4]); g.globalAlpha = clamp((hit + (u > .74 ? 1 : 0)) / 4); sign(g, icon % 4, 55, -44 + sq / 2, 9, '#fff'); g.globalAlpha = 1;
      if (bang > .1) { g.lineWidth = 2.5; for (const q of [-2.5, -2, -1.2, -.7]) path(g, [[55 + Math.cos(q) * 26, -50 + Math.sin(q) * 20], [55 + Math.cos(q) * (30 + bang * 9), -50 + Math.sin(q) * (24 + bang * 9)]], C.yellow); }
      const an = mix(.12, -1.9, up), hx = mix(30, 6, up), hy = mix(-64, -100, up); man(g, 4, 0, S, { hat: C.purple, lean: mix(.16, -.08, up), feet: [[-10, 0], [10, 0]], hands: [[hx, hy], [hx - 4, hy + 5]] });
      g.save(); g.translate(4 + hx * S, hy * S); g.rotate(an); g.lineWidth = 3.4; path(g, [[-4, 0], [24, 0]], INK); box(g, 19, -8, 9, 17, 3, NAVY); g.restore();
    },
    // types, and the lines of code appear in the window above
    code(g, t) {
      const L = [[0, 30, 2], [10, 44, 0], [10, 28, 1], [20, 36, 3], [10, 22, 0], [0, 16, 2]], T = t % 15, tap = Math.sin(t * 13) * 2.5, tap2 = Math.sin(t * 11 + 2) * 2.5, fade = 1 - part(T, 14, 15); g.lineWidth = 3;
      path(g, [[12, -30], [80, -30]], INK); path(g, [[36, -30], [36, 0]]); path(g, [[72, -30], [72, 0]]); g.lineWidth = 3.4; path(g, [[18, -33.5], [39, -33.5], [47, -55]], '#a596f5'); g.lineWidth = 3;
      path(g, [[-10, -17], [12, -17]], INK); path(g, [[-4, -17], [-6, 0]]); path(g, [[6, -17], [8, 0]]);
      man(g, 1, 0, S, { drop: 9, lean: .14, look: .12, feet: [[22, 0], [28, 0]], hands: [[32, -62 + tap], [36, -62 + tap2]] }); // hands on the keys
      box(g, 22, -148, 98, 78, 9, FILL, INK); box(g, 22, -148, 98, 13, [9, 9, 0, 0], '#a596f5'); g.globalAlpha = fade; L.forEach((l, i) => { const w = clamp((T - i * 2) / 1.7); if (w > 0) box(g, 32 + l[0], -128 + i * 9, Math.max(5, l[1] * w), 5, 2.5, FOUR[l[2]]); }); g.globalAlpha = 1;
      if (T % 1 < .55) { const i = Math.min(5, Math.floor(T / 2)), w = clamp((T - i * 2) / 1.7); box(g, 34 + L[i][0] + L[i][1] * w + 3, -129 + i * 9, 2.4, 7, 1, INK); }
    },
    // every team has one
    asleep(g, t) {
      const w = woke, late = Sky.n > .5, up = w < 4.6 ? part(w, 0, .22) * (late ? 1 - part(w, 1.9, 3.2) : 1 - part(w, 3, 4.6)) : 0, b = Math.sin(t * 1.4) * 1.2, hop = w < .5 ? Math.sin(w / .5 * Math.PI) * 9 : 0, wave = late ? 0 : part(w, 1.3, 1.6) * (1 - part(w, 2.6, 3)), k = Math.sin(w * 11) * 4; g.lineWidth = 3;
      box(g, -34, -44, 24, 44, 5, C.green); box(g, -34, -44, 24, 14, 5, '#fff6');
      const look = mix(.55 + b * .03, late ? mix(.05, -.5, part(w, .5, .8)) : w < 1.3 ? Math.sin(w * 5) * .3 : .05, up); // looks left and right, then nods off again; at night he looks up, sees it is dark and goes straight back to bed
      man(g, -2, -hop, S, { drop: 36, lean: mix(-.28, .02, up), look, eyes: up > .45 ? 1 : 'shut', feet: [[36, 0], [42, 0]], hands: [[14, -12 + b], [mix(18, 24 + k, wave), mix(-10 + b, -66, wave)]] });
      if (w < 1.2) { g.globalAlpha = 1 - part(w, .9, 1.2); g.fillStyle = C.pink; g.font = '600 24px Fredoka,sans-serif'; g.fillText('!', -1, -56 - hop); g.globalAlpha = 1; }
      g.fillStyle = INK; g.font = '600 15px Fredoka,sans-serif'; for (let i = 0; i < 3; i++) { const u = (t * .32 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI) * (1 - clamp(up * 3)); g.fillText('z', 4 + u * 22 + Math.sin(u * 7) * 3, -46 - u * 36); } g.globalAlpha = 1;
    },
    // paints a very big button
    paint(g, t) {
      const T = t % 13, n = Math.floor(t / 13), u = part(T, .5, 11), W = 150, w = W * u, r = Math.sin(t * 2.6) * 14, now = FOUR[n % 4], was = FOUR[(n + 3) % 4]; g.lineWidth = 3;
      path(g, [[24, 0], [24, -40]], INK); path(g, [[126, 0], [126, -40]]); box(g, 0, -92, W, 54, 27, was); g.save(); g.beginPath(); g.rect(-2, -96, w + 2, 62); g.clip(); box(g, 0, -92, W, 54, 27, now); g.restore();
      g.fillStyle = '#fff'; g.font = '600 24px Fredoka,sans-serif'; g.textAlign = 'center'; g.fillText('Wake up!', W / 2, -57); g.textAlign = 'left';
      const x = w - 26, walking = T > .5 && T < 11; path(g, [[x + 14, -58], [w, -65 + r]], NAVY); box(g, w - 5, -76 + r, 10, 22, 4, now, NAVY);
      man(g, x, 0, S, { hat: NAVY, feet: walking ? stride(t * 2.4).map(f => [f[0] * .5, f[1] * .6]) : undefined, hands: [[24, -92 + r * .5], [18, -84 + r * .5]] });
    }
  };
  // the front road: a cart of code, and two friends carrying a sign
  function cart(g, x, y, t) {
    const p = t * 3.6; g.lineWidth = 3; box(g, x + 26, y - 40, 66, 24, 5, FILL, INK); g.font = '600 40px Fredoka,sans-serif'; g.fillStyle = C.purple; g.fillText('{', x + 34, y - 36); g.fillStyle = C.pink; g.fillText('}', x + 62, y - 36); box(g, x + 26, y - 40, 66, 24, 5, FILL, INK);
    path(g, [[x + 26, y - 34], [x + 12, y - 40]], INK); for (const w of [42, 78]) { g.beginPath(); g.arc(x + w, y - 9, 8.5, 0, TAU); g.fillStyle = FILL; g.fill(); g.stroke(); const a = p * .9; for (const e of [0, TAU / 4]) path(g, [[x + w - Math.cos(a + e) * 6, y - 9 - Math.sin(a + e) * 6], [x + w + Math.cos(a + e) * 6, y - 9 + Math.sin(a + e) * 6]]); }
    man(g, x - 8, y, S, { hat: C.pink, lean: .3, feet: stride(p), hands: [[34, -66], [32, -62]] });
  }
  function carry(g, x, y, t) {
    const p = t * 3.4, b = Math.sin(p * 2) * 1.2; man(g, x, y, S, { dir: -1, hat: C.yellow, feet: stride(p), hands: [[4, -104 + b], [-6, -104 + b]] }); man(g, x + 84, y, S, { dir: -1, hat: C.green, feet: stride(p + 2), hands: [[4, -104 + b], [-6, -104 + b]] });
    g.lineWidth = 3; box(g, x - 16, y - 92 + b, 116, 28, 8, NAVY); g.font = '600 20px Fredoka,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('< app />', x + 42, y - 71 + b); g.textAlign = 'left';
  }

  // ---- the ground, the huts far away and the platforms
  // the sun and the moon share one place in the sky: one goes down behind the hills, then the other comes up
  let warm = 0, near = false;
  const STARS = Array.from({ length: 90 }, (_, i) => { const r = q => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.55; return v - Math.floor(v); }; return [r(1), r(2), .7 + r(3) * 1.3, r(4) * TAU]; });
  function heaven(g, W, floor, t, q, halo) {
    const n = Sky.n, k = Sky.k, low = floor + 50, set = clamp(k * 2), rise = clamp(k * 2 - 1);
    if (k > 0 && k < 1) { const l = g.createLinearGradient(0, floor, 0, Math.max(0, floor - 720)); [[0, '255,122,84', .85], [.35, '255,158,120', .6], [.7, '232,140,190', .32], [1, '190,140,230', 0]].forEach(([o, c, a]) => l.addColorStop(o, `rgba(${c},${a})`)); g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = l; g.fillRect(0, 0, W, floor + 4); g.globalAlpha = 1; } // sunset and sunrise
    if (n > 0) {
      for (const [a, b, r, p] of STARS) { g.globalAlpha = n * (.5 + Math.sin(t * 1.7 + p) * .4); g.fillStyle = '#f4f2ff'; g.beginPath(); g.arc(a * W, 8 + b * (floor - 100), r, 0, TAU); g.fill(); }
      const u = (t % 13) / .9; if (u < 1 && k === 1) { const x = W * (.3 + (Math.floor(t / 13) * .37) % .5) + u * 190, y = 40 + u * 74, f = g.createLinearGradient(x - 70, y - 27, x, y); f.addColorStop(0, 'rgba(244,242,255,0)'); f.addColorStop(1, '#f4f2ff'); g.globalAlpha = Math.sin(u * Math.PI); g.lineWidth = 2.4; g.strokeStyle = f; g.beginPath(); g.moveTo(x - 70, y - 27); g.lineTo(x, y); g.stroke(); }
      const [hx, hy, hr] = halo, l = g.createRadialGradient(hx, hy, hr * .2, hx, hy, hr); [[0, .95], [.5, .78], [.72, .4], [.88, .1], [1, 0]].forEach(([o, a]) => l.addColorStop(o, `rgba(196,203,255,${a})`)); g.globalAlpha = n; g.fillStyle = l; g.beginPath(); g.arc(hx, hy, hr, 0, TAU); g.fill(); g.globalAlpha = 1; // moonlight behind the logo
    }
    const disc = (y, c, a) => { const R = q.r * (2.5 + warm * .7), l = g.createRadialGradient(q.x, y, q.r * .7, q.x, y, R); l.addColorStop(0, `rgba(${c},${a + warm * .25})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.beginPath(); g.arc(q.x, y, R, 0, TAU); g.fill(); };
    if (set < 1) {
      const y = mix(q.y, low, set * set), r = q.r; disc(y, '255,190,60', .42); g.save(); g.translate(q.x, y); g.save(); g.rotate(t * .22); g.lineWidth = r * .17; g.strokeStyle = C.yellow; for (let i = 0; i < 10; i++) { const a = i * TAU / 10, o = r * (1.5 + (i % 2) * .1 + warm * .13 + Math.sin(t * 2 + i) * .03); path(g, [[Math.cos(a) * r * 1.26, Math.sin(a) * r * 1.26], [Math.cos(a) * o, Math.sin(a) * o]]); } g.restore();
      g.fillStyle = '#ffc23d'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#ef8f0b'; g.stroke(); g.fillStyle = '#ff8f5a'; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * r * .56, r * .2, r * .13, 0, TAU); g.fill(); } g.fillStyle = g.strokeStyle = '#6b3a06'; const blink = t % 4.3 < .13; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * r * .32, -r * .08, r * .085, r * (blink ? .02 : .11), 0, 0, TAU); g.fill(); } g.lineWidth = r * .085; g.beginPath(); g.arc(0, r * .1, r * .27, .25, Math.PI - .25); g.stroke(); g.restore();
    }
    if (rise > 0) {
      const y = mix(low, q.y, 1 - (1 - rise) * (1 - rise)), r = q.r * 1.06; disc(y, '190,198,255', .26); g.save(); g.translate(q.x, y); g.rotate(-.35 + Math.sin(t * .7) * .04); g.fillStyle = '#ffeeb4'; g.beginPath(); g.arc(0, 0, r, .32 * Math.PI, 1.68 * Math.PI, false); g.arc(r * .62, 0, r * .853, 1.578 * Math.PI, .422 * Math.PI, true); g.closePath(); g.fill();
      g.fillStyle = '#f0d68d'; for (const [a, b, c] of [[-.62, -.5, .1], [-.78, .32, .08], [-.38, .72, .1]]) { g.beginPath(); g.arc(a * r, b * r, c * r, 0, TAU); g.fill(); } g.strokeStyle = '#8a6a2c'; g.lineWidth = r * .08; g.beginPath(); g.arc(-r * .5, -r * .12, r * .12, .15, Math.PI - .15); g.stroke(); g.beginPath(); g.arc(-r * .36, r * .22, r * .12, .5, Math.PI - .2); g.stroke(); g.restore();
    }
  }
  function fireflies(g, W, floor, t, high) { for (let i = 0; i < 16; i++) { const x = ((i * 97.3 + 40) % W) + Math.sin(t * .5 + i * 2.1) * 34, y = floor - 12 - (i * 53 % high) + Math.sin(t * .8 + i) * 16, a = Sky.n * clamp(Math.sin(t * 1.3 + i * 1.9) * .9 + .35); if (a <= 0) continue; g.fillStyle = '#ffd25e'; g.globalAlpha = a * .22; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.globalAlpha = a; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  function land(g, W, H, floor, decks) {
    g.fillStyle = '#e1e6f7'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, floor - 60); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, floor - 66 - Math.sin(x / 190 + 1) * 26 - Math.sin(x / 83) * 7); g.lineTo(W, H); g.fill();
    g.lineWidth = 2.4; for (let x = 34, i = 0; x < W; x += 118 + (i * 37) % 60, i++) { const y = floor - 34 - Math.sin(x / 190 + 1) * 18, w = 40 + (i * 13) % 18, h = 24 + (i * 7) % 12; g.fillStyle = '#eef1fc'; g.strokeStyle = PALE; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.lineTo(x + w / 2, y - h - 20); g.lineTo(x + w, y - h); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke(); box(g, x + w / 2 - 5, y - 14, 10, 14, 2, PALE); if (Sky.n > 0) { g.globalAlpha = Sky.n; g.strokeStyle = '#8a6420'; for (const e of i % 3 === 1 ? [-1] : [-1, 1]) { g.fillStyle = '#ffcf5c'; g.fillRect(x + w / 2 + e * w * .29 - 4, y - h + 3, 8, 8); } g.globalAlpha = 1; } }
    g.fillStyle = '#d3daf2'; g.fillRect(0, floor, W, H - floor); g.lineWidth = 3; path(g, [[0, floor], [W, floor]], INK);
    for (const d of decks) { g.lineWidth = 2.6; for (const x of [d.x + 14, d.x + d.w - 14]) path(g, [[x, d.y], [x, d.to]], PALE); for (let y = d.y; y < d.to - 30; y += 96) path(g, [[d.x + 14, Math.min(d.to, y + 96)], [d.x + d.w - 14, y]], PALE); box(g, d.x, d.y, d.w, 9, 4, FILL, INK); }
  }

  // where everything stands. free = the space beside the title, so nobody ends up behind it
  function plan(W, H, free) {
    if (W > 1100) {
      const f = H - 84, side = Math.min(330, free - 44), wide = W > 1360, a = H * .27, b = H * .55, R = W - side - 20;
      const decks = [{ x: 48, y: a, w: Math.max(side * .72, 206), to: b }, { x: 20, y: b, w: side, to: f }, { x: R, y: a, w: side, to: f }, { x: R + side * .16, y: b, w: side * .84, to: f }];
      return { f, road: H - 30, decks, jobs: [['wave', Math.max(48 + side * .72 - 84, 178), a, 0], ['code', 20 + Math.min(side * .3, side - 188), b, 1], ['asleep', 20 + side - 28, b, 3], ['hammer', R + Math.min(side * .3, 40 + side * .12), a, 0], ['juggle', R + side - 34, a, 1], ['idea', R + side * .42, b, 2],
        ['phone', wide ? 120 : 90, f, 0, .82], ['paint', W / 2 - 75, f, 2], ['crane', W - (wide ? 300 : 230), f, 0, wide ? .92 : .74]] };
    }
    if (W > 860) { // tablets: one long platform
      const f = H - 76, d = f - 214;
      return { f, road: H - 24, decks: [{ x: 8, y: d, w: W - 16, to: f }], jobs: [['code', 38, d, 1, .92], ['hammer', W * .34, d, 0, .92], ['idea', W * .56, d, 2, .92], ['asleep', W * .8, d, 3], ['juggle', W - 50, d, 1], ['phone', 74, f, 0, .8], ['paint', W * .42, f, 2, .86], ['wave', W * .42 + 142, f, 0, .86], ['crane', W - 190, f, 0, .66]] };
    }
    // phones: the same village, stacked up like a tower
    const f = H - 112, c = f - 200, b = c - 214, a = b - 164, deck = (y, to) => ({ x: 8, y, w: W - 16, to });
    return { f, road: H - 58, near: H - 16, decks: [deck(a, b), deck(b, c), deck(c, f)], jobs: [['wave', W * .2, a, 0, .92], ['juggle', W * .74, a, 1], ['code', 38, b, 1, .92], ['asleep', W / 2 + 5, b, 3, .88], ['hammer', W - 142, b, 0, .92], ['crane', 64, c, 0, .66], ['paint', W - 150, c, 2, .86], ['phone', 74, f, 0, .8], ['idea', W - 122, f, 2, .95]] };
  }
  // one with a flag on the top deck
  JOB.wave = (g, t) => { const w = Math.sin(t * 2.2); g.lineWidth = 3; path(g, [[34, 0], [34, -112]], INK); g.beginPath(); g.moveTo(34, -112); for (let i = 0; i <= 10; i++) g.lineTo(34 + i * 6, -112 + Math.sin(t * 3.2 - i * .6) * i * .45); for (let i = 10; i >= 0; i--) g.lineTo(34 + i * 6, -78 + Math.sin(t * 3.2 - i * .6) * i * .45); g.closePath(); g.fillStyle = C.purple; g.fill(); sign(g, 3, 62, -95 + Math.sin(t * 3.2 - 2.6) * 2, 9, '#fff'); man(g, 8, 0, S, { hat: C.yellow, hands: [[42, -62], [-22 + w * 4, -92 + w * 3]] }); };

  // pulls the cord, and an idea lights up
  JOB.idea = (g, t) => {
    const T = t % 7, pull = Math.sin(clamp((T - 1) / .7) * Math.PI), lit = part(T, 1.3, 1.6) * (1 - part(T, 6.2, 6.8)), glow = lit * (1 + Math.sin(t * 5) * .05); g.lineWidth = 3;
    path(g, [[64, 0], [64, -128], [30, -128], [30, -116]], INK); g.save(); g.translate(30, -88);
    if (lit > 0) { g.globalAlpha = .22 * glow; g.fillStyle = C.yellow; g.beginPath(); g.arc(0, 4, 44, 0, TAU); g.fill(); g.globalAlpha = lit; for (let i = 0; i < 5; i++) { const a = Math.PI * (.1 + i * .2); path(g, [[Math.cos(a) * 32, 4 + Math.sin(a) * 32], [Math.cos(a) * 41, 4 + Math.sin(a) * 41]], C.yellow); } g.globalAlpha = 1; }
    g.beginPath(); g.arc(0, 4, 20, -Math.PI * .32, Math.PI * 1.32); g.lineTo(-9, -22); g.lineTo(9, -22); g.closePath(); g.fillStyle = FILL; g.fill(); g.globalAlpha = lit; g.fillStyle = C.yellow; g.fill(); g.globalAlpha = 1; g.strokeStyle = INK; g.stroke(); box(g, -9, -30, 18, 9, 3, NAVY); g.restore();
    const y = -52 + pull * 9; g.lineWidth = 2; path(g, [[52, -128], [52, y]], INK); g.fillStyle = C.pink; g.beginPath(); g.arc(52, y, 3.4, 0, TAU); g.fill();
    const joy = lit > .9 && T < 4.6 ? Math.abs(Math.sin(t * 5.2)) * 7 : 0; man(g, 88, -joy, S, { dir: -1, hat: C.pink, look: -.15 * lit, hands: joy || (lit > .9 && T < 4.6) ? [[20, -97], [-20, -97]] : [[56, (y + 1) / S], [-10, -42]] });
  };
  // practises with a few app icons
  JOB.juggle = (g, t) => {
    const k = t * 1.1; man(g, 0, 0, S, { hat: C.yellow, look: -.12, hands: [[-19, -62 + Math.sin(k * TAU) * 5], [19, -62 - Math.sin(k * TAU) * 5]] });
    for (let i = 0; i < 3; i++) { const u = (k * .5 + i / 3) % 1, h = u < .5, v = h ? u * 2 : u * 2 - 1, x = (h ? mix(-13, 13, v) : mix(13, -13, v)), y = -44 - Math.sin(v * Math.PI) * (h ? 62 : 48); g.save(); g.translate(x, y); g.rotate(t * 2 + i); box(g, -8, -8, 16, 16, 5, FOUR[i]); g.restore(); }
  };

  // floats beside the logo and carries the way to the introduction
  let heat = 0, hot = false, flare = 0; // heat goes from 0 to 1 while someone points at the balloon
  function balloon(g, t, { x, y, s }) {
    const own = heat; heat = Math.max(heat, Sky.n * .72); // a lantern at night
    const fl = .88 + Math.sin(t * 23) * .07 + Math.sin(t * 37) * .05, glow = (cx, cy, r0, r1, stops) => { const q = g.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
    g.save(); g.translate(x + Math.sin(t * .5) * 5, y + Math.sin(t * .8) * 5 - own * 7); g.scale(s, s); g.rotate(Math.sin(t * .5 + 1) * .025); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3;
    const skin = () => { g.beginPath(); g.moveTo(-15, 62); g.bezierCurveTo(-24, 40, -52, 30, -52, -4); g.bezierCurveTo(-52, -68, 52, -68, 52, -4); g.bezierCurveTo(52, 30, 24, 40, 15, 62); g.closePath(); };
    if (heat > .01) { g.globalAlpha = heat * fl; g.fillStyle = glow(0, 4, 30, 104, [[0, 'rgba(255,176,46,.6)'], [.5, 'rgba(255,176,46,.22)'], [1, 'rgba(255,176,46,0)']]); g.beginPath(); g.arc(0, 4, 104, 0, TAU); g.fill(); g.globalAlpha = 1; }
    path(g, [[-14, 60], [-16, 110]], INK); path(g, [[14, 60], [16, 110]]);
    // the burner hangs under the opening; the flame stays below it and only its light goes inside
    if (heat > .01) for (const [c, k] of [['#ff7a2f', 1], ['#ffc23d', .7], ['#fff6cf', .4]]) { const h = 23 * heat * fl * k, b = 7 * k * Math.min(1, heat * 1.6); g.fillStyle = c; g.beginPath(); g.moveTo(0, 79 - h); g.bezierCurveTo(b * .5, 79 - h * .55, b * 1.3, 79 - h * .2, 0, 80); g.bezierCurveTo(-b * 1.3, 79 - h * .2, -b * .5, 79 - h * .55, 0, 79 - h); g.fill(); }
    path(g, [[-15, 83], [15, 83]], INK); box(g, -6, 79, 12, 6, 2, NAVY); g.save(); skin(); g.clip(); g.fillStyle = C.yellow; g.fillRect(-60, -70, 120, 140); // four colours, one for each thread
    g.fillStyle = C.pink; g.beginPath(); g.ellipse(0, 2, 40, 74, 0, 0, TAU); g.fill(); g.fillStyle = C.green; g.beginPath(); g.ellipse(0, 2, 25, 76, 0, 0, TAU); g.fill(); g.fillStyle = C.purple; g.beginPath(); g.ellipse(0, 2, 10, 78, 0, 0, TAU); g.fill();
    if (heat > .01) { g.globalAlpha = heat * fl; g.fillStyle = glow(0, 60, 2, 112, [[0, 'rgba(255,252,225,.98)'], [.3, 'rgba(255,226,120,.8)'], [.7, 'rgba(255,170,50,.38)'], [1, 'rgba(255,140,40,.08)']]); g.fillRect(-60, -70, 120, 140); g.globalAlpha = 1; } g.restore(); skin(); g.strokeStyle = INK; g.stroke();
    const w = Math.sin(t * 3.4); g.save(); g.beginPath(); g.rect(-60, 60, 120, 56); g.clip(); man(g, 0, 151, .54, { drop: .01, ink: NAVY, eyes: 1, hat: C.yellow, look: w * .05, hands: [[-24 - w * 4, -82 - w * 5], [20, -50]] }); g.restore(); box(g, -19, 109, 38, 25, [3, 3, 9, 9], '#d9a066', INK); path(g, [[-18, 120], [18, 120]], '#b98247');
    path(g, [[-14, 134], [-46, 146]], INK); path(g, [[14, 134], [46, 146]]); box(g, -72, 144, 144, 66, 13, NAVY); g.fillStyle = '#fff'; g.font = '600 26px Fredoka,sans-serif'; g.textAlign = 'center'; g.fillText('About', 0, 172); g.fillText('the studio', 0, 199); g.textAlign = 'left'; g.restore(); heat = own;
  }
  // someone flying a kite in your four colours
  function kite(g, t, { x, y, kx, ky, s = .6 }) {
    const dir = kx < x ? -1 : 1, X = kx + Math.sin(t * .9) * 13 + Math.sin(t * 2.3) * 3, Y = ky + Math.sin(t * 1.3 + 1) * 9, a = dir * .5 + Math.sin(t * 1.1) * .22, pull = Math.sin(t * 2.1) * 4, hx = x + dir * (20 + pull) * s, hy = y - (72 + pull) * s;
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = 1.8; g.strokeStyle = INK; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(mix(hx, X, .42), mix(hy, Y, .3) + 20, X, Y); g.stroke();
    g.save(); g.translate(X, Y); g.rotate(a); g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 27); for (let i = 1; i <= 14; i++) g.lineTo(Math.sin(t * 5 - i * .55) * i * .75, 27 + i * 3.4); g.strokeStyle = INK; g.stroke(); // the tail and its bows
    [4, 8, 12].forEach((i, n) => { const bx = Math.sin(t * 5 - i * .55) * i * .75, by = 27 + i * 3.4; g.fillStyle = [C.pink, C.yellow, C.green][n]; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + e * 7, by - 4); g.lineTo(bx + e * 7, by + 4); g.fill(); } });
    [[C.purple, -18, -26], [C.pink, 18, -26], [C.green, 18, 27], [C.yellow, -18, 27]].forEach(([c, u, v]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -4); g.lineTo(u, -4); g.lineTo(0, v); g.fill(); }); g.lineWidth = 2.6; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, -26); g.lineTo(18, -4); g.lineTo(0, 27); g.lineTo(-18, -4); g.closePath(); g.stroke(); g.restore();
    man(g, x, y, s, { drop: .01, dir, hat: C.green, look: -.3, lean: -.1 - pull * .012, feet: [[-11, 0], [9, 0]], hands: [[20 + pull, -72 - pull], [11, -60]] });
  }
  // two small flocks of birds, crossing in opposite directions; they flap for a while and then glide
  function birds(g, w, t, high) {
    if (Sky.n >= 1) return; g.globalAlpha = 1 - Sky.n; // they go home at night
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
    for (const [n, dir, speed, y0, off] of [[4, 1, 34, high, .62], [3, -1, 26, high + 62, .3]]) { const run = w + 260, head = (t * speed + off * run) % run - 130;
      for (let i = 0; i < n; i++) { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, X = head - row * 25, x = dir > 0 ? X : w - X, y = y0 + side * row * 11 + Math.sin(t * .9 + i) * 5 + Math.sin(X / 120) * 10, glide = clamp(Math.sin(t * .8 + i * .5) * 3 + .8), f = mix(2.5, Math.sin(t * 9 + i * 1.3) * 7, glide), k = 1 - i * .06; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(x - 11 * k, y - f); g.quadraticCurveTo(x - 5 * k, y - f * .5 - 4, x, y); g.quadraticCurveTo(x + 5 * k, y - f * .5 - 4, x + 11 * k, y - f); g.stroke(); } }
    g.globalAlpha = 1;
  }
  // a few soft clouds, drifting slowly
  function clouds(g, w, t, high, step) { g.fillStyle = '#f9faff'; for (let i = 0; i * step < w + step; i++) { const x = (i * step + 60 + t * (3 + i % 3)) % (w + 220) - 110, y = high + (i * 47) % 92, k = .7 + (i * 13 % 5) * .1; g.beginPath(); g.roundRect(x - 44 * k, y, 88 * k, 20 * k, 10 * k); g.arc(x - 14 * k, y + 2 * k, 17 * k, 0, TAU); g.arc(x + 13 * k, y + 4 * k, 13 * k, 0, TAU); g.fill(); } }

  // ---- the IV: four threads, then its people hop on
  const X = 20, TOP = 72; // room around it for thread thickness and for the people standing on top
  function ivShape(k) {
    const y0 = 0, y1 = 112, q = p => p.map(([x, y]) => [X * k + x * k, TOP * k + y * k]), th = 13 * k, Y = Yarn.yarn;
    return [Y('growth', [q([[36, y0 + 4], [36, y1 - 4]])], th, 250), Y('support', [Yarn.smooth(q([[72, y0 + 4], [100, y1 - 16], [105, y1 - 7], [110, y1 - 16], [142, y0 + 4]]))], th, 550), Y('trust', [q([[0, y1], [86, y1 + 1], [168, y1]])], th, 1000), Y('care', [q([[-2, y0], [86, y0 - 1], [170, y0]])], th, 1300)];
  }
  function ivPeople(g, t, k) {
    const hop = d => { const u = clamp((t - d) / .5); return [clamp(u * 4), (1 - u) * -34 + Math.sin(u * Math.PI) * -10]; }, y = TOP * k - 6 * k, at = x => (X + x) * k, s = .5 * k;
    const w = Math.sin(t * 5.5), w2 = Math.sin(t * 4.3 + 1), sl = Math.sin(t * 1.9);
    let [a, h] = hop(2.4); if (a) { g.globalAlpha = a; man(g, at(24), y + h, s, { ink: NAVY, eyes: 1, hat: C.pink, look: w2 * .06, hands: [[-24 + w * 6, -98 + Math.abs(w) * 3], [12, -42]] }); }
    [a, h] = hop(2.7); if (a) { g.globalAlpha = a; man(g, at(76), y + h - Math.max(0, Math.sin(t * 2.7)) * 4 * k, s, { ink: NAVY, eyes: 1, hat: C.green, hands: [[-20 - w2 * 5, -100], [22 + w2 * 5, -100]] }); }
    [a, h] = hop(3); if (a) { g.globalAlpha = a; man(g, at(140), y + h + 41 * s, s, { ink: NAVY, eyes: 1, hat: C.purple, look: -.05, feet: [[19 + sl * 6, 0 - Math.abs(sl)], [23 - sl * 6, -1]], hands: [[-12, -43], [24 + w * 5, -92]] }); }
    // the show-off: pull-ups on a bar that hangs from the green thread. Three easy ones, one that nearly kills him, then a one-handed wave
    a = clamp((t - 3.4) * 3); if (a) {
      const T = (t - 3.4) % 11.5, knot = (TOP + 112) * k, bar = knot + 42 * k, LOW = 35, HIGH = -11, big = 1.16 * s, mid = at(k < .7 ? 44 : 62); let up, shake = 0, kick = 0, wv = 0;
      if (T < 6) up = (1 - Math.cos(T / 2 * TAU)) / 2; else if (T < 8.8) { up = part(T, 6, 7.4) * .62 + part(T, 7.4, 8.8) * .1; shake = part(T, 6.6, 7.4); kick = part(T, 6.3, 7); } else { up = .72 * (1 - part(T, 8.8, 9.05)); wv = part(T, 9.3, 9.6) * (1 - part(T, 11, 11.4)); }
      const d = mix(LOW, HIGH, up), sx = Math.sin(t * 38) * shake * 1.1, sw = Math.sin(t * 13) * kick * 9, sg = wv * Math.sin(t * 2.4) * 2, bx = mid + (sg * 1.6 + Math.sin(t * 1.6) * .8 + sx * .5) * k, x = bx + sx * .6 * k, off = (bx - x) / big, hand = -(d + 70), w3 = Math.sin(t * 9) * 5;
      g.globalAlpha = a; g.lineCap = 'round'; const wide = 25 * big; for (const e of [-1, 1]) { g.lineWidth = 2.6 * k; path(g, [[mid + e * wide, knot], [bx + e * wide, bar]], '#7f83b3'); box(g, mid + e * wide - 3 * k, knot - 8 * k, 6 * k, 16 * k, 2.5 * k, '#7f83b3'); } g.lineWidth = 5 * k; path(g, [[bx - wide - 3 * k, bar], [bx + wide + 3 * k, bar]], C.pink);
      man(g, x, bar - hand * big, big, { drop: .01, ink: NAVY, eyes: 1, hat: C.yellow, look: wv * .15, feet: [[-5 + sw - up * 6, -1 - Math.abs(sw) * .7 - up * 9], [4 - sw - up * 9, -2 - kick * 5 - up * 5]], hands: [[-14 + off, hand], [mix(14 + off, 30 + w3, wv), mix(hand, -84, wv)]] });
      if (shake > .3) { g.fillStyle = '#4aa8e8'; for (let i = 0; i < 3; i++) { const v = (t * 1.5 + i / 3) % 1; g.globalAlpha = a * shake * (1 - v); g.beginPath(); g.arc(x + (i - 1) * (11 + v * 9) * big * 1.3, bar + (d - 26 - Math.sin(v * Math.PI) * 14 + v * 14) * big, 3.6 * big, 0, TAU); g.fill(); } }
    }
    g.globalAlpha = 1;
  }

  window.Village = { man, stride, box, path, sign, JOB, C, INK, PALE, FILL, NAVY, S, still, part, mix, clamp };

  // ---- put it together
  const top = document.getElementById('top'), cv = document.getElementById('village'), iv = document.getElementById('iv'), title = document.querySelector('h1'), start = document.getElementById('start'), fly = document.getElementById('fly'), logo = document.getElementById('logo'), sky = document.getElementById('sky'), g = cv.getContext('2d'), gi = iv.getContext('2d');
  let W, H, Z = 1, dpr, P, Y, K, on = true, last = 0, clock = still ? 9 : 0;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = top.clientWidth; H = top.clientHeight; cv.width = W * dpr; cv.height = H * dpr; Z = W > 1100 ? Math.min(1, H / 900) : 1; P = plan(W / Z, H / Z, title.offsetLeft / Z); // Z shrinks the village with the window
    // the balloon: always the top left corner of the page
    const q = W > 860 ? .82 : .7; P.fly = { x: W > 860 ? 96 : 66, y: 54 * q + (W > 860 ? 16 : 9), s: q };
    const D = P.decks, right = (logo.offsetLeft + logo.offsetWidth) / Z; // the kite needs open sky
    P.kite = W > 1100 ? { x: D[2].x + 20, y: D[2].y, kx: Math.max(right + 40, (right + D[2].x) / 2), ky: 112 } : W > 860 ? { x: W * .25, y: D[0].y, kx: 82, ky: D[0].y - 330 } : { x: W * .53, y: D[0].y, kx: W * .6, ky: D[0].y - 158, s: .56 };
    Object.assign(fly.style, { left: (P.fly.x - 86 * q) * Z + 'px', top: (P.fly.y - 60 * q) * Z + 'px', width: 172 * q * Z + 'px', height: 274 * q * Z + 'px' });
    // the sun: under the menu, above the top platform on computers, in the open sky on tablets and phones
    P.sun = W > 1100 ? { x: D[2].x + D[2].w * .62, y: (62 / Z + D[2].y - 62) / 2, r: 31 } : W > 860 ? { x: W - 104, y: 196, r: 38 } : { x: W - 62, y: 124, r: 27 };
    Object.assign(sky.style, { left: (P.sun.x - P.sun.r * 1.4) * Z + 'px', top: (P.sun.y - P.sun.r * 1.4) * Z + 'px', width: P.sun.r * 2.8 * Z + 'px', height: P.sun.r * 2.8 * Z + 'px' });
    P.halo = [(logo.offsetLeft + logo.offsetWidth / 2) / Z, (logo.offsetTop + logo.offsetHeight * .5) / Z, logo.offsetWidth * .72 / Z];
    const b = P.jobs.find(j => j[0] === 'paint'), k = b[4] || 1; Object.assign(start.style, { left: b[1] * Z + 'px', top: (b[2] - 92 * k) * Z + 'px', width: 150 * k * Z + 'px', height: 54 * k * Z + 'px' });
    iv.width = iv.clientWidth * dpr; iv.height = iv.clientHeight * dpr; K = iv.clientWidth / 210; Y = ivShape(K);
  }
  function draw(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.scale(Z, Z); const w = W / Z; g.lineCap = g.lineJoin = 'round'; heaven(g, w, P.f, t, P.sun, P.halo); land(g, w, H / Z, P.f, P.decks);
    clouds(g, w, t, W > 860 ? 26 : 62, W > 860 ? 270 : 190); birds(g, w, t, W > 860 ? 92 : 78);
    for (const [n, x, y, d, s = 1] of P.jobs) { g.save(); g.translate(x, y); g.scale(s, s); JOB[n](g, t + d * 2.3); g.restore(); }
    kite(g, t, P.kite); balloon(g, t, P.fly); if (Sky.n > 0) fireflies(g, w, P.f, t, W > 860 ? 170 : 420);
    const run = w + 420; cart(g, (t * 26 + w * .3) % run - 150, P.road, t); carry(g, w + 130 - (t * 24 + w * .35) % run, P.near || P.road + 8, t);
    gi.setTransform(1, 0, 0, 1, 0, 0); gi.clearRect(0, 0, iv.width, iv.height); for (const y of Y) Yarn.paint(gi, y, clamp((t * 1000 - y.wait) * .12 * K, 0, y.len), dpr);
    gi.setTransform(dpr, 0, 0, dpr, 0, 0); ivPeople(gi, t, K);
  }
  function tick(now) { if (!on) return; const dt = Math.min(.05, (now - (last || now)) / 1000), n = performance.now(); clock += dt; last = now; heat += ((hot || flare > n ? 1 : 0) - heat) * (1 - Math.exp(-dt * 7)); warm += ((near ? 1 : 0) - warm) * (1 - Math.exp(-dt * 8)); cheer = Math.max(0, (party - n) / 1000); woke = nap ? (n - nap) / 1000 : 99; draw(clock); cheer = 0; requestAnimationFrame(tick); }
  // the balloon's burner
  for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) fly.addEventListener(e, ev => { if (ev.pointerType === 'touch' || (e === 'focus' && !fly.matches(':focus-visible'))) return; hot = v; if (still) { heat = v ? 1 : 0; draw(clock); } }); fly.addEventListener('click', () => { flare = performance.now() + 1600; });
  // press the sun for night, press the moon for day
  const name = () => sky.setAttribute('aria-label', sky.title = Sky.night ? 'Switch to day' : 'Switch to night'); name(); Sky.on(() => { if (still && P) draw(clock); });
  sky.addEventListener('click', () => { Sky.toggle(); name(); }); for (const [e, v] of [['pointerenter', true], ['pointerleave', false]]) sky.addEventListener(e, ev => { if (ev.pointerType !== 'touch') near = v; });
  // Wake up! Everyone cheers, and the sleeping one is up for a moment
  let nap = 0;
  start.addEventListener('click', () => { const n = performance.now(), awake = nap && n - nap < 3000; if (still) { woke = 2; draw(clock); setTimeout(() => { woke = 99; draw(clock); }, 3000); return; } nap = awake ? n - 1300 : n; party = n + 2200; });
  Promise.all([Yarn.ready, document.fonts.load('600 20px Fredoka'), document.fonts.ready]).then(() => {
    size(); let w; new ResizeObserver(() => { clearTimeout(w); w = setTimeout(() => { if (top.clientWidth !== W || top.clientHeight !== H) { size(); if (still) draw(clock); } }, 80); }).observe(top);
    if (still) return draw(clock);
    new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; last = 0; requestAnimationFrame(tick); } on = v; }).observe(top);
    requestAnimationFrame(tick);
  });
})();
