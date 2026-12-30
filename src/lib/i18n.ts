export type AppLocale = 'en' | 'km';

export const COPY = {
  language: { en: 'Language', km: 'ភាសា' },
  languageEn: { en: 'EN', km: 'EN' },
  languageKm: { en: 'ខ្មែរ', km: 'ខ្មែរ' },
  english: { en: 'English', km: 'អង់គ្លេស' },
  khmer: { en: 'Khmer', km: 'ខ្មែរ' },
  shop: { en: 'Shop', km: 'ហាង' },
  browse: { en: 'Browse', km: 'ទិញទំនិញ' },
  wishlist: { en: 'Wishlist', km: 'ចូលចិត្ត' },
  wishlistOpen: { en: 'Open wishlist', km: 'បើកចូលចិត្ត' },
  wishlistSignIn: { en: 'Sign in to save items you like.', km: 'ចូលគណនីដើម្បីរក្សាទុកទំនិញដែលអ្នកចូលចិត្ត។' },
  wishlistEmpty: { en: 'Nothing saved yet.', km: 'មិនទាន់មានទំនិញរក្សាទុក។' },
  orders: { en: 'Orders', km: 'ការកម្មង់' },
  noOrders: { en: 'No orders yet.', km: 'មិនទាន់មានការកម្មង់។' },
  profile: { en: 'Profile', km: 'គណនី' },
  cart: { en: 'Basket', km: 'កន្ត្រក' },
  yourCart: { en: 'Your basket', km: 'កន្ត្រករបស់អ្នក' },
  cartEmpty: { en: 'Your basket is empty.', km: 'កន្ត្រករបស់អ្នកទទេ។' },
  cartEmptyHint: { en: 'Add fruit, veg, or meat from the shop.', km: 'បន្ថែមផ្លែឈើ បន្លែ ឬសាច់ពីហាង។' },
  continueShopping: { en: 'Continue shopping', km: 'បន្តទិញទំនិញ' },
  proceedCheckout: { en: 'Checkout', km: 'ទូទាត់' },
  signInToCheckout: { en: 'Sign in to check out', km: 'ចូលគណនីដើម្បីទូទាត់' },
  checkout: { en: 'Checkout', km: 'ទូទាត់' },
  search: { en: 'Search fruit, veg, meat…', km: 'ស្វែងរកផ្លែឈើ បន្លែ សាច់…' },
  searchPlaceholder: { en: 'Search fruit, veg, meat…', km: 'ស្វែងរកផ្លែឈើ បន្លែ សាច់…' },
  result: { en: 'result', km: 'លទ្ធផល' },
  results: { en: 'results', km: 'លទ្ធផល' },
  product: { en: 'product', km: 'ទំនិញ' },
  products: { en: 'products', km: 'ទំនិញ' },
  loadingCatalogTitle: { en: 'Loading the shop', km: 'កំពុងផ្ទុកហាង' },
  loadingCatalog: { en: 'Fetching products…', km: 'កំពុងទាញទំនិញ…' },
  noProductsFound: { en: 'No products match that search.', km: 'រកមិនឃើញទំនិញតាមពាក្យស្វែងរក។' },
  catalogEmptyHint: { en: 'This category is empty.', km: 'ប្រភេទនេះមិនមានទំនិញទេ។' },
  clearFilters: { en: 'Clear filters', km: 'សម្អាតតម្រង' },
  inBasket: { en: 'In basket', km: 'ក្នុងកន្ត្រក' },
  soldOut: { en: 'Out of stock', km: 'អស់ស្តុក' },
  add: { en: 'Add', km: 'បន្ថែម' },
  signIn: { en: 'Sign in', km: 'ចូលគណនី' },
  signInAddress: { en: 'Sign in for saved addresses', km: 'ចូលគណនីសម្រាប់អាសយដ្ឋានរក្សាទុក' },
  addAddress: { en: 'Add address', km: 'បន្ថែមអាសយដ្ឋាន' },
  ourStory: { en: 'Our story', km: 'រឿងរ៉ាវរបស់យើង' },
  signInOrders: { en: 'Sign in to see your orders.', km: 'ចូលគណនីដើម្បីមើលការកម្មង់។' },
  emptyOrdersHint: { en: 'Your deliveries will show up here.', km: 'ការដឹកជញ្ជូនរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។' },
  signInOrdersHint: { en: 'Your live order history lives on your account.', km: 'ប្រវត្តិការកម្មង់ផ្ទាល់ស្ថិតនៅលើគណនីរបស់អ្នក។' },
  placeOrderHint: { en: 'Place an order from the shop.', km: 'ដាក់ការកម្មង់ពីហាង។' },
  track: { en: 'Track', km: 'តាមដាន' },
  reorder: { en: 'Reorder', km: 'កម្មង់ម្តងទៀត' },
  cancel: { en: 'Cancel', km: 'បោះបង់' },
  cancelOrder: { en: 'Cancel order', km: 'បោះបង់ការកម្មង់' },
  orderNotFound: { en: 'Order not found.', km: 'រកមិនឃើញការកម្មង់។' },
  orderNotFoundHint: {
    en: 'This order is not on your account, or it is still syncing.',
    km: 'ការកម្មង់នេះមិននៅលើគណនីរបស់អ្នក ឬកំពុងធ្វើសមកាលកម្ម។',
  },
  orderStatus: { en: 'Order status', km: 'ស្ថានភាពការកម្មង់' },
  deliveryStatus: { en: 'Delivery status', km: 'ស្ថានភាពដឹកជញ្ជូន' },
  deliverySummary: { en: 'Delivery summary', km: 'សង្ខេបការដឹកជញ្ជូន' },
  items: { en: 'Items', km: 'ទំនិញ' },
  recipient: { en: 'Recipient', km: 'អ្នកទទួល' },
  you: { en: 'You', km: 'អ្នក' },
  phone: { en: 'Phone', km: 'ទូរស័ព្ទ' },
  address: { en: 'Address', km: 'អាសយដ្ឋាន' },
  note: { en: 'Note', km: 'កំណត់ចំណាំ' },
  speed: { en: 'Speed', km: 'ល្បឿន' },
  payment: { en: 'Payment', km: 'ការទូទាត់' },
  paymentStatus: { en: 'Payment status', km: 'ស្ថានភាពទូទាត់' },
  total: { en: 'Total', km: 'សរុប' },
  subtotal: { en: 'Subtotal', km: 'សរុបរង' },
  delivery: { en: 'Delivery', km: 'ដឹកជញ្ជូន' },
  deliveryFee: { en: 'Delivery fee', km: 'ថ្លៃដឹកជញ្ជូន' },
  orderSummary: { en: 'Order summary', km: 'សង្ខេបការកម្មង់' },
  promo: { en: 'Promo', km: 'ប្រូម៉ូ' },
  liveComplete: { en: 'This order is complete.', km: 'ការកម្មង់នេះបានបញ្ចប់។' },
  liveDriver: {
    en: 'A driver is assigned. Status updates live as they pick up and deliver.',
    km: 'មានអ្នកដឹកហើយ។ ស្ថានភាពធ្វើបច្ចុប្បន្នភាពផ្ទាល់ពេលទៅយក និងដឹក។',
  },
  livePending: {
    en: 'Live status · pending → preparing → out for delivery → delivered',
    km: 'ស្ថានភាពផ្ទាល់ · រង់ចាំ → កំពុងរៀបចំ → កំពុងដឹក → បានដឹកដល់',
  },
  reorderItems: { en: 'Reorder items', km: 'កម្មង់ទំនិញម្តងទៀត' },
  account: { en: 'Account', km: 'គណនី' },
  notSignedIn: { en: 'Not signed in', km: 'មិនទាន់ចូលគណនី' },
  signInHint: { en: 'Sign in to save addresses and track orders.', km: 'ចូលគណនីដើម្បីរក្សាទុកអាសយដ្ឋាន និងតាមដានការកម្មង់។' },
  signInProfile: { en: 'Sign in to edit your profile', km: 'ចូលគណនីដើម្បីកែគណនី' },
  signOut: { en: 'Sign out', km: 'ចាកចេញ' },
  addresses: { en: 'Delivery addresses', km: 'អាសយដ្ឋានដឹកជញ្ជូន' },
  saveProfile: { en: 'Save profile', km: 'រក្សាទុកគណនី' },
  profileSaved: { en: 'Profile saved.', km: 'បានរក្សាទុកគណនី។' },
  fullName: { en: 'Full name', km: 'ឈ្មោះពេញ' },
  photoFromProvider: { en: 'Photo from your sign-in provider', km: 'រូបពីសេវាចូលគណនីរបស់អ្នក' },
  namePhoneSaved: {
    en: 'Name and phone are saved on your KSV account',
    km: 'ឈ្មោះ និងទូរស័ព្ទត្រូវបានរក្សាទុកលើគណនី KSV របស់អ្នក',
  },
  signedIn: { en: 'Signed in', km: 'បានចូលគណនី' },
  signedInOk: { en: 'Signed in.', km: 'បានចូលគណនី។' },
  guest: { en: 'Guest', km: 'ភ្ញៀវ' },
  confirmAba: { en: 'Confirm ABA payments', km: 'បញ្ជាក់ការទូទាត់ ABA' },
  confirmAbaHint: {
    en: 'Mark KHQR transfers as paid after you see them in ABA.',
    km: 'សម្គាល់ការផ្ទេរ KHQR ថាបានបង់ បន្ទាប់ពីឃើញក្នុង ABA។',
  },
  checkoutSubtitle: { en: 'Pay', km: 'បង់ប្រាក់' },
  nothingCheckout: { en: 'Nothing to check out', km: 'គ្មានអ្វីត្រូវទូទាត់' },
  backToShop: { en: 'Back to shop', km: 'ត្រឡប់ទៅហាង' },
  deliveryDestination: { en: 'Delivery destination', km: 'ទីតាំងដឹកជញ្ជូន' },
  manageAddresses: { en: 'Manage', km: 'គ្រប់គ្រង' },
  saveAddressNext: { en: 'Save an address for next time.', km: 'រក្សាទុកអាសយដ្ឋានសម្រាប់ពេលក្រោយ។' },
  deliverSomeoneElse: { en: 'Deliver to someone else?', km: 'ដឹកទៅអ្នកផ្សេង?' },
  deliverSomeoneElseHint: {
    en: 'Driver will call the recipient on arrival',
    km: 'អ្នកដឹកនឹងទូរស័ព្ទអ្នកទទួលពេលមកដល់',
  },
  streetPlaceholder: { en: 'Street, house number, sangkat', km: 'ផ្លូវ លេខផ្ទះ សង្កាត់' },
  recipientName: { en: 'Recipient name', km: 'ឈ្មោះអ្នកទទួល' },
  recipientNamePlaceholder: { en: 'Who should receive this order?', km: 'នរណាគួរទទួលការកម្មង់នេះ?' },
  recipientPhone: { en: 'Recipient phone', km: 'ទូរស័ព្ទអ្នកទទួល' },
  deliveryInstructions: { en: 'Delivery instructions / landmarks', km: 'សេចក្តីណែនាំ / ទីសម្គាល់' },
  deliveryInstructionsPlaceholder: {
    en: 'Blue gate, leave with guard, 2nd house…',
    km: 'ទ្វារខៀវ ទុកឲ្យអ្នកយាម ផ្ទះទី២…',
  },
  yourPhone: { en: 'Your phone', km: 'ទូរស័ព្ទរបស់អ្នក' },
  phonePlaceholder: { en: '012 000 000', km: '012 000 000' },
  driverNote: { en: 'Note for driver (optional)', km: 'កំណត់ចំណាំសម្រាប់អ្នកដឹក (ស្រេចចិត្ត)' },
  driverNotePlaceholder: { en: 'Gate color, landmark, buzzer…', km: 'ពណ៌ទ្វារ ទីសម្គាល់ កណ្តឹង…' },
  deliverySpeed: { en: 'Delivery speed', km: 'ល្បឿនដឹកជញ្ជូន' },
  promoCode: { en: 'Code', km: 'លេខកូដ' },
  applyPromo: { en: 'Apply promo', km: 'ប្រើប្រូម៉ូ' },
  promoSaves: { en: 'saves', km: 'សន្សំ' },
  promoHint: { en: 'Checked against the live promos table.', km: 'ពិនិត្យតាមតារាងប្រូម៉ូផ្ទាល់។' },
  prepaid: { en: 'Prepaid', km: 'បង់មុន' },
  prepaidDetail: { en: 'KHQR / Mobile Banking', km: 'KHQR / ធនាគារតាមទូរស័ព្ទ' },
  cashOnDelivery: { en: 'Cash on Delivery', km: 'បង់សាច់ប្រាក់ពេលទទួល' },
  cashOnDeliveryDetail: { en: 'Pay the driver in riel', km: 'បង់អ្នកដឹកជារៀល' },
  khqrPayAmount: { en: 'Pay {amount} in ABA', km: 'បង់ {amount} ក្នុង ABA' },
  khqrZeroHint: {
    en: 'This QR is for 0 riel. In your banking app, enter the order total of {amount} yourself.',
    km: 'QR នេះមានចំនួន ០ រៀល។ ក្នុងកម្មវិធីធនាគារ សូមវាយចំនួនសរុប {amount} ដោយខ្លួនឯង។',
  },
  khqrPendingHint: {
    en: 'Place Order saves the order. Payment stays pending — the shop confirms the ABA transfer after they see it.',
    km: 'ដាក់ការកម្មង់រក្សាទុកការកម្មង់។ ការទូទាត់នៅស្ថានភាពរង់ចាំ — ហាងបញ្ជាក់ការផ្ទេរ ABA បន្ទាប់ពីឃើញ។',
  },
  placeOrder: { en: 'Place Order', km: 'ដាក់ការកម្មង់' },
  kmFromStore: { en: 'km from store', km: 'គីឡូម៉ែត្រពីហាង' },
  gpsAccuracy: { en: 'GPS accuracy', km: 'ភាពត្រឹមត្រូវ GPS' },
  pinHelp: {
    en: 'A typed or saved address is enough. Map or GPS helps the driver.',
    km: 'អាសយដ្ឋានវាយ ឬរក្សាទុកគឺគ្រប់គ្រាន់។ ផែនទី ឬ GPS ជួយអ្នកដឹក។',
  },
  sharedGps: { en: 'Shared from this device', km: 'បានចែករំលែកពីឧបករណ៍នេះ' },
  pinnedMap: { en: 'Pinned on the map', km: 'បានដាក់ម្ជុលលើផែនទី' },
  shareLocation: { en: 'Share my location', km: 'ចែករំលែកទីតាំង' },
  confirmPin: { en: 'Confirm pin on map', km: 'បញ្ជាក់ម្ជុលលើផែនទី' },
  pinSaved: { en: 'Pin saved for driver', km: 'បានរក្សាទុកម្ជុលសម្រាប់អ្នកដឹក' },
  mapGoogle: { en: 'Map tiles: Google Maps', km: 'ផែនទី៖ Google Maps' },
  mapOsmFallback: {
    en: 'Google Maps did not load. Using OpenStreetMap for now.',
    km: 'Google Maps មិនបានផ្ទុក។ កំពុងប្រើ OpenStreetMap ជាបណ្តោះអាសន្ន។',
  },
  mapOsm: { en: 'Map preview: OpenStreetMap.', km: 'ផែនទីមើលសាកល្បង៖ OpenStreetMap។' },
  defaultAddress: { en: 'Default', km: 'លំនាំដើម' },
  useAsDefault: { en: 'Use as default', km: 'ប្រើជាលំនាំដើម' },
  label: { en: 'Label', km: 'ស្លាក' },
  labelPlaceholder: { en: 'Home, Office…', km: 'ផ្ទះ ទីស្នាក់ការ…' },
  streetAddress: { en: 'Street address', km: 'អាសយដ្ឋានផ្លូវ' },
  saveAddress: { en: 'Save address', km: 'រក្សាទុកអាសយដ្ឋាន' },
  homeLabel: { en: 'Home', km: 'ផ្ទះ' },
  payCod: { en: 'Cash on delivery', km: 'បង់សាច់ប្រាក់ពេលទទួល' },
  payKhqr: { en: 'Prepaid · KHQR / Mobile Banking', km: 'បង់មុន · KHQR / ធនាគារតាមទូរស័ព្ទ' },
  payPending: { en: 'Pending', km: 'រង់ចាំ' },
  payPaid: { en: 'Paid', km: 'បានបង់' },
  payFailed: { en: 'Failed', km: 'បរាជ័យ' },
  abaPendingHint: {
    en: 'Waiting for the shop to confirm the ABA transfer.',
    km: 'កំពុងរង់ចាំហាងបញ្ជាក់ការផ្ទេរ ABA។',
  },
  abaPaidHint: {
    en: 'Shop confirmed this ABA transfer.',
    km: 'ហាងបានបញ្ជាក់ការផ្ទេរ ABA នេះ។',
  },
  shopPaymentsTitle: { en: 'ABA payments', km: 'ការទូទាត់ ABA' },
  shopPaymentsSubtitle: {
    en: 'Confirm KHQR transfers you have received.',
    km: 'បញ្ជាក់ការផ្ទេរ KHQR ដែលអ្នកបានទទួល។',
  },
  emptyAbaQueue: { en: 'No pending ABA payments.', km: 'គ្មានការទូទាត់ ABA រង់ចាំ។' },
  emptyAbaQueueHint: {
    en: 'KHQR orders show here until you mark them paid.',
    km: 'ការកម្មង់ KHQR បង្ហាញនៅទីនេះរហូតអ្នកសម្គាល់ថាបានបង់។',
  },
  markPaid: { en: 'Mark paid', km: 'សម្គាល់ថាបានបង់' },
  markingPaid: { en: 'Marking paid…', km: 'កំពុងសម្គាល់ថាបានបង់…' },
  markedPaid: { en: 'Marked paid', km: 'បានសម្គាល់ថាបានបង់' },
  recentPaid: { en: 'Recently confirmed', km: 'បានបញ្ជាក់ថ្មីៗ' },
  signInShopPay: {
    en: 'Sign in with a shop account to confirm ABA payments.',
    km: 'ចូលគណនីហាងដើម្បីបញ្ជាក់ការទូទាត់ ABA។',
  },
  notShopStaff: {
    en: 'This account is not shop staff.',
    km: 'គណនីនេះមិនមែនជាបុគ្គលិកហាងទេ។',
  },
  confirmPaidFailed: {
    en: 'Could not mark this order paid. Try again.',
    km: 'មិនអាចសម្គាល់ការកម្មង់នេះថាបានបង់ទេ។ សូមព្យាយាមម្តងទៀត។',
  },
  authTitle: { en: 'KSV Market', km: 'KSV Market' },
  authTagline: { en: 'Safe Khmer vegetables', km: 'បន្លែសុវត្ថិភាពខ្មែរ' },
  email: { en: 'Email', km: 'អ៊ីមែល' },
  password: { en: 'Password', km: 'ពាក្យសម្ងាត់' },
  emailPlaceholder: { en: 'you@email.com', km: 'you@email.com' },
  passwordPlaceholder: { en: 'At least 6 characters', km: 'យ៉ាងតិច ៦ តួ' },
  namePlaceholder: { en: 'Sokha Meas', km: 'សុខា មាស' },
  createAccount: { en: 'Create account', km: 'បង្កើតគណនី' },
  createAnAccount: { en: 'Create an account', km: 'បង្កើតគណនី' },
  signInWithEmail: { en: 'Sign in with email', km: 'ចូលដោយអ៊ីមែល' },
  forgotPassword: { en: 'Forgot password', km: 'ភ្លេចពាក្យសម្ងាត់' },
  sendResetLink: { en: 'Send reset link', km: 'ផ្ញើតំណកំណត់ឡើងវិញ' },
  resendEmail: { en: 'Resend confirmation email', km: 'ផ្ញើអ៊ីមែលបញ្ជាក់ម្តងទៀត' },
  orContinue: { en: 'or continue with', km: 'ឬបន្តជាមួយ' },
  google: { en: 'Google', km: 'Google' },
  facebook: { en: 'Facebook', km: 'Facebook' },
  browseShop: { en: 'Browse the shop without signing in', km: 'មើលហាងដោយមិនចូលគណនី' },
  supabaseMissing: {
    en: 'Supabase is not configured. Follow SETUP-SUPABASE.md: copy .env.example to .env in this repo root, paste your Project URL and anon key, run schema.sql then seed.sql, then npx expo start -c.',
    km: 'មិនទាន់កំណត់ Supabase។ អាន SETUP-SUPABASE.md៖ ចម្លង .env.example ទៅ .env នៅឫសគម្រោង បិទភ្ជាប់ Project URL និង anon key រត់ schema.sql រួច seed.sql បន្ទាប់មក npx expo start -c។',
  },
  checkEmail: {
    en: 'Check your email to verify your account, then sign in.',
    km: 'ពិនិត្យអ៊ីមែលដើម្បីបញ្ជាក់គណនី រួចចូល។',
  },
  confirmationResent: {
    en: 'Confirmation email sent. Open the link on this device.',
    km: 'បានផ្ញើអ៊ីមែលបញ្ជាក់។ បើកតំណលើឧបករណ៍នេះ។',
  },
  emailExists: {
    en: 'This email already has an account. Sign in instead.',
    km: 'អ៊ីមែលនេះមានគណនីរួចហើយ។ សូមចូលជំនួសវិញ។',
  },
  resetEmailWeb: {
    en: 'Check your email. Open the reset link in this browser to set a new password.',
    km: 'ពិនិត្យអ៊ីមែល។ បើកតំណកំណត់ឡើងវិញក្នុងកម្មវិធីរុករកនេះ ដើម្បីដាក់ពាក្យសម្ងាត់ថ្មី។',
  },
  resetEmailExpo: {
    en: 'Check your email. Open the reset link on this phone (Expo Go) to set a new password.',
    km: 'ពិនិត្យអ៊ីមែល។ បើកតំណកំណត់ឡើងវិញលើទូរស័ព្ទនេះ (Expo Go) ដើម្បីដាក់ពាក្យសម្ងាត់ថ្មី។',
  },
  resetEmailPhone: {
    en: 'Check your email. Open the reset link on this phone to set a new password.',
    km: 'ពិនិត្យអ៊ីមែល។ បើកតំណកំណត់ឡើងវិញលើទូរស័ព្ទនេះ ដើម្បីដាក់ពាក្យសម្ងាត់ថ្មី។',
  },
  newPassword: { en: 'New password', km: 'ពាក្យសម្ងាត់ថ្មី' },
  confirmPassword: { en: 'Confirm password', km: 'បញ្ជាក់ពាក្យសម្ងាត់' },
  savePassword: { en: 'Save password', km: 'រក្សាទុកពាក្យសម្ងាត់' },
  backToSignIn: { en: 'Back to sign in', km: 'ត្រឡប់ទៅចូលគណនី' },
  chooseNewPassword: {
    en: 'Choose a new password for your KSV Market account.',
    km: 'ជ្រើសពាក្យសម្ងាត់ថ្មីសម្រាប់គណនី KSV Market របស់អ្នក។',
  },
  resetLinkHelp: {
    en: 'Open the reset link from your email on this device. It signs you in with a recovery session so you can set a new password here.',
    km: 'បើកតំណកំណត់ឡើងវិញពីអ៊ីមែលលើឧបករណ៍នេះ។ វាចូលគណនីជាសម័យសង្គ្រោះ ដើម្បីឲ្យអ្នកដាក់ពាក្យសម្ងាត់ថ្មីនៅទីនេះ។',
  },
  passwordTooShort: { en: 'Use at least 6 characters.', km: 'ប្រើយ៉ាងតិច ៦ តួ។' },
  passwordsMismatch: { en: 'Passwords do not match.', km: 'ពាក្យសម្ងាត់មិនដូចគ្នាទេ។' },
  alertNeedEmail: { en: 'Enter your email first.', km: 'បញ្ចូលអ៊ីមែលរបស់អ្នកសិន។' },
  alertNeedEmailPassword: { en: 'Enter email and password.', km: 'បញ្ចូលអ៊ីមែល និងពាក្យសម្ងាត់។' },
  alertNeedNamePhone: { en: 'Add your name and a phone number.', km: 'បញ្ចូលឈ្មោះ និងលេខទូរស័ព្ទ។' },
  alertNeedAddress: { en: 'Add a delivery address.', km: 'បញ្ចូលអាសយដ្ឋានដឹកជញ្ជូន។' },
  alertNeedPin: { en: 'Drop a pin on the map.', km: 'ដាក់ម្ជុលលើផែនទី។' },
  alertNeedRecipientName: { en: 'Add the recipient name.', km: 'បញ្ចូលឈ្មោះអ្នកទទួល។' },
  alertNeedRecipientPhone: { en: 'Add a valid recipient phone number.', km: 'បញ្ចូលលេខទូរស័ព្ទអ្នកទទួលឲ្យត្រឹមត្រូវ។' },
  alertNeedLandmark: {
    en: 'Add a landmark or delivery note for the driver.',
    km: 'បញ្ចូលទីសម្គាល់ ឬកំណត់ចំណាំសម្រាប់អ្នកដឹក។',
  },
  alertNeedBuyerPhone: {
    en: 'Add your phone number so the driver can call.',
    km: 'បញ្ចូលលេខទូរស័ព្ទរបស់អ្នក ដើម្បីឲ្យអ្នកដឹកទូរស័ព្ទបាន។',
  },
  alertCartEmpty: { en: 'Your cart is empty.', km: 'កន្ត្រករបស់អ្នកទទេ។' },
  alertAddedCart: { en: 'Added to basket', km: 'បានដាក់កន្ត្រក' },
  alertCouldNotAdd: { en: 'Could not add to basket', km: 'មិនអាចដាក់កន្ត្រកបានទេ' },
  alertCouldNotWishlist: { en: 'Could not update wishlist', km: 'មិនអាចកែចូលចិត្តបានទេ' },
  alertCouldNotReorder: { en: 'Could not reorder', km: 'មិនអាចកម្មង់ម្តងទៀតបានទេ' },
  alertCouldNotCancel: { en: 'Could not cancel', km: 'មិនអាចបោះបង់បានទេ' },
  alertCancelTitle: { en: 'Cancel this order?', km: 'បោះបង់ការកម្មង់នេះ?' },
  alertCancelBody: {
    en: 'Only pending orders can be cancelled.',
    km: 'អាចបោះបង់បានតែការកម្មង់ដែលនៅស្ថានភាពរង់ចាំ។',
  },
  alertKeepOrder: { en: 'Keep order', km: 'រក្សាការកម្មង់' },
  alertYesCancel: { en: 'Cancel order', km: 'បោះបង់ការកម្មង់' },
  alertReorderAdded: {
    en: '{count} item(s) added{extra}.',
    km: 'បានបន្ថែមទំនិញ {count}{extra}។',
  },
  alertReorderSkipped: { en: ' · {count} unavailable', km: ' · {count} មិនមាន' },
  alertAuthFailed: { en: 'Could not sign in', km: 'មិនអាចចូលគណនីបានទេ' },
  offlineTitle: { en: "You're offline", km: 'គ្មានអ៊ីនធឺណិត' },
  offlineBody: {
    en: 'KSV Market needs Wi-Fi or mobile data to sync prices, orders, and delivery status.',
    km: 'KSV Market ត្រូវការវ៉ាយហ្វាយ ឬទិន្នន័យទូរស័ព្ទ ដើម្បីធ្វើសមកាលកម្មតម្លៃ ការកម្មង់ និងស្ថានភាពដឹកជញ្ជូន។',
  },
  speedSaver: { en: 'Saver', km: 'សន្សំ' },
  speedSaverHint: { en: 'Longer window · 25% off delivery', km: 'រយៈពេលយូរជាង · បញ្ចុះ ២៥% ថ្លៃដឹក' },
  speedStandard: { en: 'Standard', km: 'ធម្មតា' },
  speedStandardHint: { en: 'Usual KSV delivery', km: 'ការដឹកធម្មតារបស់ KSV' },
  speedPriority: { en: 'Priority', km: 'អាទិភាព' },
  speedPriorityHint: { en: 'Packed first · +3,000៛ delivery', km: 'វេចខ្ចប់មុន · +៣.០០០៛ ថ្លៃដឹក' },
  statusPendingTitle: { en: 'Pending', km: 'រង់ចាំ' },
  statusPendingDetail: { en: 'Order received', km: 'បានទទួលការកម្មង់' },
  statusPendingBadge: { en: 'Received', km: 'បានទទួល' },
  statusPreparingTitle: { en: 'Preparing', km: 'កំពុងរៀបចំ' },
  statusPreparingDetail: { en: 'Store is packing your items', km: 'ហាងកំពុងវេចខ្ចប់ទំនិញ' },
  statusPreparingBadge: { en: 'Packing', km: 'កំពុងវេចខ្ចប់' },
  statusOutTitle: { en: 'Out for Delivery', km: 'កំពុងដឹក' },
  statusOutDetail: { en: 'Driver is on the way', km: 'អ្នកដឹកកំពុងមក' },
  statusOutBadge: { en: 'On the way', km: 'កំពុងមក' },
  statusDeliveredTitle: { en: 'Delivered', km: 'បានដឹកដល់' },
  statusDeliveredDetail: { en: 'Arrived at destination', km: 'បានមកដល់គោលដៅ' },
  statusDeliveredBadge: { en: 'Arrived', km: 'បានមកដល់' },
  statusCancelledTitle: { en: 'Cancelled', km: 'បានបោះបង់' },
  statusCancelledDetail: { en: 'This order was cancelled', km: 'ការកម្មង់នេះត្រូវបានបោះបង់' },
  statusCancelledBadge: { en: 'Cancelled', km: 'បានបោះបង់' },
} as const;

export type CopyKey = keyof typeof COPY;

export function tx(locale: AppLocale, key: CopyKey): string {
  return COPY[key][locale];
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));
}

export function pairNames(locale: AppLocale, en: string, km: string): { primary: string; secondary: string } {
  const english = en.trim();
  const khmer = km.trim();
  if (locale === 'km') {
    const primary = khmer || english;
    const secondary = english && english !== primary ? english : '';
    return { primary, secondary };
  }
  const primary = english || khmer;
  const secondary = khmer && khmer !== primary ? khmer : '';
  return { primary, secondary };
}

/** Thrown when a user-facing error should follow the EN | ខ្មែរ switch. */
export class CopyError extends Error {
  readonly key: CopyKey;

  constructor(key: CopyKey) {
    super(COPY[key].en);
    this.name = 'CopyError';
    this.key = key;
  }
}

export function isCopyKey(value: unknown): value is CopyKey {
  return typeof value === 'string' && value in COPY;
}

export function localizeCaught(locale: AppLocale, caught: unknown, fallback: CopyKey): string {
  if (caught instanceof CopyError) return tx(locale, caught.key);
  if (caught instanceof Error && caught.message.trim()) return caught.message;
  return tx(locale, fallback);
}
