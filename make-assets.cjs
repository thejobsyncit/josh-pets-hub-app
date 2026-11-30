// Makes the icon and splash source images from the website logo.
// Run from the project root:  node make-assets.cjs
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const input = process.argv[2] || path.join('public', 'logo_original.png');
const outDir = 'assets';

(async () => {
  if (!fs.existsSync(input)) {
    console.error('Logo not found: ' + input);
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });

  const { data, info } = await sharp(input)
    .flatten({ background: '#ffffff' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (Math.min(r, g, b) >= 248) {
        data[i] = 255; data[i + 1] = 255; data[i + 2] = 255;
      } else if (r + g + b < 740) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropped = await sharp(data, { raw: { width, height, channels: 3 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .png()
    .toBuffer();

  const place = async (canvas, frac, file) => {
    const h = Math.round(canvas * frac);
    const { data: buf, info: li } = await sharp(cropped)
      .resize({ height: h })
      .png()
      .toBuffer({ resolveWithObject: true });
    await sharp({ create: { width: canvas, height: canvas, channels: 3, background: '#ffffff' } })
      .composite([{ input: buf, left: Math.round((canvas - li.width) / 2), top: Math.round((canvas - li.height) / 2) }])
      .png()
      .toFile(path.join(outDir, file));
    console.log('made', path.join(outDir, file));
  };

  await place(1024, 0.80, 'icon-only.png');
  await place(1024, 0.58, 'icon-foreground.png');
  await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#ffffff' } })
    .png()
    .toFile(path.join(outDir, 'icon-background.png'));
  console.log('made', path.join(outDir, 'icon-background.png'));
  await place(2732, 0.30, 'splash.png');
  console.log('Done. Logo area found: ' + (maxX - minX + 1) + ' x ' + (maxY - minY + 1));
})();
