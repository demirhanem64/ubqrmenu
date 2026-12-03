import React from 'react';
import type { Product } from '../types';

export interface AllergenDef {
  id: number;
  shortName: string;
  name: string;
  color: string;
  bgColor: string;
}

export const ALLERGENS: AllergenDef[] = [
  {
    id: 1,
    shortName: 'Gluten',
    name: 'Gluten içeren tahıllar ve bunların ürünleri',
    color: '#b45309',
    bgColor: '#fef3c7',
  },
  {
    id: 2,
    shortName: 'Kabuklular',
    name: 'Kabuklular (Crustacea) ve bunların ürünleri',
    color: '#c2410c',
    bgColor: '#ffedd5',
  },
  {
    id: 3,
    shortName: 'Yumurta',
    name: 'Yumurta ve yumurta ürünleri',
    color: '#a16207',
    bgColor: '#fef9c3',
  },
  {
    id: 4,
    shortName: 'Süt',
    name: 'Süt ve süt ürünleri',
    color: '#0369a1',
    bgColor: '#e0f2fe',
  },
  {
    id: 5,
    shortName: 'Balık',
    name: 'Balık ve balık ürünleri',
    color: '#1d4ed8',
    bgColor: '#dbeafe',
  },
  {
    id: 6,
    shortName: 'Hardal',
    name: 'Hardal ve hardal ürünleri',
    color: '#854d0e',
    bgColor: '#fef08a',
  },
  {
    id: 7,
    shortName: 'Yerfıstığı',
    name: 'Yerfıstığı ve yerfıstığı ürünleri',
    color: '#9a3412',
    bgColor: '#ffedd5',
  },
  {
    id: 8,
    shortName: 'Soya',
    name: 'Soya fasulyesi ve soya fasulyesi ürünleri',
    color: '#3f6212',
    bgColor: '#ecfccb',
  },
  {
    id: 9,
    shortName: 'Kereviz',
    name: 'Kereviz ve kereviz ürünleri',
    color: '#15803d',
    bgColor: '#dcfce7',
  },
  {
    id: 10,
    shortName: 'Acı Bakla',
    name: 'Acı bakla ve acı bakla ürünleri',
    color: '#6d28d9',
    bgColor: '#ede9fe',
  },
  {
    id: 11,
    shortName: 'Sert Kabuklu',
    name: 'Sert kabuklu meyveler ve bunların ürünleri',
    color: '#78350f',
    bgColor: '#fde68a',
  },
  {
    id: 12,
    shortName: 'Sülfitler',
    name: 'Kükürt dioksit ve sülfitler',
    color: '#881337',
    bgColor: '#ffe4e6',
  },
  {
    id: 13,
    shortName: 'Yumuşakçalar',
    name: 'Yumuşakçalar ve ürünleri',
    color: '#0f766e',
    bgColor: '#ccfbf1',
  },
  {
    id: 14,
    shortName: 'Susam',
    name: 'Susam tohumu ve susam tohumu ürünleri',
    color: '#92400e',
    bgColor: '#fef3c7',
  },
];

export const ALLERGEN_MAP: Record<number, AllergenDef> = ALLERGENS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<number, AllergenDef>
);

