// Yarn: draws a line as twisted thread, using the four thread pictures.
window.Yarn = (() => {
  const STEP = 2.5, TILE_L = 104, TILE_W = 44, IMG = {};
  const load = n => new Promise(ok => { const i = IMG[n] = new Image(); i.onload = i.onerror = ok; i.src = `assets/yarn-${n}.png`; });
  const ready = Promise.all(['growth', 'trust', 'support', 'care'].map(load));

  // a smooth line through points, cut into even steps
  function smooth(p) {
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
      const k = (p, q) => Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]), .5) || 1e-3;
      const t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d);
      for (let j = 0; j < n; j++) {
        const t = t1 + (t2 - t1) * j / n, m = (P, Q, u, v) => [0, 1].map(e => ((v - t) * P[e] + (t - u) * Q[e]) / (v - u || 1e-6));
        const A = m(a, b, 0, t1), B = m(b, c, t1, t2), C = m(c, d, t2, t3);
        o.push(m(m(A, B, 0, t2), m(B, C, t1, t3), t1, t2));
      }
    }
    o.push(p[p.length - 1]); return o;
  }
  function even(p) {
    const o = [p[0]]; let left = STEP, q = p[0];
    for (let i = 1; i < p.length; i++) {
      let d = Math.hypot(p[i][0] - q[0], p[i][1] - q[1]);
      while (d >= left) { q = [q[0] + (p[i][0] - q[0]) * left / d, q[1] + (p[i][1] - q[1]) * left / d]; o.push(q); d -= left; left = STEP; }
      left -= d; q = p[i];
    }
    return o;
  }

  // one piece of yarn: a colour, its lines, and how thick it is
  const yarn = (c, lines, thick, wait = 0) => { let n = 0; const L = lines.map(even); for (const l of L) { l.at = n; n += l.length; } return { c, L, thick, wait, len: n }; };

  function paint(g, y, cur, dpr) {
    const k = y.thick / TILE_W, R = y.thick / 2, img = IMG[y.c];
    for (const l of y.L) {
      const n = Math.min(l.length, Math.floor(cur) - l.at); if (n < 2) continue;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(40,42,84,.2)'; g.lineWidth = y.thick; g.beginPath();
      for (let i = 0; i < n; i += 2) g.lineTo(l[i][0] + y.thick * .22, l[i][1] + y.thick * .38);
      g.stroke();
      for (let i = 0; i < n; i++) {
        const p = l[i], a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = (b[0] - a[0]) / d, s = (b[1] - a[1]) / d;
        const end = Math.min(i, n - 1 - i) * STEP, f = end < R ? Math.sqrt(1 - (1 - (end + .6) / (R + .6)) ** 2) : 1, sx = (i * STEP / k) % (TILE_L - 1);
        g.setTransform(dpr * c, dpr * s, -dpr * s, dpr * c, dpr * p[0], dpr * p[1]);
        g.drawImage(img, sx, 0, Math.min((STEP + 1) / k, TILE_L - sx), TILE_W, -STEP / 2, -R * f, STEP + 1, y.thick * f);
      }
    }
  }

  return { ready, smooth, yarn, paint };
})();
