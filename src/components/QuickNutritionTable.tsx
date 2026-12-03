import React, { useState } from 'react';
import type { Category, DrinkNutrition, FoodNutrition, Product, ProductNutrition } from '../types';
import { ALLERGENS, AllergenIcon, getProductAllergenIds } from '../constants/allergens';
import {
  DRINK_NUTRIENTS,
  FOOD_NUTRIENTS,
  NutrientIcon,
  cleanNutrition,
  guessDefaultNutritionTypes,
} from '../constants/nutrition';

interface QuickNutritionTableProps {
  categories: Category[];
  allProducts: Product[];
  onSaveSingle: (updatedProduct: Product) => Promise<boolean>;
  onSyncAllergenNutritionAll: (sourceProduct: Product) => Promise<number>;
  onSaveBatch: (updatedMap: Record<string, Product>) => Promise<boolean>;
  onEditProduct: (product: Product) => void;
  onAddProduct: (categoryId: string) => void;
  onEditCategory: (category: Category) => void;
}

const getInitialNutrition = (product: Product, categoryName: string): ProductNutrition => {
  if (product.nutrition && (product.nutrition.isFood || product.nutrition.isDrink)) {
    return {
      isFood: !!product.nutrition.isFood,
      isDrink: !!product.nutrition.isDrink,
      food: { ...(product.nutrition.food || {}) },
      drink: { ...(product.nutrition.drink || {}) },
    };
  }
  const guessed = guessDefaultNutritionTypes(categoryName);
  return {
    isFood: guessed.isFood,
    isDrink: guessed.isDrink,
    food: {},
    drink: {},
  };
};

