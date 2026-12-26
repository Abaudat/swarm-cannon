// Procedural textures (canvas). Nothing is loaded from disk.
import * as THREE from 'three';

function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function finish(c, { repeat = true, srgb = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

// value noise helper for textures
function noiseField(w, h, scale, seed) {
  const r = rng(seed); const gw = Math.ceil(w / scale) + 2, gh = Math.ceil(h / scale) + 2;
  const grid = new Float32Array(gw * gh); for (let i = 0; i < grid.length; i++) grid[i] = r();
  // make it tile
  for (let y = 0; y < gh; y++) { grid[y * gw + gw - 2] = grid[y * gw]; grid[y * gw + gw - 1] = grid[y * gw + 1]; }
  for (let x = 0; x < gw; x++) { grid[(gh - 2) * gw + x] = grid[x]; grid[(gh - 1) * gw + x] = grid[gw + x]; }
  return (x, y) => {
    const fx = x / scale, fy = y / scale; const ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = fx - ix, ty = fy - iy; const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = grid[iy * gw + ix], b = grid[iy * gw + ix + 1], c = grid[(iy + 1) * gw + ix], d = grid[(iy + 1) * gw + ix + 1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

// Cobblestone road: colour map + bump map (tileable)
export function makeCobble() {
  const S = 512, c = canvas(S, S), ctx = c.getContext('2d');
  const b = canvas(S, S), bx = b.getContext('2d');
  const r = rng(11);
  ctx.fillStyle = '#3d4256'; ctx.fillRect(0, 0, S, S);
  bx.fillStyle = '#000'; bx.fillRect(0, 0, S, S);
  const rows = 8, rh = S / rows;
  for (let j = 0; j < rows; j++) {
    const n = 5 + (j % 2); const cw = S / n; const off = (j % 2) * cw * 0.5 + (r() - 0.5) * 8;
    for (let i = -1; i <= n; i++) {
      const x = i * cw + off + 3, y = j * rh + 3, w = cw - 6 + (r() - 0.5) * 6, h = rh - 6 + (r() - 0.5) * 4;
      const tone = 56 + r() * 34, warm = r() * 10;
      const wrapX = [0, -S, S];
      for (const ox of wrapX) {
        ctx.fillStyle = `rgb(${tone - 6 + warm},${tone - 2},${tone + 20})`;
        ctx.beginPath(); ctx.roundRect(x + ox, y, w, h, 10); ctx.fill();
        // frosty top light
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, 'rgba(190,210,255,0.22)'); g.addColorStop(0.5, 'rgba(120,140,200,0.04)'); g.addColorStop(1, 'rgba(0,0,20,0.25)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + ox, y, w, h, 10); ctx.fill();
        const gb = bx.createRadialGradient(x + ox + w / 2, y + h / 2, 2, x + ox + w / 2, y + h / 2, Math.max(w, h) * 0.62);
        gb.addColorStop(0, '#fff'); gb.addColorStop(1, '#222');
        bx.fillStyle = gb; bx.beginPath(); bx.roundRect(x + ox, y, w, h, 10); bx.fill();
      }
    }
  }
  // speckle and snow dust in the cracks
  for (let i = 0; i < 1800; i++) { ctx.fillStyle = `rgba(${200 + r() * 55},${215 + r() * 40},255,${r() * 0.18})`; ctx.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
  return { map: finish(c), bump: finish(b, { srgb: false }) };
}

// Snow ground: soft blue-white with sparkles
export function makeSnow() {
  const S = 512, c = canvas(S, S), ctx = c.getContext('2d');
  const n1 = noiseField(S, S, 64, 3), n2 = noiseField(S, S, 16, 4), n3 = noiseField(S, S, 5, 5);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = 0.55 * n1(x, y) + 0.3 * n2(x, y) + 0.15 * n3(x, y);
    const k = 0.78 + v * 0.22;
    const i = (y * S + x) * 4;
    img.data[i] = 205 * k; img.data[i + 1] = 222 * k; img.data[i + 2] = 255 * k; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const r = rng(9);
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`; ctx.fillRect(r() * S, r() * S, 1, 1); }
  return finish(c);
}

// Radial soft glow (additive sprites)
export function makeGlow() {
  const S = 128, c = canvas(S, S), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  return finish(c, { repeat: false });
}

// Soft round blob shadow
export function makeBlob() {
  const S = 64, c = canvas(S, S), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.55, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  return finish(c, { repeat: false });
}

// Number label (digits, x and + only)
const labelCache = new Map();
export function labelTexture(text, color = '#fff', glow = '#ffd37a') {
  const key = text + color + glow;
  if (labelCache.has(key)) return labelCache.get(key);
  const W = 256, H = 128, c = canvas(W, H), ctx = c.getContext('2d');
  ctx.font = '900 96px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = glow; ctx.shadowBlur = 22; ctx.fillStyle = glow; ctx.fillText(text, W / 2, H / 2 + 4);
  ctx.shadowBlur = 0; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(20,10,40,0.85)'; ctx.strokeText(text, W / 2, H / 2 + 4);
  ctx.fillStyle = color; ctx.fillText(text, W / 2, H / 2 + 4);
  const t = finish(c, { repeat: false });
  labelCache.set(key, t);
  return t;
}

// Stone for statues
export function makeStone() {
  const S = 256, c = canvas(S, S), ctx = c.getContext('2d');
  const n1 = noiseField(S, S, 32, 21), n2 = noiseField(S, S, 8, 22), n3 = noiseField(S, S, 3, 23);
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = 0.5 * n1(x, y) + 0.35 * n2(x, y) + 0.15 * n3(x, y);
    const k = 0.55 + v * 0.45; const i = (y * S + x) * 4;
    img.data[i] = 150 * k; img.data[i + 1] = 160 * k; img.data[i + 2] = 185 * k; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return finish(c);
}
