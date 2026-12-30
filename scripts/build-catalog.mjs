import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** @typedef {[string, string, string, string, number, string]} Row */

/** @type {Row[]} */
const rows = [
  ['Chicken Wing Flats with Tips', 'ស្លាបមាន់ផ្ទះ', 'meat', 'meat-chicken', 21600, 'kg'],
  ['Red Watermelon', 'ឪឡឹកក្រហម', 'fruit', 'fruit-melon', 2500, 'confirm unit'],
  ['Shallots (Mondulkiri)', 'ខ្ទឹមក្រហម (មណ្ឌលគិរី)', 'vegetables', 'veg-roots', 15000, 'confirm unit'],
  ['Choy Sum', 'ស្ពៃខៀវ', 'vegetables', 'veg-leafy', 7000, 'confirm unit'],
  ['Garlic (Mondulkiri)', 'ខ្ទឹមស (មណ្ឌលគិរី)', 'vegetables', 'veg-roots', 12000, 'confirm unit'],
  ['Bitter Melon', 'ម្រះ', 'vegetables', 'veg-fruiting', 6000, 'confirm unit'],
  ['Dragon Fruit', 'ស្រកានាគ', 'fruit', 'fruit-tropical', 12000, 'confirm unit'],
  ['Napa Cabbage (Mondulkiri)', 'ស្ពៃក្តោប (មណ្ឌលគិរី)', 'vegetables', 'veg-leafy', 8500, 'confirm unit'],
  ['Net-house Grown Sweet Melon', 'ឪឡឹកសុីថុនផ្ទះសំណាញ់', 'fruit', 'fruit-melon', 18000, 'confirm unit'],
  ['Green Finger Chilies', 'ម្ទេសបៃតង', 'vegetables', 'veg-chilies', 10000, 'confirm unit'],
  ['Chicken Feet', 'ជើងមាន់', 'meat', 'meat-chicken', 10200, 'kg'],
  ['Onions (Mondulkiri)', 'ខ្ទឹមបារាំង (មណ្ឌលគិរី)', 'vegetables', 'veg-roots', 8500, 'confirm unit'],
  ['Chicken Whole Leg', 'ភ្លៅមាន់ទាំងមូល', 'meat', 'meat-chicken', 13000, 'kg'],
  ['Yellow Watermelon', 'ឪឡឹកលឿង', 'fruit', 'fruit-melon', 3500, 'kg'],
  ['Chinese Flowering Cabbage', 'ស្ពៃផ្កា', 'vegetables', 'veg-leafy', 4800, 'confirm unit'],
  ['Yellow Cherry Tomatoes', 'ប៉េងប៉ោះចៀមលឿង', 'vegetables', 'veg-fruiting', 14000, 'confirm unit'],
  ['Boneless Chicken Whole Leg', 'ភ្លៅមាន់គ្មានឆ្អឹង', 'meat', 'meat-chicken', 16200, 'kg'],
  ['Avocado (Mondulkiri)', 'បឺរ (មណ្ឌលគិរី)', 'fruit', 'fruit-tropical', 10000, 'confirm unit'],
  ['Chicken Necks', 'កមាន់', 'meat', 'meat-chicken', 4200, 'kg'],
  ['Free-range Native Chicken', 'មាន់ស្រុក', 'meat', 'meat-chicken', 30000, 'kg'],
  ['Free-range Pork Belly', 'សាច់ជ្រូកបីជាន់', 'meat', 'meat-pork', 27000, 'kg'],
  ['Bone-in Chicken Thigh', 'ភ្លៅមាន់មានឆ្អឹង', 'meat', 'meat-chicken', 9600, 'kg'],
  ['Bok Choy', 'ស្ពៃបៃតង', 'vegetables', 'veg-leafy', 4800, 'confirm unit'],
  ['Split Chicken Thigh with Back Bone', 'ភ្លៅមាន់កាត់ឆ្អឹងខ្នង', 'meat', 'meat-chicken', 9000, 'kg'],
  ['Chicken Wing Tips', 'កន្ទុយស្លាបមាន់', 'meat', 'meat-chicken', 7800, 'kg'],
  ['Curly Greens (Kranyanh)', 'ក្រញាញ់', 'vegetables', 'veg-leafy', 4800, 'confirm unit'],
  ['Boneless Chicken Thigh', 'ភ្លៅមាន់គ្មានឆ្អឹង', 'meat', 'meat-chicken', 11400, 'kg'],
  ['Duck Eggs', 'ស៊ុតទា', 'eggs', 'eggs-duck', 6000, 'confirm unit'],
  ['Flat Chicken Wings', 'ស្លាបមាន់ផ្ទះ', 'meat', 'meat-chicken', 22200, 'kg'],
  ['Chicken Hearts', 'បេះដូងមាន់', 'meat', 'meat-chicken', 6600, 'kg'],
  ['Spinach', 'ស្ពៃខ្មៅ', 'vegetables', 'veg-leafy', 7000, 'confirm unit'],
  ['Crisp Lettuce', 'សាឡាត់', 'vegetables', 'veg-leafy', 10000, 'confirm unit'],
  ['Free-range Pork Ribs', 'ឆ្អឹងជំនីជ្រូក', 'meat', 'meat-pork', 27000, 'kg'],
  ['Cabbage (Mondulkiri)', 'ស្ពៃក្តោប (មណ្ឌលគិរី)', 'vegetables', 'veg-leafy', 8500, 'confirm unit'],
  ['Chicken Bones', 'ឆ្អឹងមាន់', 'meat', 'meat-chicken', 4200, 'kg'],
  ['Cucumbers', 'ត្រសក់', 'vegetables', 'veg-fruiting', 6000, 'confirm unit'],
  ['Free-range Lean Pork', 'សាច់ជ្រូកសុទ្ធ', 'meat', 'meat-pork', 27000, 'kg'],
  ['Chicken Whole Wings', 'ស្លាបមាន់ទាំងមូល', 'meat', 'meat-chicken', 15000, 'kg'],
  ['Chicken Drumsticks', 'ភ្លៅមាន់ក្រោម', 'meat', 'meat-chicken', 14400, 'kg'],
  ['Chicken Wing Drumettes', 'ស្លាបមាន់ដើម', 'meat', 'meat-chicken', 13200, 'kg'],
  ['Chicken Breast', 'ទ្រូងមាន់', 'meat', 'meat-chicken', 11400, 'kg'],
  ['Chicken Gizzards', 'ក្រពះមាន់', 'meat', 'meat-chicken', 11400, 'kg'],
  ['Split Chicken Whole Leg', 'ភ្លៅមាន់កាត់', 'meat', 'meat-chicken', 9600, 'kg'],
  ['Chicken Skin', 'សំបកមាន់', 'meat', 'meat-chicken', 7200, 'kg'],
  ['Chicken Liver', 'ថ្លើមមាន់', 'meat', 'meat-chicken', 6000, 'kg'],
  ['Green Beans', 'សណ្តែកបារាំង', 'vegetables', 'veg-fruiting', 20000, 'confirm unit'],
  ['Red Cherry Tomatoes', 'ប៉េងប៉ោះចៀមក្រហម', 'vegetables', 'veg-fruiting', 13000, 'confirm unit'],
  ['Red Finger Chilies', 'ម្ទេសក្រហម', 'vegetables', 'veg-chilies', 10000, 'confirm unit'],
  ['Yellow Cauliflower', 'ផ្កាខាត់ណាលឿង', 'vegetables', 'veg-fruiting', 10000, 'confirm unit'],
  ['Passion Fruit', 'ផ្លែសោ', 'fruit', 'fruit-tropical', 8500, 'confirm unit'],
  ['Potatoes', 'ដំឡូង', 'vegetables', 'veg-roots', 8500, 'confirm unit'],
  ['Sweet Potatoes', 'ដំឡូងជ្វា', 'vegetables', 'veg-roots', 8500, 'confirm unit'],
  ['Carrots', 'ការ៉ុត', 'vegetables', 'veg-roots', 8500, 'confirm unit'],
  ['Limes', 'ក្រូចឆ្មា', 'fruit', 'fruit-citrus', 8000, 'confirm unit'],
  ['Cambodian Lettuce', 'សាឡាត់ខ្មែរ', 'vegetables', 'veg-leafy', 8000, 'confirm unit'],
  ['Kohlrabi', 'ស្ពៃក្រពើ', 'vegetables', 'veg-roots', 8000, 'confirm unit'],
  ['Yen Root', 'រកាកូន', 'vegetables', 'veg-roots', 8000, 'confirm unit'],
  ['Okra', 'បន្លែស្នែង', 'vegetables', 'veg-fruiting', 7000, 'confirm unit'],
  ['Chinese Water Spinach', 'ត្រកួន', 'vegetables', 'veg-leafy', 7000, 'confirm unit'],
  ['Winter Melon', 'ល្ពៅទឹក', 'vegetables', 'veg-fruiting', 6000, 'confirm unit'],
  ['Mustard Greens', 'ស្ពៃប្រៃ', 'vegetables', 'veg-leafy', 4800, 'confirm unit'],
  ['Pumpkin', 'ល្ពៅ', 'vegetables', 'veg-fruiting', 4000, 'confirm unit'],
  ['Sukiyaki Sauce', 'ទឹកជ្រលក់ស៊ុគីយ៉ាគី', 'sauces', 'sauces-other', 7500, 'bottle'],
  ['Tomato Sauce', 'ទឹកប៉េងប៉ោះ', 'sauces', 'sauces-other', 7000, 'bottle'],
  ['Chili Sauce', 'ទឹកម្ទេស', 'sauces', 'sauces-other', 7000, 'bottle'],
  ['Fermented Soybean Sauce', 'ទឹកស៊ីអ៊ីវសណ្តែកជ្រក់', 'sauces', 'sauces-soy', 7000, 'bottle'],
  ['Cambodian White Sugar (Large)', 'ស្ករសខ្មែរ', 'pantry', 'pantry-seasoning', 6500, 'pack'],
  ['Farm Chicken Eggs', 'ស៊ុតមាន់ចិញ្ចឹម', 'eggs', 'eggs-chicken', 6000, 'confirm unit'],
  ['Sichuan Seasoning Block', 'គ្រឿងទេសស៊ីឈួន', 'pantry', 'pantry-seasoning', 4500, 'piece'],
  ['Fried Chili', 'ម្ទេសបំពង', 'pantry', 'pantry-seasoning', 4000, 'pack'],
  ['Canned Braised Fish', 'ត្រីខកំប៉ុង', 'pantry', 'pantry-canned', 3500, 'can'],
  ['Beef Outer Loin with Fat', 'សាច់គោខ្នង', 'meat', 'meat-beef', 64000, 'kg'],
  ['Beef Shank (Fore and Hind)', 'សាច់គោសន្ទូច', 'meat', 'meat-beef', 59100, 'kg'],
  ['Beef Round', 'សាច់គោភ្លៅ', 'meat', 'meat-beef', 59100, 'kg'],
  ['Beef Front Belly', 'សាច់គោពោះមុខ', 'meat', 'meat-beef', 34500, 'kg'],
  ['Beef Forequarter (Bang Mukh Cut)', 'សាច់គោបង់មុខ', 'meat', 'meat-beef', 34500, 'kg'],
  ['Sen Kra Ob Fragrant Rice (10kg)', 'អង្ករសែនក្រអូប (១០គក)', 'rice', 'rice-fragrant', 45000, 'kg'],
  ['Three Rings Green Noodles', 'មីបីរង្វង់បៃតង', 'noodles', 'noodles-dry', 11000, 'pack'],
  ['Three Rings Yellow Noodles', 'មីបីរង្វង់លឿង', 'noodles', 'noodles-dry', 11000, 'pack'],
  ['Korean Cup Noodles (Red)', 'មីកូរ៉េក្រហម', 'noodles', 'noodles-instant', 6700, 'can'],
  ['Korean Cup Noodles (Cheese)', 'មីកូរ៉េឈីស', 'noodles', 'noodles-instant', 6700, 'can'],
  ['Korean Cup Noodles (Black)', 'មីកូរ៉េខ្មៅ', 'noodles', 'noodles-instant', 6700, 'can'],
  ['J Jajang', 'មីជាជាង', 'noodles', 'noodles-dry', 5000, 'pack'],
  ['Korean Dry Noodles (Cheese)', 'មីកូរ៉េស្ងួតឈីស', 'noodles', 'noodles-dry', 5000, 'pack'],
  ['Song Heng Glutinous Rice', 'អង្ករដំណើប សុងហេង', 'rice', 'rice-glutinous', 3500, 'confirm unit'],
  ['Omachi Noodles (Pork)', 'មីអូម៉ាឈីសាច់ជ្រូក', 'noodles', 'noodles-instant', 3500, 'can'],
  ['Omachi Noodles (Beef)', 'មីអូម៉ាឈីសាច់គោ', 'noodles', 'noodles-instant', 3500, 'can'],
  ['Omachi Noodles (Shrimp)', 'មីអូម៉ាឈីបង្កា', 'noodles', 'noodles-instant', 3500, 'can'],
  ['Cup Brand Glass Noodles', 'មីសរសៃកែវ', 'noodles', 'noodles-dry', 1200, 'pack'],
  ['Indomie Dry Noodles', 'មីឥណ្ឌូមី', 'noodles', 'noodles-dry', 1200, 'pack'],
  ['Mee Chiet Shrimp Noodles', 'មីចៀតបង្កា', 'noodles', 'noodles-instant', 1000, 'pack'],
  ['Mee Chiet Pork Noodles', 'មីចៀតសាច់ជ្រូក', 'noodles', 'noodles-instant', 1000, 'pack'],
  ['Vegetable Seasoning Powder (250g)', 'ម្សៅគ្រឿងទេសបន្លែ', 'pantry', 'pantry-seasoning', 25600, 'pack'],
  ['Roasted Cashews (Chili - 200g)', 'ស្វាយចន្ទីអាំងម្ទេស', 'pantry', 'pantry-nuts', 25600, 'pack'],
  ['Roasted Cashews (Curry - 200g)', 'ស្វាយចន្ទីអាំងខារ៉ី', 'pantry', 'pantry-nuts', 25600, 'pack'],
  ['Roasted Cashews (Palm Sugar - 200g)', 'ស្វាយចន្ទីអាំងស្ករត្នោត', 'pantry', 'pantry-nuts', 25600, 'pack'],
  ['Aromatic Sesame Oil', 'ប្រេងល្ង', 'sauces', 'sauces-oil', 11000, 'bottle'],
  ['Premium Soy Sauce (750ml)', 'ទឹកស៊ីអ៊ីវពិសេស', 'sauces', 'sauces-soy', 11000, 'bottle'],
  ['Premium Oyster Sauce (700ml)', 'ទឹកប្រហុកអយស្ទ័រ', 'sauces', 'sauces-soy', 7500, 'bottle'],
  ['Aoral White Sugar', 'ស្ករសអូរ៉ាល់', 'pantry', 'pantry-seasoning', 6500, 'pack'],
  ['Natural Fine Salt', 'អំបិលធម្មជាតិ', 'pantry', 'pantry-seasoning', 6500, 'pack'],
  ['Cow Brand Soy Sauce', 'ទឹកស៊ីអ៊ីវ Cow Brand', 'sauces', 'sauces-soy', 4000, 'bottle'],
  ['Ajinomoto MSG (Small)', 'ម្សៅស៊ុបអាជីណូម៉ូតូ', 'pantry', 'pantry-seasoning', 4000, 'pack'],
  ['Blue Lobster Fish Sauce', 'ទឹកត្រីក្តាមខៀវ', 'sauces', 'sauces-fish', 4000, 'bottle'],
  ['Earth Brand Soybean Soy Sauce', 'ទឹកស៊ីអ៊ីវសណ្តែក Earth', 'sauces', 'sauces-soy', 3000, 'bottle'],
  ['Red Chicken Pate Slices (1000g)', 'ប៉ាតេមាន់ក្រហម', 'meat', 'meat-processed', 94365, 'pack'],
  ['Health Pate (500g)', 'ប៉ាតេសុខភាព', 'meat', 'meat-processed', 18873, 'pack'],
  ['Chicken Meatballs (500g)', 'ប្រហិតមាន់', 'meat', 'meat-processed', 16776, 'pack'],
  ['Smoked Cheese Sausages (500g)', 'សាច់ក្រកឈីស', 'meat', 'meat-processed', 15727, 'pack'],
  ['Smoked Hot Dogs (500g)', 'ហតដុកអាំងផ្សែង', 'meat', 'meat-processed', 13631, 'pack'],
  ['Kampot Sea Salt Roasted Cashews (200g)', 'ស្វាយចន្ទីអំបិលកំពត', 'pantry', 'pantry-nuts', 25600, 'pack'],
  ['Prama Fermented Fish Powder', 'ម្សៅប្រហុកប្រាម៉ា', 'pantry', 'pantry-seasoning', 18640, 'pack'],
  ['Knorr Chicken Seasoning Powder (Large)', 'ម្សៅមាន់ Knorr ធំ', 'pantry', 'pantry-seasoning', 15500, 'pack'],
  ['Gold Brand Seasoning Powder', 'ម្សៅគ្រឿងទេសមាស', 'pantry', 'pantry-seasoning', 10500, 'pack'],
  ['Chef Noch Chicken Seasoning Powder', 'ម្សៅមាន់ Chef Noch', 'pantry', 'pantry-seasoning', 9500, 'pack'],
  ['Lemongrass Cooking Paste', 'គ្រឿងស្លឹកគ្រៃ', 'pantry', 'pantry-seasoning', 8700, 'pack'],
  ['Amok Cooking Paste', 'គ្រឿងហហ្មុក', 'pantry', 'pantry-seasoning', 8700, 'pack'],
  ['Red Curry Cooking Paste', 'គ្រឿងការីក្រហម', 'pantry', 'pantry-seasoning', 8700, 'pack'],
  ['Knorr Chicken Seasoning', 'ម្សៅមាន់ Knorr', 'pantry', 'pantry-seasoning', 6500, 'pack'],
  ['Rati Powder (Small)', 'ម្សៅ Rati តូច', 'pantry', 'pantry-seasoning', 6500, 'pack'],
  ['Hot and Sour Cubes', 'គ្រាប់ជូរហិល', 'pantry', 'pantry-seasoning', 1200, 'piece'],
  ['Knorr Stock Cubes', 'គ្រាប់ស៊ុប Knorr', 'pantry', 'pantry-seasoning', 1200, 'piece'],
  ['Dishwashing Liquid', 'ទឹកលាងចាន', 'pantry', 'pantry-household', 6000, 'bottle'],
  ['Sweet Fermented Soybeans', 'សណ្តែកជ្រក់ផ្អែម', 'sauces', 'sauces-soy', 6000, 'bottle'],
  ['Soybean Sauce', 'ទឹកស៊ីអ៊ីវសណ្តែក', 'sauces', 'sauces-soy', 6000, 'bottle'],
  ['Dried Rice Noodles (Nom Banh Chok)', 'នំបញ្ចុកស្ងួត', 'noodles', 'noodles-rice', 5000, 'pack'],
  ['Soybean Sauce (Pointed Cap)', 'ទឹកស៊ីអ៊ីវគម្របចង្អុល', 'sauces', 'sauces-soy', 4000, 'bottle'],
  ['Crispy Frying Flour', 'ម្សៅបំពង', 'pantry', 'pantry-seasoning', 3000, 'pack'],
  ['Wood Ear Mushrooms', 'ផ្សិតត្រចៀកកណ្តុរ', 'pantry', 'pantry-dried', 3000, 'pack'],
  ['Banana Vinegar (White)', 'ទឹកខ្មេះចេកស', 'sauces', 'sauces-other', 3000, 'bottle'],
  ['Banana Vinegar (Yellow)', 'ទឹកខ្មេះចេកលឿង', 'sauces', 'sauces-other', 3000, 'bottle'],
  ['Beef (Bok Cut)', 'សាច់គោបុក', 'meat', 'meat-beef', 74000, 'kg'],
  ['Macadamia Nuts (Shelled)', 'ម៉ាកាដាមាគ្មានសំបក', 'pantry', 'pantry-nuts', 55000, 'pack'],
  ['Honey', 'ទឹកឃ្មុំ', 'pantry', 'pantry-nuts', 55000, 'bottle'],
  ['Beef Belly', 'សាច់គោពោះ', 'meat', 'meat-beef', 42000, 'kg'],
  ['Macadamia Nuts (In Shell)', 'ម៉ាកាដាមាមានសំបក', 'pantry', 'pantry-nuts', 30000, 'pack'],
  ['Rice Bran Oil (Large)', 'ប្រេងកន្ទក់ធំ', 'sauces', 'sauces-oil', 25000, 'bottle'],
  ['Sokha Rice Bran Oil (Large)', 'ប្រេងកន្ទក់សុខា ធំ', 'sauces', 'sauces-oil', 18000, 'bottle'],
  ['Sokha Corn Oil (Large)', 'ប្រេងពោតសុខា ធំ', 'sauces', 'sauces-oil', 15000, 'bottle'],
  ['Healthy Plus Cooking Oil', 'ប្រេង Healthy Plus', 'sauces', 'sauces-oil', 13000, 'bottle'],
  ['Rice Bran Oil (Small)', 'ប្រេងកន្ទក់តូច', 'sauces', 'sauces-oil', 12000, 'bottle'],
  ['Ngov Heng Kampot Fish Sauce', 'ទឹកត្រីង៉ូវហេងកំពត', 'sauces', 'sauces-fish', 14000, 'bottle'],
  ['Bowl and Spoon Brand MSG (Large)', 'ម្សៅស៊ុបធំ', 'pantry', 'pantry-seasoning', 13000, 'pack'],
  ['Himalayan Pink Salt', 'អំបិលផ្កាឈូក', 'pantry', 'pantry-seasoning', 10000, 'pack'],
  ['Premium Seafood Soy Sauce', 'ទឹកស៊ីអ៊ីវអាហារសមុទ្រ', 'sauces', 'sauces-soy', 9000, 'bottle'],
  ['Sovann Palm Sugar (Large)', 'ស្ករត្នោតសុវណ្ណ ធំ', 'pantry', 'pantry-seasoning', 9000, 'pack'],
  ['Safe Vegetable Noodles', 'មីបន្លែសុវត្ថិភាព', 'noodles', 'noodles-dry', 8500, 'pack'],
  ['Organic Brown Sugar', 'ស្ករត្នោតធម្មជាតិ', 'pantry', 'pantry-seasoning', 8000, 'pack'],
  ['Sovann Palm Sugar (Can)', 'ស្ករត្នោតសុវណ្ណកំប៉ុង', 'pantry', 'pantry-seasoning', 8000, 'can'],
  ['Goldillera Soy Sauce', 'ទឹកស៊ីអ៊ីវ Goldillera', 'sauces', 'sauces-soy', 8000, 'bottle'],
  ['Dried Seaweed (Zi Cai)', 'សារាយសមុទ្រស្ងួត', 'pantry', 'pantry-dried', 7000, 'pack'],
  ['Kampot Fish Sauce (Earth Brand)', 'ទឹកត្រីកំពត Earth Brand', 'sauces', 'sauces-fish', 6500, 'bottle'],
  ['Neang Kuoy Brown Rice', 'អង្ករសំរូបនាងគួយ', 'rice', 'rice-brown', 6500, 'pack'],
  ['Natural Ream Sea Shrimp Paste', 'កាពិរាម', 'pantry', 'pantry-seasoning', 6000, 'container'],
  ['Dried Black Mushrooms', 'ផ្សិតខ្មៅស្ងួត', 'pantry', 'pantry-dried', 5800, 'pack'],
  ['Firm Tofu', 'តៅហ៊ូរឹង', 'pantry', 'pantry-canned', 5500, 'unit'],
  ['Canned Beans', 'សណ្តែកកំប៉ុង', 'pantry', 'pantry-canned', 5500, 'can'],
  ['Coconut Milk', 'ទឹកដូង', 'pantry', 'pantry-canned', 4500, 'can'],
  ['Pork Skin', 'សំបកជ្រូក', 'meat', 'meat-pork', 4500, 'unit'],
  ['Kampot Fish Sauce (Three Fish)', 'ទឹកត្រីបីត្រី', 'sauces', 'sauces-fish', 4500, 'bottle'],
  ['Dried Tofu Skin', 'សំបកតៅហ៊ូស្ងួត', 'pantry', 'pantry-dried', 3500, 'pack'],
  ['Butter', 'ប៊័រ', 'pantry', 'pantry-canned', 2500, 'can'],
  ['Pepper', 'ម្រេច', 'pantry', 'pantry-seasoning', 2000, 'pack'],
  ['Sen Kra Ob Fragrant Rice (5kg)', 'អង្ករសែនក្រអូប (៥គក)', 'rice', 'rice-fragrant', 23000, 'kg'],
  ['Song Heng Phka Champi Glutinous Rice', 'អង្ករដំណើបផ្កាចំប៉ី សុងហេង', 'rice', 'rice-glutinous', 4000, 'confirm unit'],
  ['Beef Feet and Bones', 'ជើង និងឆ្អឹងគោ', 'meat', 'meat-offal', 75000, 'kg'],
  ['Beef Tenderloin', 'សាច់គោខ្នងទន់', 'meat', 'meat-beef', 67000, 'kg'],
  ['Marinated Beef Steak', 'ស្ទីកគោជ្រលក់', 'meat', 'meat-beef', 64000, 'kg'],
  ['Beef with Fat', 'សាច់គោមានខ្លាញ់', 'meat', 'meat-beef', 59100, 'kg'],
  ['Beef Shoulder', 'សាច់គោស្មា', 'meat', 'meat-beef', 54500, 'kg'],
  ['Beef Tendons', 'សរសៃគោ', 'meat', 'meat-offal', 44500, 'kg'],
  ['Beef Meatballs', 'ប្រហិតគោ', 'meat', 'meat-processed', 39400, 'kg'],
  ['Beef Sausages', 'សាច់ក្រកគោ', 'meat', 'meat-processed', 35000, 'kg'],
  ['Oxtail', 'កន្ទុយគោ', 'meat', 'meat-offal', 24600, 'kg'],
  ['Beef Ribs', 'ឆ្អឹងជំនីគោ', 'meat', 'meat-beef', 24500, 'kg'],
  ['Beef Offal', 'សរីរាង្គគោ', 'meat', 'meat-offal', 15000, 'kg'],
  ['Jasmine Rice (25kg)', 'អង្ករផ្កាឈូក (២៥គក)', 'rice', 'rice-jasmine', 98400, 'kg'],
  ['Jasmine Rice (20kg)', 'អង្ករផ្កាឈូក (២០គក)', 'rice', 'rice-jasmine', 86000, 'kg'],
  ['Sen Kra Ob Fragrant Rice (20kg)', 'អង្ករសែនក្រអូប (២០គក)', 'rice', 'rice-fragrant', 82000, 'kg'],
  ['Jasmine Rice (10kg)', 'អង្ករផ្កាឈូក (១០គក)', 'rice', 'rice-jasmine', 45000, 'kg'],
  ['Jasmine Rice (5kg)', 'អង្ករផ្កាឈូក (៥គក)', 'rice', 'rice-jasmine', 24500, 'kg'],
  ['Prahok Fermented Fish Powder', 'ម្សៅប្រហុក', 'pantry', 'pantry-seasoning', 17475, 'pack'],
  ['Banana Leaf Pate (500g)', 'ប៉ាតេស្លឹកចេក', 'meat', 'meat-processed', 13630, 'pack'],
  ['Red Hot Dogs (500g)', 'ហតដុកក្រហម', 'meat', 'meat-processed', 11534, 'pack'],
];

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const usedIds = new Map();
const products = rows.map(([name, nameKm, category, subcategory, priceRiel, unit]) => {
  let id = slugify(name);
  const count = (usedIds.get(id) ?? 0) + 1;
  usedIds.set(id, count);
  if (count > 1) id = `${id}-${count}`;
  return {
    id,
    name,
    nameKm,
    category,
    subcategory,
    priceRiel,
    unit,
    imageFile: `${id}.webp`,
    inStock: true,
  };
});

