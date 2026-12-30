"""Sync catalog.ts / seed / checklist / SQL from All Products-Shop.xlsx (All product-shop sheet)."""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
XLSX_CANDIDATES = [
    Path(r"C:\Users\MSI\AppData\Local\Cursor\AgentStores\cursor_agent_stores\bc-41af9594-c694-463b-84a3-adc9fd07c858\files\uploads\All Products-Shop.xlsx"),
    Path(r"C:\Users\MSI\AppData\Local\Cursor\AgentStores\cursor_agent_stores\bc-7dcc53c7-6bae-400f-9904-79aa7dbfaaf7\files\uploads\All Products-Shop.xlsx"),
]
DUMP = ROOT / "scripts" / "_xlsx_dump.json"
CATALOG_TS = ROOT / "src" / "data" / "catalog.ts"
PHOTOS = ROOT / "assets" / "products"

# sheet name (normalized) -> catalog id to keep, or None to create from english
# english, category, subcategory, unit
MAP: dict[str, tuple[str | None, str, str, str, str]] = {}


def n(s: str) -> str:
    s = str(s).replace("\u200b", "").replace("\xa0", " ").replace("\n", " ")
    s = re.sub(r"\s+", " ", s).strip().lower()
    s = s.replace("មណ្ឌុលគីរី", "មណ្ឌលគិរី")
    return s


def add(sheet: str, pid: str | None, en: str, cat: str, sub: str, unit: str = "pack") -> None:
    MAP[n(sheet)] = (pid, en, cat, sub, unit)


