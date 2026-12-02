// Makes public/splash-logo.png: your logo with the yellow background removed (transparent).
const sharp = require('sharp');
const fs = require('fs');

const INPUT = 'assets/splash-source.jpeg';
const OUTPUT = 'public/splash-logo.png';
const SIZE = 900;      // output width/height in pixels
const STEP = 10;       // how different a neighbouring pixel may be and still count as background
const TOL = [14, 16, 26]; // how far a pixel may differ from the background colour of its column (R, G, B)
const FEATHER = 1;     // edge softening in pixels

let ref = null; // background colour of each column, taken from the top and bottom rows
function isBgColour(r, g, b, x) {
  return (
    Math.abs(r - ref[x][0]) <= TOL[0] &&
    Math.abs(g - ref[x][1]) <= TOL[1] &&
    Math.abs(b - ref[x][2]) <= TOL[2]
  );
}

(async () => {
  fs.mkdirSync('public', { recursive: true });
  const { data, info } = await sharp(INPUT)
    .resize(SIZE, SIZE, { fit: 'inside' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  const N = w * h;
  const bg = new Uint8Array(N);          // 1 = background
  const queue = new Int32Array(N);
  let head = 0, tail = 0;

  const px = (i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];

  // background colour per column = average of the top 3 and bottom 3 rows
  ref = [];
  for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, c = 0;
    for (const y of [0, 1, 2, h - 3, h - 2, h - 1]) {
      const [pr, pg, pb] = px(y * w + x); r += pr; g += pg; b += pb; c++;
    }
    ref.push([r / c, g / c, b / c]);
  }
  const push = (i) => { bg[i] = 1; queue[tail++] = i; };

  // seeds: every background-looking pixel on the border
  for (let x = 0; x < w; x++) {
    for (const y of [0, h - 1]) {
      const i = y * w + x; const [r, g, b] = px(i);
      if (!bg[i] && isBgColour(r, g, b, i % w)) push(i);
    }
  }
  for (let y = 0; y < h; y++) {
    for (const x of [0, w - 1]) {
      const i = y * w + x; const [r, g, b] = px(i);
      if (!bg[i] && isBgColour(r, g, b, i % w)) push(i);
    }
  }

  // flood fill: spread to neighbours that look like background and change slowly
  while (head < tail) {
    const i = queue[head++];
    const x = i % w, y = (i / w) | 0;
    const [r0, g0, b0] = px(i);
    const nb = [];
    if (x > 0) nb.push(i - 1);
    if (x < w - 1) nb.push(i + 1);
    if (y > 0) nb.push(i - w);
    if (y < h - 1) nb.push(i + w);
    for (const j of nb) {
      if (bg[j]) continue;
      const [r, g, b] = px(j);
      if (!isBgColour(r, g, b, j % w)) continue;
      const d = Math.abs(r - r0) + Math.abs(g - g0) + Math.abs(b - b0);
      if (d <= STEP) push(j);
    }
  }

  // alpha: 0 for background, 255 for logo, then soften the edge a little
  let alpha = new Float32Array(N);
  for (let i = 0; i < N; i++) alpha[i] = bg[i] ? 0 : 255;
  for (let pass = 0; pass < FEATHER; pass++) {
    const out = new Float32Array(N);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let s = 0, c = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            s += alpha[yy * w + xx]; c++;
          }
        }
        out[y * w + x] = s / c;
      }
    }
    alpha = out;
  }

  const outBuf = Buffer.from(data);
  for (let i = 0; i < N; i++) outBuf[i * 4 + 3] = Math.round(alpha[i]);
  await sharp(outBuf, { raw: { width: w, height: h, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT);
  const removed = bg.reduce((a, v) => a + v, 0);
  console.log('made ' + OUTPUT + ' (' + w + 'x' + h + '), background removed: ' + Math.round((removed / N) * 100) + '%');
})();