const QuickNutritionTable: React.FC<QuickNutritionTableProps> = ({
  categories,
  allProducts,
  onSaveSingle,
  onSyncAllergenNutritionAll,
  onSaveBatch,
  onEditProduct,
  onAddProduct,
  onEditCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showLegend, setShowLegend] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, Product>>({});
  const [rowStatus, setRowStatus] = useState<Record<string, string>>({});
  const [isBulkSaving, setIsBulkSaving] = useState(false);

  const getWorkingProduct = (product: Product, categoryName: string): Product => {
    if (drafts[product.id]) return drafts[product.id];
    return {
      ...product,
      allergenIds: getProductAllergenIds(product),
      nutrition: getInitialNutrition(product, categoryName),
    };
  };

  const updateDraft = (product: Product, categoryName: string, updater: (cur: Product) => Product) => {
    setDrafts((prev) => {
      const current = prev[product.id] || {
        ...product,
        allergenIds: getProductAllergenIds(product),
        nutrition: getInitialNutrition(product, categoryName),
      };
      return {
        ...prev,
        [product.id]: updater(current),
      };
    });
  };

  const prepareForSave = (draft: Product): Product => {
    const cleanedNut = cleanNutrition(draft.nutrition);
    const cleanedAllergens = (draft.allergenIds || []).filter((id) => id >= 1 && id <= 14).sort((a, b) => a - b);
    const out: Product = {
      ...draft,
      allergenIds: cleanedAllergens,
    };
    if (cleanedNut) {
      out.nutrition = cleanedNut;
    } else {
      delete out.nutrition;
    }
    // Clear legacy text allergens when structured IDs are managed
    if (out.allergens && out.allergens.length > 0) {
      delete out.allergens;
    }
    return out;
  };

  const flashStatus = (productId: string, msg: string) => {
    setRowStatus((prev) => ({ ...prev, [productId]: msg }));
    setTimeout(() => {
      setRowStatus((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
    }, 2400);
  };

  const handleRowSave = async (product: Product, categoryName: string) => {
    const working = prepareForSave(getWorkingProduct(product, categoryName));
    const ok = await onSaveSingle(working);
    if (ok) {
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
      flashStatus(product.id, '✓ Kaydedildi');
    } else {
      alert('Kaydedilirken hata oluştu.');
    }
  };

  const handleRowSyncAll = async (product: Product, categoryName: string) => {
    const working = prepareForSave(getWorkingProduct(product, categoryName));
    const count = await onSyncAllergenNutritionAll(working);
    if (count > 0) {
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      });
      flashStatus(product.id, `✓ ${count} tesiste eşitlendi`);
    } else {
      alert('Eşitleme sırasında hata oluştu.');
    }
  };

  const handleSaveAllDrafts = async () => {
    const ids = Object.keys(drafts);
    if (ids.length === 0) return;
    setIsBulkSaving(true);
    const prepared: Record<string, Product> = {};
    for (const id of ids) {
      prepared[id] = prepareForSave(drafts[id]);
    }
    const ok = await onSaveBatch(prepared);
    if (ok) {
      setDrafts({});
      ids.forEach((id) => flashStatus(id, '✓ Kaydedildi'));
    } else {
      alert('Toplu kaydetme sırasında hata oluştu.');
    }
    setIsBulkSaving(false);
  };

  const dirtyCount = Object.keys(drafts).length;
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  return (
    <div>
      {/* Üst Arama, Toplu Kayıt ve Alerjen Numara Rehberi */}
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '12px 14px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid #e9ecef',
          position: 'sticky',
          top: '8px',
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Ürün ara (örn: Hamburger, Çay, Tost)..."
            style={{
              flex: '1 1 240px',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #ced4da',
              fontSize: '0.88rem',
            }}
          />

          <button
            type="button"
            className="btn"
            onClick={() => setShowLegend((v) => !v)}
            style={{
              background: showLegend ? '#fef2f2' : '#f1f3f5',
              color: showLegend ? '#b91c1c' : '#333',
              border: showLegend ? '1px solid #fecaca' : '1px solid #dee2e6',
              padding: '7px 12px',
              fontSize: '0.82rem',
              borderRadius: '8px',
            }}
          >
            ⚠️ 1–14 Alerjen Anahtarı {showLegend ? '▲' : '▼'}
          </button>

          {dirtyCount > 0 && (
            <button
              type="button"
              className="btn"
              disabled={isBulkSaving}
              onClick={handleSaveAllDrafts}
              style={{
                background: '#28a745',
                color: '#fff',
                padding: '8px 16px',
                fontSize: '0.86rem',
                fontWeight: 700,
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(40,167,69,0.3)',
              }}
            >
              {isBulkSaving ? 'Kaydediliyor...' : `💾 Değişen Tüm Satırları Kaydet (${dirtyCount})`}
            </button>
          )}
        </div>

        {showLegend && (
          <div
            style={{
              marginTop: '10px',
              paddingTop: '10px',
              borderTop: '1px solid #f1f3f5',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
            }}
          >
            {ALLERGENS.map((a) => (
              <span
                key={a.id}
                title={a.name}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 7px',
                  borderRadius: '6px',
                  fontSize: '0.73rem',
                  background: a.bgColor,
                  color: a.color,
                  fontWeight: 600,
                  border: '1px solid rgba(0,0,0,0.06)',
                }}
              >
                <strong style={{ color: '#dc2626' }}>{a.id}</strong>
                <AllergenIcon id={a.id} size={12} />
                <span>{a.shortName}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Kategori Bazlı Hızlı Tablo Satırları */}
      {categories.map((c) => {
        const catProducts = allProducts.filter((p) => {
          if (p.categoryId !== c.id) return false;
          if (!normalizedQuery) return true;
          return p.name.toLocaleLowerCase('tr-TR').includes(normalizedQuery);
        });

        if (normalizedQuery && catProducts.length === 0) return null;

        return (
          <div
            key={c.id}
            style={{
              marginBottom: '20px',
              padding: '14px',
              background: '#f9f9f9',
              borderRadius: '12px',
              border: '1px solid #e9ecef',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #ddd',
                paddingBottom: '8px',
                marginBottom: '12px',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {c.imageUrl && (
                  <img
                    src={c.imageUrl}
                    alt={c.name}
                    style={{ width: '34px', height: '34px', borderRadius: '8px', objectFit: 'cover' }}
                  />
                )}
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{c.name}</h2>
                <button
                  type="button"
                  className="btn"
                  onClick={() => onEditCategory(c)}
                  style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'var(--color-primary)', color: '#fff' }}
                >
                  Kategoriyi Düzenle
                </button>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => onAddProduct(c.id)}
                style={{ padding: '5px 12px', fontSize: '0.8rem', background: '#333', color: '#fff' }}
              >
                + Bu Kategoriye Yeni Ürün Ekle
              </button>
            </div>

            {catProducts.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: '#888' }}>Bu kategoride henüz ürün yok.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {catProducts.map((p) => {
                  const working = getWorkingProduct(p, c.name);
                  const isDirty = Boolean(drafts[p.id]);
                  const status = rowStatus[p.id];
                  const nut = working.nutrition || getInitialNutrition(p, c.name);
                  const selectedAllergens = working.allergenIds || [];

                  return (
                    <div
                      key={p.id}
                      style={{
                        background: '#fff',
                        borderRadius: '10px',
                        padding: '10px 12px',
                        border: status
                          ? '2px solid #28a745'
                          : isDirty
                            ? '2px solid var(--color-primary)'
                            : '1px solid #e5e7eb',
                        display: 'grid',
                        gridTemplateColumns: 'minmax(185px, 1.1fr) minmax(350px, 2.2fr) minmax(290px, 1.5fr) 128px',
                        gap: '12px',
                        alignItems: 'center',
                      }}
                    >
                      {/* 1. Ürün Adı, Foto & Fiyat */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          loading="lazy"
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            flexShrink: 0,
                            background: '#eee',
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: '0.88rem',
                              lineHeight: 1.2,
                              marginBottom: '4px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={p.name}
                          >
                            {p.name}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                background: '#f8f9fa',
                                border: '1px solid #ced4da',
                                borderRadius: '6px',
                                padding: '2px 6px',
                                width: '82px',
                              }}
                            >
                              <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '0.82rem', marginRight: '2px' }}>₺</span>
                              <input
                                type="number"
                                value={working.price}
                                onChange={(e) =>
                                  updateDraft(p, c.name, (cur) => ({ ...cur, price: Number(e.target.value) }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleRowSave(p, c.name);
                                }}
                                style={{
                                  width: '100%',
                                  border: 'none',
                                  background: 'transparent',
                                  fontWeight: 700,
                                  fontSize: '0.82rem',
                                  outline: 'none',
                                }}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => onEditProduct(p)}
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                padding: '3px 8px',
                                borderRadius: '6px',
                                background: '#f1f3f5',
                                color: '#333',
                                border: '1px solid #dee2e6',
                              }}
                            >
                              Detay
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 2. Besin Değerleri (Gıda ve İçecek bağımsız/birlikte seçilebilir) */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft(p, c.name, (cur) => ({
                                ...cur,
                                nutrition: {
                                  ...(cur.nutrition || nut),
                                  isFood: !(cur.nutrition || nut).isFood,
                                },
                              }))
                            }
                            style={{
                              padding: '3px 9px',
                              borderRadius: '6px',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              background: nut.isFood ? '#fff7ed' : '#f1f3f5',
                              color: nut.isFood ? '#c2410c' : '#666',
                              border: nut.isFood ? '1.5px solid #fb923c' : '1px solid #dee2e6',
                            }}
                          >
                            {nut.isFood ? '✓ ' : ''}🍽️ Gıda
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateDraft(p, c.name, (cur) => ({
                                ...cur,
                                nutrition: {
                                  ...(cur.nutrition || nut),
                                  isDrink: !(cur.nutrition || nut).isDrink,
                                },
                              }))
                            }
                            style={{
                              padding: '3px 9px',
                              borderRadius: '6px',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              background: nut.isDrink ? '#eff6ff' : '#f1f3f5',
                              color: nut.isDrink ? '#1d4ed8' : '#666',
                              border: nut.isDrink ? '1.5px solid #60a5fa' : '1px solid #dee2e6',
                            }}
                          >
                            {nut.isDrink ? '✓ ' : ''}🥤 İçecek
                          </button>
                          <span style={{ fontSize: '0.7rem', color: '#888' }}>
                            (İkisi birden seçilebilir)
                          </span>
                        </div>

                        {nut.isFood && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                            {nut.isDrink && (
                              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#c2410c', minWidth: '38px' }}>
                                GIDA:
                              </span>
                            )}
                            {FOOD_NUTRIENTS.map((m) => (
                              <label
                                key={`food-${m.key}`}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '2px',
                                  flex: '1 1 70px',
                                  maxWidth: '96px',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px',
                                    fontSize: '0.68rem',
                                    fontWeight: 600,
                                    color: m.color,
                                  }}
                                >
                                  <NutrientIcon type={m.key} size={11} />
                                  {m.label}
                                </span>
                                <input
                                  type="text"
                                  placeholder={m.unit}
                                  value={(nut.food?.[m.key as keyof FoodNutrition] as string) || ''}
                                  onChange={(e) =>
                                    updateDraft(p, c.name, (cur) => ({
                                      ...cur,
                                      nutrition: {
                                        ...(cur.nutrition || nut),
                                        isFood: true,
                                        food: {
                                          ...((cur.nutrition || nut).food || {}),
                                          [m.key]: e.target.value,
                                        },
                                      },
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRowSave(p, c.name);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '4px 6px',
                                    borderRadius: '6px',
                                    border: '1px solid #d1d5db',
                                    fontSize: '0.78rem',
                                    background: '#fff',
                                  }}
                                />
                              </label>
                            ))}
                          </div>
                        )}

                        {nut.isDrink && (
                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                            {nut.isFood && (
                              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#1d4ed8', minWidth: '38px' }}>
                                İÇECEK:
                              </span>
                            )}
                            {DRINK_NUTRIENTS.map((m) => (
                              <label
                                key={`drink-${m.key}`}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '2px',
                                  flex: '1 1 58px',
                                  maxWidth: '82px',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px',
                                    fontSize: '0.68rem',
                                    fontWeight: 600,
                                    color: m.color,
                                  }}
                                >
                                  <NutrientIcon type={m.key} size={11} />
                                  {m.label}
                                </span>
                                <input
                                  type="text"
                                  placeholder={m.unit}
                                  value={(nut.drink?.[m.key as keyof DrinkNutrition] as string) || ''}
                                  onChange={(e) =>
                                    updateDraft(p, c.name, (cur) => ({
                                      ...cur,
                                      nutrition: {
                                        ...(cur.nutrition || nut),
                                        isDrink: true,
                                        drink: {
                                          ...((cur.nutrition || nut).drink || {}),
                                          [m.key]: e.target.value,
                                        },
                                      },
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRowSave(p, c.name);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '4px 6px',
                                    borderRadius: '6px',
                                    border: '1px solid #d1d5db',
                                    fontSize: '0.78rem',
                                    background: '#fff',
                                  }}
                                />
                              </label>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 3. Alerjen Numaraları 1–14 */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '4px' }}>
                        {ALLERGENS.map((a) => {
                          const active = selectedAllergens.includes(a.id);
                          return (
                            <button
                              key={a.id}
                              type="button"
                              title={`${a.id} - ${a.name}`}
                              onClick={() =>
                                updateDraft(p, c.name, (cur) => {
                                  const prevIds = cur.allergenIds || [];
                                  const nextIds = prevIds.includes(a.id)
                                    ? prevIds.filter((id) => id !== a.id)
                                    : [...prevIds, a.id].sort((x, y) => x - y);
                                  return { ...cur, allergenIds: nextIds };
                                })
                              }
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '2px',
                                padding: '4px 2px',
                                borderRadius: '6px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                background: active ? '#dc2626' : '#f3f4f6',
                                color: active ? '#fff' : '#4b5563',
                                border: active ? '1px solid #b91c1c' : '1px solid #e5e7eb',
                                transition: 'all 0.12s ease',
                              }}
                            >
                              <AllergenIcon id={a.id} size={11} />
                              <span>{a.id}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* 4. Satır Kaydet & Tüm Tesislerde Eşitle */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <button
                          type="button"
                          onClick={() => handleRowSave(p, c.name)}
                          style={{
                            width: '100%',
                            padding: '6px 8px',
                            borderRadius: '7px',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            background: isDirty ? '#28a745' : '#e9ecef',
                            color: isDirty ? '#fff' : '#495057',
                          }}
                          title="Bu ürünün fiyat, alerjen ve besin bilgilerini kaydet"
                        >
                          ✓ Kaydet
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRowSyncAll(p, c.name)}
                          style={{
                            width: '100%',
                            padding: '5px 8px',
                            borderRadius: '7px',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            background: '#0ea5e9',
                            color: '#fff',
                          }}
                          title="Aynı isimli ürünlere SADECE alerjen ve besin değerlerini tüm tesislerde uygular (fiyat ve görsele dokunmaz)"
                        >
                          🌍 Tesislere Eşitle
                        </button>

                        {status && (
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#28a745', textAlign: 'center' }}>
                            {status}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default QuickNutritionTable;
