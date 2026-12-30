import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'assets', 'products');
const catalog = fs.readFileSync(path.join(root, 'src', 'data', 'catalog.ts'), 'utf8');
const expected = [...catalog.matchAll(/imageFile: "([^"]+)"/g)].map((m) => m[1]);
const expectedSet = new Set(expected);

function canonicalName(filename) {
  let name = filename;
  if (name === 'placeholder.jpg') return name;

  for (let i = 0; i < 6; i++) {
    const dbl = name.match(/^(.+?)\.(jpe?g|webp)\.(jpe?g|webp|JPG|JPEG|WEBP)$/i);
    if (dbl) {
      const ext = dbl[2].toLowerCase().replace('jpeg', 'jpg');
      name = `${dbl[1]}.${ext}`;
      continue;
    }
    break;
  }

  const up = name.match(/^(.+)\.(JPE?G|WEBP)$/i);
  if (up) {
    const ext = up[2].toLowerCase().replace('jpeg', 'jpg');
    name = `${up[1]}.${ext}`;
  }

  return name;
}

function resolveTarget(filename) {
  const canon = canonicalName(filename);
  if (expectedSet.has(canon)) return canon;

  const lower = canon.toLowerCase();
  const hit = expected.find((name) => name.toLowerCase() === lower);
  return hit ?? null;
}

const files = fs.readdirSync(dir);
const renames = [];
const ok = [];
const unknown = [];
const unsupported = [];

for (const file of files) {
  if (file === 'placeholder.jpg') continue;

  if (/\.(cr3|cr2|raw|heic|png)$/i.test(file)) {
    unsupported.push(file);
    continue;
  }

  const target = resolveTarget(file);
  if (!target) {
    unknown.push(file);
    continue;
  }

  if (file === target) {
    ok.push(file);
    continue;
  }

  const from = path.join(dir, file);
  const to = path.join(dir, target);

  if (file.toLowerCase() === target.toLowerCase()) {
    if (file !== target) {
      const temp = path.join(dir, `.__rename__${Date.now()}__${target}`);
      fs.renameSync(from, temp);
      fs.renameSync(temp, to);
      renames.push({ from: file, to: target });
    } else {
      ok.push(file);
    }
    continue;
  }

  if (fs.existsSync(to)) {
    throw new Error(`Would overwrite existing file: ${target} (from ${file})`);
  }

  fs.renameSync(from, to);
  renames.push({ from: file, to: target });
}

const onDisk = new Set(
  fs.readdirSync(dir).filter((file) => file !== 'placeholder.jpg'),
);
const matched = [...onDisk].filter((file) => expectedSet.has(file));
const stillNeed = expected.filter((file) => !onDisk.has(file));

console.log(
  JSON.stringify(
    {
      renamed: renames,
      alreadyOk: ok.length,
      matchedImages: matched.length,
      totalExpected: expected.length,
      stillNeedPhotos: stillNeed.length,
      unknown,
      unsupported,
    },
    null,
    2,
  ),
);