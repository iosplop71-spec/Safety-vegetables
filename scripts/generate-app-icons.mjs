/**
 * Build Expo icon assets from the in-app placeholder logo.
 * Source: assets/products/placeholder.jpg (same artwork as brand-icon.jpg).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'assets', 'products', 'placeholder.jpg');
const cream = { r: 253, g: 251, b: 247, alpha: 1 };
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

async function knockoutWhite(buffer, width, height) {
  const pixels = Buffer.from(buffer);
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] > 248 && pixels[i + 1] > 248 && pixels[i + 2] > 248) {
      pixels[i] = 0;
      pixels[i + 1] = 0;
      pixels[i + 2] = 0;
      pixels[i + 3] = 0;
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 4 } });
}

async function logoOnTransparent(size, padRatio) {
  const pad = Math.round(size * padRatio);
  const inner = size - pad * 2;
  const { data, info } = await sharp(source)
    .resize(inner, inner, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return (await knockoutWhite(data, info.width, info.height))
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: transparent })
    .png();
}

async function containOnCanvas(size, padRatio, background) {
  const transparentLogo = await logoOnTransparent(size, padRatio);
  return sharp(await transparentLogo.toBuffer()).flatten({ background }).png();
}

async function writePng(image, dest) {
  await image.toFile(path.join(root, dest));
  const meta = await sharp(path.join(root, dest)).metadata();
  console.log(dest, meta.width, meta.height);
}

const { data, info } = await sharp(source)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const silhouette = Buffer.from(data);
for (let i = 0; i < silhouette.length; i += 4) {
  const luminance = 0.2126 * silhouette[i] + 0.7152 * silhouette[i + 1] + 0.0722 * silhouette[i + 2];
  const on = luminance < 245;
  silhouette[i] = 128;
  silhouette[i + 1] = 128;
  silhouette[i + 2] = 128;
  silhouette[i + 3] = on ? 255 : 0;
}

const monoInner = await sharp(silhouette, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png()
  .toBuffer();

const fgPad = Math.round(1024 * 0.18);
const fgInner = 1024 - fgPad * 2;

await writePng(await containOnCanvas(1024, 0.08, cream), 'assets/icon.png');
await writePng(await logoOnTransparent(1024, 0.1), 'assets/splash-icon.png');
await writePng(await containOnCanvas(192, 0.06, cream), 'assets/favicon.png');

await writePng(
  sharp({
    create: { width: 1024, height: 1024, channels: 3, background: { r: 253, g: 251, b: 247 } },
  }).png(),
  'assets/android-icon-background.png',
);

await writePng(await logoOnTransparent(1024, 0.18), 'assets/android-icon-foreground.png');

await writePng(
  sharp(monoInner)
    .resize(fgInner, fgInner, { fit: 'contain', background: transparent })
    .ensureAlpha()
    .extend({
      top: fgPad,
      bottom: fgPad,
      left: fgPad,
      right: fgPad,
      background: transparent,
    })
    .png(),
  'assets/android-icon-monochrome.png',
);
