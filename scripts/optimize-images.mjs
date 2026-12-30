/**
 * Resize + re-encode product photos for mobile catalog cards.
 *
 *   node scripts/optimize-images.mjs
 *   npm run optimize-images
 *
 * Writes WebP (max 1024px, quality 78). Keeps assets/products/placeholder.jpg.
 * Updates catalog imageFile entries, IMAGE_CHECKLIST.md, and seed order photos.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'assets', 'products');
const MAX_EDGE = 1024;
const WEBP_QUALITY = 78;
const SKIP_WEBP_BYTES = 80 * 1024;
const IMAGE_RE = /\.(jpe?g|webp)$/i;
const PLACEHOLDER = 'placeholder.jpg';

function dirBytes(folder) {
  return fs.readdirSync(folder).reduce((sum, name) => {
    const full = path.join(folder, name);
    return sum + fs.statSync(full).size;
  }, 0);
}

function mb(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function toWebpName(filename) {
  return filename.replace(/\.(jpe?g|webp)$/i, '.webp');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function unlinkRetry(target, attempts = 8) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      fs.unlinkSync(target);
      return;
    } catch (error) {
      lastError = error;
      const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
      if (code !== 'EBUSY' && code !== 'EPERM' && code !== 'EACCES') throw error;
      await sleep(150 * (i + 1));
    }
  }
  throw lastError;
}

async function renameRetry(from, to, attempts = 8) {
  let lastError;
  for (let i = 0; i < attempts; i += 1) {
    try {
      fs.renameSync(from, to);
      return;
    } catch (error) {
      lastError = error;
      const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
      if (code !== 'EBUSY' && code !== 'EPERM' && code !== 'EACCES') throw error;
      await sleep(150 * (i + 1));
    }
  }
  throw lastError;
}

function rewriteTextFiles() {
  const catalogPath = path.join(root, 'src', 'data', 'catalog.ts');
  const checklistPath = path.join(root, 'IMAGE_CHECKLIST.md');
  const storePath = path.join(root, 'src', 'store', 'MarketContext.tsx');
  const builderPath = path.join(root, 'scripts', 'build-catalog.mjs');

  const catalog = fs.readFileSync(catalogPath, 'utf8');
  fs.writeFileSync(
    catalogPath,
    catalog.replace(/imageFile: "([^"]+)\.jpg"/g, 'imageFile: "$1.webp"'),
  );

  const checklist = fs.readFileSync(checklistPath, 'utf8');
  fs.writeFileSync(
    checklistPath,
    checklist.replace(/`([a-z0-9-]+)\.jpg`/g, '`$1.webp`'),
  );

  const store = fs.readFileSync(storePath, 'utf8');
  fs.writeFileSync(
    storePath,
    store.replace(/imageFile: '([^']+)\.jpg'/g, "imageFile: '$1.webp'"),
  );

  const builder = fs.readFileSync(builderPath, 'utf8');
  fs.writeFileSync(builderPath, builder.replace("imageFile: `${id}.jpg`", 'imageFile: `${id}.webp`'));
}

const beforeBytes = dirBytes(dir);
const files = fs.readdirSync(dir).filter((name) => name !== PLACEHOLDER && IMAGE_RE.test(name));
const converted = [];
const skipped = [];
const failed = [];

for (const name of files) {
  const from = path.join(dir, name);
  const toName = toWebpName(name);
  const to = path.join(dir, toName);
  const stat = fs.statSync(from);

  try {
    const buffer = fs.readFileSync(from);
    const image = sharp(buffer).rotate();
    const meta = await image.metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const alreadySmallWebp =
      name.toLowerCase().endsWith('.webp') &&
      stat.size <= SKIP_WEBP_BYTES &&
      width <= MAX_EDGE &&
      height <= MAX_EDGE;

    if (alreadySmallWebp) {
      skipped.push({ name, reason: 'already small webp', bytes: stat.size });
      continue;
    }

    const tmp = path.join(dir, `.__opt__${process.hrtime.bigint()}__${toName}`);
    await image
      .resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toFile(tmp);
    image.destroy();

    const outStat = fs.statSync(tmp);
    if (name.toLowerCase().endsWith('.webp') && outStat.size >= stat.size * 0.95) {
      fs.unlinkSync(tmp);
      skipped.push({ name, reason: 're-encode not smaller', bytes: stat.size });
      continue;
    }

    if (fs.existsSync(to) && path.resolve(to) !== path.resolve(from)) {
      await unlinkRetry(to);
    }
    await renameRetry(tmp, to);
    if (path.resolve(from) !== path.resolve(to) && fs.existsSync(from)) {
      await unlinkRetry(from);
    }

    converted.push({
      from: name,
      to: toName,
      before: stat.size,
      after: outStat.size,
      size: `${width}x${height}`,
    });
  } catch (error) {
    failed.push({ name, error: error instanceof Error ? error.message : String(error) });
  }
}

rewriteTextFiles();

const afterBytes = dirBytes(dir);
const leftoverRaw = fs
  .readdirSync(dir)
  .filter((name) => /\.(cr3|cr2|raw|heic|png|jpe?g)$/i.test(name) && name !== PLACEHOLDER);

console.log(
  JSON.stringify(
    {
      maxEdge: MAX_EDGE,
      quality: WEBP_QUALITY,
      filesSeen: files.length,
      converted: converted.length,
      skipped: skipped.length,
      failed,
      leftoverNonWebp: leftoverRaw,
      productsBefore: mb(beforeBytes),
      productsAfter: mb(afterBytes),
      saved: mb(beforeBytes - afterBytes),
    },
    null,
    2,
  ),
);
