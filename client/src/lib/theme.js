export const CATEGORIES = [
  'Grocery',
  'Clothing',
  'Electronics',
  'Food',
  'Salon',
  'Repair',
  'Stationery',
  'Other Services',
];

export const CATEGORY_STYLE = {
  Grocery: {
    icon: 'basket',
    blurb: 'Fresh produce, dairy and daily essentials',
    gradients: [
      ['#15803d', '#4ade80'],
      ['#0f766e', '#34d399'],
      ['#166534', '#86efac'],
    ],
  },
  Clothing: {
    icon: 'shirt',
    blurb: 'Boutiques, handloom and tailoring',
    gradients: [
      ['#9d174d', '#f472b6'],
      ['#9a3412', '#fb923c'],
      ['#4338ca', '#818cf8'],
    ],
  },
  Electronics: {
    icon: 'laptop',
    blurb: 'Gadgets, accessories and repairs',
    gradients: [
      ['#1e3a8a', '#60a5fa'],
      ['#0f172a', '#64748b'],
      ['#0e7490', '#22d3ee'],
    ],
  },
  Food: {
    icon: 'utensils',
    blurb: 'Cafes, home kitchens and bakeries',
    gradients: [
      ['#b45309', '#fbbf24'],
      ['#9a3412', '#fb7185'],
      ['#a16207', '#facc15'],
    ],
  },
  Salon: {
    icon: 'scissors',
    blurb: 'Hair, beauty and grooming studios',
    gradients: [
      ['#831843', '#f9a8d4'],
      ['#6d28d9', '#c4b5fd'],
      ['#9f1239', '#fda4af'],
    ],
  },
  Repair: {
    icon: 'wrench',
    blurb: 'Appliance, phone and cycle repairs',
    gradients: [
      ['#1f2937', '#6b7280'],
      ['#0c4a6e', '#38bdf8'],
      ['#334155', '#94a3b8'],
    ],
  },
  Stationery: {
    icon: 'pen',
    blurb: 'School supplies, art and printing',
    gradients: [
      ['#1d4ed8', '#93c5fd'],
      ['#0f766e', '#5eead4'],
      ['#7e22ce', '#d8b4fe'],
    ],
  },
  'Other Services': {
    icon: 'sparkles',
    blurb: 'Laundry, florists and everyday help',
    gradients: [
      ['#065f46', '#6ee7b7'],
      ['#075985', '#7dd3fc'],
      ['#4c1d95', '#a78bfa'],
    ],
  },
};

/* Photography shipped with the app. It backs a storefront cover and any product
   photo a vendor has not uploaded yet, so no card is ever a bare placeholder. */
export const CATEGORY_IMAGE = {
  Grocery: '/images/categories/grocery.jpg',
  Clothing: '/images/categories/clothing.jpg',
  Electronics: '/images/categories/electronics.jpg',
  Food: '/images/categories/food.jpg',
  Salon: '/images/categories/salon.jpg',
  Repair: '/images/categories/repair.jpg',
  Stationery: '/images/categories/stationery.jpg',
  'Other Services': '/images/categories/other-services.jpg',
};

export const categoryStyle = (category) => CATEGORY_STYLE[category] || CATEGORY_STYLE['Other Services'];

export const categoryImage = (category) =>
  CATEGORY_IMAGE[category] || CATEGORY_IMAGE['Other Services'];

export function hashString(value = '') {
  let hash = 0;
  for (let index = 0; index < String(value).length; index += 1) {
    hash = (hash * 31 + String(value).charCodeAt(index)) % 100000;
  }
  return hash;
}

export function artFor(seed = '', category = 'Other Services') {
  const style = categoryStyle(category);
  const variant = style.gradients[hashString(seed || category) % style.gradients.length];
  return { from: variant[0], to: variant[1], icon: style.icon };
}

export function initials(name = '') {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}

export const STATUS_STYLES = {
  new: 'bg-sky-100 text-sky-700',
  read: 'bg-amber-100 text-amber-700',
  replied: 'bg-leaf-100 text-leaf-700',
  closed: 'bg-navy-100 text-navy-600',
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-leaf-100 text-leaf-700',
  completed: 'bg-sky-100 text-sky-700',
  cancelled: 'bg-red-100 text-red-600',
};
