// zoom-icon.cjs
// Makes a zoomed-in copy of assets/icon-only.png so the symbol looks bigger.
// Usage (project root):  node zoom-icon.cjs 1.2
// Output: icon-assets/icon-only.png (1024 x 1024). The original file is not changed.

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ZOOM = parseFloat(process.argv[2] || '1.2');
const src = path.join('assets', 'icon-only.png');
const outDir = 'icon-assets';
const out = path.join(outDir, 'icon-only.png');

(async () => {
  if (!fs.existsSync(src)) {
    console.error('Not found: ' + src);
    process.exit(1);
  }
  if (!(ZOOM >= 1 && ZOOM <= 2)) {
    console.error('Zoom must be a number between 1 and 2, for example 1.2');
    process.exit(1);
  }

  const meta = await sharp(src).metadata();
  const size = Math.min(meta.width, meta.height);
  const crop = Math.round(size / ZOOM);
  const left = Math.round((meta.width - crop) / 2);
  const top = Math.round((meta.height - crop) / 2);

  fs.mkdirSync(outDir, { recursive: true });
  await sharp(src)
    .extract({ left, top, width: crop, height: crop })
    .resize(1024, 1024)
    .png()
    .toFile(out);

  console.log('Saved ' + out + ' (zoom ' + ZOOM + ', source ' + meta.width + 'x' + meta.height + ')');
})().catch((e) => {
  console.error('Error: ' + e.message);
  process.exit(1);
});
