// Pixel-art rotating Earth + pixel sun, drawn on tiny canvases (scaled up with CSS image-rendering:pixelated)
const hash = (x, y, z) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const sm = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const c = (i, j, k) => hash(xi + i, yi + j, zi + k);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
              lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf), zf);
}
const fbm = (x, y, z) => noise(x, y, z) * .6 + noise(x * 2.1, y * 2.1, z * 2.1) * .3 + noise(x * 4.3, y * 4.3, z * 4.3) * .1;
const rgb = h => [h >> 16, (h >> 8) & 255, h & 255];
// [shadow, mid, light]
const OCEAN = [0x4458c4, 0x5b8def, 0x7cc0ff].map(rgb), LAND = [0x2c8a62, 0x4fae2c, 0x86d62e].map(rgb);
const CLOUD = [0xaebce8, 0xe6eeff, 0xffffff].map(rgb), ICE = [0x9cc7ee, 0xcfe9ff, 0xf2faff].map(rgb), RIM = rgb(0x141a4a);

export function initGlobe(canvas) {
  const N = 50, ctx = canvas.getContext('2d'); canvas.width = canvas.height = N;
  const img = ctx.createImageData(N, N), d = img.data;
  function draw(rot) {
    const cr = Math.cos(rot), sr = Math.sin(rot), cl = rot * 1.25, ccr = Math.cos(cl), csr = Math.sin(cl);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const nx = (x + .5 - N / 2) / (N / 2), ny = (y + .5 - N / 2) / (N / 2), r2 = nx * nx + ny * ny, i = (y * N + x) * 4;
      if (r2 > 1) { d[i + 3] = 0; continue; }
      const nz = Math.sqrt(1 - r2), py = -ny;
      const lit = -nx * .5 - ny * .45 + nz * .75, lv = lit > .5 ? 2 : lit > .08 ? 1 : 0;
      let c;
      if (r2 > .9) c = RIM;
      else {
        const px = nx * cr + nz * sr, pz = -nx * sr + nz * cr;
        const cx = nx * ccr + nz * csr, cz = -nx * csr + nz * ccr;
        if (Math.abs(py) > .84) c = ICE[lv];
        else if (fbm(cx * 2.6 + 9, py * 2.6, cz * 2.6) > .66) c = CLOUD[lv];
        else if (fbm(px * 1.8 + 3, py * 1.8, pz * 1.8) > .585) c = LAND[lv];
        else c = OCEAN[lv];
      }
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  let rot = 0; draw(rot);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => draw(rot += .07), 130); // stepped, retro frame rate
}

export function drawSun(canvas) {
  const N = 16, ctx = canvas.getContext('2d'); canvas.width = canvas.height = N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + .5 - N / 2, dy = y + .5 - N / 2, r = Math.hypot(dx, dy);
    if (r > 7.5) continue;
    ctx.fillStyle = r > 6.2 ? '#ffb300' : (dx + dy > 5 ? '#ffc61a' : '#ffd93b');
    ctx.fillRect(x, y, 1, 1);
  }
  ctx.fillStyle = '#f4b36b'; [[6, 6], [7, 6], [6, 7], [9, 8], [8, 9], [9, 9], [5, 10]].forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
}
