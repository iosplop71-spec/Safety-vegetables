-- Auto-generated from src/data/catalog.ts. Re-run: node scripts/generate-seed.mjs
-- Safe to re-run: upserts catalog rows. Does not touch customer carts or orders.

-- Categories
insert into public.categories (id, name, name_km, icon, sort_order) values
  ('vegetables', 'Vegetables', 'បន្លែ', '🥬', 0),
  ('fruit', 'Fruit', 'ផ្លែឈើ', '🍉', 1),
  ('rice', 'Rice', 'អង្ករ', '🍚', 2),
  ('eggs', 'Eggs', 'ស៊ុត', '🥚', 3),
  ('noodles', 'Noodles', 'មី និងគុយទាវ', '🍜', 4),
  ('sauces', 'Asian sauces & oils', 'ទឹកជ្រលក់ និងប្រេង', '🍶', 5),
  ('meat', 'Meat & poultry', 'សាច់ និងមាន់', '🍗', 6),
  ('pantry', 'Pantry', 'គ្រឿងទេស', '🛒', 7)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, icon = excluded.icon, sort_order = excluded.sort_order;

-- Subcategories
insert into public.subcategories (id, category_id, name, name_km, sort_order) values
  ('veg-leafy', 'vegetables', 'Leafy greens', 'ស្លឹកបៃតង', 0),
  ('veg-roots', 'vegetables', 'Roots & alliums', 'ឫស និងខ្ទឹម', 1),
  ('veg-fruiting', 'vegetables', 'Fruiting veg', 'ផ្លែបន្លែ', 2),
  ('veg-chilies', 'vegetables', 'Chilies', 'ម្ទេស', 3),
  ('fruit-melon', 'fruit', 'Melons', 'ឪឡឹក', 4),
  ('fruit-tropical', 'fruit', 'Tropical', 'ផ្លែត្រូពិច', 5),
  ('fruit-citrus', 'fruit', 'Citrus', 'ក្រូច', 6),
  ('rice-jasmine', 'rice', 'Jasmine', 'អង្ករផ្កា', 7),
  ('rice-fragrant', 'rice', 'Fragrant', 'សែនក្រអូប', 8),
  ('rice-glutinous', 'rice', 'Glutinous', 'អង្ករដំណើប', 9),
  ('rice-brown', 'rice', 'Brown', 'អង្ករសំរូប', 10),
  ('eggs-chicken', 'eggs', 'Chicken eggs', 'ស៊ុតមាន់', 11),
  ('eggs-duck', 'eggs', 'Duck eggs', 'ស៊ុតទា', 12),
  ('noodles-instant', 'noodles', 'Instant', 'មីកំប៉ុង', 13),
  ('noodles-dry', 'noodles', 'Dry noodles', 'មីស្ងួត', 14),
  ('noodles-rice', 'noodles', 'Rice noodles', 'គុយទាវ', 15),
  ('sauces-oil', 'sauces', 'Cooking oils', 'ប្រេង', 16),
  ('sauces-fish', 'sauces', 'Fish sauce', 'ទឹកត្រី', 17),
  ('sauces-soy', 'sauces', 'Soy & oyster', 'ទឹកស៊ីអ៊ីវ', 18),
  ('sauces-other', 'sauces', 'Sauces & vinegar', 'ទឹកជ្រលក់', 19),
  ('meat-chicken', 'meat', 'Chicken', 'មាន់', 20),
  ('meat-pork', 'meat', 'Pork', 'សាច់ជ្រូក', 21),
  ('meat-beef', 'meat', 'Beef', 'សាច់គោ', 22),
  ('meat-offal', 'meat', 'Offal', 'សរីរាង្គ', 23),
  ('meat-processed', 'meat', 'Processed meats', 'សាច់កែច្នៃ', 24),
  ('pantry-seasoning', 'pantry', 'Seasoning', 'គ្រឿងទេស', 25),
  ('pantry-nuts', 'pantry', 'Nuts & honey', 'គ្រាប់ និងទឹកឃ្មុំ', 26),
  ('pantry-dried', 'pantry', 'Dried goods', 'ស្ងួត', 27),
  ('pantry-canned', 'pantry', 'Tofu & canned', 'តៅហ៊ូ និងកំប៉ុង', 28),
  ('pantry-household', 'pantry', 'Household', 'ប្រើប្រាស់ផ្ទះ', 29)
on conflict (id) do update set category_id = excluded.category_id, name = excluded.name, name_km = excluded.name_km, sort_order = excluded.sort_order;

