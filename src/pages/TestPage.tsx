import React, { useEffect, useState } from 'react';
import type { Business, Product, Category, Settings } from '../types';
import { getBusinesses, saveDataLocally } from '../services/dataService';
import BusinessCard from '../components/BusinessCard';
import QuickNutritionTable from '../components/QuickNutritionTable';
import AllProductsPriceTable, { type BulkPriceUpdates } from '../components/AllProductsPriceTable';
import { ALLERGENS, AllergenIcon, getProductAllergenIds } from '../constants/allergens';
import {
  NUTRIENTS,
  NutrientIcon,
  cleanNutrition,
  extractUnifiedNutrition,
  getNutrientItems,
} from '../constants/nutrition';

const generateId = () => Math.random().toString(36).substr(2, 9);

const TestPage: React.FC = () => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [editingSettings, setEditingSettings] = useState<Settings | null>(null);
  
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [adminViewMode, setAdminViewMode] = useState<'cards' | 'nutrition' | 'allPrices'>('cards');
  const [showAllProductsPrice, setShowAllProductsPrice] = useState(false);
  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});
  const [quickSaveStatus, setQuickSaveStatus] = useState<Record<string, string>>({});
  
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showCopyPanel, setShowCopyPanel] = useState(false);
  const [copyTargetBusinessId, setCopyTargetBusinessId] = useState('');
  const [copyTargetCategoryId, setCopyTargetCategoryId] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    const b = await getBusinesses();
    setBusinesses(b);
    
    const c = (await import('../data/categories.json?raw')).default;
    setAllCategories(JSON.parse(c));
    
    const p = (await import('../data/products.json?raw')).default;
    setAllProducts(JSON.parse(p));
    
    const s = (await import('../data/settings.json?raw')).default;
    setSettings(JSON.parse(s));
  };

  const handleBusinessChange = (field: keyof Business, value: any) => {
    if (!editingBusiness) return;
    setEditingBusiness({ ...editingBusiness, [field]: value });
  };

  const handleSaveBusiness = async () => {
    if (!editingBusiness) return;
    setIsSaving(true);
    setSaveMessage('');
    
    let updatedBusinesses;
    if (businesses.find(b => b.id === editingBusiness.id)) {
      updatedBusinesses = businesses.map(b => b.id === editingBusiness.id ? editingBusiness : b);
    } else {
      updatedBusinesses = [...businesses, editingBusiness];
    }

    const success = await saveDataLocally('businesses', updatedBusinesses);
    if (success) {
      setSaveMessage('✅ İşletme bilgisi kaydedildi!');
      setBusinesses(updatedBusinesses);
      setTimeout(() => { setEditingBusiness(null); setSaveMessage(''); }, 1500);
    } else {
      setSaveMessage('❌ Kaydedilirken hata oluştu.');
    }
    setIsSaving(false);
  };

  const handleCategoryChange = (field: keyof Category, value: any) => {
    if (!editingCategory) return;
    setEditingCategory({ ...editingCategory, [field]: value });
  };

  const handleSaveCategory = async () => {
    if (!editingCategory) return;
    setIsSaving(true);
    setSaveMessage('');
    
    let updatedCategories;
    if (allCategories.find(c => c.id === editingCategory.id)) {
      updatedCategories = allCategories.map(c => c.id === editingCategory.id ? editingCategory : c);
    } else {
      updatedCategories = [...allCategories, editingCategory];
    }

    const success = await saveDataLocally('categories', updatedCategories);
    if (success) {
      setSaveMessage('✅ Kategori kaydedildi!');
      setAllCategories(updatedCategories);
      setTimeout(() => { setEditingCategory(null); setSaveMessage(''); }, 1500);
    } else {
      setSaveMessage('❌ Kaydedilirken hata oluştu.');
    }
    setIsSaving(false);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct({
      ...product,
      allergenIds: getProductAllergenIds(product),
      nutrition: { ...extractUnifiedNutrition(product.nutrition) },
    });
    setSaveMessage('');
    setShowCopyPanel(false);
    setCopyMessage('');
  };

  const normalizeProductForSave = (prod: Product): Product => {
    const cleanedNut = cleanNutrition(prod.nutrition);
    const cleanedAllergens = (prod.allergenIds || []).filter((id) => id >= 1 && id <= 14).sort((a, b) => a - b);
    const out: Product = {
      ...prod,
      allergenIds: cleanedAllergens,
    };
    if (cleanedNut) {
      out.nutrition = cleanedNut;
    } else {
      delete out.nutrition;
    }
    if (out.allergens && out.allergens.length > 0) {
      delete out.allergens;
    }
    if (out.isActive !== false) {
      delete out.isActive;
    }
    return out;
  };

  const handleProductChange = (field: keyof Product, value: any) => {
    if (!editingProduct) return;
    setEditingProduct({ ...editingProduct, [field]: value });
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    setIsSaving(true);
    setSaveMessage('');

    const normalized = normalizeProductForSave(editingProduct);
    
    let updatedAllProducts;
    if (allProducts.find(p => p.id === normalized.id)) {
      updatedAllProducts = allProducts.map(p => p.id === normalized.id ? normalized : p);
    } else {
      updatedAllProducts = [...allProducts, normalized];
    }

    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setSaveMessage('✅ Ürün bilgisi kaydedildi!');
      setAllProducts(updatedAllProducts);
      setQuickPrices(prev => { const c = { ...prev }; delete c[normalized.id]; return c; });
      setTimeout(() => { setEditingProduct(null); setSaveMessage(''); }, 1500);
    } else {
      setSaveMessage('❌ Kaydedilirken hata oluştu.');
    }
    setIsSaving(false);
  };

  
  const handleSaveSettings = async () => {
    if (!editingSettings) return;
    setIsSaving(true);
    setSaveMessage('');
    const success = await saveDataLocally('settings', editingSettings);
    if (success) {
      setSaveMessage('✅ Ayarlar kaydedildi!');
      setSettings(editingSettings);
      setTimeout(() => { setEditingSettings(null); setSaveMessage(''); }, 1500);
    } else {
      setSaveMessage('❌ Kaydedilirken hata oluştu.');
    }
    setIsSaving(false);
  };

  const handleDeleteBusiness = async () => {
    if (!editingBusiness) return;
    if (window.confirm("Bu işletmeyi silmek istediğinize emin misiniz?")) {
      const updated = businesses.filter(b => b.id !== editingBusiness.id);
      await saveDataLocally('businesses', updated);
      setBusinesses(updated);
      setEditingBusiness(null);
    }
  };

  const handleDeleteCategory = async () => {
    if (!editingCategory) return;
    if (window.confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) {
      const updated = allCategories.filter(c => c.id !== editingCategory.id);
      await saveDataLocally('categories', updated);
      setAllCategories(updated);
      setEditingCategory(null);
    }
  };

  const handleDeleteProduct = async () => {
    if (!editingProduct) return;
    if (window.confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
      const updated = allProducts.filter(p => p.id !== editingProduct.id);
      await saveDataLocally('products', updated);
      setAllProducts(updated);
      setEditingProduct(null);
    }
  };

  const handleApplyToAll = async () => {
    if (!editingProduct) return;
    setIsSaving(true);
    setSaveMessage('');

    const normalized = normalizeProductForSave(editingProduct);
    const originalProduct = allProducts.find(p => p.id === normalized.id);
    const searchName = originalProduct ? originalProduct.name.trim().toLocaleLowerCase('tr-TR') : normalized.name.trim().toLocaleLowerCase('tr-TR');
    
    let updatedAllProducts = allProducts.map(p => {
      if (p.id === normalized.id) {
        return normalized; // Orijinal ürünü her halükarda tam güncelleyelim
      }
      if (p.name.trim().toLocaleLowerCase('tr-TR') === searchName) {
        const synced: Product = { 
          ...p, 
          name: normalized.name,
          price: normalized.price, 
          imageUrl: normalized.imageUrl, 
          shortDescription: normalized.shortDescription,
          longDescription: normalized.longDescription,
          allergenIds: normalized.allergenIds,
          ingredients: normalized.ingredients,
          badges: normalized.badges
        };
        if (normalized.nutrition) {
          synced.nutrition = normalized.nutrition;
        } else {
          delete synced.nutrition;
        }
        delete synced.allergens;
        return synced;
      }
      return p;
    });

    if (!originalProduct && !allProducts.find(p => p.id === normalized.id)) {
      updatedAllProducts = [...updatedAllProducts, normalized];
    }

    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setSaveMessage('✅ Tüm işletmelerde güncellendi!');
      setAllProducts(updatedAllProducts);
      setQuickPrices({});
      setTimeout(() => { setEditingProduct(null); setSaveMessage(''); }, 1500);
    } else {
      setSaveMessage('❌ Kaydedilirken hata oluştu.');
    }
    setIsSaving(false);
  };

  const handleSaveSingleProduct = async (updatedProduct: Product): Promise<boolean> => {
    const updatedAllProducts = allProducts.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setAllProducts(updatedAllProducts);
      setQuickPrices((prev) => {
        const copy = { ...prev };
        delete copy[updatedProduct.id];
        return copy;
      });
    }
    return success;
  };

  const handleSyncAllergenNutritionAll = async (sourceProduct: Product): Promise<number> => {
    const searchName = sourceProduct.name.trim().toLocaleLowerCase('tr-TR');
    let matchCount = 0;

    const updatedAllProducts = allProducts.map((p) => {
      if (p.id === sourceProduct.id) {
        matchCount++;
        return sourceProduct;
      }
      if (p.name.trim().toLocaleLowerCase('tr-TR') === searchName) {
        matchCount++;
        const next: Product = {
          ...p,
          allergenIds: sourceProduct.allergenIds ? [...sourceProduct.allergenIds] : [],
        };
        if (sourceProduct.nutrition) {
          next.nutrition = sourceProduct.nutrition;
        } else {
          delete next.nutrition;
        }
        delete next.allergens;
        return next;
      }
      return p;
    });

    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setAllProducts(updatedAllProducts);
      return matchCount;
    }
    return 0;
  };

  const handleSaveBatchProducts = async (updatedMap: Record<string, Product>): Promise<boolean> => {
    const updatedAllProducts = allProducts.map((p) => updatedMap[p.id] || p);
    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setAllProducts(updatedAllProducts);
      setQuickPrices({});
    }
    return success;
  };

  const handleSaveBulkPricesByName = async (
    updates: BulkPriceUpdates
  ): Promise<boolean> => {
    const updatedAllProducts = allProducts.map((p) => {
      if (updates.byId && updates.byId[p.id] !== undefined) {
        return { ...p, price: updates.byId[p.id] };
      }
      const key = p.name.trim().toLocaleLowerCase('tr-TR');
      if (updates.byName && updates.byName[key] !== undefined) {
        return { ...p, price: updates.byName[key] };
      }
      return p;
    });
    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setAllProducts(updatedAllProducts);
      setQuickPrices({});
    }
    return success;
  };

  const handleModalSyncAllergenNutrition = async () => {
    if (!editingProduct) return;
    setIsSaving(true);
    setSaveMessage('');
    const normalized = normalizeProductForSave(editingProduct);
    const exists = allProducts.some((p) => p.id === normalized.id);
    if (!exists) {
      const updated = [...allProducts, normalized];
      const ok = await saveDataLocally('products', updated);
      if (ok) {
        setAllProducts(updated);
        setSaveMessage('✅ Kaydedildi!');
        setTimeout(() => { setEditingProduct(null); setSaveMessage(''); }, 1500);
      } else {
        setSaveMessage('❌ Kaydedilirken hata oluştu.');
      }
      setIsSaving(false);
      return;
    }
    const count = await handleSyncAllergenNutritionAll(normalized);
    if (count > 0) {
      setSaveMessage(`✅ Alerjen & Besin bilgisi ${count} tesiste eşitlendi!`);
      setTimeout(() => { setEditingProduct(null); setSaveMessage(''); }, 1500);
    } else {
      setSaveMessage('❌ Eşitlenirken hata oluştu.');
    }
    setIsSaving(false);
  };

  const pickDefaultCategoryForBusiness = (targetBizId: string, sourceCategoryId?: string): string => {
    const targetCats = allCategories
      .filter((c) => c.businessId === targetBizId)
      .sort((a, b) => a.order - b.order);
    if (targetCats.length === 0) return '';
    if (sourceCategoryId) {
      const sourceCat = allCategories.find((c) => c.id === sourceCategoryId);
      if (sourceCat) {
        const sourceName = sourceCat.name.trim().toLocaleLowerCase('tr-TR');
        const matched = targetCats.find(
          (c) => c.name.trim().toLocaleLowerCase('tr-TR') === sourceName
        );
        if (matched) return matched.id;
      }
    }
    return targetCats[0].id;
  };

  const handleToggleCopyPanel = () => {
    if (showCopyPanel) {
      setShowCopyPanel(false);
      setCopyMessage('');
      return;
    }
    const defaultBizId =
      businesses.find((b) => b.id !== editingProduct?.businessId)?.id ||
      businesses[0]?.id ||
      '';
    setCopyTargetBusinessId(defaultBizId);
    setCopyTargetCategoryId(
      pickDefaultCategoryForBusiness(defaultBizId, editingProduct?.categoryId)
    );
    setCopyMessage('');
    setShowCopyPanel(true);
  };

  const handleCopyTargetBusinessChange = (newBizId: string) => {
    setCopyTargetBusinessId(newBizId);
    setCopyTargetCategoryId(
      pickDefaultCategoryForBusiness(newBizId, editingProduct?.categoryId)
    );
    setCopyMessage('');
  };

  const handleCopyProductToTarget = async () => {
    if (!editingProduct || !copyTargetBusinessId || !copyTargetCategoryId) return;
    setIsSaving(true);
    setCopyMessage('');
    try {
      const normalized = normalizeProductForSave(editingProduct);
      const copiedProduct: Product = {
        ...normalized,
        id: `prod_${generateId()}`,
        businessId: copyTargetBusinessId,
        categoryId: copyTargetCategoryId,
        ...(normalized.ingredients ? { ingredients: [...normalized.ingredients] } : {}),
        ...(normalized.allergenIds ? { allergenIds: [...normalized.allergenIds] } : {}),
        ...(normalized.nutrition ? { nutrition: { ...normalized.nutrition } } : {}),
        badges: { ...(normalized.badges || {}) },
        ...(normalized.relatedProductIds ? { relatedProductIds: [...normalized.relatedProductIds] } : {}),
      };
      const updatedAllProducts = [...allProducts, copiedProduct];
      const success = await saveDataLocally('products', updatedAllProducts);
      if (success) {
        setAllProducts(updatedAllProducts);
        const targetBizName =
          businesses.find((b) => b.id === copyTargetBusinessId)?.name || copyTargetBusinessId;
        const targetCatName =
          allCategories.find((c) => c.id === copyTargetCategoryId)?.name || copyTargetCategoryId;
        setCopyMessage(`✅ "${copiedProduct.name}" → ${targetBizName} / ${targetCatName} altına kopyalandı!`);
      } else {
        setCopyMessage('❌ Kopyalanırken hata oluştu.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleProductActive = async (product: Product) => {
    const nextActive = product.isActive === false;
    const updatedAllProducts = allProducts.map((p) => {
      if (p.id !== product.id) return p;
      if (nextActive) {
        const copy = { ...p };
        delete copy.isActive;
        return copy;
      }
      return { ...p, isActive: false };
    });

    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setAllProducts(updatedAllProducts);
      setQuickSaveStatus((prev) => ({
        ...prev,
        [product.id]: nextActive ? '✓ Yayına alındı' : '⏸ Yayından kaldırıldı',
      }));
      setTimeout(() => {
        setQuickSaveStatus((prev) => {
          const copy = { ...prev };
          delete copy[product.id];
          return copy;
        });
      }, 2000);
    } else {
      alert('Yayın durumu kaydedilirken hata oluştu.');
    }
  };

  const handleQuickPriceSave = async (product: Product, applyToAllBusinesses: boolean = false) => {
    const rawVal = quickPrices[product.id];
    const newPrice = rawVal !== undefined ? Number(rawVal) : product.price;
    if (isNaN(newPrice) || newPrice < 0) return;

    if (!applyToAllBusinesses && newPrice === product.price) {
      return;
    }

    const searchName = product.name.trim().toLocaleLowerCase('tr-TR');
    let matchCount = 0;

    const updatedAllProducts = allProducts.map(p => {
      if (p.id === product.id) {
        matchCount++;
        return { ...p, price: newPrice };
      }
      if (applyToAllBusinesses && p.name.trim().toLocaleLowerCase('tr-TR') === searchName) {
        matchCount++;
        return { ...p, price: newPrice }; // Sadece fiyatı günceller, görsel ve açıklamaya dokunmaz
      }
      return p;
    });

    const success = await saveDataLocally('products', updatedAllProducts);
    if (success) {
      setAllProducts(updatedAllProducts);
      setQuickSaveStatus(prev => ({
        ...prev,
        [product.id]: applyToAllBusinesses ? `✓ ${matchCount} tesiste eşitlendi` : '✓ Kaydedildi'
      }));
      setTimeout(() => {
        setQuickSaveStatus(prev => {
          const copy = { ...prev };
          delete copy[product.id];
          return copy;
        });
      }, 2000);
    } else {
      alert('Fiyat kaydedilirken hata oluştu.');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSaving(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const response = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        body: arrayBuffer,
        headers: { 'Content-Type': 'application/octet-stream' }
      });
      if (!response.ok) throw new Error('Upload failed');
      const data = await response.json();
      if (data.url) callback(data.url);
    } catch (err) {
      alert("Resim yüklenirken hata oluştu.");
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const addNewBusiness = () => {
    setEditingBusiness({
      id: `biz_${generateId()}`,
      name: 'Yeni İşletme',
      description: '',
      address: '',
      imageUrl: '/assets/placeholder.jpg'
    });
  };

  const addNewCategory = () => {
    if (!selectedBusinessId) return;
    setEditingCategory({
      id: `cat_${generateId()}`,
      businessId: selectedBusinessId,
      name: 'Yeni Kategori',
      order: 99
    });
  };

  const addNewProduct = (categoryId: string) => {
    setEditingProduct({
      id: `prod_${generateId()}`,
      businessId: selectedBusinessId || '',
      categoryId,
      name: 'Yeni Ürün',
      price: 0,
      imageUrl: '/assets/placeholder.jpg',
      shortDescription: '',
      allergenIds: [],
      nutrition: {},
      badges: { vegan: false, vegetarian: false, glutenFree: false }
    });
    setSaveMessage('');
    setShowCopyPanel(false);
    setCopyMessage('');
  };

  if (!selectedBusinessId && showAllProductsPrice) {
    return (
      <div className="container" style={{ maxWidth: '1500px', width: '96%', paddingBottom: 'var(--space-2xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', padding: 'var(--space-md) 0', borderBottom: '1px solid #e5e5e5', marginBottom: 'var(--space-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              className="btn"
              onClick={() => setShowAllProductsPrice(false)}
              style={{ background: '#333', color: '#fff', padding: '6px 14px', fontSize: '0.9rem' }}
            >
              ← Tesis Seçimi
            </button>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>💰 Tüm Ürünler (Toplu Fiyat Güncelleme)</h1>
          </div>
        </div>

        <AllProductsPriceTable
          businesses={businesses}
          categories={allCategories}
          allProducts={allProducts}
          onSaveBulkPrices={handleSaveBulkPricesByName}
        />
      </div>
    );
  }

  if (!selectedBusinessId) {
    return (
      <div className="container" style={{ maxWidth: '1500px', width: '96%', paddingBottom: 'var(--space-2xl)' }}>
        <h1 style={{ padding: 'var(--space-md) 0' }}>Yönetim Paneli</h1>
        <p className="text-muted" style={{ marginBottom: 'var(--space-md)' }}>
          İşletmenin menüsünü düzenlemek için işletme kartına tıklayın. Sadece işletme detaylarını düzenlemek için "DÜZENLEMEK İÇİN TIKLA" butonuna basın.
        </p>
        
        <div style={{ marginBottom: 'var(--space-xl)', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            className="btn"
            onClick={() => setShowAllProductsPrice(true)}
            style={{ background: '#16a34a', color: '#fff', fontWeight: 700, padding: '10px 18px', boxShadow: '0 2px 8px rgba(22,163,74,0.28)' }}
          >
             💰 Tüm Ürünler (Toplu Fiyat)
          </button>
          <button className="btn" onClick={() => setEditingSettings(settings || {})} style={{ background: '#6c757d', color: '#fff' }}>
             ⚙️ Genel Ayarlar (Duyuru & Reklam)
          </button>
          <button className="btn btn-primary" onClick={addNewBusiness}>
            + Yeni İşletme Ekle
          </button>
        </div>

        {editingSettings && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
            <div className="glass" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-primary)', background: '#fff' }}>
              <h3>Genel Ayarlar</h3>
              
              <div style={{ marginTop: 'var(--space-sm)' }}>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Anasayfa Duyuru / Kayan Yazı (Boşsa gizlenir):</label>
                <input 
                  type="text" 
                  value={editingSettings.announcement || ''} 
                  onChange={e => setEditingSettings({...editingSettings, announcement: e.target.value})}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  placeholder="Örn: Yenilenen menümüzle hizmetinizdeyiz!"
                />
              </div>

              <div style={{ marginTop: 'var(--space-md)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', fontWeight: 'bold' }}>
                  <input type="checkbox" checked={!!editingSettings.adPopupActive} onChange={e => setEditingSettings({...editingSettings, adPopupActive: e.target.checked})} />
                  Anasayfa Reklam/Popup Aktif Mi?
                </label>
              </div>

              <div style={{ marginTop: 'var(--space-sm)' }}>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Popup Resim URL:</label>
                <input 
                  type="text" 
                  value={editingSettings.adPopupImageUrl || ''} 
                  onChange={e => setEditingSettings({...editingSettings, adPopupImageUrl: e.target.value})}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                  {editingSettings.adPopupImageUrl && (
                     <img src={editingSettings.adPopupImageUrl} alt="Önizleme" style={{ height: '60px', borderRadius: '4px' }} />
                  )}
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                     <input type="file" id="popupImageUpload" style={{ display: 'none' }} accept="image/*" onChange={(e) => handleImageUpload(e, url => setEditingSettings({...editingSettings, adPopupImageUrl: url}))} />
                     <button className="btn" onClick={() => document.getElementById('popupImageUpload')?.click()} style={{ background: '#007bff', color: '#fff', fontSize: '0.8rem', padding: '6px 12px' }}>
                        📁 Bilgisayardan Yükle
                     </button>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 'var(--space-sm)' }}>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Popup Tıklanınca Gidilecek Link (İsteğe bağlı):</label>
                <input 
                  type="text" 
                  value={editingSettings.adPopupLink || ''} 
                  onChange={e => setEditingSettings({...editingSettings, adPopupLink: e.target.value})}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>

              <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={handleSaveSettings} disabled={isSaving}>
                  {isSaving ? 'Kaydediliyor...' : '💾 Ayarları Kaydet'}
                </button>
                <button className="btn" onClick={() => setEditingSettings(null)} style={{ background: '#e0e0e0', color: '#333' }}>
                  Kapat
                </button>
                {saveMessage && <span style={{ marginLeft: '10px', fontSize: '0.9rem' }}>{saveMessage}</span>}
              </div>
            </div>
          </div>
        )}

        {editingBusiness && (
<div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div className="glass" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-primary)', background: '#fff' }}>
            <h3>İşletme Düzenle: {editingBusiness.name}</h3>
            
            <div style={{ marginTop: 'var(--space-sm)' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>İşletme Adı:</label>
              <input 
                type="text" 
                value={editingBusiness.name} 
                onChange={e => handleBusinessChange('name', e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>

            <div style={{ marginTop: 'var(--space-sm)' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>İşletme Linki (URL / Slug):</label>
              <input 
                type="text" 
                value={editingBusiness.slug || ''} 
                onChange={e => handleBusinessChange('slug', e.target.value)}
                placeholder="ornek-isletme-adi"
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
              <span style={{ fontSize: '0.75rem', color: '#666' }}>Boşluk yerine tire (-) kullanın. Değiştirilmezse mevcut ID kullanılır.</span>
            </div>

            <div style={{ marginTop: 'var(--space-sm)' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Sıralama Numarası (Örn: 1):</label>
              <input 
                type="number" 
                value={editingBusiness.order || ''} 
                onChange={e => handleBusinessChange('order', parseInt(e.target.value) || 99)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>

            <div style={{ marginTop: 'var(--space-sm)' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Duyuru / Açıklama (Örn: Kapalı Günler):</label>
              <textarea 
                value={editingBusiness.description || ''} 
                onChange={e => handleBusinessChange('description', e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '60px' }}
              />
            </div>

            <div style={{ marginTop: 'var(--space-sm)' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Adres:</label>
              <input 
                type="text" 
                value={editingBusiness.address || ''} 
                onChange={e => handleBusinessChange('address', e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>

            <div style={{ marginTop: 'var(--space-sm)' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>İşletme Görsel URL (Resim):</label>
              <input 
                type="text" 
                value={editingBusiness.imageUrl || ''} 
                onChange={e => handleBusinessChange('imageUrl', e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                {editingBusiness.imageUrl && (
                   <img src={editingBusiness.imageUrl} alt="Önizleme" style={{ height: '60px', borderRadius: '4px' }} />
                )}
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                   <input type="file" id="bizImageUpload" style={{ display: 'none' }} accept="image/*" onChange={(e) => handleImageUpload(e, url => handleBusinessChange('imageUrl', url))} />
                   <button className="btn" onClick={() => document.getElementById('bizImageUpload')?.click()} style={{ background: '#007bff', color: '#fff', fontSize: '0.8rem', padding: '6px 12px' }}>
                      📁 Bilgisayardan Yükle
                   </button>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={handleSaveBusiness} disabled={isSaving}>
                {isSaving ? 'Kaydediliyor...' : '💾 Bilgileri Kaydet'}
              </button>
              <button className="btn" onClick={() => setEditingBusiness(null)} style={{ background: '#e0e0e0', color: '#333' }}>
                İptal
              </button>
              {saveMessage && <span style={{ marginLeft: '10px', fontSize: '0.9rem' }}>{saveMessage}</span>}
              <button className="btn" onClick={handleDeleteBusiness} style={{ background: '#dc3545', color: '#fff', marginLeft: 'auto' }}>🗑️ Sil</button>
            </div>
</div>
        </div>
        )}

        <div style={{ margin: 'var(--space-md) 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
          {businesses.map(b => (
            <div key={b.id} style={{ position: 'relative', cursor: 'pointer' }} onClick={() => { setSelectedBusinessId(b.id); setSelectedCategoryId('ALL'); }}>
              <div style={{ pointerEvents: 'none' }}>
                <BusinessCard business={b} onClick={() => {}} />
              </div>
              <div 
                onClick={(e) => { e.stopPropagation(); setEditingBusiness(b); }}
                style={{ position: 'absolute', top: 10, right: 10, background: 'var(--color-primary)', color: '#fff', fontSize: '0.7rem', padding: '4px 10px', borderRadius: '10px', cursor: 'pointer', zIndex: 10, pointerEvents: 'auto' }}>
                DÜZENLEMEK İÇİN TIKLA
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const business = businesses.find(b => b.id === selectedBusinessId);
  const businessCategories = allCategories.filter(c => c.businessId === selectedBusinessId).sort((a,b) => a.order - b.order);
  const visibleCategories = selectedCategoryId === 'ALL'
    ? businessCategories
    : businessCategories.filter(c => c.id === selectedCategoryId);

  return (
    <div className="container" style={{ maxWidth: '1600px', width: '96%', paddingBottom: 'var(--space-2xl)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', padding: 'var(--space-md) 0', borderBottom: '1px solid #e5e5e5', marginBottom: 'var(--space-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            className="btn" 
            onClick={() => setSelectedBusinessId(null)} 
            style={{ background: '#333', color: '#fff', padding: '6px 14px', fontSize: '0.9rem' }}
          >
            ← Tesis Seçimi
          </button>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>{business?.name}</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              background: '#f1f3f5',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid #dee2e6',
              gap: '4px',
            }}
          >
            <button
              type="button"
              className="btn"
              onClick={() => setAdminViewMode('cards')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                background: adminViewMode === 'cards' ? '#fff' : 'transparent',
                color: adminViewMode === 'cards' ? '#1a1a1a' : '#555',
                boxShadow: adminViewMode === 'cards' ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
              }}
            >
              🃏 Kart & Hızlı Fiyat
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setAdminViewMode('nutrition')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                background: adminViewMode === 'nutrition' ? '#dc2626' : 'transparent',
                color: adminViewMode === 'nutrition' ? '#fff' : '#555',
                boxShadow: adminViewMode === 'nutrition' ? '0 1px 4px rgba(220,38,38,0.28)' : 'none',
              }}
            >
              ⚡ Hızlı Alerjen & Besin Tablosu
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setAdminViewMode('allPrices')}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                background: adminViewMode === 'allPrices' ? '#16a34a' : 'transparent',
                color: adminViewMode === 'allPrices' ? '#fff' : '#555',
                boxShadow: adminViewMode === 'allPrices' ? '0 1px 4px rgba(22,163,74,0.28)' : 'none',
              }}
            >
              💰 Tüm Ürünler (Toplu Fiyat)
            </button>
          </div>

          <button className="btn btn-primary" onClick={addNewCategory} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
            + Yeni Kategori Ekle
          </button>
        </div>
      </div>

      {adminViewMode === 'cards' && (
        <div style={{ marginBottom: '12px', fontSize: '0.82rem', color: '#555', background: '#fff8e1', border: '1px solid #ffe082', padding: '7px 12px', borderRadius: '8px' }}>
          💡 <b>Hızlı Fiyat:</b> Sol alttaki fiyata tıklayıp değiştirin, <b>Enter</b> veya <b>Tab</b> tuşuna basın. <b>🌍</b> butonu sadece fiyatı tüm tesislerde eşitler. Hızlı alerjen ve besin girişi için üstteki <b>⚡ Hızlı Alerjen & Besin Tablosu</b> sekmesine geçebilirsiniz.
        </div>
      )}

      {/* Yatay Kategori Sekmeleri */}
      {adminViewMode !== 'allPrices' && (
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: 'var(--space-lg)', padding: '12px', background: '#fff', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', alignItems: 'center' }}>
        <button
          className="btn"
          onClick={() => setSelectedCategoryId('ALL')}
          style={{
            padding: '8px 16px',
            height: '52px',
            borderRadius: '12px',
            fontSize: '0.85rem',
            background: selectedCategoryId === 'ALL' ? 'var(--color-primary)' : '#f1f3f5',
            color: selectedCategoryId === 'ALL' ? '#fff' : '#333',
            fontWeight: selectedCategoryId === 'ALL' ? 600 : 500
          }}
        >
          Tüm Kategoriler ({allProducts.filter(p => businessCategories.some(c => c.id === p.categoryId)).length})
        </button>
        {businessCategories.map(c => {
          const count = allProducts.filter(p => p.categoryId === c.id).length;
          const isActive = selectedCategoryId === c.id;
          return (
            <button
              key={c.id}
              className="btn"
              onClick={() => setSelectedCategoryId(c.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px 6px 6px',
                height: '52px',
                borderRadius: '12px',
                fontSize: '0.85rem',
                background: isActive ? 'var(--color-primary)' : '#f1f3f5',
                color: isActive ? '#fff' : '#333',
                fontWeight: isActive ? 600 : 500,
                border: isActive ? '2px solid var(--color-primary-dark)' : '1px solid #e9ecef'
              }}
            >
              {c.imageUrl ? (
                <img
                  src={c.imageUrl}
                  alt={c.name}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    flexShrink: 0,
                    background: '#ddd'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    background: '#dee2e6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.7rem',
                    color: '#666',
                    flexShrink: 0
                  }}
                >
                  Yok
                </div>
              )}
              <span>{c.name} ({count})</span>
            </button>
          );
        })}
      </div>
      )}

      {editingCategory && (
<div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div className="glass" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-primary)', background: '#fff' }}>
          <h3>Kategori Düzenle: {editingCategory.name}</h3>
          
          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Kategori Adı:</label>
            <input 
              type="text" 
              value={editingCategory.name} 
              onChange={e => handleCategoryChange('name', e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
          
          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Sıralama (Küçük sayı önce çıkar):</label>
            <input 
              type="number" 
              value={editingCategory.order} 
              onChange={e => handleCategoryChange('order', Number(e.target.value))}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Kategori Görsel URL (İsteğe bağlı):</label>
            <input 
              type="text" 
              value={editingCategory.imageUrl || ''} 
              onChange={e => handleCategoryChange('imageUrl', e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
              {editingCategory.imageUrl && (
                 <img src={editingCategory.imageUrl} alt="Önizleme" style={{ height: '60px', borderRadius: '4px' }} />
              )}
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                 <input type="file" id="catImageUpload" style={{ display: 'none' }} accept="image/*" onChange={(e) => handleImageUpload(e, url => handleCategoryChange('imageUrl', url))} />
                 <button className="btn" onClick={() => document.getElementById('catImageUpload')?.click()} style={{ background: '#007bff', color: '#fff', fontSize: '0.8rem', padding: '6px 12px' }}>
                    📁 Bilgisayardan Yükle
                 </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button className="btn btn-primary" onClick={handleSaveCategory} disabled={isSaving}>
              {isSaving ? 'Kaydediliyor...' : '💾 Kategoriyi Kaydet'}
            </button>
            <button className="btn" onClick={() => setEditingCategory(null)} style={{ background: '#e0e0e0', color: '#333' }}>
              İptal
            </button>
            {saveMessage && <span style={{ marginLeft: '10px', fontSize: '0.9rem' }}>{saveMessage}</span>}
              <button className="btn" onClick={handleDeleteCategory} style={{ background: '#dc3545', color: '#fff', marginLeft: 'auto' }}>🗑️ Sil</button>
            </div>
</div>
        </div>
      )}

      {editingProduct && (
<div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', overflowY: 'auto' }}>
          <div className="glass" style={{ width: '100%', maxWidth: '720px', maxHeight: '92vh', overflowY: 'auto', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '2px solid var(--color-primary)', background: '#fff' }}>
          <h3>Ürün Düzenle: {editingProduct.name}</h3>
          
          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Ürün Adı:</label>
            <input 
              type="text" 
              value={editingProduct.name} 
              onChange={e => handleProductChange('name', e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Kısa Açıklama:</label>
            <textarea 
              value={editingProduct.shortDescription || ''} 
              onChange={e => handleProductChange('shortDescription', e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '60px' }}
            />
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Detaylı Açıklama (Pop-up'ta görünür):</label>
            <textarea 
              value={editingProduct.longDescription || ''} 
              onChange={e => handleProductChange('longDescription', e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '80px' }}
            />
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>İçindekiler (Virgülle ayırın, Örn: Domates, Biber):</label>
            <input 
              type="text" 
              value={editingProduct.ingredients?.join(', ') || ''} 
              onChange={e => handleProductChange('ingredients', e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s) : [])}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          {/* Alerjen Uyarıları (Bakanlık 1-14) */}
          <div style={{ marginTop: 'var(--space-md)', padding: '12px', background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.92rem', fontWeight: 700, color: '#b91c1c' }}>
                ⚠️ Alerjen Uyarıları (1–14 Bakanlık Listesi)
              </label>
              {(editingProduct.allergenIds?.length || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => handleProductChange('allergenIds', [])}
                  style={{ fontSize: '0.75rem', color: '#dc2626', textDecoration: 'underline' }}
                >
                  Tümünü Temizle
                </button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: '6px' }}>
              {ALLERGENS.map((a) => {
                const selected = (editingProduct.allergenIds || []).includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    title={a.name}
                    onClick={() => {
                      const prevIds = editingProduct.allergenIds || [];
                      const nextIds = prevIds.includes(a.id)
                        ? prevIds.filter((id) => id !== a.id)
                        : [...prevIds, a.id].sort((x, y) => x - y);
                      handleProductChange('allergenIds', nextIds);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 8px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      textAlign: 'left',
                      background: selected ? '#dc2626' : '#fff',
                      color: selected ? '#fff' : '#333',
                      border: selected ? '1.5px solid #991b1b' : '1px solid #e5e7eb',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '20px',
                        height: '20px',
                        borderRadius: '9999px',
                        background: selected ? 'rgba(255,255,255,0.22)' : '#fee2e2',
                        color: selected ? '#fff' : '#dc2626',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                      }}
                    >
                      {a.id}
                    </span>
                    <AllergenIcon id={a.id} size={14} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Besin Değerleri (Tek Tip: Kalori, Protein, Yağ, Karbonhidrat, Kafein, Tuz) */}
          <div style={{ marginTop: 'var(--space-md)', padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
            <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>
              🥗 Besin Değerleri
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '8px' }}>
              {NUTRIENTS.map((m) => (
                <div key={`modal-nut-${m.key}`}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontWeight: 600, color: m.color, marginBottom: '3px' }}>
                    <NutrientIcon type={m.key} size={13} />
                    {m.label} ({m.unit})
                  </label>
                  <input
                    type="text"
                    placeholder={m.unit}
                    value={(editingProduct.nutrition?.[m.key] as string) || ''}
                    onChange={(e) =>
                      handleProductChange('nutrition', {
                        ...(editingProduct.nutrition || {}),
                        [m.key]: e.target.value,
                      })
                    }
                    style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem', fontWeight: 600, padding: '8px 12px', borderRadius: '8px', background: editingProduct.isActive !== false ? '#f0fdf4' : '#f8fafc', border: editingProduct.isActive !== false ? '1px solid #86efac' : '1px solid #cbd5e1', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={editingProduct.isActive !== false}
                onChange={e => handleProductChange('isActive', e.target.checked ? true : false)}
                style={{ width: '16px', height: '16px', accentColor: '#16a34a' }}
              />
              {editingProduct.isActive !== false ? '✓ Ürün Yayında (Müşteri menüsünde görünür)' : 'Ürün Yayından Kaldırıldı (Müşteri menüsünde gizli)'}
            </label>
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '6px' }}>Özel Etiketler:</label>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={!!editingProduct.badges?.vegetarian} onChange={e => handleProductChange('badges', { ...editingProduct.badges, vegetarian: e.target.checked })} />
                Vejetaryen
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={!!editingProduct.badges?.vegan} onChange={e => handleProductChange('badges', { ...editingProduct.badges, vegan: e.target.checked })} />
                Vegan
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={!!editingProduct.badges?.glutenFree} onChange={e => handleProductChange('badges', { ...editingProduct.badges, glutenFree: e.target.checked })} />
                Glütensiz
              </label>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Resim URL (Örn: /assets/cay.jpg):</label>
            <input 
              type="text" 
              value={editingProduct.imageUrl || ''} 
              onChange={e => handleProductChange('imageUrl', e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
              {editingProduct.imageUrl && (
                 <img src={editingProduct.imageUrl} alt="Önizleme" style={{ height: '60px', borderRadius: '4px' }} />
              )}
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                 <input type="file" id="imageUpload" style={{ display: 'none' }} accept="image/*" onChange={(e) => handleImageUpload(e, url => handleProductChange('imageUrl', url))} />
                 <button className="btn" onClick={() => document.getElementById('imageUpload')?.click()} style={{ background: '#007bff', color: '#fff', fontSize: '0.8rem', padding: '6px 12px' }}>
                    📁 Bilgisayardan Yükle
                 </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-sm)' }}>
            <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '4px' }}>Fiyat (₺):</label>
            <input 
              type="number" 
              value={editingProduct.price} 
              onChange={e => handleProductChange('price', Number(e.target.value))}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleSaveProduct} disabled={isSaving}>
              {isSaving ? 'Kaydediliyor...' : '💾 Sadece Bu Ürünü Kaydet'}
            </button>
            <button className="btn" onClick={handleModalSyncAllergenNutrition} disabled={isSaving} style={{ background: '#0ea5e9', color: '#fff', fontSize: '0.85rem' }}>
              🌍 Sadece Alerjen & Besini Eşitle
            </button>
            <button className="btn btn-primary" onClick={handleApplyToAll} disabled={isSaving} style={{ background: '#28a745', fontSize: '0.85rem' }}>
              🌍 Tümünü İşletmelere Uygula
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleToggleCopyPanel}
              disabled={isSaving}
              style={{ background: '#6f42c1', color: '#fff', fontSize: '0.85rem' }}
            >
              📋 Başka Tesise / Kategoriye Kopyala
            </button>
            <button
              className="btn"
              onClick={() => { setEditingProduct(null); setShowCopyPanel(false); setCopyMessage(''); }}
              style={{ background: '#e0e0e0', color: '#333' }}
            >
              İptal
            </button>
            {saveMessage && <span style={{ marginLeft: '10px', fontSize: '0.9rem' }}>{saveMessage}</span>}
              <button className="btn" onClick={handleDeleteProduct} style={{ background: '#dc3545', color: '#fff', marginLeft: 'auto' }}>🗑️ Sil</button>
            </div>

          {showCopyPanel && (() => {
            const targetCats = allCategories
              .filter((c) => c.businessId === copyTargetBusinessId)
              .sort((a, b) => a.order - b.order);
            const hasDuplicateInTarget =
              Boolean(copyTargetCategoryId) &&
              allProducts.some(
                (p) =>
                  p.categoryId === copyTargetCategoryId &&
                  p.name.trim().toLocaleLowerCase('tr-TR') ===
                    editingProduct.name.trim().toLocaleLowerCase('tr-TR')
              );

            return (
              <div
                style={{
                  marginTop: '12px',
                  padding: '12px',
                  background: '#f5f3ff',
                  border: '1.5px solid #c4b5fd',
                  borderRadius: '10px',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#4c1d95', marginBottom: '2px' }}>
                  📋 Ürünü Başka Tesise / Kategoriye Kopyala
                </div>
                <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '10px' }}>
                  Resim, fiyat, açıklama, besin değerleri ve alerjenler birebir kopyalanır.
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>
                      Hedef Tesis:
                    </label>
                    <select
                      value={copyTargetBusinessId}
                      onChange={(e) => handleCopyTargetBusinessChange(e.target.value)}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #c4b5fd', background: '#fff', fontSize: '0.85rem' }}
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px', color: '#374151' }}>
                      Hedef Kategori:
                    </label>
                    <select
                      value={copyTargetCategoryId}
                      onChange={(e) => {
                        setCopyTargetCategoryId(e.target.value);
                        setCopyMessage('');
                      }}
                      disabled={targetCats.length === 0}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #c4b5fd', background: '#fff', fontSize: '0.85rem' }}
                    >
                      {targetCats.length === 0 ? (
                        <option value="">Bu tesiste kategori yok</option>
                      ) : (
                        targetCats.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                {hasDuplicateInTarget && (
                  <div
                    style={{
                      marginTop: '8px',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      background: '#fef3c7',
                      border: '1px solid #fcd34d',
                      color: '#92400e',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}
                  >
                    ⚠️ Seçili kategoride &quot;{editingProduct.name}&quot; isimli bir ürün zaten var.
                  </div>
                )}

                <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={handleCopyProductToTarget}
                    disabled={isSaving || !copyTargetBusinessId || !copyTargetCategoryId}
                    style={{ background: '#6f42c1', color: '#fff', fontSize: '0.85rem', padding: '7px 14px' }}
                  >
                    {isSaving ? 'Kopyalanıyor...' : '📋 Bu Kategoriye Kopyala'}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => { setShowCopyPanel(false); setCopyMessage(''); }}
                    style={{ background: '#e5e7eb', color: '#374151', fontSize: '0.82rem', padding: '7px 12px' }}
                  >
                    Kapat
                  </button>
                  {copyMessage && (
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: copyMessage.startsWith('✅') ? '#15803d' : '#b91c1c' }}>
                      {copyMessage}
                    </span>
                  )}
                </div>
              </div>
            );
          })()}
</div>
        </div>
      )}

      {adminViewMode === 'allPrices' ? (
        <AllProductsPriceTable
          businesses={businesses}
          categories={allCategories}
          allProducts={allProducts}
          onSaveBulkPrices={handleSaveBulkPricesByName}
        />
      ) : adminViewMode === 'nutrition' ? (
        <QuickNutritionTable
          categories={visibleCategories}
          allProducts={allProducts}
          onSaveSingle={handleSaveSingleProduct}
          onSyncAllergenNutritionAll={handleSyncAllergenNutritionAll}
          onSaveBatch={handleSaveBatchProducts}
          onToggleActive={handleToggleProductActive}
          onEditProduct={openEditProduct}
          onAddProduct={addNewProduct}
          onEditCategory={setEditingCategory}
        />
      ) : (
      visibleCategories.map(c => {
        const catProducts = allProducts.filter(p => p.categoryId === c.id);
        
        return (
          <div key={c.id} style={{ marginBottom: 'var(--space-lg)', padding: 'var(--space-md)', background: '#f9f9f9', borderRadius: '12px', border: '1px solid #eee' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: '8px', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {c.imageUrl && (
                  <img
                    src={c.imageUrl}
                    alt={c.name}
                    style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'cover', background: '#ddd' }}
                  />
                )}
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{c.name}</h2>
                <button className="btn" onClick={() => setEditingCategory(c)} style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'var(--color-primary)', color: '#fff' }}>
                  Kategoriyi Düzenle
                </button>
              </div>
              <button className="btn" onClick={() => { addNewProduct(c.id); }} style={{ padding: '5px 12px', fontSize: '0.8rem', background: '#333', color: '#fff' }}>
                + Bu Kategoriye Yeni Ürün Ekle
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
              {catProducts.map(p => {
                const currentInputPrice = quickPrices[p.id] !== undefined ? quickPrices[p.id] : String(p.price);
                const isPriceDirty = Number(currentInputPrice) !== p.price;
                const statusMsg = quickSaveStatus[p.id];
                const cardAllergens = getProductAllergenIds(p);
                const cardNutrients = getNutrientItems(p.nutrition);
                const isPublished = p.isActive !== false;

                return (
                  <div
                    key={p.id}
                    style={{
                      position: 'relative',
                      background: isPublished ? '#fff' : '#f8fafc',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: 'var(--shadow-sm)',
                      border: statusMsg
                        ? '2px solid #28a745'
                        : isPriceDirty
                          ? '2px solid var(--color-primary)'
                          : isPublished
                            ? '1px solid rgba(0,0,0,0.06)'
                            : '1.5px dashed #cbd5e1',
                      opacity: isPublished ? 1 : 0.72,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'border-color 0.2s ease, opacity 0.2s ease'
                    }}
                  >
                    <div>
                      <div style={{ position: 'relative', height: '110px', width: '100%', background: '#eee' }}>
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          loading="lazy"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                            filter: isPublished ? 'none' : 'grayscale(80%)'
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleToggleProductActive(p)}
                          title={isPublished ? 'Yayında — Geçici olarak yayından kaldırmak için tiki kaldırın' : 'Yayın dışı — Tekrar yayına almak için tıklayın'}
                          aria-label={isPublished ? 'Yayından kaldır' : 'Yayına al'}
                          style={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            width: '24px',
                            height: '24px',
                            borderRadius: '6px',
                            background: isPublished ? '#16a34a' : 'rgba(255,255,255,0.92)',
                            border: isPublished ? '2px solid #ffffff' : '2px solid #64748b',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.85rem',
                            fontWeight: 800,
                            lineHeight: 1,
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.28)'
                          }}
                        >
                          {isPublished ? '✓' : ''}
                        </button>
                        {!isPublished && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: 6,
                              left: 8,
                              background: 'rgba(15, 23, 42, 0.82)',
                              color: '#fff',
                              fontSize: '0.64rem',
                              fontWeight: 700,
                              letterSpacing: '0.03em',
                              padding: '2px 7px',
                              borderRadius: '6px'
                            }}
                          >
                            YAYIN DIŞI
                          </span>
                        )}
                        <button
                          onClick={() => openEditProduct(p)}
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            background: 'var(--color-primary)',
                            color: '#fff',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '4px 10px',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.25)'
                          }}
                        >
                          DÜZENLE
                        </button>
                      </div>

                      <div style={{ padding: '10px 10px 6px 10px' }}>
                        <h3 style={{ fontSize: '0.92rem', fontWeight: 700, margin: '0 0 4px 0', lineHeight: 1.25 }}>
                          {p.name}
                        </h3>
                        {p.shortDescription && (
                          <p
                            className="text-muted"
                            style={{
                              fontSize: '0.75rem',
                              margin: 0,
                              display: '-webkit-box',
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}
                            title={p.shortDescription}
                          >
                            {p.shortDescription}
                          </p>
                        )}

                        {cardNutrients.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', marginTop: '5px' }}>
                            {cardNutrients.map((item) => (
                              <span
                                key={item.meta.key}
                                title={`${item.meta.label}: ${item.value}`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '2px',
                                  padding: '1px 5px',
                                  borderRadius: '5px',
                                  fontSize: '0.68rem',
                                  fontWeight: 600,
                                  color: item.meta.color,
                                  background: item.meta.bgColor,
                                }}
                              >
                                <NutrientIcon type={item.meta.key} size={10} />
                                {item.compactValue}
                              </span>
                            ))}
                          </div>
                        )}

                        {cardAllergens.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', marginTop: '4px' }}>
                            {cardAllergens.map((id) => (
                              <span
                                key={id}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '2px',
                                  padding: '1px 5px',
                                  borderRadius: '9999px',
                                  background: '#fef2f2',
                                  color: '#b91c1c',
                                  border: '1px solid #fecaca',
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                }}
                              >
                                <AllergenIcon id={id} size={10} />
                                {id}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Sol Alt Hızlı Fiyat Düzenleme Alanı */}
                    <div style={{ padding: '6px 10px 10px 10px', borderTop: '1px solid #f1f3f5', marginTop: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: isPriceDirty ? '#fff8e1' : '#f8f9fa',
                            border: isPriceDirty ? '1px solid var(--color-primary)' : '1px solid #ced4da',
                            borderRadius: '8px',
                            padding: '2px 8px',
                            flex: 1
                          }}
                        >
                          <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '0.95rem', marginRight: '2px' }}>₺</span>
                          <input
                            type="number"
                            value={currentInputPrice}
                            onChange={(e) => setQuickPrices(prev => ({ ...prev, [p.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.currentTarget.blur();
                                handleQuickPriceSave(p, false);
                              }
                            }}
                            onBlur={() => {
                              if (isPriceDirty) {
                                handleQuickPriceSave(p, false);
                              }
                            }}
                            style={{
                              width: '100%',
                              border: 'none',
                              background: 'transparent',
                              fontWeight: 700,
                              fontSize: '0.95rem',
                              color: '#1a1a1a',
                              outline: 'none',
                              padding: '3px 0'
                            }}
                            title="Fiyatı yazıp Enter veya Tab tuşuna basın"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleQuickPriceSave(p, false)}
                          style={{
                            background: isPriceDirty ? '#28a745' : '#e9ecef',
                            color: isPriceDirty ? '#fff' : '#495057',
                            borderRadius: '8px',
                            padding: '6px 9px',
                            fontSize: '0.8rem',
                            fontWeight: 700
                          }}
                          title="Sadece bu ürünü kaydet"
                        >
                          ✓
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickPriceSave(p, true)}
                          style={{
                            background: '#17a2b8',
                            color: '#fff',
                            borderRadius: '8px',
                            padding: '6px 8px',
                            fontSize: '0.8rem'
                          }}
                          title="Aynı isimli ürünlerin SADECE FİYATINI tüm tesislerde bu fiyata eşitle (Görsel ve açıklamaya dokunmaz)"
                        >
                          🌍
                        </button>
                      </div>

                      {statusMsg && (
                        <div style={{ fontSize: '0.72rem', color: '#28a745', fontWeight: 600, marginTop: '4px' }}>
                          {statusMsg}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {catProducts.length === 0 && <p style={{ fontSize: '0.9rem', color: '#888' }}>Bu kategoride henüz ürün yok.</p>}
            </div>
          </div>
        );
      })
      )}
      {businessCategories.length === 0 && <p>Bu işletme için kategori bulunamadı.</p>}
    </div>
  );
};

export default TestPage;
