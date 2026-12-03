import React from 'react';
import { motion } from 'framer-motion';
import type { Product } from '../types';
import { ALLERGEN_MAP, AllergenIcon, getProductAllergenIds } from '../constants/allergens';
import {
  NutrientIcon,
  getDrinkNutrientItems,
  getFoodNutrientItems,
  type NutrientItemDisplay,
} from '../constants/nutrition';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  onClick: (id: string) => void;
  onAllergenClick?: (ids: number[]) => void;
}

const renderCompactNutritionRow = (items: NutrientItemDisplay[], groupLabel?: string) => (
  <div className="card-nutrition-group">
    {groupLabel && <span className="card-nutrition-group-tag">{groupLabel}</span>}
    <div className="card-nutrition-list">
      {items.map((item) => (
        <span
          key={item.meta.key}
          className="card-nutrition-chip"
          style={{ color: item.meta.color, backgroundColor: item.meta.bgColor }}
          title={`${item.meta.label}: ${item.value}`}
        >
          <NutrientIcon type={item.meta.key} size={10} />
          <span className="card-nutrition-val">
            {item.meta.key === 'calories' || item.meta.key === 'energy'
              ? item.value
              : item.compactValue}
          </span>
        </span>
      ))}
    </div>
  </div>
);

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, onAllergenClick }) => {
  const allergenIds = getProductAllergenIds(product);
  const foodNutrients = getFoodNutrientItems(product.nutrition);
  const drinkNutrients = getDrinkNutrientItems(product.nutrition);
  const hasBothNutrition = foodNutrients.length > 0 && drinkNutrients.length > 0;

  return (
    <motion.div
      className="product-card bg-surface"
      onClick={() => onClick(product.id)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="product-card-image">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
      </div>
      <div className="product-card-info">
        <h3 className="product-name">{product.name}</h3>
        {product.shortDescription && (
          <p className="product-desc text-muted">{product.shortDescription}</p>
        )}

        {(foodNutrients.length > 0 || drinkNutrients.length > 0) && (
          <div className="card-nutrition-wrap">
            {foodNutrients.length > 0 &&
              renderCompactNutritionRow(foodNutrients, hasBothNutrition ? 'Yiyecek' : undefined)}
            {drinkNutrients.length > 0 &&
              renderCompactNutritionRow(drinkNutrients, hasBothNutrition ? 'İçecek' : undefined)}
          </div>
        )}

        {allergenIds.length > 0 && (
          <div
            className="card-allergen-list"
            onClick={(e) => {
              if (onAllergenClick) {
                e.stopPropagation();
                onAllergenClick(allergenIds);
              }
            }}
          >
            {allergenIds.map((id) => {
              const def = ALLERGEN_MAP[id];
              return (
                <span
                  key={id}
                  className="card-allergen-pill"
                  title={def ? `${def.id} - ${def.name}` : `Alerjen ${id}`}
                >
                  <AllergenIcon id={id} size={10} />
                  <span>{id}</span>
                </span>
              );
            })}
          </div>
        )}

        <div className="product-footer">
          <span className="product-price text-primary">₺{product.price}</span>
          <div className="product-badges">
            {product.badges?.vegan && <span className="badge badge-vegan" title="Vegan">V</span>}
            {product.badges?.vegetarian && !product.badges.vegan && (
              <span className="badge badge-veg" title="Vejetaryen">VG</span>
            )}
            {product.badges?.glutenFree && (
              <span className="badge badge-gf" title="Glutensiz">GF</span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
