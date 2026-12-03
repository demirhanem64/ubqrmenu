import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Product } from '../types';
import { getProductById } from '../services/dataService';
import { motion } from 'framer-motion';
import { ArrowLeft, AlertTriangle, Utensils, CupSoda } from 'lucide-react';
import { ALLERGEN_MAP, AllergenIcon, getProductAllergenIds } from '../constants/allergens';
import {
  NutrientIcon,
  getDrinkNutrientItems,
  getFoodNutrientItems,
  type NutrientItemDisplay,
} from '../constants/nutrition';
import AllergenGuideModal from '../components/AllergenGuideModal';
import './ProductDetail.css';

const renderDetailNutritionGrid = (items: NutrientItemDisplay[]) => (
  <div className="detail-nutrition-grid">
    {items.map((item) => (
      <div key={item.meta.key} className="detail-nutrition-card">
        <div
          className="detail-nutrition-icon"
          style={{ color: item.meta.color, backgroundColor: item.meta.bgColor }}
        >
          <NutrientIcon type={item.meta.key} size={18} />
        </div>
        <div className="detail-nutrition-meta">
          <span className="detail-nutrition-label">{item.meta.label}</span>
          <strong className="detail-nutrition-value">{item.value}</strong>
        </div>
      </div>
    ))}
  </div>
);

const ProductDetail: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [showAllergenGuide, setShowAllergenGuide] = useState(false);

  useEffect(() => {
    if (!productId) return;
    const fetchProduct = async () => {
      const p = await getProductById(productId);
      if (p) setProduct(p);
    };
    fetchProduct();
  }, [productId]);

  if (!product) return null;

  const allergenIds = getProductAllergenIds(product);
  const foodNutrients = getFoodNutrientItems(product.nutrition);
  const drinkNutrients = getDrinkNutrientItems(product.nutrition);
  const hasAnyNutrition = foodNutrients.length > 0 || drinkNutrients.length > 0;
  const hasBothNutrition = foodNutrients.length > 0 && drinkNutrients.length > 0;

  return (
    <div className="product-detail">
      <button className="btn-icon back-button" onClick={() => navigate(-1)}>
        <ArrowLeft size={20} />
      </button>

      <AllergenGuideModal
        isOpen={showAllergenGuide}
        onClose={() => setShowAllergenGuide(false)}
        highlightIds={allergenIds}
      />

      <motion.div 
        className="product-detail-hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {product.videoUrl ? (
          <video src={product.videoUrl} autoPlay loop muted playsInline className="hero-media" />
        ) : (
          <img src={product.imageUrl} alt={product.name} className="hero-media" />
        )}
        <div className="hero-overlay"></div>
      </motion.div>

      <motion.div 
        className="container product-detail-content bg-surface"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: -30, opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="detail-header">
          <h1 className="detail-title">{product.name}</h1>
          <span className="detail-price text-primary">₺{product.price}</span>
        </div>

        {product.weight && (
          <p className="detail-weight text-muted">{product.weight}</p>
        )}

        <div className="product-badges detail-badges">
          {product.badges?.vegan && <span className="badge badge-vegan" title="Vegan">Vegan</span>}
          {product.badges?.vegetarian && !product.badges.vegan && <span className="badge badge-veg" title="Vejetaryen">Vejetaryen</span>}
          {product.badges?.glutenFree && <span className="badge badge-gf" title="Glutensiz">Glutensiz</span>}
        </div>

        {(product.longDescription || product.shortDescription) && (
          <p className="detail-desc">{product.longDescription || product.shortDescription}</p>
        )}

        {hasAnyNutrition && (
          <div className="detail-section detail-nutrition-section">
            <h3 className="detail-section-title">Besin Değerleri</h3>

            {foodNutrients.length > 0 && (
              <div className="detail-nutrition-block">
                {hasBothNutrition && (
                  <div className="detail-nutrition-subtitle">
                    <Utensils size={14} />
                    <span>Yiyecek</span>
                  </div>
                )}
                {renderDetailNutritionGrid(foodNutrients)}
              </div>
            )}

            {drinkNutrients.length > 0 && (
              <div className="detail-nutrition-block">
                {hasBothNutrition && (
                  <div className="detail-nutrition-subtitle">
                    <CupSoda size={14} />
                    <span>İçecek</span>
                  </div>
                )}
                {renderDetailNutritionGrid(drinkNutrients)}
              </div>
            )}
          </div>
        )}

        {product.ingredients && product.ingredients.length > 0 && (
          <div className="detail-section">
            <h3>İçindekiler</h3>
            <p className="text-muted">{product.ingredients.join(', ')}</p>
          </div>
        )}

        {(allergenIds.length > 0 || (product.allergens && product.allergens.length > 0)) && (
          <div className="detail-section detail-allergen-box">
            <div className="detail-allergen-header">
              <h3 className="detail-allergen-title">
                <AlertTriangle size={18} />
                <span>Alerjen Uyarısı</span>
              </h3>
              <button
                type="button"
                className="detail-allergen-guide-link"
                onClick={() => setShowAllergenGuide(true)}
              >
                14 Alerjen Rehberi
              </button>
            </div>

            {allergenIds.length > 0 ? (
              <div className="detail-allergen-list">
                {allergenIds.map((id) => {
                  const def = ALLERGEN_MAP[id];
                  if (!def) return null;
                  return (
                    <div key={id} className="detail-allergen-row">
                      <span className="detail-allergen-num">{def.id}</span>
                      <span
                        className="detail-allergen-icon"
                        style={{ color: def.color, backgroundColor: def.bgColor }}
                      >
                        <AllergenIcon id={def.id} size={18} />
                      </span>
                      <div className="detail-allergen-text">
                        <strong>{def.shortName}</strong>
                        <span>{def.name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted">{product.allergens?.join(', ')}</p>
            )}

            <p className="detail-allergen-disclaimer">
              Gıda alerjiniz varsa sipariş vermeden önce bilgi isteyiniz.
            </p>
          </div>
        )}
        
        <div className="detail-actions">
          <button className="btn btn-primary" onClick={() => navigate(-1)} style={{ width: '100%' }}>
            Menüye Dön
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductDetail;