-- Products (142)
insert into public.products (id, name, name_km, category_id, subcategory_id, price_riel, unit, image_file, in_stock) values
  ('blue-lobster-fish-sauce', 'Blue Lobster Fish Sauce (750ml)', 'ទឹកត្រីរូបមេបង្កងខៀវចំណុះ 750ml', 'sauces', 'sauces-fish', 4000, 'pack', 'blue-lobster-fish-sauce.webp', true),
  ('kampot-fish-sauce-three-fish', 'Ngov Heng Three-Fish Sauce (730ml)', 'ទឹកត្រីង៉ូវហេងសញ្ញាត្រីសមុទ្រ3 ចំណុះ730ml', 'sauces', 'sauces-fish', 5000, 'pack', 'kampot-fish-sauce-three-fish.webp', true),
  ('earth-brand-soybean-soy-sauce', 'Earth Brand Soy Sauce Yellow (500ml)', 'ទឹកស៊ីអ៊ីវផែនដី (ផ្លាកលឿង) ចំណុះ 500ml', 'sauces', 'sauces-soy', 4500, 'pack', 'earth-brand-soybean-soy-sauce.webp', true),
  ('earth-brand-soy-sauce-red-500ml', 'Earth Brand Soy Sauce Red (500ml)', 'ទឹកស៊ីអ៊ីវសញ្ញាផែនដី (ផ្លាកក្រហម) ចំណុះ500ml', 'sauces', 'sauces-soy', 4000, 'pack', 'earth-brand-soy-sauce-red-500ml.webp', true),
  ('ngov-heng-kampot-fish-sauce', 'Premium Fish Sauce Big Ship (650ml)', 'ទឹកត្រីពិសេសសញ្ញាកប៉ាល់ធំ 650ml', 'sauces', 'sauces-fish', 14000, 'pack', 'ngov-heng-kampot-fish-sauce.webp', true),
  ('kampot-fish-sauce-earth-brand', 'Earth Brand Fish Sauce (750ml)', 'ទឹកត្រីពិសេសសញ្ញាផែនដី 750ml', 'sauces', 'sauces-fish', 7500, 'pack', 'kampot-fish-sauce-earth-brand.webp', true),
  ('earth-brand-oyster-sauce-700ml', 'Earth Brand Oyster Sauce (700ml)', 'ទឹកប្រេងខ្យងពិសេសសញ្ញាផែនដី 700ml', 'sauces', 'sauces-soy', 10000, 'pack', 'earth-brand-oyster-sauce-700ml.webp', true),
  ('natural-fine-salt', 'Natural Fine Salt (1000g)', 'អំបិលម៉ត់ធម្មជាតិ 1000g', 'pantry', 'pantry-seasoning', 10000, 'pack', 'natural-fine-salt.webp', true),
  ('goldillera-soy-sauce', 'Goldillera Soy Sauce Stone Bottle (500ml)', 'ទឹកស៊ីអ៊ីវ ហ្កោលឌិលឡា-ដបថ្ម 500ml', 'sauces', 'sauces-soy', 8000, 'pack', 'goldillera-soy-sauce.webp', true),
  ('premium-soy-sauce-750ml', 'Premium Soy Sauce Stone Bottle (750ml)', 'ទឹកស៊ីអ៊ីវពិសេស-ដបថ្ម 750ml', 'sauces', 'sauces-soy', 11000, 'pack', 'premium-soy-sauce-750ml.webp', true),
  ('premium-seafood-soy-sauce', 'Premium Seafood Soy Sauce (450ml)', 'ទឹកស៊ីអ៊ីវពិសេសសំរាប់គ្រឿងសមុទ្រ-ដបថ្ម 450ml', 'sauces', 'sauces-soy', 9000, 'pack', 'premium-seafood-soy-sauce.webp', true),
  ('premium-oyster-sauce-700ml', 'Premium Oyster Sauce Stone Bottle (700ml)', 'ទឹកប្រេងខ្យងពិសេស-ដបថ្ម 700ml', 'sauces', 'sauces-soy', 7500, 'pack', 'premium-oyster-sauce-700ml.webp', true),
  ('three-rings-green-noodles', 'Three Rings Thick Dry Noodles', 'មីស្ងួតតយ សសៃធំ', 'noodles', 'noodles-dry', 10000, 'pack', 'three-rings-green-noodles.webp', true),
  ('three-rings-yellow-noodles', 'Three Rings Thin Yellow Dry Noodles', 'មីស្ងួតលឿង សសៃតូច', 'noodles', 'noodles-dry', 10000, 'pack', 'three-rings-yellow-noodles.webp', true),
  ('ajinomoto-msg-small', 'Ajinomoto MSG (Small)', 'ប៊ីចេងអាជីណូម៉ូតូ (តូច)', 'pantry', 'pantry-seasoning', 5000, 'pack', 'ajinomoto-msg-small.webp', true),
  ('bowl-and-spoon-brand-msg-large', 'Bowl and Spoon Brand MSG (Large)', 'ប៊ីចេងចានទ្រវែក (ធំ)', 'pantry', 'pantry-seasoning', 13000, 'pack', 'bowl-and-spoon-brand-msg-large.webp', true),
  ('soybean-sauce', 'Soybean Sauce', 'ទឹកសៀង', 'sauces', 'sauces-other', 4000, 'pack', 'soybean-sauce.webp', true),
  ('banana-vinegar-yellow', 'Banana Vinegar (Yellow)', 'ទឹកខ្មេះចេក(លឿង)', 'sauces', 'sauces-other', 3500, 'pack', 'banana-vinegar-yellow.webp', true),
  ('banana-vinegar-white', 'Banana Vinegar (White)', 'ទឹកខ្មេះចេក (ស)', 'sauces', 'sauces-other', 3500, 'pack', 'banana-vinegar-white.webp', true),
  ('sovann-palm-sugar-can', 'Palm Sugar Can (Small)', 'ស្កររត្នោតកំប៉ុង (តូច)', 'pantry', 'pantry-seasoning', 12500, 'pack', 'sovann-palm-sugar-can.webp', true),
  ('palm-sugar-can-large', 'Palm Sugar Can (Large)', 'ស្កររត្នោតកំប៉ុង (ធំ)', 'pantry', 'pantry-seasoning', 17000, 'pack', 'palm-sugar-can-large.webp', true),
  ('sovann-palm-sugar-large', 'Palm Sugar Bag (Large)', 'ស្កររត្នោតកញ្ចប់ (ធំ)', 'pantry', 'pantry-seasoning', 14000, 'pack', 'sovann-palm-sugar-large.webp', true),
  ('palm-sugar-bag-small', 'Palm Sugar Bag (Small)', 'ស្កររត្នោតកញ្ចប់ (តូច)', 'pantry', 'pantry-seasoning', 8000, 'pack', 'palm-sugar-bag-small.webp', true),
  ('rice-bran-oil-small', 'Rice Bran Oil (Small)', 'ប្រេងកន្ទក់ (តូច)', 'sauces', 'sauces-oil', 14500, 'pack', 'rice-bran-oil-small.webp', true),
  ('rice-bran-oil-large', 'Rice Bran Oil (Large)', 'ប្រេងកន្ទក់ (ធំ)', 'sauces', 'sauces-oil', 26000, 'pack', 'rice-bran-oil-large.webp', true),
  ('sokha-corn-oil-large', 'Sokha Corn Oil (Large)', 'ប្រេងពោត សុខះ (ធំ)', 'sauces', 'sauces-oil', 16000, 'pack', 'sokha-corn-oil-large.webp', true),
  ('sokha-rice-bran-oil-large', 'Sokha Rice Bran Oil Blue Bottle (Large)', 'ប្រេងកន្ទក់ដបខៀវ (ធំ)', 'sauces', 'sauces-oil', 19000, 'pack', 'sokha-rice-bran-oil-large.webp', true),
  ('himalayan-pink-salt', 'Himalayan Pink Salt', 'អំបិលផ្កាឈូកហិមាល័យ', 'pantry', 'pantry-seasoning', 12000, 'pack', 'himalayan-pink-salt.webp', true),
  ('chicken-soup-powder-large', 'Chicken Soup Powder (Large)', 'ម្សៅស៊ុបមាន់ (ធំ)', 'pantry', 'pantry-seasoning', 17500, 'pack', 'chicken-soup-powder-large.webp', true),
  ('chef-noch-chicken-seasoning-powder', 'Chicken Soup Powder (Small)', 'ម្សៅស៊ុបមាន់ (តូច)', 'pantry', 'pantry-seasoning', 10500, 'pack', 'chef-noch-chicken-seasoning-powder.webp', true),
  ('gold-brand-seasoning-powder', 'Gold Brand Seasoning Powder', 'ម្សៅស៊ុបសញ្ញាមាស', 'pantry', 'pantry-seasoning', 10500, 'pack', 'gold-brand-seasoning-powder.webp', true),
  ('knorr-chicken-seasoning', 'Knorr Chicken Seasoning (Small)', 'ម្សៅស៊ុបខ្នរសាច់មាន់ (តូច)', 'pantry', 'pantry-seasoning', 4500, 'pack', 'knorr-chicken-seasoning.webp', true),
  ('knorr-chicken-seasoning-powder-large', 'Knorr Chicken Seasoning Powder (Large)', 'ម្សៅស៊ុបខ្នរសាច់មាន់ (ធំ)', 'pantry', 'pantry-seasoning', 15500, 'pack', 'knorr-chicken-seasoning-powder-large.webp', true),
  ('cambodian-white-sugar-large', 'Cambodian White Sugar (Large)', 'ស្ករសរខ្មែរ (ធំ)', 'pantry', 'pantry-seasoning', 8000, 'pack', 'cambodian-white-sugar-large.webp', true),
  ('sweet-fermented-soybeans', 'Sweet Fermented Soybeans', 'សណ្ដែកសៀងផ្អែម', 'sauces', 'sauces-other', 6000, 'pack', 'sweet-fermented-soybeans.webp', true),
  ('dried-seaweed-zi-cai', 'Dried Seaweed (Zi Cai)', 'ជីឆាយ', 'pantry', 'pantry-dried', 7000, 'pack', 'dried-seaweed-zi-cai.webp', true),
  ('chili-sauce', 'Kemfoot Chili Sauce', 'ទឹកម្ទេសខេមហ្វូត', 'sauces', 'sauces-other', 7000, 'pack', 'chili-sauce.webp', true),
  ('mango-laundry-detergent', 'Mango Laundry Detergent', 'សាប៊ូបោកដបស្វាយ', 'pantry', 'pantry-household', 24000, 'pack', 'mango-laundry-detergent.webp', true),
  ('cup-brand-glass-noodles', 'Cup Brand Glass Noodles', 'មីសួរសញ្ញាពែង', 'noodles', 'noodles-dry', 1200, 'pack', 'cup-brand-glass-noodles.webp', true),
  ('natural-ream-sea-shrimp-paste', 'Natural Ream Sea Shrimp Paste', 'កាពិធម្មជាតិសមុទ្ររាម', 'pantry', 'pantry-dried', 6000, 'pack', 'natural-ream-sea-shrimp-paste.webp', true)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, category_id = excluded.category_id, subcategory_id = excluded.subcategory_id, price_riel = excluded.price_riel, unit = excluded.unit, image_file = excluded.image_file, in_stock = excluded.in_stock;

