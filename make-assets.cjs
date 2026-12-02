// Builds the Android icon and splash source images from the app icon artwork.
// 1) Save the artwork as  assets\app-icon-source.jpg
// 2) Run from the project root:  node make-assets.cjs
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const input = process.argv[2] || path.join('assets', 'app-icon-source.jpg');
const outDir = 'assets';

// Background gradient measured from the artwork (quadratic in x, linear in y)
const K = [
  [250.6794, 27.3978, -66.6061, -0.3461],
  [235.1182, 29.9251, -83.8387, -0.3545],
  [156.5239, 1.6464, -80.2471, -0.2959],
];
const bgAt = (u, v, c) => K[c][0] + K[c][1] * u + K[c][2] * u * u + K[c][3] * v;
const clamp = (x) => Math.max(0, Math.min(255, Math.round(x)));
const GREEN = [3, 63, 37];
const GREEN_LUM = 0.299 * GREEN[0] + 0.587 * GREEN[1] + 0.114 * GREEN[2];

(async () => {
  if (!fs.existsSync(input)) {
    console.error('Artwork not found: ' + input);
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });

  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;

  // Work out how much of each pixel is the dark green logo
  const alpha = new Float32Array(W * H);
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const u = (x + 0.5) / W;
      const v = (y + 0.5) / H;
      const bl = 0.299 * bgAt(u, v, 0) + 0.587 * bgAt(u, v, 1) + 0.114 * bgAt(u, v, 2);
      let a = (bl - lum) / (bl - GREEN_LUM);
      a = Math.max(0, Math.min(1, a));
      if (a < 0.04) a = 0;
      if (a > 0.96) a = 1;
      alpha[y * W + x] = a;
      if (a > 0.5) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const logoRaw = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const o = (y * cw + x) * 4;
      logoRaw[o] = GREEN[0];
      logoRaw[o + 1] = GREEN[1];
      logoRaw[o + 2] = GREEN[2];
      logoRaw[o + 3] = Math.round(alpha[(y + minY) * W + (x + minX)] * 255);
    }
  }
  const logoPng = await sharp(logoRaw, { raw: { width: cw, height: ch, channels: 4 } }).png().toBuffer();

  const gradient = async (size) => {
    const buf = Buffer.alloc(size * size * 3);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const o = (y * size + x) * 3;
        const u = (x + 0.5) / size;
        const v = (y + 0.5) / size;
        buf[o] = clamp(bgAt(u, v, 0));
        buf[o + 1] = clamp(bgAt(u, v, 1));
        buf[o + 2] = clamp(bgAt(u, v, 2));
      }
    }
    return sharp(buf, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer();
  };

  const withLogo = async (baseInput, size, frac, file) => {
    const h = Math.round(size * frac);
    const { data: l, info: li } = await sharp(logoPng).resize({ height: h }).png().toBuffer({ resolveWithObject: true });
    await sharp(baseInput)
      .composite([{ input: l, left: Math.round((size - li.width) / 2), top: Math.round((size - li.height) / 2) }])
      .png()
      .toFile(path.join(outDir, file));
    console.log('made', path.join(outDir, file));
  };

  const grad = await gradient(1024);
  await sharp(grad).png().toFile(path.join(outDir, 'icon-background.png'));
  console.log('made', path.join(outDir, 'icon-background.png'));

  const clear = { create: { width: 1500, height: 1500, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } };
  await withLogo(clear, 1500, 0.64, 'icon-foreground.png');
  await withLogo(grad, 1024, 0.76, 'icon-only.png');

  const mid = [0, 1, 2].map((c) => clamp(bgAt(0.5, 0.5, c)));
  const solid = { create: { width: 2732, height: 2732, channels: 3, background: { r: mid[0], g: mid[1], b: mid[2] } } };
  await withLogo(solid, 2732, 0.30, 'splash-source.jpeg');

  const hex = '#' + mid.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
  console.log('Done. Splash colour: ' + hex);
})();
