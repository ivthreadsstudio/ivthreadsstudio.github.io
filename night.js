// Day and night. Everything drawn on a canvas keeps its day colours in the code;
// this file swaps them for their night versions, and blends the two while the sun goes down.
window.Sky = (() => {
  const line = { '#8a8eb8': '#a9aee6', '#cfd4ec': '#454989', '#2b2654': '#e6e9ff', '#7f83b3': '#a9addc', '#b98aa0': '#d9a9c4', '#6d8fb5': '#8fb2dc' };
  const fill = { '#8a8eb8': '#a9aee6', '#cfd4ec': '#5d61a3', '#2b2654': '#4f4899', '#2b2655': '#e6e9ff', '#2b2656': '#9088e6', '#f7f8fe': '#252660', '#e1e6f7': '#1c1d50', '#eef1fc': '#2a2b68', '#d3daf2': '#272860', '#f9faff': '#2b2d6b',
    '#f1c3d3': '#5d3454', '#b4dcf8': '#214a7c', '#f7d698': '#5e4c27', '#a6ddc3': '#1f5a4a', '#c9baf6': '#493a88' }; // the last five are the floors of the cards
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), now = { strokeStyle: new Map(), fillStyle: new Map() }, heard = [];
  const root = document.documentElement, slow = !matchMedia('(prefers-reduced-motion: reduce)').matches, TIME = 2300;
  const api = { n: 0, k: 0, night: root.classList.contains('night'), on: f => heard.push(f), toggle };
  function set(k) { // k runs from 0 (day) to 1 (night), n is how dark it is
    api.k = k; const v = Math.max(0, Math.min(1, (k - .2) / .6)), n = api.n = v * v * (3 - 2 * v);
    for (const [p, list] of [['strokeStyle', line], ['fillStyle', fill]]) for (const d in list) { const a = rgb(d), b = rgb(list[d]); now[p].set(d, `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * n))})`); }
    heard.forEach(f => f());
  }
  for (const p of ['strokeStyle', 'fillStyle']) { const own = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, p); Object.defineProperty(CanvasRenderingContext2D.prototype, p, { ...own, set(v) { own.set.call(this, api.n && now[p].get(v) || v); } }); }
  let run = 0;
  function toggle() {
    api.night = !api.night; try { localStorage.setItem('ivt_sky', api.night ? 'night' : 'day'); } catch {}
    const go = api.night ? 1 : -1, my = ++run; let last = performance.now(); setTimeout(paint, slow ? 350 : 0); root.classList.add('turning'); setTimeout(() => { if (my === run) root.classList.remove('turning'); }, 1900);
    if (!slow) return set(api.night ? 1 : 0);
    const step = t => { if (my !== run) return; const k = Math.max(0, Math.min(1, api.k + go * Math.min(60, t - last) / TIME)); last = t; set(k); if (k > 0 && k < 1 || (go > 0 ? k < 1 : k > 0)) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  const meta = document.querySelector('meta[name=theme-color]');
  function paint() { root.classList.toggle('night', api.night); meta.content = api.night ? '#13133b' : '#eceffb'; }
  set(api.night ? 1 : 0); paint(); return api;
})();
