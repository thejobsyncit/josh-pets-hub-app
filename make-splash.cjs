const sharp = require('sharp');
const path = require('path');

(async () => {
  const input = path.join('assets', 'splash-source.jpeg');
  const logoSize = 1400;
  const canvas = 2732;
  const pad = (canvas - logoSize) / 2;

  const small = await sharp(input).resize(logoSize, logoSize).toBuffer();
  const big = await sharp(small)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, extendWith: 'copy' })
    .png()
    .toBuffer();

  await sharp(big).toFile(path.join('assets', 'splash.png'));
  await sharp(big).toFile(path.join('assets', 'splash-dark.png'));
  console.log('made assets/splash.png and assets/splash-dark.png');
})();