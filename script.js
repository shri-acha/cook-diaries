const toggleBtn = document.getElementById('theme_toggle');
const body = document.body;
// Apply saved preference on load
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) {}
if (saved === 'dark') body.classList.add('dark-mode');
if (saved === 'light') body.classList.add('light-mode');
toggleBtn.addEventListener('click', () => {
  const isDark = body.classList.contains('dark-mode') ||
    (!body.classList.contains('light-mode') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (isDark) {
    body.classList.remove('dark-mode');
    body.classList.add('light-mode');
    try { localStorage.setItem('theme', 'light'); } catch (e) {}
  } else {
    body.classList.remove('light-mode');
    body.classList.add('dark-mode');
    try { localStorage.setItem('theme', 'dark'); } catch (e) {}
  }
  drawSet();
});
// Thanks to: https://codepen.io/Irina-T/pen/bqyPvP
// https://en.m.wikipedia.org/wiki/Mandelbrot_set
//
// The canvas is sized to the window (at reduced resolution for speed) and
// one unit of the complex plane always covers the same number of pixels on
// both axes, so the fractal keeps its shape on phones and wide screens.
const canvas = document.getElementById('mb_set');
const ctx = canvas.getContext('2d');
const hue = 126;

function checkCondition(x, y) {
  let real = x;
  let imag = y;
  const maxI = 100;
  for (let i = 0; i < maxI; i++) {
    const tempReal = real * real - imag * imag + x;
    const tempImag = 2 * real * imag + y;
    real = tempReal;
    imag = tempImag;
    if (real * imag > 5) return (i / maxI) * 100;
  }
  return 0;
}

// HSL (h in degrees, l in percent, s = 100%) to RGB bytes.
function hslToRgb(h, l) {
  l /= 100;
  const a = Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

function drawSet() {
  if (getComputedStyle(canvas).display === 'none') return;
  const scale = Math.min(1, 700 / Math.max(window.innerWidth, window.innerHeight));
  const w = Math.max(1, Math.round(window.innerWidth * scale));
  const h = Math.max(1, Math.round(window.innerHeight * scale));
  canvas.width = w;
  canvas.height = h;
  // Show the region x in [-3.1, 1.9], y in [-2, 2], fitted without stretching.
  const unit = Math.max(5 / w, 4 / h);
  const cx = -0.6, cy = 0;
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let py = 0; py < h; py++) {
    const y = cy + (py - h / 2) * unit;
    for (let px = 0; px < w; px++) {
      const x = cx + (px - w / 2) * unit;
      const v = checkCondition(x, y);
      const [r, g, b] = v === 0 ? [0, 0, 0] : hslToRgb(hue, v);
      const o = (py * w + px) * 4;
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

let resizeTimer;
let lastW = window.innerWidth;
window.addEventListener('resize', () => {
  // Phones fire resize when the address bar shows or hides; only redraw on width changes.
  if (window.innerWidth === lastW) return;
  lastW = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawSet, 200);
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', drawSet);
drawSet();
