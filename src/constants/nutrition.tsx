import React from 'react';
import type { ProductNutrition } from '../types';

export type NutrientKey =
  | 'calories'
  | 'protein'
  | 'fat'
  | 'carbs'
  | 'caffeine'
  | 'salt';

export interface NutrientMeta {
  key: NutrientKey;
  label: string;
  shortLabel: string;
  unit: string;
  color: string;
  bgColor: string;
}

export const NUTRIENTS: NutrientMeta[] = [
  { key: 'calories', label: 'Kalori', shortLabel: 'Kal', unit: 'kcal', color: '#ea580c', bgColor: '#fff7ed' },
  { key: 'protein', label: 'Protein', shortLabel: 'Pro', unit: 'g', color: '#dc2626', bgColor: '#fef2f2' },
  { key: 'fat', label: 'Yağ', shortLabel: 'Yağ', unit: 'g', color: '#ca8a04', bgColor: '#fefce8' },
  { key: 'carbs', label: 'Karbonhidrat', shortLabel: 'Karb', unit: 'g', color: '#9333ea', bgColor: '#faf5ff' },
  { key: 'caffeine', label: 'Kafein', shortLabel: 'Kaf', unit: 'mg', color: '#78350f', bgColor: '#fef3c7' },
  { key: 'salt', label: 'Tuz', shortLabel: 'Tuz', unit: 'g', color: '#0284c7', bgColor: '#f0f9ff' },
];

export const NutrientIcon: React.FC<{ type: NutrientKey; size?: number; className?: string }> = ({
  type,
  size = 14,
  className,
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  switch (type) {
    case 'calories': // Flame
      return (
        <svg {...props}>
          <path
            d="M12 2c.5 3.5-2 5.5-2 8.5 0 1.4 1 2.5 2 2.5s2-1 2-2.5c0-1.2-.5-2.3-1-3.2 2.5 1.5 4.5 4.3 4.5 7.2a5.5 5.5 0 0 1-11 0c0-3.2 2-5.8 3.5-7.8.8-1 1.7-2.6 2-4.7Z"
            fill="currentColor"
            fillOpacity="0.2"
          />
        </svg>
      );
    case 'protein': // Dumbbell
      return (
        <svg {...props}>
          <path d="M6.5 6.5v11" />
          <path d="M17.5 6.5v11" />
          <path d="M3.5 9v6" />
          <path d="M20.5 9v6" />
          <path d="M6.5 12h11" />
        </svg>
      );
    case 'fat': // Droplet
      return (
        <svg {...props}>
          <path
            d="M12 2.7 6.4 10.6a7 7 0 1 0 11.2 0L12 2.7Z"
            fill="currentColor"
            fillOpacity="0.2"
          />
        </svg>
      );
    case 'carbs': // Grain / Wheat
      return (
        <svg {...props}>
          <path d="M4 20 20 4" />
          <path d="M9 11c-2.5-.5-4-2-3.5-4.5 2.5-.5 4 1 4.5 3.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M13 15c.5 2.5 2 4 4.5 3.5.5-2.5-1-4-3.5-4.5" fill="currentColor" fillOpacity="0.2" />
          <path d="M13.5 6.5c-2-.5-3-1.8-2.5-3.8 2-.4 3.2.8 3.6 2.8" />
          <path d="M17.5 10.5c.4 2 1.6 3.2 3.6 2.8.5-2-.7-3.3-2.7-3.8" />
        </svg>
      );
    case 'caffeine': // Coffee cup
      return (
        <svg {...props}>
          <path d="M17 8h1.5a3 3 0 0 1 0 6H17" />
          <path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M7 3v2" />
          <path d="M11 2.5v2.5" />
          <path d="M14.5 3v2" />
        </svg>
      );
    case 'salt': // Salt shaker
      return (
        <svg {...props}>
          <path d="M8.5 8h7l1.5 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L8.5 8Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          <path d="M10.5 3h.01M13.5 3h.01" strokeWidth="2.4" />
        </svg>
      );
    default:
      return null;
  }
};

export const formatNutrientValue = (value: string | undefined, unit: string): string => {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^[\d.,\s]+$/.test(trimmed)) {
    return `${trimmed} ${unit}`;
  }
  return trimmed;
};

export const formatCompactNutrientValue = (value: string | undefined, unit: string): string => {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^[\d.,\s]+$/.test(trimmed)) {
    return unit === 'kcal' ? `${trimmed}` : `${trimmed}${unit}`;
  }
  return trimmed;
};

export interface NutrientItemDisplay {
  meta: NutrientMeta;
  value: string;
  compactValue: string;
}

const pickFirstNonEmpty = (...vals: Array<string | undefined>): string | undefined => {
  for (const v of vals) {
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return undefined;
};

export const extractUnifiedNutrition = (nutrition?: ProductNutrition): Record<NutrientKey, string> => {
  const n = nutrition || {};
  const f = n.food || {};
  const d = n.drink || {};

  return {
    calories: pickFirstNonEmpty(n.calories, f.calories, d.energy) || '',
    protein: pickFirstNonEmpty(n.protein, f.protein, d.protein) || '',
    fat: pickFirstNonEmpty(n.fat, f.fat, d.fat) || '',
    carbs: pickFirstNonEmpty(n.carbs, f.carbs, d.carbs) || '',
    caffeine: pickFirstNonEmpty(n.caffeine, d.caffeine) || '',
    salt: pickFirstNonEmpty(n.salt, d.salt) || '',
  };
};

export const getNutrientItems = (nutrition?: ProductNutrition): NutrientItemDisplay[] => {
  if (!nutrition) return [];
  const unified = extractUnifiedNutrition(nutrition);
  return NUTRIENTS.reduce<NutrientItemDisplay[]>((acc, meta) => {
    const raw = unified[meta.key];
    if (raw) {
      acc.push({
        meta,
        value: formatNutrientValue(raw, meta.unit),
        compactValue: formatCompactNutrientValue(raw, meta.unit),
      });
    }
    return acc;
  }, []);
};

export const cleanNutrition = (nutrition?: ProductNutrition): ProductNutrition | undefined => {
  if (!nutrition) return undefined;
  const unified = extractUnifiedNutrition(nutrition);
  const out: ProductNutrition = {};
  for (const meta of NUTRIENTS) {
    const val = unified[meta.key];
    if (val) {
      out[meta.key] = val;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
};