# --- pantry / sauces / noodles (first section) ---
add("ទឹកត្រីរូបមេបង្កងខៀវចំណុះ 750ml", "blue-lobster-fish-sauce", "Blue Lobster Fish Sauce (750ml)", "sauces", "sauces-fish")
add("ទឹកត្រីង៉ូវហេងសញ្ញាត្រីសមុទ្រ3 ចំណុះ730ml", "kampot-fish-sauce-three-fish", "Ngov Heng Three-Fish Sauce (730ml)", "sauces", "sauces-fish")
add("ទឹកស៊ីអ៊ីវផែនដី (ផ្លាកលឿង) ចំណុះ 500ml", "earth-brand-soybean-soy-sauce", "Earth Brand Soy Sauce Yellow (500ml)", "sauces", "sauces-soy")
add("ទឹកស៊ីអ៊ីវសញ្ញាផែនដី (ផ្លាកក្រហម) ចំណុះ500ml", "earth-brand-soy-sauce-red-500ml", "Earth Brand Soy Sauce Red (500ml)", "sauces", "sauces-soy")
add("ទឹកត្រីពិសេសសញ្ញាកប៉ាល់ធំ 650ml", "ngov-heng-kampot-fish-sauce", "Premium Fish Sauce Big Ship (650ml)", "sauces", "sauces-fish")
add("ទឹកត្រីពិសេសសញ្ញាផែនដី 750ml", "kampot-fish-sauce-earth-brand", "Earth Brand Fish Sauce (750ml)", "sauces", "sauces-fish")
add("ទឹកប្រេងខ្យងពិសេសសញ្ញាផែនដី 700ml", "earth-brand-oyster-sauce-700ml", "Earth Brand Oyster Sauce (700ml)", "sauces", "sauces-soy")
add("អំបិលម៉ត់ធម្មជាតិ 1000g", "natural-fine-salt", "Natural Fine Salt (1000g)", "pantry", "pantry-seasoning")
add("ទឹកស៊ីអ៊ីវ ហ្កោលឌិលឡា-ដបថ្ម 500ml", "goldillera-soy-sauce", "Goldillera Soy Sauce Stone Bottle (500ml)", "sauces", "sauces-soy")
add("ទឹកស៊ីអ៊ីវពិសេស-ដបថ្ម 750ml", "premium-soy-sauce-750ml", "Premium Soy Sauce Stone Bottle (750ml)", "sauces", "sauces-soy")
add("ទឹកស៊ីអ៊ីវពិសេសសំរាប់គ្រឿងសមុទ្រ-ដបថ្ម 450ml", "premium-seafood-soy-sauce", "Premium Seafood Soy Sauce (450ml)", "sauces", "sauces-soy")
add("ទឹកប្រេងខ្យងពិសស-ដបថ្ម 700ml", "premium-oyster-sauce-700ml", "Premium Oyster Sauce Stone Bottle (700ml)", "sauces", "sauces-soy")
add("មីស្ងួតតយ សសៃធំ", "three-rings-green-noodles", "Three Rings Dry Noodles Thick", "noodles", "noodles-dry")
add("មីស្ងួតលឿង សសៃតូច", "three-rings-yellow-noodles", "Three Rings Yellow Noodles Thin", "noodles", "noodles-dry")
add("ប៊ីចេងអាជីណូម៉ូតូ (តូច)", "ajinomoto-msg-small", "Ajinomoto MSG (Small)", "pantry", "pantry-seasoning")
add("ប៊ីចេងចានទ្រវែក (ធំ)", "bowl-and-spoon-brand-msg-large", "Bowl and Spoon Brand MSG (Large)", "pantry", "pantry-seasoning")
add("ទឹកសៀង", "soybean-sauce", "Soybean Sauce", "sauces", "sauces-other")
add("ទឹកខ្មេះចេក(លឿង)", "banana-vinegar-yellow", "Banana Vinegar (Yellow)", "sauces", "sauces-other")
add("ទឹកខ្មេះចេក (ស)", "banana-vinegar-white", "Banana Vinegar (White)", "sauces", "sauces-other")
add("ស្កររត្នោតកំប៉ុង (តូច)", "sovann-palm-sugar-can", "Palm Sugar Can (Small)", "pantry", "pantry-seasoning")
add("ស្កររត្នោតកំប៉ុង (ធំ)", "palm-sugar-can-large", "Palm Sugar Can (Large)", "pantry", "pantry-seasoning")
add("ស្កររត្នោតកញ្ចប់ (ធំ)", "sovann-palm-sugar-large", "Palm Sugar Bag (Large)", "pantry", "pantry-seasoning")
add("ស្កររត្នោតកញ្ចប់ (តូច)", "palm-sugar-bag-small", "Palm Sugar Bag (Small)", "pantry", "pantry-seasoning")
add("ប្រេងកន្ទក់ (តូច)", "rice-bran-oil-small", "Rice Bran Oil (Small)", "sauces", "sauces-oil")
add("ប្រេងកន្ទក់ (ធំ)", "rice-bran-oil-large", "Rice Bran Oil (Large)", "sauces", "sauces-oil")
add("ប្រេងពោត សុខះ (ធំ)", "sokha-corn-oil-large", "Sokha Corn Oil (Large)", "sauces", "sauces-oil")
add("ប្រេងកន្ទក់ដបខៀវ (ធំ)", "sokha-rice-bran-oil-large", "Sokha Rice Bran Oil Blue Bottle (Large)", "sauces", "sauces-oil")
add("អំបិលផ្កាឈូកហិមាល័យ", "himalayan-pink-salt", "Himalayan Pink Salt", "pantry", "pantry-seasoning")
add("ម្សៅស៊ុបមាន់ (ធំ)", "chicken-soup-powder-large", "Chicken Soup Powder (Large)", "pantry", "pantry-seasoning")
add("ម្សៅស៊ុបមាន់ (តូច)", "chef-noch-chicken-seasoning-powder", "Chicken Soup Powder (Small)", "pantry", "pantry-seasoning")
add("ម្សៅស៊ុបសញ្ញាមាស", "gold-brand-seasoning-powder", "Gold Brand Seasoning Powder", "pantry", "pantry-seasoning")
add("ម្សៅស៊ុបខ្នរសាច់មាន់ (តូច)", "knorr-chicken-seasoning", "Knorr Chicken Seasoning (Small)", "pantry", "pantry-seasoning")
add("ម្សៅស៊ុបខ្នរសាច់មាន់ (ធំ)", "knorr-chicken-seasoning-powder-large", "Knorr Chicken Seasoning Powder (Large)", "pantry", "pantry-seasoning")
add("ស្ករសរខ្មែរ (ធំ)", "cambodian-white-sugar-large", "Cambodian White Sugar (Large)", "pantry", "pantry-seasoning")
add("សណ្ដែកសៀងផ្អែម", "sweet-fermented-soybeans", "Sweet Fermented Soybeans", "sauces", "sauces-other")
add("ជីឆាយ", "dried-seaweed-zi-cai", "Dried Seaweed (Zi Cai)", "pantry", "pantry-dried")
add("ទឹកម្ទេសខេមហ្វូត", "chili-sauce", "Kemfoot Chili Sauce", "sauces", "sauces-other")
add("សាប៊ូបោកដបស្វាយ", "mango-laundry-detergent", "Mango Laundry Detergent", "pantry", "pantry-household")
add("មីសួរសញ្ញាពែង", "cup-brand-glass-noodles", "Cup Brand Glass Noodles", "noodles", "noodles-dry")
add("កាពិធម្មជាតិសមុទ្ររាម", "natural-ream-sea-shrimp-paste", "Natural Ream Sea Shrimp Paste", "pantry", "pantry-dried")
add("ខ្ទិះដូង", "coconut-milk", "Coconut Milk", "pantry", "pantry-canned")
add("ស្ករសរឪរ៉ាល់", "aoral-white-sugar", "Aoral White Sugar", "pantry", "pantry-seasoning")
add("ឆ្អឹងជំនីជ្រូក អូម៉ាឈី", "omachi-noodles-pork", "Omachi Noodles (Pork)", "noodles", "noodles-instant")
add("មីអូម៉ាឈី រស់ជាតិបង្គា", "omachi-noodles-shrimp", "Omachi Noodles (Shrimp)", "noodles", "noodles-instant")
add("មីអូម៉ាឈី រស់ជាតិសាច់គោ", "omachi-noodles-beef", "Omachi Noodles (Beef)", "noodles", "noodles-instant")
add("មីគោក រស់ជាតិហិលខ្មៅ", "korean-cup-noodles-black", "Korean Dry Noodles (Spicy Black)", "noodles", "noodles-instant")
add("មីគោក រស់ជាតិឈិស", "korean-cup-noodles-cheese", "Korean Dry Noodles (Cheese Hot)", "noodles", "noodles-instant")
add("មីគោក រស់ជាតិហិល", "korean-cup-noodles-red", "Korean Dry Noodles (Spicy)", "noodles", "noodles-instant")
add("មីគោក រស់ជាតិគ្រីមឈីស", "korean-dry-noodles-cream-cheese", "Korean Dry Noodles (Cream Cheese)", "noodles", "noodles-instant")
add("មីគោក សាច់មាន់ឈីស", "korean-dry-noodles-chicken-cheese", "Korean Dry Noodles (Chicken Cheese)", "noodles", "noodles-instant")
add("មីគោក រស់ជាតិឈីស", "korean-dry-noodles-cheese", "Korean Dry Noodles (Cheese)", "noodles", "noodles-dry")
add("មីគោក រស់ជាតិ J JaJang", "j-jajang", "J Jajang", "noodles", "noodles-instant")
add("មីគោក រស់ជាតិដើមខ្មៅ", "korean-dry-noodles-original-black", "Korean Dry Noodles (Original Black)", "noodles", "noodles-instant")
add("មីគោក Indomie រស់ជាតិដើម", "indomie-dry-noodles", "Indomie Dry Noodles (Original)", "noodles", "noodles-instant")
add("មីគោក Indomie រស់ជាតិហិល", "indomie-dry-noodles-spicy", "Indomie Dry Noodles (Spicy)", "noodles", "noodles-instant")