insert into public.products (id, name, name_km, category_id, subcategory_id, price_riel, unit, image_file, in_stock) values
  ('coconut-milk', 'Coconut Milk', 'ខ្ទិះដូង', 'pantry', 'pantry-canned', 4500, 'pack', 'coconut-milk.webp', true),
  ('aoral-white-sugar', 'Aoral White Sugar', 'ស្ករសរឪរ៉ាល់', 'pantry', 'pantry-seasoning', 9000, 'pack', 'aoral-white-sugar.webp', true),
  ('omachi-noodles-pork', 'Omachi Noodles (Pork Rib)', 'ឆ្អឹងជំនីជ្រូក អូម៉ាឈី', 'noodles', 'noodles-instant', 3500, 'pack', 'omachi-noodles-pork.webp', true),
  ('omachi-noodles-shrimp', 'Omachi Noodles (Shrimp)', 'មីអូម៉ាឈី រស់ជាតិបង្គា', 'noodles', 'noodles-instant', 3500, 'pack', 'omachi-noodles-shrimp.webp', true),
  ('omachi-noodles-beef', 'Omachi Noodles (Beef)', 'មីអូម៉ាឈី រស់ជាតិសាច់គោ', 'noodles', 'noodles-instant', 3500, 'pack', 'omachi-noodles-beef.webp', true),
  ('korean-cup-noodles-black', 'Korean Dry Noodles (Spicy Black)', 'មីគោក រស់ជាតិហិលខ្មៅ', 'noodles', 'noodles-instant', 7500, 'pack', 'korean-cup-noodles-black.webp', true),
  ('korean-cup-noodles-cheese', 'Korean Dry Noodles (Cheese Hot)', 'មីគោក រស់ជាតិឈិស', 'noodles', 'noodles-instant', 7500, 'pack', 'korean-cup-noodles-cheese.webp', true),
  ('korean-cup-noodles-red', 'Korean Dry Noodles (Spicy)', 'មីគោក រស់ជាតិហិល', 'noodles', 'noodles-instant', 7500, 'pack', 'korean-cup-noodles-red.webp', true),
  ('korean-dry-noodles-cream-cheese', 'Korean Dry Noodles (Cream Cheese)', 'មីគោក រស់ជាតិគ្រីមឈីស', 'noodles', 'noodles-instant', 7500, 'pack', 'korean-dry-noodles-cream-cheese.webp', true),
  ('korean-dry-noodles-chicken-cheese', 'Korean Dry Noodles (Chicken Cheese)', 'មីគោក សាច់មាន់ឈីស', 'noodles', 'noodles-instant', 5000, 'pack', 'korean-dry-noodles-chicken-cheese.webp', true),
  ('korean-dry-noodles-cheese', 'Korean Dry Noodles (Cheese)', 'មីគោក រស់ជាតិឈីស', 'noodles', 'noodles-dry', 5000, 'pack', 'korean-dry-noodles-cheese.webp', true),
  ('j-jajang', 'J Jajang', 'មីគោក រស់ជាតិ J JaJang', 'noodles', 'noodles-instant', 5000, 'pack', 'j-jajang.webp', true),
  ('korean-dry-noodles-original-black', 'Korean Dry Noodles (Original Black)', 'មីគោក រស់ជាតិដើមខ្មៅ', 'noodles', 'noodles-instant', 5000, 'pack', 'korean-dry-noodles-original-black.webp', true),
  ('indomie-dry-noodles', 'Indomie Dry Noodles (Original)', 'មីគោក Indomie រស់ជាតិដើម', 'noodles', 'noodles-instant', 1200, 'pack', 'indomie-dry-noodles.webp', true),
  ('indomie-dry-noodles-spicy', 'Indomie Dry Noodles (Spicy)', 'មីគោក Indomie រស់ជាតិហិល', 'noodles', 'noodles-instant', 1200, 'pack', 'indomie-dry-noodles-spicy.webp', true),
  ('jasmine-rice-25kg', 'Jasmine Rice (25kg)', 'អង្ករផ្កាម្លិះ (25kg)', 'rice', 'rice-jasmine', 98400, 'pack', 'jasmine-rice-25kg.webp', true),
  ('jasmine-rice-20kg', 'Jasmine Rice (20kg)', 'អង្ករផ្កាម្លិះ (20kg)', 'rice', 'rice-jasmine', 86000, 'pack', 'jasmine-rice-20kg.webp', true),
  ('jasmine-rice-10kg', 'Jasmine Rice (10kg)', 'អង្ករផ្កាម្លិះ (10kg)', 'rice', 'rice-jasmine', 45000, 'pack', 'jasmine-rice-10kg.webp', true),
  ('jasmine-rice-5kg', 'Jasmine Rice (5kg)', 'អង្ករផ្កាម្លិះ (5kg)', 'rice', 'rice-jasmine', 24500, 'pack', 'jasmine-rice-5kg.webp', true),
  ('sen-kra-ob-fragrant-rice-20kg', 'Sen Kra Ob Fragrant Rice (20kg)', 'អង្ករសែនក្រអូប (20kg)', 'rice', 'rice-fragrant', 82000, 'pack', 'sen-kra-ob-fragrant-rice-20kg.webp', true),
  ('sen-kra-ob-fragrant-rice-10kg', 'Sen Kra Ob Fragrant Rice (10kg)', 'អង្ករសែនក្រអូប (10kg)', 'rice', 'rice-fragrant', 45000, 'pack', 'sen-kra-ob-fragrant-rice-10kg.webp', true),
  ('sen-kra-ob-fragrant-rice-5kg', 'Sen Kra Ob Fragrant Rice (5kg)', 'អង្ករសែនក្រអូប (5kg)', 'rice', 'rice-fragrant', 23000, 'pack', 'sen-kra-ob-fragrant-rice-5kg.webp', true),
  ('chinese-flowering-cabbage', 'Chinese Flowering Cabbage', 'ស្ពៃចង្កឺះ', 'vegetables', 'veg-leafy', 5500, 'kg', 'chinese-flowering-cabbage.webp', true),
  ('bok-choy', 'Baby Bok Choy', 'ស្ពៃតឿ', 'vegetables', 'veg-leafy', 5500, 'kg', 'bok-choy.webp', true),
  ('mustard-greens', 'Dark Mustard Greens', 'ស្ពៃខ្មៅ', 'vegetables', 'veg-leafy', 5500, 'kg', 'mustard-greens.webp', true),
  ('curly-greens-kranyanh', 'Curly Greens (Kranyanh)', 'ស្ពៃក្រញ៉ាញ', 'vegetables', 'veg-leafy', 5500, 'kg', 'curly-greens-kranyanh.webp', true),
  ('choy-sum', 'Choy Sum', 'ស្ពៃឆៃស៊ីម', 'vegetables', 'veg-leafy', 7000, 'kg', 'choy-sum.webp', true),
  ('spinach', 'Spinach', 'ស្ពៃពុយឡេង', 'vegetables', 'veg-leafy', 8000, 'kg', 'spinach.webp', true),
  ('kohlrabi', 'Kohlrabi', 'ខាត់ណាដើមប៉ោង', 'vegetables', 'veg-roots', 8000, 'kg', 'kohlrabi.webp', true),
  ('cucumbers', 'Cucumbers', 'ត្រសក់', 'vegetables', 'veg-fruiting', 6000, 'kg', 'cucumbers.webp', true),
  ('winter-melon', 'Winter Melon', 'ត្រឡាច', 'vegetables', 'veg-fruiting', 6000, 'kg', 'winter-melon.webp', true),
  ('pumpkin', 'Pumpkin', 'ល្ពៅ', 'vegetables', 'veg-fruiting', 4000, 'kg', 'pumpkin.webp', true),
  ('baby-corn', 'Baby Corn', 'ពោតបារាំង', 'vegetables', 'veg-fruiting', 7000, 'kg', 'baby-corn.webp', true),
  ('limes', 'Limes', 'ក្រូចឆ្មា', 'fruit', 'fruit-citrus', 7000, 'kg', 'limes.webp', true),
  ('green-beans', 'Green Beans', 'សណ្ដែកបារាំង', 'vegetables', 'veg-fruiting', 10000, 'kg', 'green-beans.webp', true),
  ('yellow-cauliflower', 'Yellow Cauliflower', 'ផ្កាខាត់ណាលឿង', 'vegetables', 'veg-fruiting', 12000, 'kg', 'yellow-cauliflower.webp', true),
  ('cambodian-lettuce', 'Cambodian Lettuce', 'សាឡាត់ខ្មែរ', 'vegetables', 'veg-leafy', 10000, 'kg', 'cambodian-lettuce.webp', true),
  ('crisp-lettuce', 'Crisp Lettuce', 'សាឡាត់ស្រួយ', 'vegetables', 'veg-leafy', 12000, 'kg', 'crisp-lettuce.webp', true),
  ('chinese-water-spinach', 'Chinese Water Spinach', 'ត្រកួនចិន', 'vegetables', 'veg-leafy', 7000, 'kg', 'chinese-water-spinach.webp', true),
  ('green-finger-chilies', 'Lady Finger Chilies', 'ម្ទេសដៃនាង', 'vegetables', 'veg-chilies', 10000, 'kg', 'green-finger-chilies.webp', true)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, category_id = excluded.category_id, subcategory_id = excluded.subcategory_id, price_riel = excluded.price_riel, unit = excluded.unit, image_file = excluded.image_file, in_stock = excluded.in_stock;