const collisions = [...usedIds.entries()].filter(([, count]) => count > 1);
if (collisions.length) {
  throw new Error(`Slug collisions: ${collisions.map(([id]) => id).join(', ')}`);
}

const q = (value) => JSON.stringify(value);

const catalog = `import type { Category, Product, Subcategory } from '../types';

export const categories: Category[] = [
  { id: 'all', name: 'All categories', nameKm: 'គ្រប់ប្រភេទ', icon: '🌿' },
  { id: 'vegetables', name: 'Vegetables', nameKm: 'បន្លែ', icon: '🥬' },
  { id: 'fruit', name: 'Fruit', nameKm: 'ផ្លែឈើ', icon: '🍉' },
  { id: 'rice', name: 'Rice', nameKm: 'អង្ករ', icon: '🍚' },
  { id: 'eggs', name: 'Eggs', nameKm: 'ស៊ុត', icon: '🥚' },
  { id: 'noodles', name: 'Noodles', nameKm: 'មី និងគុយទាវ', icon: '🍜' },
  { id: 'sauces', name: 'Asian sauces & oils', nameKm: 'ទឹកជ្រលក់ និងប្រេង', icon: '🍶' },
  { id: 'meat', name: 'Meat & poultry', nameKm: 'សាច់ និងមាន់', icon: '🍗' },
  { id: 'pantry', name: 'Pantry', nameKm: 'គ្រឿងទេស', icon: '🛒' },
];

export const subcategories: Subcategory[] = [
  { id: 'veg-leafy', name: 'Leafy greens', nameKm: 'ស្លឹកបៃតង', categoryId: 'vegetables' },
  { id: 'veg-roots', name: 'Roots & alliums', nameKm: 'ឫស និងខ្ទឹម', categoryId: 'vegetables' },
  { id: 'veg-fruiting', name: 'Fruiting veg', nameKm: 'ផ្លែបន្លែ', categoryId: 'vegetables' },
  { id: 'veg-chilies', name: 'Chilies', nameKm: 'ម្ទេស', categoryId: 'vegetables' },
  { id: 'fruit-melon', name: 'Melons', nameKm: 'ឪឡឹក', categoryId: 'fruit' },
  { id: 'fruit-tropical', name: 'Tropical', nameKm: 'ផ្លែត្រូពិច', categoryId: 'fruit' },
  { id: 'fruit-citrus', name: 'Citrus', nameKm: 'ក្រូច', categoryId: 'fruit' },
  { id: 'rice-jasmine', name: 'Jasmine', nameKm: 'អង្ករផ្កា', categoryId: 'rice' },
  { id: 'rice-fragrant', name: 'Fragrant', nameKm: 'សែនក្រអូប', categoryId: 'rice' },
  { id: 'rice-glutinous', name: 'Glutinous', nameKm: 'អង្ករដំណើប', categoryId: 'rice' },
  { id: 'rice-brown', name: 'Brown', nameKm: 'អង្ករសំរូប', categoryId: 'rice' },
  { id: 'eggs-chicken', name: 'Chicken eggs', nameKm: 'ស៊ុតមាន់', categoryId: 'eggs' },
  { id: 'eggs-duck', name: 'Duck eggs', nameKm: 'ស៊ុតទា', categoryId: 'eggs' },
  { id: 'noodles-instant', name: 'Instant', nameKm: 'មីកំប៉ុង', categoryId: 'noodles' },
  { id: 'noodles-dry', name: 'Dry noodles', nameKm: 'មីស្ងួត', categoryId: 'noodles' },
  { id: 'noodles-rice', name: 'Rice noodles', nameKm: 'គុយទាវ', categoryId: 'noodles' },
  { id: 'sauces-oil', name: 'Cooking oils', nameKm: 'ប្រេង', categoryId: 'sauces' },
  { id: 'sauces-fish', name: 'Fish sauce', nameKm: 'ទឹកត្រី', categoryId: 'sauces' },
  { id: 'sauces-soy', name: 'Soy & oyster', nameKm: 'ទឹកស៊ីអ៊ីវ', categoryId: 'sauces' },
  { id: 'sauces-other', name: 'Sauces & vinegar', nameKm: 'ទឹកជ្រលក់', categoryId: 'sauces' },
  { id: 'meat-chicken', name: 'Chicken', nameKm: 'មាន់', categoryId: 'meat' },
  { id: 'meat-pork', name: 'Pork', nameKm: 'សាច់ជ្រូក', categoryId: 'meat' },
  { id: 'meat-beef', name: 'Beef', nameKm: 'សាច់គោ', categoryId: 'meat' },
  { id: 'meat-offal', name: 'Offal', nameKm: 'សរីរាង្គ', categoryId: 'meat' },
  { id: 'meat-processed', name: 'Processed meats', nameKm: 'សាច់កែច្នៃ', categoryId: 'meat' },
  { id: 'pantry-seasoning', name: 'Seasoning', nameKm: 'គ្រឿងទេស', categoryId: 'pantry' },
  { id: 'pantry-nuts', name: 'Nuts & honey', nameKm: 'គ្រាប់ និងទឹកឃ្មុំ', categoryId: 'pantry' },
  { id: 'pantry-dried', name: 'Dried goods', nameKm: 'ស្ងួត', categoryId: 'pantry' },
  { id: 'pantry-canned', name: 'Tofu & canned', nameKm: 'តៅហ៊ូ និងកំប៉ុង', categoryId: 'pantry' },
  { id: 'pantry-household', name: 'Household', nameKm: 'ប្រើប្រាស់ផ្ទះ', categoryId: 'pantry' },
];

export const products: Product[] = [
${products
  .map(
    (product) => `  {
    id: ${q(product.id)},
    name: ${q(product.name)},
    nameKm: ${q(product.nameKm)},
    category: ${q(product.category)},
    subcategory: ${q(product.subcategory)},
    priceRiel: ${product.priceRiel},
    unit: ${q(product.unit)},
    imageFile: ${q(product.imageFile)},
    inStock: true,
  }`,
  )
  .join(',\n')}
];

const categoryMap = new Map(categories.map((category) => [category.id, category]));

export function getCategory(id: string): Category | undefined {
  return categoryMap.get(id);
}

export function getSubcategories(categoryId: string): Subcategory[] {
  const scoped =
    categoryId === 'all'
      ? subcategories
      : subcategories.filter((subcategory) => subcategory.categoryId === categoryId);

  return [{ id: 'all', name: 'All', nameKm: 'ទាំងអស់', categoryId }, ...scoped];
}
`;