# rice
add("អង្ករផ្កាម្លិះ (25kg)", "jasmine-rice-25kg", "Jasmine Rice (25kg)", "rice", "rice-jasmine")
add("អង្ករផ្កាម្លិះ (20kg)", "jasmine-rice-20kg", "Jasmine Rice (20kg)", "rice", "rice-jasmine")
add("អង្ករផ្កាម្លិះ (10kg)", "jasmine-rice-10kg", "Jasmine Rice (10kg)", "rice", "rice-jasmine")
add("អង្ករផ្កាម្លិះ (5kg)", "jasmine-rice-5kg", "Jasmine Rice (5kg)", "rice", "rice-jasmine")
add("អង្ករសែនក្រអូប (20kg)", "sen-kra-ob-fragrant-rice-20kg", "Sen Kra Ob Fragrant Rice (20kg)", "rice", "rice-fragrant")
add("អង្ករសែនក្រអូប (10kg)", "sen-kra-ob-fragrant-rice-10kg", "Sen Kra Ob Fragrant Rice (10kg)", "rice", "rice-fragrant")
add("អង្ករសែនក្រអូប (5kg)", "sen-kra-ob-fragrant-rice-5kg", "Sen Kra Ob Fragrant Rice (5kg)", "rice", "rice-fragrant")

