export interface Business {
  id: string;
  slug?: string;
  name: string;
  order?: number;
  description: string;
  address?: string;
  imageUrl: string;
  theme?: 'light' | 'dark' | 'system';
  seo?: {
    title: string;
    description: string;
    keywords?: string;
  };
}

export interface Category {
  id: string;
  businessId: string;
  name: string;
  order: number;
  imageUrl?: string;
}

export interface ProductNutrition {
  calories?: string; // Kalori (kcal)
  protein?: string;  // Protein (g)
  fat?: string;      // Yağ (g)
  carbs?: string;    // Karbonhidrat (g)
  caffeine?: string; // Kafein (mg)
  salt?: string;     // Tuz (g)
  // Legacy fallback fields (for backwards compatibility if ever encountered)
  isFood?: boolean;
  isDrink?: boolean;
  food?: { calories?: string; protein?: string; fat?: string; carbs?: string };
  drink?: { energy?: string; protein?: string; fat?: string; carbs?: string; caffeine?: string; salt?: string };
}

export interface Product {
  id: string;
  businessId: string;
  categoryId: string;
  name: string;
  shortDescription: string;
  longDescription?: string;
  price: number;
  imageUrl: string;
  videoUrl?: string;
  ingredients?: string[];
  allergens?: string[];
  allergenIds?: number[];
  nutrition?: ProductNutrition;
  isActive?: boolean;
  weight?: string;
  badges: {
    vegetarian?: boolean;
    vegan?: boolean;
    glutenFree?: boolean;
    spicyLevel?: 0 | 1 | 2 | 3;
  };
  relatedProductIds?: string[];
}

export interface Settings {
  announcement?: string;
  adPopupActive?: boolean;
  adPopupImageUrl?: string;
  adPopupLink?: string;
}
