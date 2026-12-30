import type { ImageSource } from 'expo-image';

export const PLACEHOLDER_IMAGE: ImageSource = require('../../assets/products/placeholder.jpg');

type AssetContext = {
  (id: string): ImageSource;
  keys: () => string[];
};

const productImageContext: AssetContext = (
  require as unknown as {
    context: (directory: string, recursive: boolean, pattern: RegExp) => AssetContext;
  }
).context('../../assets/products', false, /\.(jpe?g|webp)$/);

export const PRODUCT_IMAGES: Record<string, ImageSource> = Object.fromEntries(
  productImageContext
    .keys()
    .map((key) => key.replace(/^\.\//, ''))
    .filter((filename) => filename !== 'placeholder.jpg')
    .map((filename) => [filename, productImageContext(`./${filename}`)]),
);

function lookupKeys(imageFile: string): string[] {
  const name = imageFile.replace(/^.*[/\\]/, '').trim();
  const stem = name.replace(/\.(jpe?g|png|webp)$/i, '');
  const keys = [imageFile, name];
  if (stem && stem !== name) {
    keys.push(`${stem}.webp`, `${stem}.jpg`, `${stem}.jpeg`);
  }
  return [...new Set(keys.filter(Boolean))];
}

/** Local bundled asset for a catalog `image_file` (not a remote URL). Tries .webp if the DB still has .jpg. */
export function getProductImage(imageFile: string): ImageSource {
  for (const key of lookupKeys(imageFile)) {
    const hit = PRODUCT_IMAGES[key];
    if (hit) return hit;
  }
  return PLACEHOLDER_IMAGE;
}
