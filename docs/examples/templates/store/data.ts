export type Scenario = 'default' | 'empty' | 'loading' | 'error' | 'stress';

export type CategoryId = 'audio' | 'desk' | 'computing' | 'cameras' | 'wearables' | 'power';

export type OrderStatus = 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Category {
  id: CategoryId
  name: string
  blurb: string
  headline: string
  photo: string
}

export interface ProductColor {
  name: string
  value: string
}

export interface ProductFinish extends ProductColor {
  photos: string[]
}

export interface ProductOption {
  value: string
  label: string
  priceDelta: number
  soldOut: boolean
}

export interface Spec {
  label: string
  value: string
}

export interface Product {
  id: string
  name: string
  tagline?: string
  category: CategoryId
  price: number
  oldPrice?: number
  rating?: number
  reviewCount: number
  colors: ProductFinish[]
  optionLabel: string
  options: ProductOption[]
  stock: number
  addedDaysAgo: number
  description?: string
  highlights: string[]
  specs: Spec[]
  inBox: string[]
  compatibility: string
  carePrice: number
}

export interface Review {
  id: string
  author: string
  initials: boolean
  rating: number
  daysAgo: number
  title: string
  body: string
  variant: string
}

export interface ReviewSummary {
  average: number
  total: number
  distribution: number[]
  reviews: Review[]
}

export interface CartLine {
  id: string
  product: Product
  color: ProductFinish
  option: ProductOption
  care: boolean
  quantity: number
}

export interface OrderLine {
  id: string
  product: Product
  photo?: string
  colorName: string
  optionLabel: string
  care: boolean
  quantity: number
  price: number
}

export interface Address {
  name: string
  line1: string
  line2: string
  city: string
  postal: string
  country: string
}

