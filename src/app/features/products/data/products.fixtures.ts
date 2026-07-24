import { Product, ProductCategory } from '../models/product.model';

interface CategoryWordPool {
  readonly adjectives: readonly string[];
  readonly nouns: readonly string[];
  readonly basePrice: number;
  readonly priceSpread: number;
}

const WORD_POOLS: Record<ProductCategory, CategoryWordPool> = {
  electronics: {
    adjectives: [
      'Wireless',
      'Portable',
      'Smart',
      'Ultra',
      'Pro',
      'Compact',
      '4K',
      'Rugged',
      'Studio',
      'Precision',
    ],
    nouns: [
      'Headphones',
      'Speaker',
      'Camera',
      'Monitor',
      'Keyboard',
      'Mouse',
      'Charger',
      'Drone',
      'Router',
      'Tablet',
      'SSD Drive',
      'Webcam',
    ],
    basePrice: 29,
    priceSpread: 470,
  },
  apparel: {
    adjectives: [
      'Classic',
      'Slim-Fit',
      'Organic Cotton',
      'Merino',
      'Water-Resistant',
      'Lightweight',
      'Heritage',
      'Everyday',
      'Performance',
      'Tailored',
    ],
    nouns: [
      'T-Shirt',
      'Jacket',
      'Jeans',
      'Hoodie',
      'Sneakers',
      'Chinos',
      'Sweater',
      'Scarf',
      'Cap',
      'Backpack',
      'Dress',
      'Coat',
    ],
    basePrice: 15,
    priceSpread: 220,
  },
  home: {
    adjectives: [
      'Ceramic',
      'Handwoven',
      'Minimalist',
      'Rustic',
      'Scandinavian',
      'Matte',
      'Solid Oak',
      'Linen',
      'Brushed Steel',
      'Cozy',
    ],
    nouns: [
      'Vase',
      'Throw Blanket',
      'Table Lamp',
      'Cutting Board',
      'Dinnerware Set',
      'Armchair',
      'Rug',
      'Candle',
      'Wall Clock',
      'Bookshelf',
      'Planter',
      'Cushion',
    ],
    basePrice: 12,
    priceSpread: 380,
  },
  sports: {
    adjectives: [
      'Trail',
      'Pro-Grade',
      'All-Weather',
      'Adjustable',
      'Non-Slip',
      'Featherweight',
      'Endurance',
      'Competition',
      'Recovery',
      'Everyday',
    ],
    nouns: [
      'Running Shoes',
      'Yoga Mat',
      'Dumbbell Set',
      'Cycling Helmet',
      'Water Bottle',
      'Resistance Bands',
      'Tennis Racket',
      'Duffel Bag',
      'Fitness Tracker',
      'Foam Roller',
      'Camping Tent',
      'Hiking Poles',
    ],
    basePrice: 10,
    priceSpread: 260,
  },
};

const IMAGE_PALETTE: readonly string[] = [
  '#5b7fdb',
  '#e08e45',
  '#4caf87',
  '#c96b8e',
  '#8a6fd1',
  '#3fa7b3',
  '#d1a13f',
  '#7d8a99',
];

const PRODUCTS_PER_CATEGORY = 40;

function articleFor(word: string): string {
  return /^[aeiou]/i.test(word) ? 'an' : 'a';
}

const DESCRIPTION_TEMPLATES: readonly ((
  adjective: string,
  noun: string,
  category: ProductCategory,
) => string)[] = [
  (adjective, noun, category) =>
    `${adjective} ${noun.toLowerCase()} designed for everyday ${category} use, built to last.`,
  (adjective, noun) => {
    const article = articleFor(adjective);
    return `${article.charAt(0).toUpperCase()}${article.slice(1)} ${adjective.toLowerCase()} take on the classic ${noun.toLowerCase()}, made to handle daily wear without complaint.`;
  },
  (adjective, noun, category) =>
    `Bringing ${articleFor(adjective)} ${adjective.toLowerCase()} edge to your ${category} routine — meet the ${noun.toLowerCase()}.`,
  (adjective, noun) =>
    `${noun} fans will appreciate the ${adjective.toLowerCase()} details on this one.`,
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDescription(adjective: string, noun: string, category: ProductCategory): string {
  const template =
    DESCRIPTION_TEMPLATES[hashString(`${adjective} ${noun}`) % DESCRIPTION_TEMPLATES.length];
  return template(adjective, noun, category);
}

export function generateCategoryProducts(category: ProductCategory): Product[] {
  const pool = WORD_POOLS[category];
  const random = createSeededRandom(hashString(category));
  const products: Product[] = [];

  for (let index = 0; index < PRODUCTS_PER_CATEGORY; index++) {
    const adjective = pool.adjectives[index % pool.adjectives.length];
    const noun = pool.nouns[Math.floor(index / pool.adjectives.length) % pool.nouns.length];
    const name = `${adjective} ${noun}`;
    const price = Math.round(pool.basePrice + random() * pool.priceSpread);
    const rating = Math.round((3.5 + random() * 1.5) * 10) / 10;
    const reviewCount = Math.floor(random() * 480) + 5;
    const imageColor = IMAGE_PALETTE[index % IMAGE_PALETTE.length];

    products.push({
      id: `${category}-${index + 1}`,
      name,
      category,
      price,
      rating,
      reviewCount,
      imageColor,
      description: buildDescription(adjective, noun, category),
    });
  }

  return products;
}