insert into public.products (id, name, name_km, category_id, subcategory_id, price_riel, unit, image_file, in_stock) values
  ('yellow-cherry-tomatoes', 'Yellow Cherry Tomatoes', 'ប៉េងប៉ោះឈីរី លឿង', 'vegetables', 'veg-fruiting', 14000, 'kg', 'yellow-cherry-tomatoes.webp', true),
  ('red-cherry-tomatoes', 'Red Cherry Tomatoes', 'ប៉េងប៉ោះឈីរី ក្រហម', 'vegetables', 'veg-fruiting', 13000, 'kg', 'red-cherry-tomatoes.webp', true),
  ('napa-cabbage-mondulkiri', 'Napa Cabbage (Mondulkiri)', 'ស្ពៃក្ដោប (មណ្ឌុលគីរី)', 'vegetables', 'veg-leafy', 8500, 'kg', 'napa-cabbage-mondulkiri.webp', true),
  ('cabbage-mondulkiri', 'Cabbage (Mondulkiri)', 'ស្ពៃបូកគោ (មណ្ឌុលគីរី)', 'vegetables', 'veg-leafy', 8500, 'kg', 'cabbage-mondulkiri.webp', true),
  ('sweet-potatoes', 'Sweet Potatoes (Mondulkiri)', 'ដំឡូងជ្វា (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 8500, 'kg', 'sweet-potatoes.webp', true),
  ('potatoes', 'Potatoes (Mondulkiri)', 'ដំឡូងបារាំង (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 8500, 'kg', 'potatoes.webp', true),
  ('onions-mondulkiri', 'Onions (Mondulkiri)', 'ខ្ទឹមបារាំង (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 8500, 'kg', 'onions-mondulkiri.webp', true),
  ('shallots-mondulkiri', 'Shallots (Mondulkiri)', 'ខ្ទឹមក្រហម (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 14000, 'kg', 'shallots-mondulkiri.webp', true),
  ('garlic-mondulkiri', 'Garlic (Mondulkiri)', 'ខ្ទឹមសរ (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 12000, 'kg', 'garlic-mondulkiri.webp', true),
  ('yen-root', 'Yen Root (Mondulkiri)', 'មើមយេន (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 8000, 'kg', 'yen-root.webp', true),
  ('carrots', 'Carrots (Mondulkiri)', 'ការ៉ុត (មណ្ឌុលគីរី)', 'vegetables', 'veg-roots', 8500, 'kg', 'carrots.webp', true),
  ('passion-fruit', 'Passion Fruit (Mondulkiri)', 'ផ្លែផាសិន (មណ្ឌុលគីរី)', 'fruit', 'fruit-tropical', 12000, 'kg', 'passion-fruit.webp', true),
  ('avocado-mondulkiri', 'Avocado (Mondulkiri)', 'ផ្លែប័រ (មណ្ឌុលគីរី)', 'fruit', 'fruit-tropical', 12000, 'kg', 'avocado-mondulkiri.webp', true),
  ('red-watermelon', 'Red Watermelon', 'ផ្លែឪឡឹកក្រហម', 'fruit', 'fruit-melon', 2500, 'kg', 'red-watermelon.webp', true),
  ('yellow-watermelon', 'Yellow Watermelon', 'ផ្លែឪឡឹកលឿង', 'fruit', 'fruit-melon', 3500, 'kg', 'yellow-watermelon.webp', true),
  ('dragon-fruit', 'Dragon Fruit', 'ផ្លែស្រកានាគ', 'fruit', 'fruit-tropical', 12000, 'kg', 'dragon-fruit.webp', true),
  ('net-house-grown-sweet-melon', 'Net-house Grown Sweet Melon', 'ផ្លែត្រសក់ផ្អែម ផ្ទះសំណាញ់', 'fruit', 'fruit-melon', 18000, 'kg', 'net-house-grown-sweet-melon.webp', true),
  ('duck-eggs', 'Duck Eggs', 'ពងទារ', 'eggs', 'eggs-duck', 600, 'piece', 'duck-eggs.webp', true),
  ('farm-chicken-eggs', 'Farm Chicken Eggs', 'ពងមាន់កសិកម្ម', 'eggs', 'eggs-chicken', 600, 'piece', 'farm-chicken-eggs.webp', true),
  ('bitter-melon', 'Bitter Melon', 'ម្រះ', 'vegetables', 'veg-fruiting', 7000, 'kg', 'bitter-melon.webp', true),
  ('beef-shoulder', 'Beef Shoulder', 'សាច់ស្មាមុខ (សាច់គោ)', 'meat', 'meat-beef', 54500, 'kg', 'beef-shoulder.webp', true),
  ('beef-ribs', 'Beef Ribs', 'ឆ្អឹងជំនី (សាច់គោ)', 'meat', 'meat-beef', 24500, 'kg', 'beef-ribs.webp', true),
  ('beef-outer-loin-with-fat', 'Beef Outer Loin with Fat', 'ចំឡកក្រៅជាប់ខ្លាញ់ (សាច់គោ)', 'meat', 'meat-beef', 64000, 'kg', 'beef-outer-loin-with-fat.webp', true),
  ('beef-tenderloin', 'Beef Tenderloin', 'ចំឡកក្នុង (សាច់គោ)', 'meat', 'meat-beef', 67000, 'kg', 'beef-tenderloin.webp', true),
  ('beef-round', 'Beef Round', 'សាច់ភ្លៅ (សាច់គោ)', 'meat', 'meat-beef', 59100, 'kg', 'beef-round.webp', true),
  ('beef-forequarter-bang-mukh-cut', 'Beef Forequarter (Bang Mukh Cut)', 'បាងមុខ (សាច់គោ)', 'meat', 'meat-beef', 34500, 'kg', 'beef-forequarter-bang-mukh-cut.webp', true),
  ('beef-front-belly', 'Beef Front Belly', 'សាច់ក្បាលពោះខាងមុខ (សាច់គោ)', 'meat', 'meat-beef', 34500, 'kg', 'beef-front-belly.webp', true),
  ('beef-bok-cut', 'Beef (Bok Cut)', 'សាច់បូក (សាច់គោ)', 'meat', 'meat-beef', 74000, 'kg', 'beef-bok-cut.webp', true),
  ('beef-shank-fore-and-hind', 'Beef Shank (Fore and Hind)', 'សាច់កំភួនមុខក្រោយ (សាច់គោ)', 'meat', 'meat-beef', 59100, 'kg', 'beef-shank-fore-and-hind.webp', true),
  ('beef-belly', 'Beef Belly', 'សាច់បីជាន់ (សាច់គោ)', 'meat', 'meat-beef', 42000, 'kg', 'beef-belly.webp', true),
  ('beef-with-fat', 'Beef with Fat', 'សាច់ជាប់ខ្លាញ់ (សាច់គោ)', 'meat', 'meat-beef', 59100, 'kg', 'beef-with-fat.webp', true),
  ('beef-tendons', 'Beef Tendons', 'សសៃកែង (សាច់គោ)', 'meat', 'meat-beef', 44500, 'kg', 'beef-tendons.webp', true),
  ('beef-feet-and-bones', 'Beef Feet and Bones', 'ជើងនិង ឆ្អឹង (សាច់គោ)', 'meat', 'meat-beef', 7500, 'kg', 'beef-feet-and-bones.webp', true),
  ('beef-offal', 'Beef Offal', 'គ្រឿងក្នុង (សាច់គោ)', 'meat', 'meat-offal', 15000, 'kg', 'beef-offal.webp', true),
  ('oxtail', 'Oxtail', 'កន្ទុយគោ (សាច់គោ)', 'meat', 'meat-beef', 24600, 'kg', 'oxtail.webp', true),
  ('beef-meatballs', 'Beef Meatballs', 'ប្រហិតសាច់គោ (សាច់គោ)', 'meat', 'meat-processed', 39400, 'kg', 'beef-meatballs.webp', true),
  ('marinated-beef-steak', 'Marinated Beef Steak', 'សាច់គោប្រឡាក់ស្ទេក (សាច់គោ)', 'meat', 'meat-beef', 64000, 'kg', 'marinated-beef-steak.webp', true),
  ('beef-sausages', 'Beef Sausages', 'សាប់ក្រកគោ (សាច់គោ)', 'meat', 'meat-processed', 35000, 'kg', 'beef-sausages.webp', true),
  ('free-range-native-chicken', 'Free-range Native Chicken', 'មាន់ស្រែ (Native chicken)', 'meat', 'meat-chicken', 30000, 'kg', 'free-range-native-chicken.webp', true),
  ('free-range-lean-pork', 'Free-range Lean Pork', 'សាច់ជ្រូកស្រែ សាច់សុទ្ធ (Pork)', 'meat', 'meat-pork', 27600, 'kg', 'free-range-lean-pork.webp', true)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, category_id = excluded.category_id, subcategory_id = excluded.subcategory_id, price_riel = excluded.price_riel, unit = excluded.unit, image_file = excluded.image_file, in_stock = excluded.in_stock;

insert into public.products (id, name, name_km, category_id, subcategory_id, price_riel, unit, image_file, in_stock) values
  ('free-range-pork-belly', 'Free-range Pork Belly', 'សាច់ជ្រូកស្រែ សាច់បីជាន់(Pork belly)', 'meat', 'meat-pork', 27600, 'kg', 'free-range-pork-belly.webp', true),
  ('free-range-pork-ribs', 'Free-range Pork Ribs', 'សាច់ជ្រូកស្រែ ឆ្អឹងជំនី (Pork ribs)', 'meat', 'meat-pork', 27600, 'kg', 'free-range-pork-ribs.webp', true),
  ('chicken-whole-leg', 'Chicken Whole Leg', 'ភ្លៅវែង(Long thigh)', 'meat', 'meat-chicken', 10800, 'kg', 'chicken-whole-leg.webp', true),
  ('boneless-chicken-whole-leg', 'Boneless Chicken Whole Leg', 'ភ្លៅវែងអត់ឆ្អឹង(Long thigh boneless)', 'meat', 'meat-chicken', 16200, 'kg', 'boneless-chicken-whole-leg.webp', true),
  ('split-chicken-whole-leg', 'Split Chicken Whole Leg', 'ភ្លៅវែងពុះ(Long thigh)', 'meat', 'meat-chicken', 9600, 'kg', 'split-chicken-whole-leg.webp', true),
  ('bone-in-chicken-thigh', 'Bone-in Chicken Thigh', 'ដុំត្រគៀកមានឆ្អឹង(Hip)', 'meat', 'meat-chicken', 9600, 'kg', 'bone-in-chicken-thigh.webp', true),
  ('split-chicken-thigh-with-back-bone', 'Split Chicken Thigh with Back Bone', 'ដុំត្រគៀកពុះ ជាប់ឆ្អឹងខ្នង(Hip)', 'meat', 'meat-chicken', 9000, 'kg', 'split-chicken-thigh-with-back-bone.webp', true),
  ('boneless-chicken-thigh', 'Boneless Chicken Thigh', 'សាច់ត្រគៀកសុទ្ធ(Hip Boneless)', 'meat', 'meat-chicken', 11400, 'kg', 'boneless-chicken-thigh.webp', true),
  ('chicken-drumsticks', 'Chicken Drumsticks', 'ភ្លៅខ្លី(Drum Stick)', 'meat', 'meat-chicken', 14400, 'kg', 'chicken-drumsticks.webp', true),
  ('chicken-feet', 'Chicken Feet', 'ជើងមាន់(legs)', 'meat', 'meat-chicken', 10200, 'kg', 'chicken-feet.webp', true),
  ('chicken-whole-wings', 'Chicken Whole Wings', 'ស្លាបវែង(1)(Long Wing)', 'meat', 'meat-chicken', 15000, 'kg', 'chicken-whole-wings.webp', true),
  ('chicken-wing-drumettes', 'Chicken Wing Drumettes', 'គល់ស្លាប1(Drumette1)', 'meat', 'meat-chicken', 13200, 'kg', 'chicken-wing-drumettes.webp', true),
  ('chicken-wing-flats-1', 'Flat Chicken Wings', 'កណ្តាលស្លាប1(Middle Wing1)', 'meat', 'meat-chicken', 22200, 'kg', 'chicken-wing-flats-1.webp', true),
  ('chicken-wing-flats-with-tips', 'Chicken Wing Flats with Tips', 'កណ្តាលស្លាបជាប់ចុង', 'meat', 'meat-chicken', 21600, 'kg', 'chicken-wing-flats-with-tips.webp', true),
  ('chicken-wing-tips', 'Chicken Wing Tips', 'ចុងស្លាប(Tip)', 'meat', 'meat-chicken', 7800, 'kg', 'chicken-wing-tips.webp', true),
  ('chicken-breast', 'Chicken Breast', 'សាច់ទ្រូងមាន់(Chicken Breast)', 'meat', 'meat-chicken', 11400, 'kg', 'chicken-breast.webp', true),
  ('chicken-bones', 'Chicken Bones', 'ឆ្អឹងមាន់(Chicken Bone)', 'meat', 'meat-chicken', 4200, 'kg', 'chicken-bones.webp', true),
  ('chicken-necks', 'Chicken Necks', 'កមាន់', 'meat', 'meat-chicken', 4200, 'kg', 'chicken-necks.webp', true),
  ('chicken-gizzards', 'Chicken Gizzards', 'កោះមាន់(Gizzard)', 'meat', 'meat-offal', 11400, 'kg', 'chicken-gizzards.webp', true),
  ('chicken-liver', 'Chicken Liver', 'ថ្លើមមាន់(Liver)', 'meat', 'meat-offal', 6000, 'kg', 'chicken-liver.webp', true),
  ('chicken-hearts', 'Chicken Hearts', 'បេះដូងមាន់(Chicken Heart)', 'meat', 'meat-offal', 6600, 'kg', 'chicken-hearts.webp', true),
  ('chicken-skin', 'Chicken Skin', 'ស្បែកមាន់(Skin)', 'meat', 'meat-chicken', 7200, 'kg', 'chicken-skin.webp', true)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, category_id = excluded.category_id, subcategory_id = excluded.subcategory_id, price_riel = excluded.price_riel, unit = excluded.unit, image_file = excluded.image_file, in_stock = excluded.in_stock;

-- Remove products no longer on the shop menu. Keep rows still in carts or orders.
update public.products set in_stock = false
where id not in ('blue-lobster-fish-sauce', 'kampot-fish-sauce-three-fish', 'earth-brand-soybean-soy-sauce', 'earth-brand-soy-sauce-red-500ml', 'ngov-heng-kampot-fish-sauce', 'kampot-fish-sauce-earth-brand', 'earth-brand-oyster-sauce-700ml', 'natural-fine-salt', 'goldillera-soy-sauce', 'premium-soy-sauce-750ml', 'premium-seafood-soy-sauce', 'premium-oyster-sauce-700ml', 'three-rings-green-noodles', 'three-rings-yellow-noodles', 'ajinomoto-msg-small', 'bowl-and-spoon-brand-msg-large', 'soybean-sauce', 'banana-vinegar-yellow', 'banana-vinegar-white', 'sovann-palm-sugar-can', 'palm-sugar-can-large', 'sovann-palm-sugar-large', 'palm-sugar-bag-small', 'rice-bran-oil-small', 'rice-bran-oil-large', 'sokha-corn-oil-large', 'sokha-rice-bran-oil-large', 'himalayan-pink-salt', 'chicken-soup-powder-large', 'chef-noch-chicken-seasoning-powder', 'gold-brand-seasoning-powder', 'knorr-chicken-seasoning', 'knorr-chicken-seasoning-powder-large', 'cambodian-white-sugar-large', 'sweet-fermented-soybeans', 'dried-seaweed-zi-cai', 'chili-sauce', 'mango-laundry-detergent', 'cup-brand-glass-noodles', 'natural-ream-sea-shrimp-paste', 'coconut-milk', 'aoral-white-sugar', 'omachi-noodles-pork', 'omachi-noodles-shrimp', 'omachi-noodles-beef', 'korean-cup-noodles-black', 'korean-cup-noodles-cheese', 'korean-cup-noodles-red', 'korean-dry-noodles-cream-cheese', 'korean-dry-noodles-chicken-cheese', 'korean-dry-noodles-cheese', 'j-jajang', 'korean-dry-noodles-original-black', 'indomie-dry-noodles', 'indomie-dry-noodles-spicy', 'jasmine-rice-25kg', 'jasmine-rice-20kg', 'jasmine-rice-10kg', 'jasmine-rice-5kg', 'sen-kra-ob-fragrant-rice-20kg', 'sen-kra-ob-fragrant-rice-10kg', 'sen-kra-ob-fragrant-rice-5kg', 'chinese-flowering-cabbage', 'bok-choy', 'mustard-greens', 'curly-greens-kranyanh', 'choy-sum', 'spinach', 'kohlrabi', 'cucumbers', 'winter-melon', 'pumpkin', 'baby-corn', 'limes', 'green-beans', 'yellow-cauliflower', 'cambodian-lettuce', 'crisp-lettuce', 'chinese-water-spinach', 'green-finger-chilies', 'yellow-cherry-tomatoes', 'red-cherry-tomatoes', 'napa-cabbage-mondulkiri', 'cabbage-mondulkiri', 'sweet-potatoes', 'potatoes', 'onions-mondulkiri', 'shallots-mondulkiri', 'garlic-mondulkiri', 'yen-root', 'carrots', 'passion-fruit', 'avocado-mondulkiri', 'red-watermelon', 'yellow-watermelon', 'dragon-fruit', 'net-house-grown-sweet-melon', 'duck-eggs', 'farm-chicken-eggs', 'bitter-melon', 'beef-shoulder', 'beef-ribs', 'beef-outer-loin-with-fat', 'beef-tenderloin', 'beef-round', 'beef-forequarter-bang-mukh-cut', 'beef-front-belly', 'beef-bok-cut', 'beef-shank-fore-and-hind', 'beef-belly', 'beef-with-fat', 'beef-tendons', 'beef-feet-and-bones', 'beef-offal', 'oxtail', 'beef-meatballs', 'marinated-beef-steak', 'beef-sausages', 'free-range-native-chicken', 'free-range-lean-pork', 'free-range-pork-belly', 'free-range-pork-ribs', 'chicken-whole-leg', 'boneless-chicken-whole-leg', 'split-chicken-whole-leg', 'bone-in-chicken-thigh', 'split-chicken-thigh-with-back-bone', 'boneless-chicken-thigh', 'chicken-drumsticks', 'chicken-feet', 'chicken-whole-wings', 'chicken-wing-drumettes', 'chicken-wing-flats-1', 'chicken-wing-flats-with-tips', 'chicken-wing-tips', 'chicken-breast', 'chicken-bones', 'chicken-necks', 'chicken-gizzards', 'chicken-liver', 'chicken-hearts', 'chicken-skin')
  and (
    exists (select 1 from public.cart_items c where c.product_id = products.id)
    or exists (select 1 from public.order_items o where o.product_id = products.id)
  );

delete from public.product_options po
using public.product_option_groups g
where po.group_id = g.id and g.product_id not in ('blue-lobster-fish-sauce', 'kampot-fish-sauce-three-fish', 'earth-brand-soybean-soy-sauce', 'earth-brand-soy-sauce-red-500ml', 'ngov-heng-kampot-fish-sauce', 'kampot-fish-sauce-earth-brand', 'earth-brand-oyster-sauce-700ml', 'natural-fine-salt', 'goldillera-soy-sauce', 'premium-soy-sauce-750ml', 'premium-seafood-soy-sauce', 'premium-oyster-sauce-700ml', 'three-rings-green-noodles', 'three-rings-yellow-noodles', 'ajinomoto-msg-small', 'bowl-and-spoon-brand-msg-large', 'soybean-sauce', 'banana-vinegar-yellow', 'banana-vinegar-white', 'sovann-palm-sugar-can', 'palm-sugar-can-large', 'sovann-palm-sugar-large', 'palm-sugar-bag-small', 'rice-bran-oil-small', 'rice-bran-oil-large', 'sokha-corn-oil-large', 'sokha-rice-bran-oil-large', 'himalayan-pink-salt', 'chicken-soup-powder-large', 'chef-noch-chicken-seasoning-powder', 'gold-brand-seasoning-powder', 'knorr-chicken-seasoning', 'knorr-chicken-seasoning-powder-large', 'cambodian-white-sugar-large', 'sweet-fermented-soybeans', 'dried-seaweed-zi-cai', 'chili-sauce', 'mango-laundry-detergent', 'cup-brand-glass-noodles', 'natural-ream-sea-shrimp-paste', 'coconut-milk', 'aoral-white-sugar', 'omachi-noodles-pork', 'omachi-noodles-shrimp', 'omachi-noodles-beef', 'korean-cup-noodles-black', 'korean-cup-noodles-cheese', 'korean-cup-noodles-red', 'korean-dry-noodles-cream-cheese', 'korean-dry-noodles-chicken-cheese', 'korean-dry-noodles-cheese', 'j-jajang', 'korean-dry-noodles-original-black', 'indomie-dry-noodles', 'indomie-dry-noodles-spicy', 'jasmine-rice-25kg', 'jasmine-rice-20kg', 'jasmine-rice-10kg', 'jasmine-rice-5kg', 'sen-kra-ob-fragrant-rice-20kg', 'sen-kra-ob-fragrant-rice-10kg', 'sen-kra-ob-fragrant-rice-5kg', 'chinese-flowering-cabbage', 'bok-choy', 'mustard-greens', 'curly-greens-kranyanh', 'choy-sum', 'spinach', 'kohlrabi', 'cucumbers', 'winter-melon', 'pumpkin', 'baby-corn', 'limes', 'green-beans', 'yellow-cauliflower', 'cambodian-lettuce', 'crisp-lettuce', 'chinese-water-spinach', 'green-finger-chilies', 'yellow-cherry-tomatoes', 'red-cherry-tomatoes', 'napa-cabbage-mondulkiri', 'cabbage-mondulkiri', 'sweet-potatoes', 'potatoes', 'onions-mondulkiri', 'shallots-mondulkiri', 'garlic-mondulkiri', 'yen-root', 'carrots', 'passion-fruit', 'avocado-mondulkiri', 'red-watermelon', 'yellow-watermelon', 'dragon-fruit', 'net-house-grown-sweet-melon', 'duck-eggs', 'farm-chicken-eggs', 'bitter-melon', 'beef-shoulder', 'beef-ribs', 'beef-outer-loin-with-fat', 'beef-tenderloin', 'beef-round', 'beef-forequarter-bang-mukh-cut', 'beef-front-belly', 'beef-bok-cut', 'beef-shank-fore-and-hind', 'beef-belly', 'beef-with-fat', 'beef-tendons', 'beef-feet-and-bones', 'beef-offal', 'oxtail', 'beef-meatballs', 'marinated-beef-steak', 'beef-sausages', 'free-range-native-chicken', 'free-range-lean-pork', 'free-range-pork-belly', 'free-range-pork-ribs', 'chicken-whole-leg', 'boneless-chicken-whole-leg', 'split-chicken-whole-leg', 'bone-in-chicken-thigh', 'split-chicken-thigh-with-back-bone', 'boneless-chicken-thigh', 'chicken-drumsticks', 'chicken-feet', 'chicken-whole-wings', 'chicken-wing-drumettes', 'chicken-wing-flats-1', 'chicken-wing-flats-with-tips', 'chicken-wing-tips', 'chicken-breast', 'chicken-bones', 'chicken-necks', 'chicken-gizzards', 'chicken-liver', 'chicken-hearts', 'chicken-skin')
  and not exists (select 1 from public.cart_items c where c.product_id = g.product_id)
  and not exists (select 1 from public.order_items o where o.product_id = g.product_id);

delete from public.product_option_groups g
where g.product_id not in ('blue-lobster-fish-sauce', 'kampot-fish-sauce-three-fish', 'earth-brand-soybean-soy-sauce', 'earth-brand-soy-sauce-red-500ml', 'ngov-heng-kampot-fish-sauce', 'kampot-fish-sauce-earth-brand', 'earth-brand-oyster-sauce-700ml', 'natural-fine-salt', 'goldillera-soy-sauce', 'premium-soy-sauce-750ml', 'premium-seafood-soy-sauce', 'premium-oyster-sauce-700ml', 'three-rings-green-noodles', 'three-rings-yellow-noodles', 'ajinomoto-msg-small', 'bowl-and-spoon-brand-msg-large', 'soybean-sauce', 'banana-vinegar-yellow', 'banana-vinegar-white', 'sovann-palm-sugar-can', 'palm-sugar-can-large', 'sovann-palm-sugar-large', 'palm-sugar-bag-small', 'rice-bran-oil-small', 'rice-bran-oil-large', 'sokha-corn-oil-large', 'sokha-rice-bran-oil-large', 'himalayan-pink-salt', 'chicken-soup-powder-large', 'chef-noch-chicken-seasoning-powder', 'gold-brand-seasoning-powder', 'knorr-chicken-seasoning', 'knorr-chicken-seasoning-powder-large', 'cambodian-white-sugar-large', 'sweet-fermented-soybeans', 'dried-seaweed-zi-cai', 'chili-sauce', 'mango-laundry-detergent', 'cup-brand-glass-noodles', 'natural-ream-sea-shrimp-paste', 'coconut-milk', 'aoral-white-sugar', 'omachi-noodles-pork', 'omachi-noodles-shrimp', 'omachi-noodles-beef', 'korean-cup-noodles-black', 'korean-cup-noodles-cheese', 'korean-cup-noodles-red', 'korean-dry-noodles-cream-cheese', 'korean-dry-noodles-chicken-cheese', 'korean-dry-noodles-cheese', 'j-jajang', 'korean-dry-noodles-original-black', 'indomie-dry-noodles', 'indomie-dry-noodles-spicy', 'jasmine-rice-25kg', 'jasmine-rice-20kg', 'jasmine-rice-10kg', 'jasmine-rice-5kg', 'sen-kra-ob-fragrant-rice-20kg', 'sen-kra-ob-fragrant-rice-10kg', 'sen-kra-ob-fragrant-rice-5kg', 'chinese-flowering-cabbage', 'bok-choy', 'mustard-greens', 'curly-greens-kranyanh', 'choy-sum', 'spinach', 'kohlrabi', 'cucumbers', 'winter-melon', 'pumpkin', 'baby-corn', 'limes', 'green-beans', 'yellow-cauliflower', 'cambodian-lettuce', 'crisp-lettuce', 'chinese-water-spinach', 'green-finger-chilies', 'yellow-cherry-tomatoes', 'red-cherry-tomatoes', 'napa-cabbage-mondulkiri', 'cabbage-mondulkiri', 'sweet-potatoes', 'potatoes', 'onions-mondulkiri', 'shallots-mondulkiri', 'garlic-mondulkiri', 'yen-root', 'carrots', 'passion-fruit', 'avocado-mondulkiri', 'red-watermelon', 'yellow-watermelon', 'dragon-fruit', 'net-house-grown-sweet-melon', 'duck-eggs', 'farm-chicken-eggs', 'bitter-melon', 'beef-shoulder', 'beef-ribs', 'beef-outer-loin-with-fat', 'beef-tenderloin', 'beef-round', 'beef-forequarter-bang-mukh-cut', 'beef-front-belly', 'beef-bok-cut', 'beef-shank-fore-and-hind', 'beef-belly', 'beef-with-fat', 'beef-tendons', 'beef-feet-and-bones', 'beef-offal', 'oxtail', 'beef-meatballs', 'marinated-beef-steak', 'beef-sausages', 'free-range-native-chicken', 'free-range-lean-pork', 'free-range-pork-belly', 'free-range-pork-ribs', 'chicken-whole-leg', 'boneless-chicken-whole-leg', 'split-chicken-whole-leg', 'bone-in-chicken-thigh', 'split-chicken-thigh-with-back-bone', 'boneless-chicken-thigh', 'chicken-drumsticks', 'chicken-feet', 'chicken-whole-wings', 'chicken-wing-drumettes', 'chicken-wing-flats-1', 'chicken-wing-flats-with-tips', 'chicken-wing-tips', 'chicken-breast', 'chicken-bones', 'chicken-necks', 'chicken-gizzards', 'chicken-liver', 'chicken-hearts', 'chicken-skin')
  and not exists (select 1 from public.cart_items c where c.product_id = g.product_id)
  and not exists (select 1 from public.order_items o where o.product_id = g.product_id);

delete from public.products p
where p.id not in ('blue-lobster-fish-sauce', 'kampot-fish-sauce-three-fish', 'earth-brand-soybean-soy-sauce', 'earth-brand-soy-sauce-red-500ml', 'ngov-heng-kampot-fish-sauce', 'kampot-fish-sauce-earth-brand', 'earth-brand-oyster-sauce-700ml', 'natural-fine-salt', 'goldillera-soy-sauce', 'premium-soy-sauce-750ml', 'premium-seafood-soy-sauce', 'premium-oyster-sauce-700ml', 'three-rings-green-noodles', 'three-rings-yellow-noodles', 'ajinomoto-msg-small', 'bowl-and-spoon-brand-msg-large', 'soybean-sauce', 'banana-vinegar-yellow', 'banana-vinegar-white', 'sovann-palm-sugar-can', 'palm-sugar-can-large', 'sovann-palm-sugar-large', 'palm-sugar-bag-small', 'rice-bran-oil-small', 'rice-bran-oil-large', 'sokha-corn-oil-large', 'sokha-rice-bran-oil-large', 'himalayan-pink-salt', 'chicken-soup-powder-large', 'chef-noch-chicken-seasoning-powder', 'gold-brand-seasoning-powder', 'knorr-chicken-seasoning', 'knorr-chicken-seasoning-powder-large', 'cambodian-white-sugar-large', 'sweet-fermented-soybeans', 'dried-seaweed-zi-cai', 'chili-sauce', 'mango-laundry-detergent', 'cup-brand-glass-noodles', 'natural-ream-sea-shrimp-paste', 'coconut-milk', 'aoral-white-sugar', 'omachi-noodles-pork', 'omachi-noodles-shrimp', 'omachi-noodles-beef', 'korean-cup-noodles-black', 'korean-cup-noodles-cheese', 'korean-cup-noodles-red', 'korean-dry-noodles-cream-cheese', 'korean-dry-noodles-chicken-cheese', 'korean-dry-noodles-cheese', 'j-jajang', 'korean-dry-noodles-original-black', 'indomie-dry-noodles', 'indomie-dry-noodles-spicy', 'jasmine-rice-25kg', 'jasmine-rice-20kg', 'jasmine-rice-10kg', 'jasmine-rice-5kg', 'sen-kra-ob-fragrant-rice-20kg', 'sen-kra-ob-fragrant-rice-10kg', 'sen-kra-ob-fragrant-rice-5kg', 'chinese-flowering-cabbage', 'bok-choy', 'mustard-greens', 'curly-greens-kranyanh', 'choy-sum', 'spinach', 'kohlrabi', 'cucumbers', 'winter-melon', 'pumpkin', 'baby-corn', 'limes', 'green-beans', 'yellow-cauliflower', 'cambodian-lettuce', 'crisp-lettuce', 'chinese-water-spinach', 'green-finger-chilies', 'yellow-cherry-tomatoes', 'red-cherry-tomatoes', 'napa-cabbage-mondulkiri', 'cabbage-mondulkiri', 'sweet-potatoes', 'potatoes', 'onions-mondulkiri', 'shallots-mondulkiri', 'garlic-mondulkiri', 'yen-root', 'carrots', 'passion-fruit', 'avocado-mondulkiri', 'red-watermelon', 'yellow-watermelon', 'dragon-fruit', 'net-house-grown-sweet-melon', 'duck-eggs', 'farm-chicken-eggs', 'bitter-melon', 'beef-shoulder', 'beef-ribs', 'beef-outer-loin-with-fat', 'beef-tenderloin', 'beef-round', 'beef-forequarter-bang-mukh-cut', 'beef-front-belly', 'beef-bok-cut', 'beef-shank-fore-and-hind', 'beef-belly', 'beef-with-fat', 'beef-tendons', 'beef-feet-and-bones', 'beef-offal', 'oxtail', 'beef-meatballs', 'marinated-beef-steak', 'beef-sausages', 'free-range-native-chicken', 'free-range-lean-pork', 'free-range-pork-belly', 'free-range-pork-ribs', 'chicken-whole-leg', 'boneless-chicken-whole-leg', 'split-chicken-whole-leg', 'bone-in-chicken-thigh', 'split-chicken-thigh-with-back-bone', 'boneless-chicken-thigh', 'chicken-drumsticks', 'chicken-feet', 'chicken-whole-wings', 'chicken-wing-drumettes', 'chicken-wing-flats-1', 'chicken-wing-flats-with-tips', 'chicken-wing-tips', 'chicken-breast', 'chicken-bones', 'chicken-necks', 'chicken-gizzards', 'chicken-liver', 'chicken-hearts', 'chicken-skin')
  and not exists (select 1 from public.cart_items c where c.product_id = p.id)
  and not exists (select 1 from public.order_items o where o.product_id = p.id);

-- 142 products seeded. image_file names match assets/products/*.{webp,jpg}.

-- Sample option groups (watermelon cut, chicken skin). Safe to re-run.
insert into public.product_option_groups (id, product_id, name, name_km, required, sort_order)
values
  ('a1111111-1111-4111-8111-111111111111', 'red-watermelon', 'Cut', 'កាត់', true, 0),
  ('a2222222-2222-4222-8222-222222222222', 'chicken-wing-flats-with-tips', 'Skin', 'ស្បែក', true, 0)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, required = excluded.required;

insert into public.product_options (id, group_id, name, name_km, price_delta_riel, in_stock, sort_order)
values
  ('b1111111-1111-4111-8111-111111111111', 'a1111111-1111-4111-8111-111111111111', 'Whole fruit', 'ទាំងផ្លែ', 0, true, 0),
  ('b1111111-1111-4111-8111-111111111112', 'a1111111-1111-4111-8111-111111111111', 'Half', 'កន្លះ', 0, true, 1),
  ('b2222222-2222-4222-8222-222222222221', 'a2222222-2222-4222-8222-222222222222', 'Skin on', 'មានស្បែក', 0, true, 0),
  ('b2222222-2222-4222-8222-222222222222', 'a2222222-2222-4222-8222-222222222222', 'Skin off', 'ដកស្បែក', 0, false, 1)
on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, price_delta_riel = excluded.price_delta_riel, in_stock = excluded.in_stock;

insert into public.promos (id, code, description, kind, value, min_subtotal_riel, active)
values
  ('c1111111-1111-4111-8111-111111111111', 'KSV10', '10% off baskets over 10,000៛', 'percent', 10, 10000, true),
  ('c2222222-2222-4222-8222-222222222222', 'WELCOME', '2,000៛ off baskets over 20,000៛', 'fixed', 2000, 20000, true)
on conflict (id) do update set code = excluded.code, description = excluded.description, kind = excluded.kind, value = excluded.value, min_subtotal_riel = excluded.min_subtotal_riel, active = excluded.active;
