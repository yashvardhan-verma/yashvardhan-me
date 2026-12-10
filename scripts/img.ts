// Prepare a photo for the repo: fix rotation, resize to at most 2400px wide, strip all metadata
// (EXIF, GPS location, camera info) and write a JPEG. Astro makes the AVIF/WebP sizes at build time.
//
//   npm run img -- <input> <output.jpg> [maxWidth]
//   npm run img -- ~/Downloads/IMG_1457.JPG src/assets/images/work/llm-qa-desk.jpg

import sharp from 'sharp';
import { statSync } from 'node:fs';

const [input, output, max = '2400'] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: npm run img -- <input> <output.jpg> [maxWidth]');
  process.exit(1);
}
if (!/\.jpe?g$/i.test(output)) {
  console.error('output must be a .jpg file');
  process.exit(1);
}

const info = await sharp(input)
  .rotate() // apply EXIF orientation before the metadata is dropped
  .resize({ width: Number(max), withoutEnlargement: true })
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(output); // sharp writes no metadata unless asked to

const kb = (n: number) => `${Math.round(n / 1024)} KB`;
console.log(`${output}: ${info.width}×${info.height}, ${kb(statSync(input).size)} → ${kb(info.size)}, metadata stripped`);