export interface Order {
  id: string
  number: string
  placedAt: string
  status: OrderStatus
  lines: OrderLine[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  email: string
  address: Address
  method: string
  deliveryDate: string
  trackingStep: number
}

export type LineupLimits = Partial<Record<CategoryId, number>>;

export interface LineupGroup {
  category: CategoryId
  total: number
  products: Product[]
}

export interface SearchResult {
  total: number
  products: Product[]
}

export interface HomeData {
  arrivals: Product[]
  bestsellers: Product[]
}

export interface DeliveryMethod {
  id: string
  name: string
  price: number
  minDays: number
  maxDays: number
}

export interface PlaceOrderInput {
  lines: CartLine[]
  email: string
  address: Address
  method: DeliveryMethod
  deliveryDate: string
  discount: number
}

export interface Promo {
  code: string
  label: string
  percent: number
}

export const STORE_NAME = 'Halden';

export const FREE_SHIPPING_FROM = 150;

export const FINANCING_MONTHS = 24;

export const HERO_PHOTO = 'aura-over-ear';

export const STORY_PHOTO = 'beam-desk-lamp';

export const CATEGORIES: Category[] = [
  { id: 'audio', name: 'Audio', blurb: 'Headphones, earbuds, speakers', headline: 'Sound that stays out of the way.', photo: 'halo-over-ear' },
  { id: 'desk', name: 'Desk setup', blurb: 'Keyboards, mice, displays, light', headline: 'A calmer desk, piece by piece.', photo: 'tactile-75' },
  { id: 'computing', name: 'Computing', blurb: 'Laptops and tablets', headline: 'Fast, silent, built to be opened.', photo: 'slate-14' },
  { id: 'cameras', name: 'Cameras', blurb: 'Bodies and lenses', headline: 'Dials for every setting that matters.', photo: 'rangefinder-r1' },
  { id: 'wearables', name: 'Wearables', blurb: 'Watches for every day', headline: 'Light enough to forget you wear it.', photo: 'pulse-watch' },
  { id: 'power', name: 'Power', blurb: 'Chargers, cables, hubs', headline: 'Fewer bricks, shorter cables.', photo: 'volt-65w' },
];

const COLORS: ProductColor[] = [
  { name: 'Graphite', value: 'oklch(0.32 0.01 250)' },
  { name: 'Midnight', value: 'oklch(0.27 0.03 265)' },
  { name: 'Silver', value: 'oklch(0.86 0.005 250)' },
  { name: 'White', value: 'oklch(0.97 0.003 250)' },
  { name: 'Sage', value: 'oklch(0.62 0.07 160)' },
  { name: 'Cream', value: 'oklch(0.9 0.04 85)' },
  { name: 'Copper', value: 'oklch(0.62 0.12 50)' },
  { name: 'Walnut', value: 'oklch(0.45 0.07 55)' },
];

export const DELIVERY_METHODS: DeliveryMethod[] = [
  { id: 'standard', name: 'Standard', price: 0, minDays: 3, maxDays: 5 },
  { id: 'express', name: 'Express', price: 12, minDays: 1, maxDays: 2 },
  { id: 'next-day', name: 'Next day', price: 24, minDays: 1, maxDays: 1 },
];

const PROMOS: Promo[] = [
  { code: 'WELCOME10', label: 'Welcome offer', percent: 10 },
  { code: 'DESK20', label: 'Desk week', percent: 20 },
];

const finish = (name: string, photo: string): ProductFinish => {
  const color = COLORS.find((item) => item.name === name) ?? COLORS[0];
  return { ...color, photos: [photo] };
};

const option = (label: string, priceDelta = 0, soldOut = false): ProductOption => ({
  value: label.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-'),
  label,
  priceDelta,
  soldOut,
});

interface Blueprint {
  name: string
  tagline: string
  category: CategoryId
  price: number
  oldPrice?: number
  colors: ProductFinish[]
  optionLabel: string
  options: ProductOption[]
  highlights: string[]
  specs: Spec[]
  inBox: string[]
}

const BLUEPRINTS: Blueprint[] = [
  {
    name: 'Aura Over-Ear',
    tagline: 'Adaptive noise cancelling headphones',
    category: 'audio',
    price: 449,
    colors: [
      finish('Graphite', 'aura-over-ear'),
      finish('Silver', 'aura-over-ear'),
    ],
    optionLabel: 'Edition',
    options: [option('Standard'), option('With travel case', 39)],
    highlights: ['Noise cancelling that adapts every second', '40 hours of battery, 5 minutes for 4 more', 'Memory-foam cushions that breathe'],
    specs: [
      { label: 'Drivers', value: '40 mm beryllium-coated' },
      { label: 'Noise cancelling', value: 'Adaptive, 8 microphones' },
      { label: 'Battery', value: 'Up to 40 hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.4, USB-C audio' },
      { label: 'Weight', value: '254 g' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Aura Over-Ear headphones', 'Soft carry pouch', 'USB-C to USB-C cable', '3.5 mm audio cable'],
  },
  {
    name: 'Halo Over-Ear',
    tagline: 'Spatial audio with all-day comfort',
    category: 'audio',
    price: 549,
    colors: [
      finish('Graphite', 'halo-over-ear'),
      finish('Sage', 'halo-over-ear'),
    ],
    optionLabel: 'Edition',
    options: [option('Standard'), option('With travel case', 39)],
    highlights: ['Head-tracked spatial audio', 'Knit headband that spreads the weight', 'Aluminium cups, machined from one piece'],
    specs: [
      { label: 'Drivers', value: '40 mm dynamic' },
      { label: 'Noise cancelling', value: 'Adaptive, 9 microphones' },
      { label: 'Battery', value: 'Up to 24 hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.3, USB-C audio' },
      { label: 'Weight', value: '385 g' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Halo Over-Ear headphones', 'Smart case', 'USB-C to USB-C cable'],
  },
  {
    name: 'Studio Monitor',
    tagline: 'Closed-back reference headphones',
    category: 'audio',
    price: 299,
    colors: [finish('Graphite', 'studio-monitor')],
    optionLabel: 'Cable',
    options: [option('Straight, 3 m'), option('Coiled, 1.5–3 m', 19)],
    highlights: ['Flat response for mixing and editing', 'Detachable cable with a locking plug', 'Replaceable velour pads'],
    specs: [
      { label: 'Drivers', value: '45 mm dynamic' },
      { label: 'Noise cancelling', value: 'Passive isolation' },
      { label: 'Battery', value: 'Wired, no battery' },
      { label: 'Connectivity', value: '3.5 mm with 6.3 mm adapter' },
      { label: 'Weight', value: '290 g' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Studio Monitor headphones', 'Hard travel case', 'Straight or coiled cable', '6.3 mm adapter'],
  },
  {
    name: 'Arc On-Ear',
    tagline: 'Featherweight wired on-ear headphones',
    category: 'audio',
    price: 189,
    oldPrice: 229,
    colors: [finish('Silver', 'arc-on-ear')],
    optionLabel: 'Cable',
    options: [option('1.2 m with remote'), option('2 m straight')],
    highlights: ['Under 150 grams', 'Leather headband that softens with use', 'Folds flat for travel'],
    specs: [
      { label: 'Drivers', value: '32 mm dynamic' },
      { label: 'Noise cancelling', value: 'None' },
      { label: 'Battery', value: 'Wired, no battery' },
      { label: 'Connectivity', value: '3.5 mm' },
      { label: 'Weight', value: '142 g' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Arc On-Ear headphones', 'Cable of your choice', 'Cotton pouch'],
  },
  {
    name: 'Pebble Earbuds',
    tagline: 'Noise cancelling true wireless earbuds',
    category: 'audio',
    price: 249,
    colors: [finish('White', 'pebble-earbuds')],
    optionLabel: 'Case',
    options: [option('USB-C case'), option('Wireless charging case', 20)],
    highlights: ['Noise cancelling in a 5 gram bud', 'Six hours per charge, 30 with the case', 'Find them with a chime from your phone'],
    specs: [
      { label: 'Drivers', value: '11 mm dynamic' },
      { label: 'Noise cancelling', value: 'Adaptive, 3 microphones per bud' },
      { label: 'Battery', value: '6 h, 30 h with case' },
      { label: 'Connectivity', value: 'Bluetooth 5.4, multipoint' },
      { label: 'Weight', value: '5.1 g per bud' },
      { label: 'Water resistance', value: 'IP54' },
    ],
    inBox: ['Pebble Earbuds', 'Charging case', 'Ear tips in four sizes', 'USB-C cable'],
  },
  {
    name: 'Pebble Sport',
    tagline: 'Sweat-proof earbuds that stay put',
    category: 'audio',
    price: 199,
    oldPrice: 239,
    colors: [finish('Graphite', 'pebble-sport')],
    optionLabel: 'Case',
    options: [option('USB-C case'), option('Wireless charging case', 20, true)],
    highlights: ['Soft wing tips for running', 'IPX7 sweat and rain proof', 'Ambient mode for traffic'],
    specs: [
      { label: 'Drivers', value: '10 mm dynamic' },
      { label: 'Noise cancelling', value: 'Standard' },
      { label: 'Battery', value: '8 h, 28 h with case' },
      { label: 'Connectivity', value: 'Bluetooth 5.3' },
      { label: 'Weight', value: '6.4 g per bud' },
      { label: 'Water resistance', value: 'IPX7' },
    ],
    inBox: ['Pebble Sport earbuds', 'Charging case', 'Wing tips in three sizes', 'USB-C cable'],
  },
  {
    name: 'Column Speaker',
    tagline: 'Room-filling smart speaker',
    category: 'audio',
    price: 399,
    colors: [finish('White', 'column-speaker')],
    optionLabel: 'Set',
    options: [option('Single speaker'), option('Stereo pair', 359)],
    highlights: ['Tunes itself to the shape of the room', 'Seamless fabric, no visible screws', 'Pairs with a second Column for stereo'],
    specs: [
      { label: 'Drivers', value: '1 woofer, 5 tweeters' },
      { label: 'Noise cancelling', value: 'Not applicable' },
      { label: 'Battery', value: 'Mains powered' },
      { label: 'Connectivity', value: 'Wi-Fi 6, Bluetooth 5.3, AirPlay-ready' },
      { label: 'Weight', value: '2.4 kg' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Column Speaker', 'Braided power cable', 'Quick start card'],
  },
  {
    name: 'Orb Mini',
    tagline: 'Big sound from a small sphere',
    category: 'audio',
    price: 129,
    colors: [finish('Graphite', 'orb-mini')],
    optionLabel: 'Set',
    options: [option('Single speaker'), option('Pair', 109)],
    highlights: ['360° sound for small rooms', 'Touch controls under the top glass', 'Works as a home hub'],
    specs: [
      { label: 'Drivers', value: '1 full-range driver' },
      { label: 'Noise cancelling', value: 'Not applicable' },
      { label: 'Battery', value: 'Mains powered' },
      { label: 'Connectivity', value: 'Wi-Fi 6, Bluetooth 5.3' },
      { label: 'Weight', value: '345 g' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Orb Mini', 'USB-C power adapter'],
  },
  {
    name: 'Trail Portable',
    tagline: 'Waterproof speaker for anywhere',
    category: 'audio',
    price: 179,
    colors: [
      finish('Graphite', 'trail-portable'),
      finish('Silver', 'trail-portable'),
    ],
    optionLabel: 'Strap',
    options: [option('Rope strap'), option('Leather strap', 15)],
    highlights: ['Survives a drop into the pool', '20 hours of music', 'Charges your phone in a pinch'],
    specs: [
      { label: 'Drivers', value: '2 woofers, 1 tweeter' },
      { label: 'Noise cancelling', value: 'Not applicable' },
      { label: 'Battery', value: 'Up to 20 hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.3' },
      { label: 'Weight', value: '890 g' },
      { label: 'Water resistance', value: 'IP67' },
    ],
    inBox: ['Trail Portable speaker', 'Strap of your choice', 'USB-C cable'],
  },
  {
    name: 'Platter Turntable',
    tagline: 'Belt-drive turntable with a built-in preamp',
    category: 'audio',
    price: 699,
    colors: [finish('Graphite', 'platter-turntable')],
    optionLabel: 'Cartridge',
    options: [option('Moving magnet'), option('Moving coil', 180)],
    highlights: ['Plays 33, 45 and 78 rpm', 'Phono preamp you can switch off', 'Bluetooth out to any speaker'],
    specs: [
      { label: 'Drivers', value: 'Not applicable' },
      { label: 'Noise cancelling', value: 'Not applicable' },
      { label: 'Battery', value: 'Mains powered' },
      { label: 'Connectivity', value: 'RCA, Bluetooth 5.2' },
      { label: 'Weight', value: '6.8 kg' },
      { label: 'Water resistance', value: 'Not rated' },
    ],
    inBox: ['Platter Turntable', 'Felt slipmat', 'Dust cover', 'RCA cable', '45 rpm adapter'],
  },
  {
    name: 'Tactile 75',
    tagline: 'Hot-swap mechanical keyboard',
    category: 'desk',
    price: 189,
    colors: [finish('Graphite', 'tactile-75')],
    optionLabel: 'Switches',
    options: [option('Linear'), option('Tactile'), option('Clicky', 0, true)],
    highlights: ['Gasket mount for a soft, quiet feel', 'Swap switches without soldering', 'Three devices over Bluetooth'],
    specs: [
      { label: 'Layout', value: '75%, 84 keys' },
      { label: 'Switches', value: 'Hot-swap, 5-pin' },
      { label: 'Battery', value: '4000 mAh, up to 200 h' },
      { label: 'Connectivity', value: 'Bluetooth 5.1, 2.4 GHz, USB-C' },
      { label: 'Weight', value: '1.1 kg' },
      { label: 'Case', value: 'CNC aluminium' },
    ],
    inBox: ['Tactile 75 keyboard', 'USB-C cable', '2.4 GHz receiver', 'Keycap and switch puller'],
  },
  {
    name: 'Retro 98',
    tagline: 'Full-size keyboard in classic colors',
    category: 'desk',
    price: 229,
    colors: [finish('Cream', 'retro-98')],
    optionLabel: 'Switches',
    options: [option('Linear'), option('Tactile')],
    highlights: ['Number pad in a compact 98-key layout', 'Dye-sublimated PBT keycaps', 'Rotary knob for volume'],
    specs: [
      { label: 'Layout', value: '98 keys' },
      { label: 'Switches', value: 'Hot-swap, 5-pin' },
      { label: 'Battery', value: '4000 mAh, up to 180 h' },
      { label: 'Connectivity', value: 'Bluetooth 5.1, USB-C' },
      { label: 'Weight', value: '1.4 kg' },
      { label: 'Case', value: 'Polycarbonate' },
    ],
    inBox: ['Retro 98 keyboard', 'USB-C cable', 'Spare keycaps', 'Keycap puller'],
  },
  {
    name: 'Glide Mouse',
    tagline: 'Ergonomic wireless mouse',
    category: 'desk',
    price: 99,
    colors: [
      finish('Graphite', 'glide-mouse'),
      finish('Cream', 'glide-mouse'),
    ],
    optionLabel: 'Size',
    options: [option('Regular'), option('Large')],
    highlights: ['Silent clicks', 'Scroll wheel that switches to free-spin', '70 days on a charge'],
    specs: [
      { label: 'Layout', value: '6 buttons' },
      { label: 'Switches', value: 'Silent, 10 M clicks' },
      { label: 'Battery', value: 'Up to 70 days' },
      { label: 'Connectivity', value: 'Bluetooth 5.1, 2.4 GHz' },
      { label: 'Weight', value: '98 g' },
      { label: 'Case', value: 'Recycled plastic' },
    ],
    inBox: ['Glide Mouse', 'USB-C cable', '2.4 GHz receiver'],
  },
  {
    name: 'Canvas 27',
    tagline: '27-inch 5K display',
    category: 'desk',
    price: 899,
    oldPrice: 1099,
    colors: [finish('Silver', 'canvas-27')],
    optionLabel: 'Stand',
    options: [option('Tilt stand'), option('Height-adjustable stand', 150), option('VESA mount adapter', -40)],
    highlights: ['5120 × 2880 at 218 pixels per inch', 'One cable for video, data and 96 W charging', 'Matte glass that kills reflections'],
    specs: [
      { label: 'Layout', value: '27-inch IPS, 5K' },
      { label: 'Switches', value: 'Not applicable' },
      { label: 'Battery', value: 'Mains powered' },
      { label: 'Connectivity', value: 'Thunderbolt 4, 3 × USB-C' },
      { label: 'Weight', value: '6.3 kg with stand' },
      { label: 'Case', value: 'Aluminium' },
    ],
    inBox: ['Canvas 27 display', 'Stand or VESA adapter', 'Thunderbolt cable', 'Power cable', 'Polishing cloth'],
  },
  {
    name: 'Beam Desk Lamp',
    tagline: 'Glare-free LED desk lamp',
    category: 'desk',
    price: 159,
    colors: [
      finish('Silver', 'beam-desk-lamp'),
      finish('Copper', 'beam-desk-lamp'),
    ],
    optionLabel: 'Base',
    options: [option('Weighted base'), option('Desk clamp', 10)],
    highlights: ['Asymmetric light that never hits your screen', 'Warm to daylight in one dial', 'USB-C port in the base'],
    specs: [
      { label: 'Layout', value: 'Balanced arm, 60 cm reach' },
      { label: 'Switches', value: 'Dial dimmer' },
      { label: 'Battery', value: 'Mains powered' },
      { label: 'Connectivity', value: 'USB-C charging port' },
      { label: 'Weight', value: '2.2 kg' },
      { label: 'Case', value: 'Powder-coated steel' },
    ],
    inBox: ['Beam Desk Lamp', 'Base or clamp', 'Power adapter'],
  },
  {
    name: 'Glow Lamp',
    tagline: 'Walnut ambient lamp',
    category: 'desk',
    price: 129,
    colors: [finish('Walnut', 'glow-lamp')],
    optionLabel: 'Shade',
    options: [option('Opal glass'), option('Linen', 0)],
    highlights: ['Solid walnut, oiled by hand', 'Fades on and off like a sunrise', 'Touch to dim'],
    specs: [
      { label: 'Layout', value: 'Table lamp, 32 cm' },
      { label: 'Switches', value: 'Touch dimmer' },
      { label: 'Battery', value: 'Mains powered' },
      { label: 'Connectivity', value: 'None' },
      { label: 'Weight', value: '1.1 kg' },
      { label: 'Case', value: 'Walnut, opal glass' },
    ],
    inBox: ['Glow Lamp', 'Shade', 'Power cable'],
  },
  {
    name: 'Slate 14',
    tagline: '14-inch laptop with an 18-hour battery',
    category: 'computing',
    price: 1499,
    colors: [
      finish('Midnight', 'slate-14'),
      finish('Silver', 'slate-14'),
    ],
    optionLabel: 'Storage',
    options: [option('512 GB'), option('1 TB', 200), option('2 TB', 600)],
    highlights: ['18 hours of video playback', 'Fanless, silent under any load', 'Two Thunderbolt ports and MagSafe-style charging'],
    specs: [
      { label: 'Display', value: '14.2-inch, 3024 × 1964, 120 Hz' },
      { label: 'Processor', value: '10-core, 3nm' },
      { label: 'Memory', value: '16 GB unified' },
      { label: 'Battery', value: 'Up to 18 hours' },
      { label: 'Connectivity', value: 'Wi-Fi 7, Bluetooth 5.4, 2 × Thunderbolt 4' },
      { label: 'Weight', value: '1.24 kg' },
    ],
    inBox: ['Slate 14 laptop', '70 W USB-C power adapter', 'Braided USB-C cable'],
  },
  {
    name: 'Slate 16 Pro',
    tagline: 'A 16-inch laptop for heavy work',
    category: 'computing',
    price: 2299,
    colors: [finish('Silver', 'slate-16-pro')],
    optionLabel: 'Storage',
    options: [option('1 TB'), option('2 TB', 400), option('4 TB', 1000)],
    highlights: ['Mini-LED display with 1600 nits peak', 'Up to 22 hours on battery', 'HDMI, SD card and three Thunderbolt ports'],
    specs: [
      { label: 'Display', value: '16.2-inch mini-LED, 120 Hz' },
      { label: 'Processor', value: '14-core, 3nm' },
      { label: 'Memory', value: '32 GB unified' },
      { label: 'Battery', value: 'Up to 22 hours' },
      { label: 'Connectivity', value: 'Wi-Fi 7, 3 × Thunderbolt 5, HDMI' },
      { label: 'Weight', value: '2.1 kg' },
    ],
    inBox: ['Slate 16 Pro laptop', '140 W USB-C power adapter', 'Braided USB-C cable'],
  },
  {
    name: 'Folio 11',
    tagline: '11-inch tablet with stylus support',
    category: 'computing',
    price: 649,
    colors: [finish('Graphite', 'folio-11')],
    optionLabel: 'Storage',
    options: [option('128 GB'), option('256 GB', 100), option('512 GB', 300)],
    highlights: ['Paper-like matte screen', 'Stylus snaps on and charges', 'All-day battery'],
    specs: [
      { label: 'Display', value: '11-inch, 2420 × 1668, 120 Hz' },
      { label: 'Processor', value: '8-core' },
      { label: 'Memory', value: '8 GB' },
      { label: 'Battery', value: 'Up to 12 hours' },
      { label: 'Connectivity', value: 'Wi-Fi 6E, USB-C' },
      { label: 'Weight', value: '462 g' },
    ],
    inBox: ['Folio 11 tablet', 'USB-C cable'],
  },
  {
    name: 'Rangefinder R1',
    tagline: 'Compact full-frame camera',
    category: 'cameras',
    price: 1890,
    colors: [finish('Silver', 'rangefinder-r1')],
    optionLabel: 'Kit',
    options: [option('Body only'), option('With Prime 35 lens', 649)],
    highlights: ['24 megapixel full-frame sensor', 'Physical dials for every setting', 'Weather-sealed magnesium body'],
    specs: [
      { label: 'Sensor', value: '24 MP full frame' },
      { label: 'Mount', value: 'Halden H mount' },
      { label: 'Stabilisation', value: '5-axis, 6 stops' },
      { label: 'Battery', value: '420 shots' },
      { label: 'Connectivity', value: 'Wi-Fi, Bluetooth, USB-C' },
      { label: 'Weight', value: '478 g' },
    ],
    inBox: ['Rangefinder R1 body', 'Battery', 'Leather strap', 'Body cap', 'USB-C cable'],
  },
  {
    name: 'Prime 35 f/1.4',
    tagline: 'Fast everyday prime lens',
    category: 'cameras',
    price: 749,
    colors: [finish('Graphite', 'prime-35')],
    optionLabel: 'Mount',
    options: [option('H mount'), option('L mount', 0, true)],
    highlights: ['Sharp wide open', 'Silent focus for video', 'Aperture ring with a de-click switch'],
    specs: [
      { label: 'Sensor', value: 'Full frame' },
      { label: 'Mount', value: 'H mount, L mount' },
      { label: 'Stabilisation', value: 'In body' },
      { label: 'Battery', value: 'Not applicable' },
      { label: 'Connectivity', value: 'Not applicable' },
      { label: 'Weight', value: '320 g' },
    ],
    inBox: ['Prime 35 lens', 'Lens hood', 'Front and rear caps', 'Pouch'],
  },
  {
    name: 'Tele 70–200',
    tagline: 'Weather-sealed telephoto zoom',
    category: 'cameras',
    price: 1290,
    colors: [finish('Graphite', 'tele-70-200')],
    optionLabel: 'Mount',
    options: [option('H mount'), option('L mount')],
    highlights: ['Constant f/4 through the range', 'Internal zoom keeps the balance', 'Light enough to carry all day'],
    specs: [
      { label: 'Sensor', value: 'Full frame' },
      { label: 'Mount', value: 'H mount, L mount' },
      { label: 'Stabilisation', value: 'Optical, 5 stops' },
      { label: 'Battery', value: 'Not applicable' },
      { label: 'Connectivity', value: 'Not applicable' },
      { label: 'Weight', value: '794 g' },
    ],
    inBox: ['Tele 70–200 lens', 'Lens hood', 'Tripod collar', 'Caps and pouch'],
  },
  {
    name: 'Pulse Watch',
    tagline: 'Health and fitness smartwatch',
    category: 'wearables',
    price: 399,
    colors: [finish('Graphite', 'pulse-watch')],
    optionLabel: 'Case size',
    options: [option('41 mm'), option('45 mm', 30)],
    highlights: ['Always-on display, two days of battery', 'Heart rhythm and sleep tracking', 'Dual-band GPS'],
    specs: [
      { label: 'Display', value: 'Always-on OLED, 2000 nits' },
      { label: 'Sensors', value: 'Heart rate, SpO₂, temperature' },
      { label: 'Battery', value: 'Up to 48 hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.3, Wi-Fi, dual-band GPS' },
      { label: 'Weight', value: '38 g' },
      { label: 'Water resistance', value: '50 m' },
    ],
    inBox: ['Pulse Watch', 'Sport band', 'Magnetic fast charger'],
  },
  {
    name: 'Pulse Sport',
    tagline: 'Lighter, with a week of battery',
    category: 'wearables',
    price: 329,
    colors: [finish('White', 'pulse-sport')],
    optionLabel: 'Case size',
    options: [option('40 mm'), option('44 mm', 30)],
    highlights: ['Seven days of battery', 'Track 100+ workouts', 'Fall detection'],
    specs: [
      { label: 'Display', value: 'OLED, 1000 nits' },
      { label: 'Sensors', value: 'Heart rate, SpO₂' },
      { label: 'Battery', value: 'Up to 7 days' },
      { label: 'Connectivity', value: 'Bluetooth 5.3, GPS' },
      { label: 'Weight', value: '29 g' },
      { label: 'Water resistance', value: '50 m' },
    ],
    inBox: ['Pulse Sport', 'Silicone band', 'Charging puck'],
  },
  {
    name: 'Volt 65W',
    tagline: 'Three-port GaN charger',
    category: 'power',
    price: 59,
    colors: [finish('White', 'volt-65w')],
    optionLabel: 'Plug',
    options: [option('US'), option('EU'), option('UK')],
    highlights: ['Charges a laptop, phone and watch at once', 'Half the size of a standard brick', 'Folding prongs'],
    specs: [
      { label: 'Output', value: '65 W total' },
      { label: 'Ports', value: '2 × USB-C, 1 × USB-A' },
      { label: 'Capacity', value: 'Not applicable' },
      { label: 'Connectivity', value: 'USB PD 3.1' },
      { label: 'Weight', value: '112 g' },
      { label: 'Cable', value: 'Not included' },
    ],
    inBox: ['Volt 65W charger'],
  },
  {
    name: 'Braid Cable',
    tagline: 'USB-C to USB-C, 240 W',
    category: 'power',
    price: 29,
    colors: [
      finish('Graphite', 'braid-cable'),
      finish('Copper', 'braid-cable'),
    ],
    optionLabel: 'Length',
    options: [option('1 m'), option('2 m', 6)],
    highlights: ['Charges anything up to 240 W', 'Braided to survive 30 000 bends', 'Velcro tie included'],
    specs: [
      { label: 'Output', value: 'Up to 240 W' },
      { label: 'Ports', value: 'USB-C both ends' },
      { label: 'Capacity', value: 'Not applicable' },
      { label: 'Connectivity', value: 'USB 2.0 data' },
      { label: 'Weight', value: '38 g' },
      { label: 'Cable', value: '1 m or 2 m' },
    ],
    inBox: ['Braid Cable', 'Cable tie'],
  },
  {
    name: 'Reserve 20K',
    tagline: '20 000 mAh power bank',
    category: 'power',
    price: 89,
    colors: [
      finish('White', 'reserve-20k'),
      finish('Silver', 'reserve-20k'),
    ],
    optionLabel: 'Output',
    options: [option('65 W'), option('100 W', 30)],
    highlights: ['Charges a laptop to 50% in 40 minutes', 'Two devices at full speed', 'Allowed in cabin luggage'],
    specs: [
      { label: 'Output', value: '65 W or 100 W' },
      { label: 'Ports', value: '2 × USB-C, 1 × USB-A' },
      { label: 'Capacity', value: '20 000 mAh' },
      { label: 'Connectivity', value: 'USB PD 3.1' },
      { label: 'Weight', value: '420 g' },
      { label: 'Cable', value: 'USB-C, 30 cm' },
    ],
    inBox: ['Reserve 20K', 'Short USB-C cable', 'Travel pouch'],
  },
  {
    name: 'Hub 7',
    tagline: 'Seven-port powered USB hub',
    category: 'power',
    price: 69,
    colors: [finish('Graphite', 'hub-7')],
    optionLabel: 'Ports',
    options: [option('USB-A'), option('USB-C', 20)],
    highlights: ['A switch for every port', 'Powers drives without a laptop', 'Sits flat under a display'],
    specs: [
      { label: 'Output', value: '36 W shared' },
      { label: 'Ports', value: '7 × USB 3.0' },
      { label: 'Capacity', value: 'Not applicable' },
      { label: 'Connectivity', value: 'USB-C upstream, 5 Gbps' },
      { label: 'Weight', value: '210 g' },
      { label: 'Cable', value: 'USB-C, 1 m' },
    ],
    inBox: ['Hub 7', 'Power adapter', 'USB-C cable'],
  },
];

const DESCRIPTIONS: Record<CategoryId, string> = {
  audio: 'Tuned in our listening room over hundreds of hours, so music sounds the way it was mixed. Every part that wears out — cushions, cables, batteries — can be replaced at home.',
  desk: 'Made to keep a desk calm and in order. Machined edges, quiet materials and one cable where we could, so the setup disappears and the work stays.',
  computing: 'Fast where it matters and silent everywhere else. The aluminium body is made from recycled metal and the battery outlasts a long working day.',
  cameras: 'Every setting has its own dial, so you can shoot without looking at a screen. The body is sealed against rain and dust and built to be repaired.',
  wearables: 'Light enough to sleep in and accurate enough to train with. Your health data stays on your devices unless you choose to share it.',
  power: 'Charges everything you carry with fewer bricks and shorter cables. Certified for safety and covered by the same two-year warranty as our devices.',
};

const COMPATIBILITY: Record<CategoryId, string> = {
  audio: 'Works with any phone, tablet or computer over Bluetooth. Multipoint switching between two devices. Companion app for iOS and Android.',
  desk: 'Works with macOS, Windows, Linux, iPadOS and Android. Layouts switch with a key combination, no software needed.',
  computing: 'Runs the Halden OS with support for common office, design and development apps. Connects to displays and drives over Thunderbolt and USB-C.',
  cameras: 'H mount lenses fit all Halden bodies. L mount versions fit any L mount camera. Firmware updates over the companion app.',
  wearables: 'Pairs with iPhone and Android phones running the last three major OS versions.',
  power: 'USB Power Delivery and Qi compatible. Charges phones, tablets, laptops, cameras and earbuds.',
};

const REVIEWERS = ['Maya Lindqvist', 'Jonah Reyes', 'Priya Natarajan', 'Tomás Ortega', 'Hana Sato', 'Felix Brandt', 'Amara Okafor', 'Lena Novak'];

const REVIEW_TEXTS = [
  { title: 'Better than the photos', body: 'The finish is lovely and it feels solid in the hand. It arrived well packed and two days early.' },
  { title: 'Exactly what I wanted', body: 'Simple, well made and it fits my setup perfectly. Pairing took ten seconds.' },
  { title: 'Great, with one caveat', body: 'Quality is excellent, but the companion app could do more. Still keeping it.' },
  { title: 'Use it every day', body: 'Three months in and it still looks new. The details are thoughtful and the battery is honest.' },
  { title: 'A gift that landed', body: 'Bought it for my partner who loves it. The packaging was plastic free, which I appreciated.' },
  { title: 'Smaller than expected', body: 'Check the dimensions before ordering. Otherwise it is beautiful and works flawlessly.' },
];

const STRESS_NAMES = [
  'Extraordinarily long adaptive noise cancelling over-ear wireless headphones with spatial audio, memory foam cushions and a forty hour battery in limited edition colours',
  'سماعات رأس لاسلكية بخاصية إلغاء الضوضاء',
  '降噪无线头戴式耳机配记忆海绵耳罩',
  'Беспроводные наушники с шумоподавлением и чехлом',
  'X',
  '😀 Emoji earbuds 🎧✨',
  'Supercalifragilisticnoisecancellingheadphoneswithoutanyspacesatallinthename',
  'ワイヤレスイヤホン・ノイズキャンセリング',
];

const BROKEN_PHOTO = 'broken';

const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

const seedOf = (text: string) => {
  let seed = 3;
  for (const char of text) seed = (seed * 31 + char.charCodeAt(0)) % 2147483647;
  return seed;
};

const pick = <Item>(items: Item[], random: () => number) => items[Math.floor(random() * items.length)];

const roundPrice = (value: number) => Math.round(value * 100) / 100;

const careFor = (price: number) => {
  if (price < 120) return 0;
  return Math.max(29, Math.round(price * 0.12 / 10) * 10 - 1);
};

const slugOf = (name: string) => name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const buildProduct = (id: string, blueprint: Blueprint, random: () => number): Product => ({
  id,
  name: blueprint.name,
  tagline: blueprint.tagline,
  category: blueprint.category,
  price: blueprint.price,
  oldPrice: blueprint.oldPrice,
  rating: Math.round((4 + random() * 0.95) * 10) / 10,
  reviewCount: 12 + Math.floor(random() * 1800),
  colors: blueprint.colors,
  optionLabel: blueprint.optionLabel,
  options: blueprint.options,
  stock: 6 + Math.floor(random() * 40),
  addedDaysAgo: Math.floor(random() * 120),
  description: DESCRIPTIONS[blueprint.category],
  highlights: blueprint.highlights,
  specs: blueprint.specs,
  inBox: blueprint.inBox,
  compatibility: COMPATIBILITY[blueprint.category],
  carePrice: careFor(blueprint.price),
});

const buildCatalog = () => {
  const random = createRandom(7);
  const products = BLUEPRINTS.map((blueprint) => buildProduct(slugOf(blueprint.name), blueprint, random));

  products[0].stock = 18;
  products[0].addedDaysAgo = 3;
  products[1].addedDaysAgo = 9;
  products[4].addedDaysAgo = 12;
  products[16].addedDaysAgo = 5;
  products[22].addedDaysAgo = 14;
  products[10].addedDaysAgo = 20;
  products[19].addedDaysAgo = 18;
  products[13].stock = 3;
  products[21].stock = 0;

  return products;
};

const withStressPhotos = (colors: ProductFinish[], index: number): ProductFinish[] => {
  if (index % 3 === 0) return colors.map((color) => ({ ...color, photos: [] }));
  if (index % 5 === 2) return colors.map((color) => ({ ...color, photos: [BROKEN_PHOTO, ...color.photos.slice(1)] }));
  if (index % 7 === 5) return [...colors, ...COLORS.filter((color) => !colors.some((item) => item.name === color.name)).map((color) => ({ ...color, photos: colors[0].photos }))];
  return colors;
};

const buildStressCatalog = () => {
  const random = createRandom(11);
  const products: Product[] = [];

  for (let index = 0; index < 5000; index += 1) {
    const blueprint = BLUEPRINTS[index % BLUEPRINTS.length];
    const product = buildProduct(`p${index + 1}`, blueprint, random);
    product.name = index < STRESS_NAMES.length * 3 ? STRESS_NAMES[index % STRESS_NAMES.length] : `${blueprint.name} No. ${index + 1}`;
    product.colors = withStressPhotos(blueprint.colors, index);

    if (index % 5 === 1) {
      product.price = 9999999.99;
      product.oldPrice = 12499999.99;
      product.carePrice = 999999;
    }
    if (index % 4 === 2) {
      product.rating = undefined;
      product.reviewCount = 0;
    }
    if (index % 3 === 0) {
      product.description = undefined;
      product.tagline = undefined;
    }
    if (index % 9 === 4) product.stock = 0;
    if (index % 9 === 7) product.stock = 1;
    if (index % 7 === 3) {
      product.reviewCount = 9999999;
      product.options = [...product.options, option('An option with a label long enough to wrap onto two lines', 1234567)];
    }
    products.push(product);
  }

  return products;
};

const matchesText = (product: Product, text: string) => {
  const needle = text.trim().toLocaleLowerCase();
  if (needle === '') return true;
  const category = CATEGORIES.find((item) => item.id === product.category);
  if (product.name.toLocaleLowerCase().includes(needle)) return true;
  if (product.tagline?.toLocaleLowerCase().includes(needle)) return true;

  return category?.name.toLocaleLowerCase().includes(needle) ?? false;
};

const lineupOf = (products: Product[], limits: LineupLimits): LineupGroup[] => {
  const groups: LineupGroup[] = [];

  for (const category of CATEGORIES) {
    const limit = limits[category.id];
    if (limit === undefined) continue;
    const all = products.filter((product) => product.category === category.id);
    groups.push({ category: category.id, total: all.length, products: all.slice(0, limit) });
  }

  return groups;
};

const searchOf = (products: Product[], text: string, limit: number): SearchResult => {
  const found = products.filter((product) => matchesText(product, text));
  return { total: found.length, products: found.slice(0, limit) };
};

const buildReviews = (product: Product, scenario: Scenario): ReviewSummary => {
  if (!product.rating || product.reviewCount === 0) {
    return { average: 0, total: 0, distribution: [0, 0, 0, 0, 0], reviews: [] };
  }

  const random = createRandom(seedOf(product.id));
  const total = product.reviewCount;
  const fiveShare = Math.max(0, (product.rating - 3.5) / 1.5);
  const weights = [fiveShare * 0.75, 0.2 + (1 - fiveShare) * 0.3, 0.08, 0.03, 0.02];
  const sum = weights.reduce((accumulator, weight) => accumulator + weight, 0);
  const distribution = weights.map((weight) => Math.round((weight / sum) * total));
  const count = Math.min(total, 9);
  const reviews: Review[] = [];

  for (let index = 0; index < count; index += 1) {
    const text = REVIEW_TEXTS[index % REVIEW_TEXTS.length];
    const longAuthor = scenario === 'stress' && index === 0;
    const longText = scenario === 'stress' && index === 1;
    reviews.push({
      id: `${product.id}-r${index}`,
      author: longAuthor ? 'Maximilian Alexander von Hohenberg-Wittelsbach' : REVIEWERS[(index + Math.floor(random() * 8)) % REVIEWERS.length],
      initials: index % 3 !== 0,
      rating: Math.max(3, Math.min(5, Math.round(product.rating + (random() - 0.35) * 2))),
      daysAgo: 2 + index * 9 + Math.floor(random() * 6),
      title: longText ? 'Absolutely wonderful, I cannot recommend this highly enough to anyone who is looking for something like this' : text.title,
      body: longText ? `${text.body} https://example.com/a/very/long/link/that/should/wrap/without/overflowing/the/review/card/at/all` : text.body,
      variant: `${pick(product.colors, random).name} · ${pick(product.options, random).label}`,
    });
  }

  return { average: product.rating, total, distribution, reviews };
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export const addWorkingDays = (date: Date, days: number) => {
  let next = new Date(date);
  let left = days;

  while (left > 0) {
    next = addDays(next, 1);
    if (!isWeekend(next)) left -= 1;
  }

  return next;
};

export const toIsoDate = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
};

export const fromIsoDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);

  return new Date(year, month - 1, day);
};

export const linePrice = (line: Pick<CartLine, 'product' | 'option' | 'care'>) => {
  const care = line.care ? line.product.carePrice : 0;
  return roundPrice(line.product.price + line.option.priceDelta + care);
};

export const firstPhoto = (product: Product) => product.colors[0]?.photos[0];

const STATUS_BY_STEP: OrderStatus[] = ['processing', 'processing', 'shipped', 'shipped', 'delivered'];

const buildOrders = (products: Product[], scenario: Scenario) => {
  const random = createRandom(21);
  const count = scenario === 'stress' ? 240 : 5;
  const orders: Order[] = [];
  const today = new Date();

  for (let index = 0; index < count; index += 1) {
    const lineCount = scenario === 'stress' && index === 0 ? 40 : 1 + Math.floor(random() * 3);
    const lines: OrderLine[] = [];

    for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
      const product = pick(products, random);
      const care = product.carePrice > 0 && random() < 0.3;
      lines.push({
        id: `l${index}-${lineIndex}`,
        product,
        photo: firstPhoto(product),
        colorName: product.colors[0].name,
        optionLabel: product.options[0].label,
        care,
        quantity: 1 + Math.floor(random() * 2),
        price: linePrice({ product, option: product.options[0], care }),
      });
    }

    const subtotal = roundPrice(lines.reduce((sum, line) => sum + line.price * line.quantity, 0));
    const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : 8;
    const placed = addDays(today, -(2 + index * 11 + Math.floor(random() * 5)));
    const step = Math.min(index + 2, 4);
    const cancelled = index === 3;

    orders.push({
      id: `HD-${String(204817 - index * 37).padStart(6, '0')}`,
      number: `HD-${String(204817 - index * 37).padStart(6, '0')}`,
      placedAt: placed.toISOString(),
      status: cancelled ? 'cancelled' : STATUS_BY_STEP[step],
      lines,
      subtotal,
      discount: 0,
      shipping,
      total: roundPrice(subtotal + shipping),
      email: scenario === 'stress' ? 'a.very.long.email.address.without.breaks@subdomain.example-company-with-long-name.example' : 'alex.morgan@mail.example',
      address: {
        name: scenario === 'stress' ? 'Alexandria Konstantinopoulou-Vandersteen' : 'Alex Morgan',
        line1: '24 Harbour Street',
        line2: 'Apartment 5',
        city: 'Portland',
        postal: '97209',
        country: 'United States',
      },
      method: index === 0 ? 'Express' : 'Standard',
      deliveryDate: toIsoDate(addWorkingDays(placed, index === 0 ? 4 : 5)),
      trackingStep: cancelled ? 0 : step,
    });
  }

  return orders;
};

const buildCart = (products: Product[], scenario: Scenario): CartLine[] => {
  if (scenario === 'empty') return [];

  const picks = scenario === 'stress' ? Array.from({ length: 40 }, (_, index) => index * 7 + 1) : [4, 25];
  const lines: CartLine[] = [];

  picks.forEach((productIndex, index) => {
    const product = products[productIndex % products.length];
    const firstOption = product.options.find((item) => !item.soldOut) ?? product.options[0];
    lines.push({
      id: `c${index}`,
      product,
      color: product.colors[index % product.colors.length],
      option: firstOption,
      care: false,
      quantity: scenario === 'stress' ? 3 : 1,
    });
  });

  return lines;
};

const buildWishlist = (products: Product[], scenario: Scenario) => {
  if (scenario === 'empty') return [];
  if (scenario === 'stress') return products.slice(0, 120).map((product) => product.id);
  return [products[1].id, products[19].id, products[13].id];
};

export const createApi = (scenario: Scenario) => {
  const products = scenario === 'stress' ? buildStressCatalog() : buildCatalog();
  const catalog = scenario === 'empty' ? [] : products;
  const orders = scenario === 'empty' ? [] : buildOrders(products, scenario);
  const failed = new Set<string>();

  const request = <Result>(kind: string, produce: () => Result, latency = 450): Promise<Result> => {
    if (scenario === 'loading') return new Promise<Result>(() => undefined);

    return new Promise<Result>((resolve, reject) => {
      setTimeout(() => {
        if (scenario === 'error' && !failed.has(kind)) {
          failed.add(kind);
          reject(new Error(kind));
          return;
        }
        try {
          resolve(produce());
        } catch (error) {
          reject(error);
        }
      }, latency);
    });
  };

  const findProduct = (id: string) => {
    const product = products.find((item) => item.id === id);
    if (!product) throw new Error('not-found');
    return product;
  };

  const newest = () => [...catalog].sort((first, second) => first.addedDaysAgo - second.addedDaysAgo).slice(0, 8);

  const bestsellers = () => [...catalog].sort((first, second) => second.reviewCount - first.reviewCount).slice(0, 4);

  return {
    getHome: () => request<HomeData>('home', () => ({ arrivals: newest(), bestsellers: bestsellers() }), 520),

    getLineup: (limits: LineupLimits) => request('catalog', () => lineupOf(catalog, limits), 380),

    searchProducts: (text: string, limit: number) => request('search', () => searchOf(catalog, text, limit), 380),

    featured: (): Product | undefined => catalog[0],

    quickSearch: (text: string) => {
      if (text.trim() === '') return [];
      const found: Product[] = [];

      for (const product of catalog) {
        if (found.length === 6) break;
        if (matchesText(product, text)) found.push(product);
      }

      return found;
    },

    trending: () => bestsellers(),

    accessories: () => catalog.filter((item) => item.category === 'power' && item.stock > 0).slice(0, 6),

    findProducts: (ids: string[]) => {
      const found: Product[] = [];
      for (const id of ids) {
        const product = products.find((item) => item.id === id);
        if (product) found.push(product);
      }
      return found;
    },

    getProduct: (id: string) => request('product', () => findProduct(id), 420),

    getRecommendations: (id: string) => request('recommendations', () => {
      const product = findProduct(id);
      const accessories = catalog.filter((item) => item.id !== id && item.category === 'power').slice(0, 4);
      const similar = catalog.filter((item) => item.id !== id && item.category === product.category).slice(0, 4);
      const extra = catalog.filter((item) => item.id !== id && item.category !== product.category && item.category !== 'power').slice(0, 4 - Math.min(similar.length, 4));
      return { accessories, similar: [...similar, ...extra].slice(0, 4) };
    }, 600),

    similarProducts: (product: Product) => catalog.filter((item) => item.category === product.category),

    getReviews: (id: string) => request('reviews', () => buildReviews(findProduct(id), scenario), 520),

    getCart: () => request('cart', () => buildCart(products, scenario), 340),

    getWishlist: () => request('wishlist', () => buildWishlist(products, scenario), 360),

    getOrders: () => request('orders', () => [...orders], 480),

    getOrder: (id: string) => request('order', () => {
      const order = orders.find((item) => item.id === id);
      if (!order) throw new Error('not-found');
      return order;
    }, 360),

    applyPromo: (code: string) => request('promo', () => PROMOS.find((promo) => promo.code === code.trim().toUpperCase()) ?? null, 500),

    subscribe: (email: string) => request('subscribe', () => email.trim(), 700),

    placeOrder: (input: PlaceOrderInput) => request('payment', () => {
      const lines = input.lines.map((line) => ({
        id: line.id,
        product: line.product,
        photo: line.color.photos[0],
        colorName: line.color.name,
        optionLabel: line.option.label,
        care: line.care,
        quantity: line.quantity,
        price: linePrice(line),
      }));
      const subtotal = roundPrice(lines.reduce((sum, line) => sum + line.price * line.quantity, 0));
      const order: Order = {
        id: `HD-${204818 + orders.length}`,
        number: `HD-${204818 + orders.length}`,
        placedAt: new Date().toISOString(),
        status: 'processing',
        lines,
        subtotal,
        discount: input.discount,
        shipping: input.method.price,
        total: roundPrice(subtotal - input.discount + input.method.price),
        email: input.email,
        address: input.address,
        method: input.method.name,
        deliveryDate: input.deliveryDate,
        trackingStep: 0,
      };
      orders.unshift(order);
      return order;
    }, 1100),
  };
};

export type StoreApi = ReturnType<typeof createApi>;

export const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'IE', name: 'Ireland' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'SE', name: 'Sweden' },
  { code: 'DK', name: 'Denmark' },
  { code: 'JP', name: 'Japan' },
  { code: 'AU', name: 'Australia' },
] as const;

export type CountryCode = (typeof COUNTRIES)[number]['code'];