const categoryNames = {
  vegetables: 'Vegetables',
  fruit: 'Fruit',
  rice: 'Rice',
  eggs: 'Eggs',
  noodles: 'Noodles',
  sauces: 'Asian sauces & oils',
  meat: 'Meat & poultry',
  pantry: 'Pantry',
};

const grouped = new Map();
for (const product of products) {
  const label = categoryNames[product.category] ?? product.category;
  if (!grouped.has(label)) grouped.set(label, []);
  grouped.get(label).push(product);
}

const checklistLines = [
  '# KSV Market product image checklist',
  '',
  `Drop photos into \`assets/products/\` using these exact filenames. Missing files use \`assets/products/placeholder.jpg\`. After you add a photo, reload the app.`,
  '',
  `Total products: **${products.length}**`,
  '',
];

for (const [category, items] of grouped) {
  checklistLines.push(`## ${category}`);
  checklistLines.push('');
  checklistLines.push('| | ID | Product Name | Category | imageFile |');
  checklistLines.push('| --- | --- | --- | --- | --- |');
  for (const product of items) {
    checklistLines.push(
      `| [ ] | \`${product.id}\` | ${product.name} | ${category} | \`${product.imageFile}\` |`,
    );
  }
  checklistLines.push('');
}

const dir = path.join(root, 'assets', 'products');
fs.mkdirSync(dir, { recursive: true });

const placeholderSrc = path.join(root, 'assets', 'brand-icon.jpg');
const placeholderDest = path.join(dir, 'placeholder.jpg');
if (!fs.existsSync(placeholderDest)) fs.copyFileSync(placeholderSrc, placeholderDest);

fs.writeFileSync(path.join(root, 'src', 'data', 'catalog.ts'), catalog);
fs.writeFileSync(path.join(root, 'IMAGE_CHECKLIST.md'), `${checklistLines.join('\n')}\n`);

console.log(`Wrote ${products.length} products`);
