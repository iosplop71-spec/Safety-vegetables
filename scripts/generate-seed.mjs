import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(root, 'src', 'data', 'catalog.ts');
const outPath = path.join(root, 'supabase', 'seed.sql');

const src = fs.readFileSync(catalogPath, 'utf8');

function extractExportArray(name) {
  const marker = `export const ${name}`;
  const start = src.indexOf(marker);
  if (start < 0) throw new Error(`Missing export ${name}`);
  const eq = src.indexOf('=', start);
  const bracket = src.indexOf('[', eq);
  let depth = 0;
  for (let i = bracket; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === '[') depth += 1;
    else if (ch === ']') {
      depth -= 1;
      if (depth === 0) return src.slice(bracket, i + 1);
    }
  }
  throw new Error(`Unclosed array ${name}`);
}

function evalArray(text) {
  return Function(`"use strict"; return (${text});`)();
}

function sqlStr(value) {
  if (value == null) return 'NULL';
  return `'${String(value).replace(/'/g, "''")}'`;
}

function sqlBool(value) {
  return value ? 'true' : 'false';
}

const categories = evalArray(extractExportArray('categories')).filter((c) => c.id !== 'all');
const subcategories = evalArray(extractExportArray('subcategories'));
const products = evalArray(extractExportArray('products'));

if (products.length === 0) {
  throw new Error('Catalog products array is empty');
}

const lines = [];
lines.push('-- Auto-generated from src/data/catalog.ts. Re-run: node scripts/generate-seed.mjs');
lines.push('-- Safe to re-run: upserts catalog rows. Does not touch customer carts or orders.');
lines.push('');

lines.push('-- Categories');
lines.push('insert into public.categories (id, name, name_km, icon, sort_order) values');
lines.push(
  categories
    .map((c, i) => `  (${sqlStr(c.id)}, ${sqlStr(c.name)}, ${sqlStr(c.nameKm)}, ${sqlStr(c.icon ?? null)}, ${i})`)
    .join(',\n') + '',
);
lines.push('on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, icon = excluded.icon, sort_order = excluded.sort_order;');
lines.push('');

lines.push('-- Subcategories');
lines.push('insert into public.subcategories (id, category_id, name, name_km, sort_order) values');
lines.push(
  subcategories
    .map(
      (s, i) =>
        `  (${sqlStr(s.id)}, ${sqlStr(s.categoryId)}, ${sqlStr(s.name)}, ${sqlStr(s.nameKm)}, ${i})`,
    )
    .join(',\n'),
);
lines.push(
  'on conflict (id) do update set category_id = excluded.category_id, name = excluded.name, name_km = excluded.name_km, sort_order = excluded.sort_order;',
);
lines.push('');

lines.push(`-- Products (${products.length})`);
const chunkSize = 40;
for (let offset = 0; offset < products.length; offset += chunkSize) {
  const chunk = products.slice(offset, offset + chunkSize);
  lines.push(
    'insert into public.products (id, name, name_km, category_id, subcategory_id, price_riel, unit, image_file, in_stock) values',
  );
  lines.push(
    chunk
      .map(
        (p) =>
          `  (${sqlStr(p.id)}, ${sqlStr(p.name)}, ${sqlStr(p.nameKm)}, ${sqlStr(p.category)}, ${sqlStr(p.subcategory)}, ${p.priceRiel}, ${sqlStr(p.unit)}, ${sqlStr(p.imageFile)}, ${sqlBool(p.inStock)})`,
      )
      .join(',\n'),
  );
  lines.push(
    'on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, category_id = excluded.category_id, subcategory_id = excluded.subcategory_id, price_riel = excluded.price_riel, unit = excluded.unit, image_file = excluded.image_file, in_stock = excluded.in_stock;',
  );
  lines.push('');
}

const keepList = products.map((p) => sqlStr(p.id)).join(', ');
lines.push('-- Remove products no longer on the shop menu. Keep rows still in carts or orders.');
lines.push(`update public.products set in_stock = false
where id not in (${keepList})
  and (
    exists (select 1 from public.cart_items c where c.product_id = products.id)
    or exists (select 1 from public.order_items o where o.product_id = products.id)
  );`);
lines.push('');
lines.push(`delete from public.product_options po
using public.product_option_groups g
where po.group_id = g.id and g.product_id not in (${keepList})
  and not exists (select 1 from public.cart_items c where c.product_id = g.product_id)
  and not exists (select 1 from public.order_items o where o.product_id = g.product_id);`);
lines.push('');
lines.push(`delete from public.product_option_groups g
where g.product_id not in (${keepList})
  and not exists (select 1 from public.cart_items c where c.product_id = g.product_id)
  and not exists (select 1 from public.order_items o where o.product_id = g.product_id);`);
lines.push('');
lines.push(`delete from public.products p
where p.id not in (${keepList})
  and not exists (select 1 from public.cart_items c where c.product_id = p.id)
  and not exists (select 1 from public.order_items o where o.product_id = p.id);`);
lines.push('');
lines.push(`-- ${products.length} products seeded. image_file names match assets/products/*.{webp,jpg}.`);
lines.push('');
lines.push('-- Sample option groups (watermelon cut, chicken skin). Safe to re-run.');
lines.push(`insert into public.product_option_groups (id, product_id, name, name_km, required, sort_order)
values
  ('a1111111-1111-4111-8111-111111111111', 'red-watermelon', 'Cut', 'កាត់', true, 0),
  ('a2222222-2222-4222-8222-222222222222', 'chicken-wing-flats-with-tips', 'Skin', 'ស្បែក', true, 0)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, required = excluded.required;`);
lines.push('');
lines.push(`insert into public.product_options (id, group_id, name, name_km, price_delta_riel, in_stock, sort_order)
values
  ('b1111111-1111-4111-8111-111111111111', 'a1111111-1111-4111-8111-111111111111', 'Whole fruit', 'ទាំងផ្លែ', 0, true, 0),
  ('b1111111-1111-4111-8111-111111111112', 'a1111111-1111-4111-8111-111111111111', 'Half', 'កន្លះ', 0, true, 1),
  ('b2222222-2222-4222-8222-222222222221', 'a2222222-2222-4222-8222-222222222222', 'Skin on', 'មានស្បែក', 0, true, 0),
  ('b2222222-2222-4222-8222-222222222222', 'a2222222-2222-4222-8222-222222222222', 'Skin off', 'ដកស្បែក', 0, false, 1)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, price_delta_riel = excluded.price_delta_riel, in_stock = excluded.in_stock;`);
lines.push('');
lines.push(`insert into public.promos (id, code, description, kind, value, min_subtotal_riel, active)
values
  ('c1111111-1111-4111-8111-111111111111', 'KSV10', '10% off baskets over 10,000៛', 'percent', 10, 10000, true),
  ('c2222222-2222-4222-8222-222222222222', 'WELCOME', '2,000៛ off baskets over 20,000៛', 'fixed', 2000, 20000, true)
on conflict (id) do update set code = excluded.code, description = excluded.description, kind = excluded.kind, value = excluded.value, min_subtotal_riel = excluded.min_subtotal_riel, active = excluded.active;`);
lines.push('');

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Wrote ${products.length} products to ${path.relative(root, outPath)}`);
