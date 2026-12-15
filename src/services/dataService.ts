import type { Business, Category, Product, Settings } from '../types';
import businessesData from '../data/businesses.json';
import categoriesData from '../data/categories.json';
import productsData from '../data/products.json';
import settingsData from '../data/settings.json';

// Simulate API delay if needed, but since we are completely static and want to be fast, 
// we will just return immediately. This abstraction helps if we move to an API later.

export const getSettings = async (): Promise<Settings> => {
  return settingsData as Settings;
};

export const getBusinesses = async (): Promise<Business[]> => {
  return (businessesData as Business[]).sort((a, b) => (a.order || 99) - (b.order || 99));
};

export const getBusinessById = async (id: string): Promise<Business | undefined> => {
  return (businessesData as Business[]).find(b => b.id === id);
};

export const getBusinessBySlug = async (slug: string): Promise<Business | undefined> => {
  return (businessesData as Business[]).find(b => b.slug === slug || b.id === slug);
};

export const getCategoriesByBusiness = async (businessId: string): Promise<Category[]> => {
  return (categoriesData as Category[])
    .filter(c => c.businessId === businessId)
    .sort((a, b) => a.order - b.order);
};

export const getProductsByCategory = async (categoryId: string): Promise<Product[]> => {
  return (productsData as Product[]).filter(p => p.categoryId === categoryId && p.isActive !== false);
};

export const getProductById = async (productId: string): Promise<Product | undefined> => {
  return (productsData as Product[]).find(p => p.id === productId && p.isActive !== false);
};

export const saveDataLocally = async (type: 'businesses' | 'categories' | 'products' | 'settings', data: any) => {
  if (import.meta.env.PROD) {
    console.warn("Saving data is only available in local development mode.");
    return false;
  }
  
  try {
    const response = await fetch(`/api/save/${type}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data, null, 2), // Pretty print JSON
    });
    return response.ok;
  } catch (error) {
    console.error(`Error saving ${type}:`, error);
    return false;
  }
};