export const AllergenIcon: React.FC<{ id: number; size?: number; className?: string }> = ({
  id,
  size = 16,
  className,
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  switch (id) {
    case 1: // Gluten - Wheat stalk
      return (
        <svg {...props}>
          <path d="M12 21V3" />
          <path d="M12 6c-2-1.5-4.5-1-5 1 2 1 3.5.5 5-1Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 6c2-1.5 4.5-1 5 1-2 1-3.5.5-5-1Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 11c-2.2-1.5-4.8-1-5.5 1.2 2.2 1 4 .4 5.5-1.2Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 11c2.2-1.5 4.8-1 5.5 1.2-2.2 1-4 .4-5.5-1.2Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 16c-2-1.4-4.2-.8-4.8 1.2 2 .8 3.6.3 4.8-1.2Z" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 16c2-1.4 4.2-.8 4.8 1.2-2 .8-3.6.3-4.8-1.2Z" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 2: // Kabuklular - Shrimp
      return (
        <svg {...props}>
          <path d="M18 11c0 4.5-3.2 8-7.5 8-2.8 0-4.5-1.5-4.5-3.5 0-1.5 1-2.5 2.5-2.5 1.2 0 2 .8 2 1.8" />
          <path d="M18 11c0-3.5-2.8-6-6.5-6C8.5 5 6 7 5 9.5l3 .5c.8-1.2 2-2 3.5-2 2 0 3.2 1.2 3.2 3" />
          <path d="M5 9.5 3 6.5" />
          <path d="M6.5 7 5 4" />
          <circle cx="8.5" cy="7.5" r="0.7" fill="currentColor" />
          <path d="M12 19l-1 2.5" />
          <path d="M15 17.5l1.5 2" />
        </svg>
      );
    case 3: // Yumurta - Egg
      return (
        <svg {...props}>
          <path
            d="M12 3C8.5 3 6 9 6 14a6 6 0 0 0 12 0c0-5-2.5-11-6-11Z"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <circle cx="12" cy="14.5" r="2.6" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 4: // Süt - Milk bottle
      return (
        <svg {...props}>
          <path d="M9 3h6" />
          <path d="M10 3v3.5L7.5 10v9a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-9L14 6.5V3" />
          <path d="M7.5 13h9" />
          <path d="M12 15.5c1 1.2 1.5 1.9 1.5 2.5a1.5 1.5 0 0 1-3 0c0-.6.5-1.3 1.5-2.5Z" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 5: // Balık - Fish
      return (
        <svg {...props}>
          <path
            d="M21 12c-2.5-4-6.5-6-11-5-2 .5-3.5 2-4.5 3.5L2.5 8v8l3-2.5c1 1.5 2.5 3 4.5 3.5 4.5 1 8.5-1 11-5Z"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <circle cx="16.5" cy="11" r="0.9" fill="currentColor" />
          <path d="M12 8.5c-1 1.5-1 5.5 0 7" />
        </svg>
      );
    case 6: // Hardal - Mustard bottle / seeds
      return (
        <svg {...props}>
          <path d="M11 3h2l.5 3h-3L11 3Z" />
          <rect x="8.5" y="6" width="7" height="3" rx="1" />
          <path d="M8 9h8l1 10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L8 9Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M10 14h4" />
          <path d="M10.5 17h3" />
        </svg>
      );
    case 7: // Yerfıstığı - Peanut
      return (
        <svg {...props}>
          <path
            d="M15.8 4.2a3.5 3.5 0 0 1 4 5.7c-.8.8-1.4 1.6-1.4 2.5 0 .9-.6 1.8-1.4 2.6l-2 2a3.8 3.8 0 0 1-5.4 0 3.8 3.8 0 0 1 0-5.4l2-2c.8-.8 1.6-1.4 2.6-1.4.9 0 1.7-.6 1.6-4Z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M10 14l4-4" />
          <circle cx="9.2" cy="14.8" r="0.6" fill="currentColor" />
          <circle cx="14.8" cy="9.2" r="0.6" fill="currentColor" />
        </svg>
      );
    case 8: // Soya fasulyesi - Soy pod
      return (
        <svg {...props}>
          <path
            d="M19.5 4.5C14 4.5 7 9.5 4.5 19.5c10-2.5 15-9.5 15-15Z"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <circle cx="15" cy="9" r="1.4" fill="currentColor" fillOpacity="0.45" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" fillOpacity="0.45" />
          <circle cx="9" cy="15" r="1.4" fill="currentColor" fillOpacity="0.45" />
        </svg>
      );
    case 9: // Kereviz - Celery stalk & leaves
      return (
        <svg {...props}>
          <path d="M12 21V9" />
          <path d="M9.5 21 8.5 10" />
          <path d="M14.5 21l1-11" />
          <path d="M8.5 10C6 9.5 5 7 6.5 5.5 8 4 10 5.5 10 8" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 9c-1.5-2.5-1-5.5 1-5.5s2.5 3 1 5.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M15.5 10c2.5-.5 3.5-3 2-4.5-1.5-1.5-3.5 0-3.5 2.5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 10: // Acı bakla - Lupin seeds / cluster
      return (
        <svg {...props}>
          <circle cx="12" cy="7" r="3" fill="currentColor" fillOpacity="0.18" />
          <circle cx="7.5" cy="14" r="3" fill="currentColor" fillOpacity="0.18" />
          <circle cx="16.5" cy="14" r="3" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 7h.01M7.5 14h.01M16.5 14h.01" strokeWidth="2.4" />
        </svg>
      );
    case 11: // Sert kabuklu meyveler - Hazelnut
      return (
        <svg {...props}>
          <path d="M12 3v2.5" />
          <path
            d="M5.5 10.5C5.5 7.5 8.5 5.5 12 5.5s6.5 2 6.5 5H5.5Z"
            fill="currentColor"
            fillOpacity="0.3"
          />
          <path
            d="M6.5 10.5c0 4.5 2.5 8.5 5.5 9.5 3-1 5.5-5 5.5-9.5"
            fill="currentColor"
            fillOpacity="0.12"
          />
        </svg>
      );
    case 12: // Kükürt dioksit ve sülfitler - Bottle & glass
      return (
        <svg {...props}>
          <path d="M7 3h3v3.5l1.5 2.5V20a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V9L7 6.5V3Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M14.5 10h5l-.6 4a2.2 2.2 0 0 1-2.2 1.8h-.4a2.2 2.2 0 0 1-2.2-1.8l-.6-4Z" fill="currentColor" fillOpacity="0.22" />
          <path d="M17 15.8V21" />
          <path d="M15 21h4" />
        </svg>
      );
    case 13: // Yumuşakçalar - Clam / Mussel shell
      return (
        <svg {...props}>
          <path
            d="M12 19c-4.5 0-8-3-8-7.5C4 7.5 7.5 5 12 5s8 2.5 8 6.5c0 4.5-3.5 7.5-8 7.5Z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M12 19V5" />
          <path d="M12 19 7.5 6.8" />
          <path d="M12 19l4.5-12.2" />
          <path d="M9.5 21h5" />
        </svg>
      );
    case 14: // Susam tohumu - Sesame seeds
      return (
        <svg {...props}>
          <path d="M12 4c1.8 2 2.3 3.7 1.2 5-.9 1-1.5 1-2.4 0C9.7 7.7 10.2 6 12 4Z" fill="currentColor" fillOpacity="0.28" />
          <path d="M6.5 10c2 1.4 2.8 2.9 2 4.3-.6 1-1.4 1.2-2.4.4-1.3-1-1-3 .4-4.7Z" fill="currentColor" fillOpacity="0.28" />
          <path d="M17.5 10c1.4 1.7 1.7 3.7.4 4.7-1 .8-1.8.6-2.4-.4-.8-1.4 0-2.9 2-4.3Z" fill="currentColor" fillOpacity="0.28" />
          <path d="M12 13.5c1.8 2 2.3 3.7 1.2 5-.9 1-1.5 1-2.4 0-1.1-1.3-.6-3 1.2-5Z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    default:
      return null;
  }
};

/**
 * Resolves a product's allergen IDs (1..14).
 * Uses structured `allergenIds` if present; otherwise falls back to legacy `allergens` text matching.
 */
export const getProductAllergenIds = (product: Product): number[] => {
  if (Array.isArray(product.allergenIds)) {
    return [...product.allergenIds].filter((id) => id >= 1 && id <= 14).sort((a, b) => a - b);
  }
  if (!product.allergens || product.allergens.length === 0) return [];

  const matched = new Set<number>();
  const keywords: Array<[number, string[]]> = [
    [1, ['gluten', 'tahıl', 'buğday', 'arpa', 'çavdar']],
    [2, ['kabuklu', 'karides', 'ıstakoz', 'yengeç', 'crustacea']],
    [3, ['yumurta']],
    [4, ['süt', 'laktoz', 'peynir', 'yoğurt', 'tereyağ', 'krema']],
    [5, ['balık', 'ton', 'somon', 'hamsi']],
    [6, ['hardal']],
    [7, ['yerfıstığ', 'yer fıstığ']],
    [8, ['soya']],
    [9, ['kereviz']],
    [10, ['acı bakla', 'lupin']],
    [11, ['sert kabuklu', 'fındık', 'ceviz', 'badem', 'fıstık', 'kaju']],
    [12, ['kükürt', 'sülfit']],
    [13, ['yumuşakça', 'midye', 'kalamar', 'ahtapot']],
    [14, ['susam', 'tahin']],
  ];

  for (const raw of product.allergens) {
    const text = raw.toLocaleLowerCase('tr-TR');
    for (const [id, terms] of keywords) {
      if (terms.some((t) => text.includes(t))) {
        matched.add(id);
      }
    }
  }
  return Array.from(matched).sort((a, b) => a - b);
};
