import type { ImageSource } from 'expo-image';
import type { AppLocale } from '../lib/i18n';

const marketTeam = require('../../assets/about/market-team.webp') as ImageSource;
const lettuceFarm = require('../../assets/about/lettuce-farm.webp') as ImageSource;
const packedCabbage = require('../../assets/about/packed-cabbage.webp') as ImageSource;
const sweetPotatoes = require('../../assets/about/sweet-potatoes.webp') as ImageSource;

export const ABOUT_LINKS = {
  phone: 'tel:+855967234566',
  email: 'mailto:khmersafevegetable@gmail.com',
  telegram: 'https://t.me/SeyLo_E',
  maps: 'https://www.google.com/maps/dir/?api=1&destination=No.%201A%2C%20Street%20209%2C%20Chrang%20Chamres%201%2C%20Russey%20Keo%2C%20Phnom%20Penh',
  facebook: 'https://www.facebook.com/SafeKhmerVegetable/',
} as const;

export type AboutCopy = {
  storyTitle: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  intro1: string;
  intro2: string;
  shopNow: string;
  caption: string;
  lookEyebrow: string;
  lookTitle: string;
  lookLead: string;
  steps: { n: string; title: string; body: string; image: ImageSource }[];
  greensEyebrow: string;
  greensTitle: string;
  greensLead: string;
  greens: { title: string; body: string }[];
  contactEyebrow: string;
  contactTitle: string;
  contactLead: string;
  phoneLabel: string;
  emailLabel: string;
  telegramLabel: string;
  address: string;
  directions: string;
  hours: string;
  footerTag: string;
  footerBlurb: string;
  facebook: string;
  copyright: string;
  footerLine: string;
};