# veg & fruit
add("ស្ពៃចង្កឺះ", "chinese-flowering-cabbage", "Chinese Flowering Cabbage", "vegetables", "veg-leafy", "kg")
add("ស្ពៃតឿ", "bok-choy", "Bok Choy", "vegetables", "veg-leafy", "kg")
add("ស្ពៃខ្មៅ", "mustard-greens", "Dark Mustard Greens", "vegetables", "veg-leafy", "kg")
add("ស្ពៃក្រញ៉ាញ", "curly-greens-kranyanh", "Curly Greens (Kranyanh)", "vegetables", "veg-leafy", "kg")
add("ស្ពៃឆៃស៊ីម", "choy-sum", "Choy Sum", "vegetables", "veg-leafy", "kg")
add("ស្ពៃពុយឡេង", "spinach", "Spinach", "vegetables", "veg-leafy", "kg")
add("ខាត់ណាដើមប៉ោង", "kohlrabi", "Kohlrabi", "vegetables", "veg-roots", "kg")
add("ត្រសក់", "cucumbers", "Cucumbers", "vegetables", "veg-fruiting", "kg")
add("ត្រឡាច", "winter-melon", "Winter Melon", "vegetables", "veg-fruiting", "kg")
add("ល្ពៅ", "pumpkin", "Pumpkin", "vegetables", "veg-fruiting", "kg")
add("ពោតបារាំង", "baby-corn", "Baby Corn", "vegetables", "veg-fruiting", "kg")
add("ក្រូចឆ្មា", "limes", "Limes", "fruit", "fruit-citrus", "kg")
add("សណ្ដែកបារាំង", "green-beans", "Green Beans", "vegetables", "veg-fruiting", "kg")
add("ផ្កាខាត់ណាលឿង", "yellow-cauliflower", "Yellow Cauliflower", "vegetables", "veg-fruiting", "kg")
add("សាឡាត់ខ្មែរ", "cambodian-lettuce", "Cambodian Lettuce", "vegetables", "veg-leafy", "kg")
add("សាឡាត់ស្រួយ", "crisp-lettuce", "Crisp Lettuce", "vegetables", "veg-leafy", "kg")
add("ត្រកួនចិន", "chinese-water-spinach", "Chinese Water Spinach", "vegetables", "veg-leafy", "kg")
add("ម្ទេសដៃនាង", "green-finger-chilies", "Green Finger Chilies", "vegetables", "veg-chilies", "kg")
add("ប៉េងប៉ោះឈីរី លឿង", "yellow-cherry-tomatoes", "Yellow Cherry Tomatoes", "vegetables", "veg-fruiting", "kg")
add("ប៉េងប៉ោះឈីរី ក្រហម", "red-cherry-tomatoes", "Red Cherry Tomatoes", "vegetables", "veg-fruiting", "kg")
add("ស្ពៃក្ដោប (មណ្ឌុលគីរី)", "napa-cabbage-mondulkiri", "Napa Cabbage (Mondulkiri)", "vegetables", "veg-leafy", "kg")
add("ស្ពៃបូកគោ (មណ្ឌុលគីរី)", "cabbage-mondulkiri", "Cabbage (Mondulkiri)", "vegetables", "veg-leafy", "kg")
add("ដំឡូងជ្វា (មណ្ឌុលគីរី)", "sweet-potatoes", "Sweet Potatoes (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("ដំឡូងបារាំង (មណ្ឌុលគីរី)", "potatoes", "Potatoes (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("ខ្ទឹមបារាំង (មណ្ឌុលគីរី)", "onions-mondulkiri", "Onions (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("ខ្ទឹមក្រហម (មណ្ឌុលគីរី)", "shallots-mondulkiri", "Shallots (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("ខ្ទឹមសរ (មណ្ឌុលគីរី)", "garlic-mondulkiri", "Garlic (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("មើមយេន (មណ្ឌុលគីរី)", "yen-root", "Yen Root (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("ការ៉ុត (មណ្ឌុលគីរី)", "carrots", "Carrots (Mondulkiri)", "vegetables", "veg-roots", "kg")
add("ផ្លែផាសិន (មណ្ឌុលគីរី)", "passion-fruit", "Passion Fruit (Mondulkiri)", "fruit", "fruit-tropical", "kg")
add("ផ្លែប័រ (មណ្ឌុលគីរី)", "avocado-mondulkiri", "Avocado (Mondulkiri)", "fruit", "fruit-tropical", "kg")
add("ផ្លែឪឡឹកក្រហម", "red-watermelon", "Red Watermelon", "fruit", "fruit-melon", "kg")
add("ផ្លែឪឡឹកលឿង", "yellow-watermelon", "Yellow Watermelon", "fruit", "fruit-melon", "kg")
add("ផ្លែស្រកានាគ", "dragon-fruit", "Dragon Fruit", "fruit", "fruit-tropical", "kg")
add("ផ្លែត្រសក់ផ្អែម ផ្ទះសំណាញ់", "net-house-grown-sweet-melon", "Net-house Grown Sweet Melon", "fruit", "fruit-melon", "kg")
add("ពងទារ", "duck-eggs", "Duck Eggs", "eggs", "eggs-duck", "piece")
add("ពងមាន់កសិកម្ម", "farm-chicken-eggs", "Farm Chicken Eggs", "eggs", "eggs-chicken", "piece")
add("ម្រះ", "bitter-melon", "Bitter Melon", "vegetables", "veg-fruiting", "kg")

# beef
add("សាច់ស្មាមុខ (សាច់គោ)", "beef-shoulder", "Beef Shoulder", "meat", "meat-beef", "kg")
add("ឆ្អឹងជំនី (សាច់គោ)", "beef-ribs", "Beef Ribs", "meat", "meat-beef", "kg")
add("ចំឡកក្រៅជាប់ខ្លាញ់ (សាច់គោ)", "beef-outer-loin-with-fat", "Beef Outer Loin with Fat", "meat", "meat-beef", "kg")
add("ចំឡកក្នុង (សាច់គោ)", "beef-tenderloin", "Beef Tenderloin", "meat", "meat-beef", "kg")
add("សច់ភ្លៅ (សាច់គោ)", "beef-round", "Beef Round", "meat", "meat-beef", "kg")
add("បាងមុខ (សាច់គោ)", "beef-forequarter-bang-mukh-cut", "Beef Forequarter (Bang Mukh Cut)", "meat", "meat-beef", "kg")
add("សាច់ក្បាលពោះខាងមុខ (សាច់គោ)", "beef-front-belly", "Beef Front Belly", "meat", "meat-beef", "kg")
add("សាច់បូក (សាច់គោ)", "beef-bok-cut", "Beef (Bok Cut)", "meat", "meat-beef", "kg")
add("សាច់កំភួនមុខក្រោយ (សាច់គោ)", "beef-shank-fore-and-hind", "Beef Shank (Fore and Hind)", "meat", "meat-beef", "kg")
add("សាច់បីជាន់ (សាច់គោ)", "beef-belly", "Beef Belly", "meat", "meat-beef", "kg")
add("សាច់ជាប់ខ្លាញ់ (សាច់គោ)", "beef-with-fat", "Beef with Fat", "meat", "meat-beef", "kg")
add("សសៃកែង (សាច់គោ)", "beef-tendons", "Beef Tendons", "meat", "meat-beef", "kg")
add("ជើងនិង ឆ្អឹង (សាច់គោ)", "beef-feet-and-bones", "Beef Feet and Bones", "meat", "meat-beef", "kg")
add("គ្រឿងក្នុង (សាច់គោ)", "beef-offal", "Beef Offal", "meat", "meat-offal", "kg")
add("កន្ទុយគោ (សាច់គោ)", "oxtail", "Oxtail", "meat", "meat-beef", "kg")
add("ប្រហិតសាច់គោ (សាច់គោ)", "beef-meatballs", "Beef Meatballs", "meat", "meat-processed", "kg")
add("សាច់គោប្រឡាក់ស្ទេក (សាច់គោ)", "marinated-beef-steak", "Marinated Beef Steak", "meat", "meat-beef", "kg")
add("សាប់ក្រកគោ (សាច់គោ)", "beef-sausages", "Beef Sausages", "meat", "meat-processed", "kg")

# chicken / pork
add("មាន់ស្រែ (Native chicken)", "free-range-native-chicken", "Free-range Native Chicken", "meat", "meat-chicken", "kg")
add("សាច់ជ្រូកស្រែ សាច់សុទ្ធ (Pork)", "free-range-lean-pork", "Free-range Lean Pork", "meat", "meat-pork", "kg")
add("សាច់ជ្រូកស្រែ សាច់បីជាន់(Pork belly)", "free-range-pork-belly", "Free-range Pork Belly", "meat", "meat-pork", "kg")
add("សាច់ជ្រូកស្រែ ឆ្អឹងជំនី (Pork ribs)", "free-range-pork-ribs", "Free-range Pork Ribs", "meat", "meat-pork", "kg")
add("ភ្លៅវែង(Long thigh)", "chicken-whole-leg", "Chicken Whole Leg", "meat", "meat-chicken", "kg")
add("ភ្លៅវែងអត់ឆ្អឹង(Long thigh boneless)", "boneless-chicken-whole-leg", "Boneless Chicken Whole Leg", "meat", "meat-chicken", "kg")
add("ភ្លៅវែងពុះ(Long thigh)", "split-chicken-whole-leg", "Split Chicken Whole Leg", "meat", "meat-chicken", "kg")
add("ដុំត្រគៀកមានឆ្អឹង(Hip)", "bone-in-chicken-thigh", "Bone-in Chicken Thigh", "meat", "meat-chicken", "kg")
add("ដុំត្រគៀកពុះ ជាប់ឆ្អឹងខ្នង(Hip)", "split-chicken-thigh-with-back-bone", "Split Chicken Thigh with Back Bone", "meat", "meat-chicken", "kg")
add("សាច់ត្រគៀកសុទ្ធ(Hip Boneless)", "boneless-chicken-thigh", "Boneless Chicken Thigh", "meat", "meat-chicken", "kg")
add("ភ្លៅខ្លី(Drum Stick)", "chicken-drumsticks", "Chicken Drumsticks", "meat", "meat-chicken", "kg")
add("ជើងមាន់(legs)", "chicken-feet", "Chicken Feet", "meat", "meat-chicken", "kg")
add("ស្លាបវែង(1)(Long Wing)", "chicken-whole-wings", "Chicken Whole Wings", "meat", "meat-chicken", "kg")
add("គល់ស្លាប1(Drumette1)", "chicken-wing-drumettes", "Chicken Wing Drumettes", "meat", "meat-chicken", "kg")
add("កណ្តាលស្លាប1(Middle Wing1)", "chicken-wing-flats-1", "Flat Chicken Wings", "meat", "meat-chicken", "kg")
add("កណ្តាលស្លាបជាប់ចុង", "chicken-wing-flats-with-tips", "Chicken Wing Flats with Tips", "meat", "meat-chicken", "kg")
add("ចុងស្លាប(Tip)", "chicken-wing-tips", "Chicken Wing Tips", "meat", "meat-chicken", "kg")
add("សាច់ទ្រូងមាន់(Chicken Breast)", "chicken-breast", "Chicken Breast", "meat", "meat-chicken", "kg")
add("ឆ្អឹងមាន់(Chicken Bone)", "chicken-bones", "Chicken Bones", "meat", "meat-chicken", "kg")
add("កមាន់", "chicken-necks", "Chicken Necks", "meat", "meat-chicken", "kg")
add("កោះមាន់(Gizzard)", "chicken-gizzards", "Chicken Gizzards", "meat", "meat-offal", "kg")
add("ថ្លើមមាន់(Liver)", "chicken-liver", "Chicken Liver", "meat", "meat-offal", "kg")
add("បេះដូងមាន់(Chicken Heart)", "chicken-hearts", "Chicken Hearts", "meat", "meat-offal", "kg")
add("ស្បែកមាន់(Skin)", "chicken-skin", "Chicken Skin", "meat", "meat-chicken", "kg")


def slug(en: str) -> str:
    s = en.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:72]


def parse_price(c) -> int | None:
    if c is None or c == "" or c == "#VALUE!":
        return None
    if isinstance(c, (int, float)):
        return int(round(float(c)))
    s = str(c).replace(" ", "").replace(",", "")
    try:
        return int(round(float(s)))
    except ValueError:
        return None


def clean_name(value) -> str:
    name = str(value).replace("\u200b", "").replace("\n", " ")
    return re.sub(r"\s+", " ", name).strip()


def load_workbook_rows() -> dict:
    if DUMP.exists():
        return json.loads(DUMP.read_text(encoding="utf-8"))
    import openpyxl

    xlsx = next((p for p in XLSX_CANDIDATES if p.exists()), None)
    if xlsx is None:
        raise FileNotFoundError("All Products-Shop.xlsx not found")
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    out = {}
    for name in wb.sheetnames:
        ws = wb[name]
        rows = []
        for i, row in enumerate(ws.iter_rows(values_only=True), start=1):
            rows.append({"r": i, "v": list(row)})
        out[name] = rows
    return out


def sheet_summaries(book: dict) -> list[dict]:
    summaries = []
    for name, rows in book.items():
        header = None
        products = []
        for row in rows:
            v = row["v"]
            a = v[0] if v else None
            b = v[1] if len(v) > 1 else None
            if a in ("ល.រ", "No", "លេខ") and header is None:
                header = [str(x) if x is not None else "" for x in v]
            if isinstance(a, (int, float)) and b:
                products.append({"n": a, "name": clean_name(b), "price": parse_price(v[2] if len(v) > 2 else None)})
        summaries.append(
            {
                "sheet": name,
                "columns": header
                or [str(x) if x is not None else "" for x in (rows[0]["v"] if rows else [])],
                "product_rows": len(products),
                "names": [p["name"] for p in products],
            }
        )
    return summaries


def parse_sheet_items(book: dict):
    rows = book["All product-shop"]
    items = []
    seen = set()
    dups = []
    for row in rows:
        v = row["v"]
        a, b, c = v[0], v[1] if len(v) > 1 else None, v[2] if len(v) > 2 else None
        if a == "ល.រ":
            continue
        if not isinstance(a, (int, float)) or not b:
            continue
        name = clean_name(b)
        key = n(name)
        if key in seen:
            dups.append(name)
            continue
        seen.add(key)
        items.append({"name": name, "price": parse_price(c)})
    return items, dups


def ts_escape(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"')


def sql_escape(s: str) -> str:
    return s.replace("'", "''")


def main() -> None:
    old = json.loads((ROOT / "scripts" / "_catalog.json").read_text(encoding="utf-8"))
    by_id = {p["id"]: p for p in old}
    photos = {p.name for p in PHOTOS.glob("*.webp")}

    book = load_workbook_rows()
    sheets = sheet_summaries(book)
    items, dups = parse_sheet_items(book)
    used_ids: set[str] = set()
    products = []
    added, updated, unchanged = [], [], []
    missing_map = []

    for it in items:
        key = n(it["name"])
        if key not in MAP:
            missing_map.append(it)
            continue
        pid, en, cat, sub, unit = MAP[key]
        if not pid:
            pid = slug(en)
        if pid in used_ids:
            raise SystemExit(f"duplicate mapped id {pid} for {it['name']}")
        if pid not in by_id:
            base = pid
            n_suffix = 2
            while pid in used_ids or pid in by_id:
                pid = f"{base}-{n_suffix}"
                n_suffix += 1
        used_ids.add(pid)
        old_p = by_id.get(pid)
        if old_p and old_p.get("imageFile"):
            image = old_p["imageFile"]
        else:
            image = f"{pid}.webp"
        price = it["price"] if it["price"] is not None else (old_p["priceRiel"] if old_p else 0)
        english = old_p["name"] if old_p else en
        prod = {
            "id": pid,
            "name": english,
            "nameKm": it["name"],
            "category": cat,
            "subcategory": sub,
            "priceRiel": price,
            "unit": unit,
            "imageFile": image,
            "inStock": True,
        }
        products.append(prod)
        if not old_p:
            added.append(prod)
        elif (
            old_p["name"] != en
            or old_p["nameKm"] != it["name"]
            or old_p["priceRiel"] != price
            or old_p["unit"] != unit
            or old_p["category"] != cat
            or old_p["subcategory"] != sub
        ):
            updated.append((old_p, prod))
        else:
            unchanged.append(prod)

    if missing_map:
        print("MISSING MAP", len(missing_map))
        for it in missing_map:
            print(" ?", it["name"])
        raise SystemExit(1)

    removed = [p for p in old if p["id"] not in used_ids]

    # write catalog.ts products array
    src = CATALOG_TS.read_text(encoding="utf-8")
    start = src.index("export const products")
    end = src.index("];", start) + 2
    lines = ["export const products: Product[] = ["]
    for p in products:
        lines.append("  {")
        lines.append(f'    id: "{p["id"]}",')
        lines.append(f'    name: "{ts_escape(p["name"])}",')
        lines.append(f'    nameKm: "{ts_escape(p["nameKm"])}",')
        lines.append(f'    category: "{p["category"]}",')
        lines.append(f'    subcategory: "{p["subcategory"]}",')
        lines.append(f'    priceRiel: {p["priceRiel"]},')
        lines.append(f'    unit: "{p["unit"]}",')
        lines.append(f'    imageFile: "{p["imageFile"]}",')
        lines.append("    inStock: true,")
        lines.append("  },")
    lines.append("];")
    CATALOG_TS.write_text(src[:start] + "\n".join(lines) + "\n\n" + src[end:].lstrip() + ("\n" if not src.endswith("\n") else ""), encoding="utf-8")

    # checklist
    cat_names = {
        "meat": "Meat & poultry",
        "fruit": "Fruit",
        "vegetables": "Vegetables",
        "rice": "Rice",
        "eggs": "Eggs",
        "noodles": "Noodles",
        "sauces": "Asian sauces & oils",
        "pantry": "Pantry",
    }
    cl = [
        "# KSV Market product image checklist",
        "",
        "Drop photos into `assets/products/` using these exact filenames. Missing files use `assets/products/placeholder.jpg`. After you add a photo, reload the app.",
        "",
        f"Total products: **{len(products)}** (synced from All Products-Shop.xlsx)",
        "",
    ]
    for cid, title in cat_names.items():
        group = [p for p in products if p["category"] == cid]
        if not group:
            continue
        cl.append(f"## {title}")
        cl.append("")
        cl.append("| | ID | Product Name | Category | imageFile |")
        cl.append("| --- | --- | --- | --- | --- |")
        for p in group:
            mark = "x" if p["imageFile"] in photos else " "
            cl.append(f"| [{mark}] | `{p['id']}` | {p['name']} | {title} | `{p['imageFile']}` |")
        cl.append("")
    (ROOT / "IMAGE_CHECKLIST.md").write_text("\n".join(cl), encoding="utf-8")

    # SQL sync migration
    keep_ids = [p["id"] for p in products]
    sql = [
        "-- Sync products to All Products-Shop.xlsx (canonical sheet: All product-shop).",
        "-- In-store sell prices. Skip Grab markup sheets.",
        "-- Upserts the current menu. Does not wipe orders.",
        "-- Schema has products.in_stock (no inactive column).",
        "-- order_items.product_id references products with no ON DELETE CASCADE, so a product",
        "-- used in an order cannot be deleted; it is marked in_stock = false instead.",
        "-- cart_items ON DELETE CASCADE: unused-in-orders but still-in-cart products are also",
        "-- marked in_stock = false so carts are not wiped.",
        "",
    ]
    chunk = 40
    for i in range(0, len(products), chunk):
        part = products[i : i + chunk]
        sql.append(
            "insert into public.products (id, name, name_km, category_id, subcategory_id, price_riel, unit, image_file, in_stock) values"
        )
        vals = []
        for p in part:
            vals.append(
                f"  ('{sql_escape(p['id'])}', '{sql_escape(p['name'])}', '{sql_escape(p['nameKm'])}', "
                f"'{p['category']}', '{p['subcategory']}', {p['priceRiel']}, '{p['unit']}', "
                f"'{sql_escape(p['imageFile'])}', true)"
            )
        sql.append(",\n".join(vals))
        sql.append(
            "on conflict (id) do update set name = excluded.name, name_km = excluded.name_km, "
            "category_id = excluded.category_id, subcategory_id = excluded.subcategory_id, "
            "price_riel = excluded.price_riel, unit = excluded.unit, image_file = excluded.image_file, in_stock = true;"
        )
        sql.append("")
    id_list = ", ".join(f"'{sql_escape(i)}'" for i in keep_ids)
    sql.append("update public.products set in_stock = false")
    sql.append(f"where id not in ({id_list})")
    sql.append("  and (")
    sql.append("    exists (select 1 from public.cart_items c where c.product_id = products.id)")
    sql.append("    or exists (select 1 from public.order_items o where o.product_id = products.id)")
    sql.append("  );")
    sql.append("")
    sql.append("delete from public.product_options po")
    sql.append("using public.product_option_groups g")
    sql.append(f"where po.group_id = g.id and g.product_id not in ({id_list})")
    sql.append("  and not exists (select 1 from public.cart_items c where c.product_id = g.product_id)")
    sql.append("  and not exists (select 1 from public.order_items o where o.product_id = g.product_id);")
    sql.append("")
    sql.append("delete from public.product_option_groups g")
    sql.append(f"where g.product_id not in ({id_list})")
    sql.append("  and not exists (select 1 from public.cart_items c where c.product_id = g.product_id)")
    sql.append("  and not exists (select 1 from public.order_items o where o.product_id = g.product_id);")
    sql.append("")
    sql.append("delete from public.products p")
    sql.append(f"where p.id not in ({id_list})")
    sql.append("  and not exists (select 1 from public.cart_items c where c.product_id = p.id)")
    sql.append("  and not exists (select 1 from public.order_items o where o.product_id = p.id);")
    sql.append("")
    (ROOT / "supabase" / "migrations" / "sync_menu_from_shop_xlsx.sql").write_text("\n".join(sql), encoding="utf-8")

    report = {
        "sheets": [
            {"sheet": s["sheet"], "columns": s["columns"], "product_rows": s["product_rows"]}
            for s in sheets
        ],
        "spreadsheet_unique": len(items),
        "spreadsheet_dups_skipped": dups,
        "added": [{"id": p["id"], "name": p["name"], "nameKm": p["nameKm"]} for p in added],
        "removed": [{"id": p["id"], "name": p["name"], "nameKm": p["nameKm"]} for p in removed],
        "updated": len(updated),
        "updated_sample": [
            {
                "id": nprod["id"],
                "from": {"nameKm": op["nameKm"], "price": op["priceRiel"], "unit": op["unit"]},
                "to": {"nameKm": nprod["nameKm"], "price": nprod["priceRiel"], "unit": nprod["unit"]},
            }
            for op, nprod in updated[:15]
        ],
        "unchanged": len(unchanged),
        "total_after": len(products),
    }
    (ROOT / "scripts" / "_sync_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("SHEETS:")
    for s in sheets:
        print(f"  {s['sheet']}: cols={s['columns'][:8]} products={s['product_rows']}")
    print("spreadsheet", len(items), "dups", dups, "map", len(MAP))
    print("added", len(added), "removed", len(removed), "updated", len(updated), "unchanged", len(unchanged), "total", len(products))
    print("ADDED:")
    for p in added:
        print(" +", p["id"], "|", p["name"])
    print("REMOVED:")
    for p in removed:
        print(" -", p["id"], "|", p["name"])


if __name__ == "__main__":
    main()
