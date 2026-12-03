// shrink-images.cjs
// Makes the photos in public/ smaller (same file names, same formats), so the app and website load faster.
// Usage (project root):
//   node shrink-images.cjs          -> dry run: only shows what it WOULD save, changes nothing
//   node shrink-images.cjs --apply  -> really replaces the files
// Undo: git restore public
// Skips logos, icons and favicons. Only replaces a file when the new one is at least 25% smaller.

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
sharp.cache(false); // Windows: do not keep image files open

const APPLY = process.argv.includes('--apply');
const ROOT = 'public';
const MAX_SIDE = 1200;          // big photos (heroes, banners)
const MAX_SIDE_TILES = 800;     // small tiles: departments and services
const SKIP = /(logo|icon|favicon|splash)/i;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(jpe?g|png)$/i.test(e.name)) out.push(p);
  }
  return out;
}

(async () => {
  if (!fs.existsSync(ROOT)) {
    console.error('Not found: ' + ROOT + '  (run this from the project root)');
    process.exit(1);
  }
  const files = walk(ROOT);
  let before = 0, after = 0, changed = 0, skipped = 0;

  for (const file of files) {
    const name = path.basename(file);
    const size = fs.statSync(file).size;
    if (SKIP.test(name) || size < 150 * 1024) { skipped++; continue; }

    const isTile = /[\\/](departments|services)[\\/]/i.test(file);
    const maxSide = isTile ? MAX_SIDE_TILES : MAX_SIDE;
    const isPng = /\.png$/i.test(name);

    let img = sharp(fs.readFileSync(file)).rotate().resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true });
    img = isPng
      ? img.png({ compressionLevel: 9, palette: true, quality: 90, dither: 1 })
      : img.jpeg({ quality: 80, mozjpeg: true });

    let buf;
    try {
      buf = await img.toBuffer();
    } catch (e) {
      console.log('  could not read, skipped: ' + file + ' (' + e.message + ')');
      skipped++;
      continue;
    }

    if (buf.length > size * 0.75) { skipped++; continue; }

    before += size;
    after += buf.length;
    changed++;
    console.log(
      (APPLY ? '  shrunk  ' : '  would shrink  ') +
      file + '  ' + (size / 1048576).toFixed(2) + ' MB -> ' + (buf.length / 1048576).toFixed(2) + ' MB'
    );
    if (APPLY) fs.writeFileSync(file, buf);
  }

  console.log('');
  console.log((APPLY ? 'Done. ' : 'DRY RUN, nothing changed. ') +
    changed + ' files, ' + (before / 1048576).toFixed(1) + ' MB -> ' + (after / 1048576).toFixed(1) +
    ' MB (saves ' + ((before - after) / 1048576).toFixed(1) + ' MB). Skipped: ' + skipped + '.');
  if (!APPLY) console.log('To really do it: node shrink-images.cjs --apply');
})();