export const ABOUT: Record<AppLocale, AboutCopy> = {
  en: {
    storyTitle: 'Our story',
    eyebrow: 'ROOTED IN CAMBODIA',
    titleLine1: 'Grown close.',
    titleLine2: 'Shared with care.',
    intro1:
      'Behind every bunch of greens and box of tomatoes are the people who bring our market to life. Get to know the produce, the growers and the team.',
    intro2:
      'Khmer Safe Vegetable brings Cambodian vegetables, seasonal fruit and everyday groceries together in one friendly market. Meet the team, discover what’s in season, and bring something fresh to your table.',
    shopNow: 'Shop now',
    caption: 'Khmer Safe Vegetable · Cambodia',
    lookEyebrow: 'FROM THE GROWING ROWS TO YOU',
    lookTitle: 'A closer look at our market.',
    lookLead: 'The growing, the choosing, and the everyday moments that bring fresh food to your table.',
    steps: [
      {
        n: '01',
        title: 'It starts with the grower',
        body: 'Rows of leafy greens are a reminder of where good ingredients begin.',
        image: lettuceFarm,
      },
      {
        n: '02',
        title: 'Chosen with care',
        body: 'Fresh vegetables, prepared and packed for their next stop: your kitchen.',
        image: packedCabbage,
      },
      {
        n: '03',
        title: 'Shared at the market',
        body: 'Find familiar favourites and something new to bring to the family table.',
        image: sweetPotatoes,
      },
    ],
    greensEyebrow: 'GET TO KNOW YOUR GREENS',
    greensTitle: 'A little fresh inspiration.',
    greensLead: 'Discover two leafy kitchen favourites and ideas for your next meal.',
    greens: [
      {
        title: 'Bok choy',
        body: 'Tender green leaves and crisp stems. A versatile favourite for soups and quick stir-fries.',
      },
      {
        title: 'Napa cabbage',
        body: 'Delicate layers and a gentle crunch. Make room for a leafy favourite in your next meal.',
      },
    ],
    contactEyebrow: 'Contact',
    contactTitle: 'Come by. Say hello.',
    contactLead:
      'Visit our Phnom Penh market or get in touch about fresh produce, availability or your order.',
    phoneLabel: '(096) 723 4566',
    emailLabel: 'khmersafevegetable@gmail.com',
    telegramLabel: 'Telegram',
    address: 'No. 1A, Street 209, Sangkat Chrang Chamres 1, Khan Russey Keo, Phnom Penh',
    directions: 'Get directions',
    hours: 'Call to confirm opening hours before your visit.',
    footerTag: 'CAMBODIAN ROOTS. FRESH FOOD.',
    footerBlurb:
      'Fresh vegetables, seasonal fruit and everyday groceries. Cambodian roots, familiar faces, and good food for your table.',
    facebook: 'Facebook',
    copyright: '© 2026 Khmer Safe Vegetable. All rights reserved.',
    footerLine: 'Cambodian roots. Fresh food.',
  },
  km: {
    storyTitle: 'រឿងរ៉ាវរបស់យើង',
    eyebrow: 'ផលិតផលកម្ពុជា',
    titleLine1: 'ដាំដុះក្នុងស្រុក។',
    titleLine2: 'ចែករំលែកដោយក្ដីយកចិត្តទុកដាក់។',
    intro1:
      'នៅពីក្រោយបន្លែស្លឹក និងប្រអប់ប៉េងប៉ោះនីមួយៗ គឺមនុស្សដែលនាំជីវិតមកកាន់ផ្សារយើង។ សូមស្គាល់ផលិតផល អ្នកដាំដុះ និងក្រុមការងារ។',
    intro2:
      'បន្លែខ្មែរសុវត្ថិភាពប្រមូលផ្ដុំបន្លែកម្ពុជា ផ្លែឈើតាមរដូវ និងទំនិញប្រចាំថ្ងៃនៅក្នុងផ្សារដ៏រួសរាយមួយ។ ស្គាល់ក្រុមការងារ ស្វែងរកផលិតផលតាមរដូវ និងនាំភាពស្រស់មកកាន់តុអាហារអ្នក។',
    shopNow: 'ទិញឥឡូវនេះ',
    caption: 'បន្លែខ្មែរសុវត្ថិភាព · កម្ពុជា',
    lookEyebrow: 'ពីចម្ការមកកាន់អ្នក',
    lookTitle: 'ស្គាល់ផ្សាររបស់យើងកាន់តែច្បាស់។',
    lookLead: 'ការដាំដុះ ការជ្រើសរើស និងសកម្មភាពប្រចាំថ្ងៃដែលនាំអាហារស្រស់មកកាន់តុអាហាររបស់អ្នក។',
    steps: [
      {
        n: '01',
        title: 'ចាប់ផ្ដើមពីអ្នកដាំដុះ',
        body: 'ជួរបន្លែស្លឹកបៃតងបង្ហាញពីប្រភពដើមនៃគ្រឿងផ្សំល្អ។',
        image: lettuceFarm,
      },
      {
        n: '02',
        title: 'ជ្រើសរើសដោយយកចិត្តទុកដាក់',
        body: 'បន្លែស្រស់ត្រូវបានរៀបចំ និងវេចខ្ចប់សម្រាប់ផ្ទះបាយរបស់អ្នក។',
        image: packedCabbage,
      },
      {
        n: '03',
        title: 'ចែករំលែកនៅផ្សារ',
        body: 'ស្វែងរកទំនិញដែលអ្នកស្គាល់ និងអ្វីថ្មីសម្រាប់តុអាហារគ្រួសារ។',
        image: sweetPotatoes,
      },
    ],
    greensEyebrow: 'ស្គាល់បន្លែស្លឹករបស់អ្នក',
    greensTitle: 'គំនិតស្រស់ៗសម្រាប់ផ្ទះបាយ។',
    greensLead: 'ស្វែងយល់ពីបន្លែសម្រាប់ផ្ទះបាយតាមរយៈផ្ទាំងណែនាំជាភាសាខ្មែររបស់យើង។',
    greens: [
      {
        title: 'ស្ពៃតឿខៀវ',
        body: 'ស្លឹកបៃតងទន់ និងដើមស្រួយ។ ស័ក្ដិសមសម្រាប់ស៊ុប និងឆារហ័ស។',
      },
      {
        title: 'ស្ពៃបូកគោ',
        body: 'ស្រទាប់ស្លឹកទន់ និងស្រួយ។ បន្ថែមបន្លែស្លឹកនេះក្នុងអាហារបន្ទាប់របស់អ្នក។',
      },
    ],
    contactEyebrow: 'ទំនាក់ទំនង',
    contactTitle: 'មកទស្សនា និងសួរសុខទុក្ខយើង។',
    contactLead:
      'មកទស្សនាផ្សារយើងនៅភ្នំពេញ ឬទាក់ទងអំពីផលិតផលស្រស់ ទំនិញដែលមានលក់ ឬការបញ្ជាទិញរបស់អ្នក។',
    phoneLabel: '(096) 723 4566',
    emailLabel: 'khmersafevegetable@gmail.com',
    telegramLabel: 'Telegram',
    address: 'ផ្ទះលេខ 1A, ផ្លូវ 209, សង្កាត់ច្រាំងចំរេះទី 1, ខណ្ឌឬស្សីកែវ, រាជធានីភ្នំពេញ',
    directions: 'មើលផ្លូវទៅផ្សារ',
    hours: 'សូមទូរស័ព្ទបញ្ជាក់ម៉ោងបើកមុនពេលមកផ្សារ។',
    footerTag: 'ផលិតផលកម្ពុជា អាហារស្រស់',
    footerBlurb:
      'បន្លែស្រស់ ផ្លែឈើតាមរដូវ និងទំនិញប្រចាំថ្ងៃ។ ផលិតផលកម្ពុជា ក្រុមការងាររួសរាយ និងអាហារល្អសម្រាប់តុអាហារអ្នក។',
    facebook: 'Facebook',
    copyright: '© 2026 ផ្សារបន្លែខ្មែរសុវត្ថិភាព។ រក្សាសិទ្ធិគ្រប់យ៉ាង។',
    footerLine: 'ផលិតផលកម្ពុជា អាហារស្រស់។',
  },
};

export const ABOUT_HERO_IMAGE = marketTeam;
