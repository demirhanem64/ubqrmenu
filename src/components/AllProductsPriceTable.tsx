import React, { useMemo, useState } from 'react';
import type { Business, Category, Product } from '../types';

export interface BulkPriceUpdates {
  byName?: Record<string, number>;
  byId?: Record<string, number>;
}

interface AllProductsPriceTableProps {
  businesses: Business[];
  categories: Category[];
  allProducts: Product[];
  onSaveBulkPrices: (updates: BulkPriceUpdates) => Promise<boolean>;
}

interface ProductGroup {
  key: string;
  displayName: string;
  imageUrl: string;
  items: Product[];
  businessCount: number;
  prices: number[];
  minPrice: number;
  maxPrice: number;
  defaultPrice: number;
  hasPriceDiff: boolean;
}

const normalizeName = (name: string) => name.trim().toLocaleLowerCase('tr-TR');

const getMostFrequentPrice = (prices: number[]): number => {
  const counts = new Map<number, number>();
  for (const pr of prices) {
    counts.set(pr, (counts.get(pr) || 0) + 1);
  }
  let best = prices[0] ?? 0;
  let bestCount = -1;
  for (const [pr, cnt] of counts.entries()) {
    if (cnt > bestCount) {
      best = pr;
      bestCount = cnt;
    }
  }
  return best;
};

