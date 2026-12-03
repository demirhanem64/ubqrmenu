import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Image as ImageIcon, LayoutGrid } from 'lucide-react';
import { ALLERGENS, AllergenIcon } from '../constants/allergens';
import './AllergenGuideModal.css';

interface AllergenGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  highlightIds?: number[];
}

const AllergenGuideModal: React.FC<AllergenGuideModalProps> = ({
  isOpen,
  onClose,
  highlightIds = [],
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'poster'>('list');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="allergen-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="allergen-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="allergen-guide-title"
          >
            <div className="allergen-modal-header">
              <div className="allergen-modal-title-wrap">
                <div className="allergen-modal-badge-icon">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h2 id="allergen-guide-title" className="allergen-modal-title">
                    Gıda Alerjiniz Var mı?
                  </h2>
                  <p className="allergen-modal-subtitle">
                    En Önemli 14 Alerjen Rehberi
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="allergen-modal-close"
                onClick={onClose}
                aria-label="Kapat"
              >
                <X size={20} />
              </button>
            </div>

            <div className="allergen-modal-alert-banner">
              GIDA ALERJİNİZ VARSA SİPARİŞ VERMEDEN ÖNCE BİLGİ İSTEYİNİZ!
            </div>

            <div className="allergen-modal-tabs">
              <button
                type="button"
                className={`allergen-tab-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <LayoutGrid size={14} />
                1–14 Alerjen Listesi
              </button>
              <button
                type="button"
                className={`allergen-tab-btn ${viewMode === 'poster' ? 'active' : ''}`}
                onClick={() => setViewMode('poster')}
              >
                <ImageIcon size={14} />
                Resmi Bakanlık Afişi
              </button>
            </div>

            <div className="allergen-modal-body">
              {viewMode === 'list' ? (
                <div className="allergen-guide-grid">
                  {ALLERGENS.map((allergen) => {
                    const isHighlighted = highlightIds.includes(allergen.id);
                    return (
                      <div
                        key={allergen.id}
                        className={`allergen-guide-item ${isHighlighted ? 'highlighted' : ''}`}
                      >
                        <div className="allergen-guide-item-top">
                          <span className="allergen-guide-number">{allergen.id}</span>
                          <span
                            className="allergen-guide-icon-circle"
                            style={{ color: allergen.color, backgroundColor: allergen.bgColor }}
                          >
                            <AllergenIcon id={allergen.id} size={18} />
                          </span>
                        </div>
                        <div className="allergen-guide-text">
                          <strong className="allergen-guide-short">{allergen.shortName}</strong>
                          <span className="allergen-guide-desc">{allergen.name}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="allergen-poster-wrap">
                  <img
                    src="/assets/alerjen-afis.jpg"
                    alt="T.C. Tarım ve Orman Bakanlığı - En Önemli 14 Alerjen Afişi"
                    className="allergen-poster-img"
                  />
                </div>
              )}
            </div>

            <div className="allergen-modal-footer">
              <span className="allergen-modal-note">
                Menüdeki ürünlerin üzerinde yer alan numaralar yukarıdaki alerjenleri ifade eder.
              </span>
              <button type="button" className="btn btn-primary allergen-modal-ok" onClick={onClose}>
                Anladım, Menüye Geç
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AllergenGuideModal;