const AllProductsPriceTable: React.FC<AllProductsPriceTableProps> = ({
  businesses,
  categories,
  allProducts,
  onSaveBulkPrices,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'diff' | 'dirty'>('all');
  const [sortMode, setSortMode] = useState<'az' | 'count'>('az');
  const [draftGroupPrices, setDraftGroupPrices] = useState<Record<string, string>>({});
  const [draftItemPrices, setDraftItemPrices] = useState<Record<string, string>>({});
  const [rowStatus, setRowStatus] = useState<Record<string, string>>({});
  const [itemStatus, setItemStatus] = useState<Record<string, string>>({});
  // undefined = otomatik (farklı fiyatlılar açık, eşitler kapalı); boolean = kullanıcı tercihi
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);

  const businessNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of businesses) {
      map[b.id] = b.name;
    }
    return map;
  }, [businesses]);

  const validCategoryIds = useMemo(
    () => new Set(categories.map((c) => c.id)),
    [categories]
  );

  const validProducts = useMemo(
    () => allProducts.filter((p) => validCategoryIds.has(p.categoryId)),
    [allProducts, validCategoryIds]
  );

  const groups = useMemo<ProductGroup[]>(() => {
    const map = new Map<string, Product[]>();
    for (const p of validProducts) {
      const key = normalizeName(p.name);
      const list = map.get(key);
      if (list) {
        list.push(p);
      } else {
        map.set(key, [p]);
      }
    }

    const result: ProductGroup[] = [];
    for (const [key, items] of map.entries()) {
      const prices = items.map((i) => Number(i.price));
      const uniquePrices = new Set(prices);
      const uniqueBizIds = new Set(items.map((i) => i.businessId));
      const firstWithImage = items.find((i) => i.imageUrl) || items[0];

      result.push({
        key,
        displayName: items[0].name.trim(),
        imageUrl: firstWithImage?.imageUrl || '',
        items,
        businessCount: uniqueBizIds.size,
        prices,
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
        defaultPrice: getMostFrequentPrice(prices),
        hasPriceDiff: uniquePrices.size > 1,
      });
    }

    return result;
  }, [validProducts]);

  const diffCount = useMemo(
    () => groups.filter((g) => g.hasPriceDiff).length,
    [groups]
  );

  const dirtyGroupEntries = useMemo(() => {
    const valid: Record<string, number> = {};
    for (const g of groups) {
      const raw = draftGroupPrices[g.key];
      if (raw === undefined || raw.trim() === '') continue;
      const parsed = Number(raw);
      if (Number.isNaN(parsed) || parsed < 0) continue;
      if (g.hasPriceDiff || parsed !== g.defaultPrice) {
        valid[g.key] = parsed;
      }
    }
    return valid;
  }, [groups, draftGroupPrices]);

  const dirtyItemEntries = useMemo(() => {
    const valid: Record<string, number> = {};
    for (const p of allProducts) {
      const raw = draftItemPrices[p.id];
      if (raw === undefined || raw.trim() === '') continue;
      const parsed = Number(raw);
      if (Number.isNaN(parsed) || parsed < 0) continue;
      if (parsed !== Number(p.price)) {
        valid[p.id] = parsed;
      }
    }
    return valid;
  }, [allProducts, draftItemPrices]);

  const totalDirtyCount =
    Object.keys(dirtyGroupEntries).length + Object.keys(dirtyItemEntries).length;

  const isGroupDirty = (g: ProductGroup) =>
    dirtyGroupEntries[g.key] !== undefined ||
    g.items.some((item) => dirtyItemEntries[item.id] !== undefined);

  const visibleGroups = useMemo(() => {
    const q = normalizeName(searchQuery);
    const filtered = groups.filter((g) => {
      if (q && !g.key.includes(q)) return false;
      if (filterMode === 'diff' && !g.hasPriceDiff) return false;
      if (
        filterMode === 'dirty' &&
        dirtyGroupEntries[g.key] === undefined &&
        !g.items.some((item) => dirtyItemEntries[item.id] !== undefined)
      ) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortMode === 'count') {
        if (b.businessCount !== a.businessCount) return b.businessCount - a.businessCount;
      }
      return a.displayName.localeCompare(b.displayName, 'tr-TR');
    });

    return filtered;
  }, [groups, searchQuery, filterMode, sortMode, dirtyGroupEntries, dirtyItemEntries]);

  const flashGroupStatus = (keys: string[], msgByKey: Record<string, string>) => {
    setRowStatus((prev) => ({ ...prev, ...msgByKey }));
    setTimeout(() => {
      setRowStatus((prev) => {
        const copy = { ...prev };
        for (const k of keys) delete copy[k];
        return copy;
      });
    }, 2600);
  };

  const flashItemStatus = (ids: string[], msgById: Record<string, string>) => {
    setItemStatus((prev) => ({ ...prev, ...msgById }));
    setTimeout(() => {
      setItemStatus((prev) => {
        const copy = { ...prev };
        for (const id of ids) delete copy[id];
        return copy;
      });
    }, 2600);
  };

  const handleSaveGroupAll = async (group: ProductGroup) => {
    const raw =
      draftGroupPrices[group.key] !== undefined
        ? draftGroupPrices[group.key]
        : String(group.defaultPrice);
    const parsed = Number(raw);
    if (raw.trim() === '' || Number.isNaN(parsed) || parsed < 0) {
      alert('Lütfen geçerli bir fiyat girin.');
      return;
    }

    setIsSaving(true);
    const ok = await onSaveBulkPrices({ byName: { [group.key]: parsed } });
    setIsSaving(false);

    if (ok) {
      setDraftGroupPrices((prev) => {
        const copy = { ...prev };
        delete copy[group.key];
        return copy;
      });
      setDraftItemPrices((prev) => {
        const copy = { ...prev };
        for (const item of group.items) delete copy[item.id];
        return copy;
      });
      flashGroupStatus([group.key], {
        [group.key]: `✓ ${group.items.length} kayıtta ₺${parsed}`,
      });
    } else {
      alert('Kaydedilirken hata oluştu.');
    }
  };

  const handleSaveSingleItem = async (item: Product) => {
    const raw =
      draftItemPrices[item.id] !== undefined
        ? draftItemPrices[item.id]
        : String(item.price);
    const parsed = Number(raw);
    if (raw.trim() === '' || Number.isNaN(parsed) || parsed < 0) {
      alert('Lütfen geçerli bir fiyat girin.');
      return;
    }

    setIsSaving(true);
    const ok = await onSaveBulkPrices({ byId: { [item.id]: parsed } });
    setIsSaving(false);

    if (ok) {
      setDraftItemPrices((prev) => {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
      flashItemStatus([item.id], { [item.id]: `✓ ₺${parsed}` });
    } else {
      alert('Kaydedilirken hata oluştu.');
    }
  };

  const handleSaveAllDirty = async () => {
    const groupKeys = Object.keys(dirtyGroupEntries);
    const itemIds = Object.keys(dirtyItemEntries);
    if (groupKeys.length === 0 && itemIds.length === 0) return;

    setIsSaving(true);
    const ok = await onSaveBulkPrices({
      byName: groupKeys.length > 0 ? dirtyGroupEntries : undefined,
      byId: itemIds.length > 0 ? dirtyItemEntries : undefined,
    });
    setIsSaving(false);

    if (ok) {
      if (groupKeys.length > 0) {
        const statusMap: Record<string, string> = {};
        for (const g of groups) {
          if (dirtyGroupEntries[g.key] !== undefined) {
            statusMap[g.key] = `✓ ${g.items.length} kayıtta ₺${dirtyGroupEntries[g.key]}`;
          }
        }
        flashGroupStatus(groupKeys, statusMap);
      }
      if (itemIds.length > 0) {
        const itemMap: Record<string, string> = {};
        for (const id of itemIds) {
          itemMap[id] = `✓ ₺${dirtyItemEntries[id]}`;
        }
        flashItemStatus(itemIds, itemMap);
      }
      setDraftGroupPrices({});
      setDraftItemPrices({});
    } else {
      alert('Toplu kaydetme sırasında hata oluştu.');
    }
  };

  const isRowExpanded = (group: ProductGroup) => {
    if (expandedKeys[group.key] !== undefined) return expandedKeys[group.key];
    return group.hasPriceDiff;
  };

  const toggleExpand = (group: ProductGroup) => {
    const current = isRowExpanded(group);
    setExpandedKeys((prev) => ({ ...prev, [group.key]: !current }));
  };

  return (
    <div>
      {/* Üst Bilgi Bandı */}
      <div
        style={{
          marginBottom: '12px',
          fontSize: '0.83rem',
          color: '#1e3a5f',
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          padding: '9px 14px',
          borderRadius: '10px',
        }}
      >
        💰 <b>Tesis Gözetmeksizin Toplu Fiyat Güncelleme:</b> Toplam <b>{validProducts.length}</b> ürün kaydı, aynı isimli olanlar birleştirilerek <b>{groups.length}</b> satırda listelendi. Sağdaki kutudan fiyatı tüm tesislerde tek seferde güncelleyebilir; tesis rozetine tıklayarak (veya farklı fiyatlı ürünlerde doğrudan alttaki kutulardan) <b>her tesise ayrı fiyat</b> girip kaydedebilirsiniz.
      </div>

      {/* Yapışkan Arama, Filtre ve Toplu Kaydet Çubuğu */}
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '12px 14px',
          marginBottom: '14px',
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
            placeholder="🔍 Ürün ara (örn: Hamburger, Soda, Çay, Kahve)..."
            style={{
              flex: '1 1 240px',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #ced4da',
              fontSize: '0.88rem',
            }}
          />

          <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn"
              onClick={() => setFilterMode('all')}
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                background: filterMode === 'all' ? '#1f2937' : '#f1f3f5',
                color: filterMode === 'all' ? '#fff' : '#333',
              }}
            >
              Tümü ({groups.length})
            </button>

            {diffCount > 0 && (
              <button
                type="button"
                className="btn"
                onClick={() => setFilterMode('diff')}
                style={{
                  padding: '6px 11px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: filterMode === 'diff' ? '#d97706' : '#fef3c7',
                  color: filterMode === 'diff' ? '#fff' : '#92400e',
                  border: '1px solid #fde68a',
                }}
              >
                ⚠️ Farklı Fiyatlılar ({diffCount})
              </button>
            )}

            {totalDirtyCount > 0 && (
              <button
                type="button"
                className="btn"
                onClick={() => setFilterMode('dirty')}
                style={{
                  padding: '6px 11px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: filterMode === 'dirty' ? '#2563eb' : '#dbeafe',
                  color: filterMode === 'dirty' ? '#fff' : '#1e40af',
                }}
              >
                📝 Değişenler ({totalDirtyCount})
              </button>
            )}
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as 'az' | 'count')}
            style={{
              padding: '7px 10px',
              borderRadius: '8px',
              border: '1px solid #ced4da',
              fontSize: '0.8rem',
              background: '#fff',
              cursor: 'pointer',
            }}
            title="Sıralama"
          >
            <option value="az">Sırala: A → Z</option>
            <option value="count">Sırala: Çok Tesisten Aza</option>
          </select>

          {totalDirtyCount > 0 && (
            <button
              type="button"
              className="btn"
              disabled={isSaving}
              onClick={handleSaveAllDirty}
              style={{
                background: '#16a34a',
                color: '#fff',
                padding: '8px 16px',
                fontSize: '0.85rem',
                fontWeight: 700,
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(22,163,74,0.3)',
              }}
            >
              {isSaving ? 'Kaydediliyor...' : `💾 Değişen Tüm Fiyatları Kaydet (${totalDirtyCount})`}
            </button>
          )}
        </div>
      </div>

      {/* Sade Ürün Fiyat Listesi */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {visibleGroups.map((group) => {
          const inputVal =
            draftGroupPrices[group.key] !== undefined
              ? draftGroupPrices[group.key]
              : String(group.defaultPrice);
          const groupDirty = dirtyGroupEntries[group.key] !== undefined;
          const anyDirty = isGroupDirty(group);
          const status = rowStatus[group.key];
          const expanded = isRowExpanded(group);

          return (
            <div
              key={group.key}
              style={{
                background: '#fff',
                borderRadius: '10px',
                padding: '8px 12px',
                border: status
                  ? '2px solid #16a34a'
                  : anyDirty
                    ? '2px solid #2563eb'
                    : group.hasPriceDiff
                      ? '1px solid #fcd34d'
                      : '1px solid #e5e7eb',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                {/* Küçük Görsel */}
                <img
                  src={group.imageUrl}
                  alt={group.displayName}
                  loading="lazy"
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '7px',
                    objectFit: 'cover',
                    background: '#eee',
                    flexShrink: 0,
                  }}
                />

                {/* Ürün Adı & Tesis Rozeti */}
                <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      color: '#111827',
                      lineHeight: 1.25,
                    }}
                  >
                    {group.displayName}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => toggleExpand(group)}
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: group.businessCount > 1 ? '#e0f2fe' : '#f3f4f6',
                        color: group.businessCount > 1 ? '#0369a1' : '#4b5563',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                      title="Tesis bazlı ayrı fiyat girmek için tıklayın"
                    >
                      {group.businessCount} tesis {group.items.length !== group.businessCount ? `(${group.items.length} kayıt)` : ''} {expanded ? '▲' : '▼'}
                    </button>

                    {group.hasPriceDiff && (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: '#fef3c7',
                          color: '#92400e',
                        }}
                      >
                        ⚠️ Farklı fiyat: ₺{group.minPrice} – ₺{group.maxPrice}
                      </span>
                    )}
                  </div>
                </div>

                {/* Tüm Tesislere Ortak Fiyat Kutusu + Kaydet */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      background: groupDirty ? '#eff6ff' : '#f8f9fa',
                      border: groupDirty ? '1.5px solid #2563eb' : '1px solid #ced4da',
                      borderRadius: '8px',
                      padding: '5px 9px',
                      width: '110px',
                    }}
                  >
                    <span
                      style={{
                        color: 'var(--color-primary)',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        marginRight: '4px',
                      }}
                    >
                      ₺
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={inputVal}
                      onChange={(e) =>
                        setDraftGroupPrices((prev) => ({ ...prev, [group.key]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveGroupAll(group);
                        }
                      }}
                      style={{
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSaveGroupAll(group)}
                    style={{
                      padding: '7px 12px',
                      borderRadius: '8px',
                      fontSize: '0.79rem',
                      fontWeight: 700,
                      background: groupDirty ? '#16a34a' : '#e9ecef',
                      color: groupDirty ? '#fff' : '#495057',
                      minWidth: '92px',
                    }}
                    title="Bu fiyatı bu ürünün bulunduğu tüm tesislerde aynı yap"
                  >
                    {group.hasPriceDiff ? '🌍 Tümüne Uygula' : '✓ Kaydet'}
                  </button>

                  {status && (
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#16a34a', whiteSpace: 'nowrap' }}>
                      {status}
                    </span>
                  )}
                </div>
              </div>

              {/* Tesis Bazlı Ayrı Fiyat Girişi Şeridi */}
              {expanded && (
                <div
                  style={{
                    marginTop: '9px',
                    paddingTop: '9px',
                    borderTop: '1px dashed #e5e7eb',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  {group.items.map((item) => {
                    const itemVal =
                      draftItemPrices[item.id] !== undefined
                        ? draftItemPrices[item.id]
                        : String(item.price);
                    const isItemDirty = dirtyItemEntries[item.id] !== undefined;
                    const singleStatus = itemStatus[item.id];

                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '5px 8px',
                          borderRadius: '8px',
                          background: singleStatus
                            ? '#f0fdf4'
                            : isItemDirty
                              ? '#eff6ff'
                              : '#f8fafc',
                          border: singleStatus
                            ? '1.5px solid #16a34a'
                            : isItemDirty
                              ? '1.5px solid #2563eb'
                              : '1px solid #e2e8f0',
                        }}
                      >
                        <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155' }}>
                          {businessNameById[item.businessId] || item.businessId}
                          {item.isActive === false ? ' (Yayın dışı)' : ''}:
                        </span>

                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            background: '#fff',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            padding: '2px 6px',
                            width: '74px',
                          }}
                        >
                          <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '0.78rem', marginRight: '2px' }}>
                            ₺
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={itemVal}
                            onChange={(e) =>
                              setDraftItemPrices((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSaveSingleItem(item);
                              }
                            }}
                            style={{
                              width: '100%',
                              border: 'none',
                              background: 'transparent',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              outline: 'none',
                            }}
                          />
                        </div>

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleSaveSingleItem(item)}
                          style={{
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            background: isItemDirty ? '#16a34a' : '#e2e8f0',
                            color: isItemDirty ? '#fff' : '#334155',
                          }}
                          title="Sadece bu tesisteki fiyatı kaydet"
                        >
                          Kaydet
                        </button>

                        {singleStatus && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#16a34a' }}>
                            {singleStatus}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {visibleGroups.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '32px',
              background: '#fff',
              borderRadius: '12px',
              color: '#6b7280',
              fontSize: '0.92rem',
            }}
          >
            Aramanıza uygun ürün bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
};

export default AllProductsPriceTable;
