import { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Layers, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SOFA_CATALOG, COLOR_FILTERS } from '../data/sofas';
import type { Sofa, SofaCategory, SofaColor } from '../data/sofas';
import HyperspaceArchiveIntro from '../components/HyperspaceArchiveIntro';
import SeoHead from '../components/SeoHead';
import { isLowPowerDevice, toGridThumbSrc } from '../utils/deviceTier';
import { LIBRARY_SEO } from '../utils/seo';
import { buildLibraryJsonLd } from '../utils/schema';
import './Library.css';

type CategoryFilter = 'all' | SofaCategory;
type ColorFilter = 'all' | SofaColor;
type SortMode = 'set' | 'color' | 'name';

const COLOR_ORDER: Record<SofaColor, number> = {
  white: 0,
  beige: 1,
  grey: 2,
  brown: 3,
  yellow: 4,
  green: 5,
  blue: 6,
};

const CATEGORY_LABELS: { label: string; value: CategoryFilter }[] = [
  { label: 'All Seating', value: 'all' },
  { label: 'Sectionals', value: 'sectional' },
  { label: 'Grand Sofas', value: 'sofa' },
  { label: 'Loveseats', value: 'loveseat' },
  { label: 'Accent Chairs', value: 'chair' },
];

const VALID_CATEGORIES = new Set<CategoryFilter>(['all', 'sectional', 'sofa', 'loveseat', 'chair']);

const Library = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') as CategoryFilter | null;
  const activeFilter: CategoryFilter =
    categoryParam && VALID_CATEGORIES.has(categoryParam) ? categoryParam : 'all';
  const [activeColor, setActiveColor] = useState<ColorFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('set');
  const [selectedSofa, setSelectedSofa] = useState<Sofa | null>(null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const libraryJsonLd = useMemo(() => buildLibraryJsonLd(), []);

  const handleCategoryChange = (nextFilter: CategoryFilter) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextFilter === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextFilter);
    }
    setSearchParams(nextParams, { replace: true });
  };

  // Reset scroll to top on page mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  // Hide global navbar & quick-scroll rail whenever inspect modal is open
  useEffect(() => {
    if (selectedSofa) {
      document.body.classList.add('is-modal-open');
    } else {
      document.body.classList.remove('is-modal-open');
    }
    return () => {
      document.body.classList.remove('is-modal-open');
    };
  }, [selectedSofa]);

  // Genie Scroll: velocity-driven taper & pinch on catalog grid cards (skipped on low-power devices)
  useEffect(() => {
    if (isLowPowerDevice()) return;

    let lastY = window.scrollY;
    let smoothVel = 0;
    let rafId: number | null = null;

    const updateVars = (v: number) => {
      const grid = gridRef.current;
      if (!grid) return;
      const clamped = Math.max(-18, Math.min(18, v));
      const absV = Math.abs(clamped);
      const skew = clamped * -0.22;
      const tilt = clamped * 0.52;
      const pinchX = 1 - Math.min(0.055, absV * 0.0032);
      const stretchY = 1 + Math.min(0.04, absV * 0.0022);
      grid.style.setProperty('--genie-skew', `${skew.toFixed(2)}deg`);
      grid.style.setProperty('--genie-tilt', `${tilt.toFixed(2)}deg`);
      grid.style.setProperty('--genie-pinch', pinchX.toFixed(4));
      grid.style.setProperty('--genie-stretch', stretchY.toFixed(4));
    };

    const tick = () => {
      const currY = window.scrollY;
      const delta = currY - lastY;
      lastY = currY;
      smoothVel += (delta - smoothVel) * 0.24;

      if (Math.abs(smoothVel) < 0.08 && Math.abs(delta) < 0.08) {
        smoothVel = 0;
        updateVars(0);
        rafId = null;
        return;
      }

      updateVars(smoothVel);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (rafId === null) {
        lastY = window.scrollY;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || isLowPowerDevice()) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - ny) * 8;
    const ry = (nx - 0.5) * 9;
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const openSofaModal = (sofa: Sofa) => {
    setSelectedSofa(sofa);
    setActiveGalleryIdx(0);
  };

  // Escape key closes the details modal naturally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedSofa(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter by category + color, then apply selected sort order
  const filteredSofas = useMemo(() => {
    const filtered = SOFA_CATALOG.filter((sofa) => {
      const matchesCategory = activeFilter === 'all' || sofa.category === activeFilter;
      const matchesColor = activeColor === 'all' || sofa.colors.includes(activeColor);
      return matchesCategory && matchesColor;
    });

    if (sortMode === 'color') {
      return [...filtered].sort((a, b) => {
        const rankA = COLOR_ORDER[a.colors[0]] ?? 99;
        const rankB = COLOR_ORDER[b.colors[0]] ?? 99;
        if (rankA !== rankB) return rankA - rankB;
        return a.colorLabel.localeCompare(b.colorLabel);
      });
    }

    if (sortMode === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }

    return filtered;
  }, [activeFilter, activeColor, sortMode]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  const modalImages = selectedSofa
    ? selectedSofa.gallery && selectedSofa.gallery.length > 0
      ? selectedSofa.gallery
      : [selectedSofa.src]
    : [];

  return (
    <div className="library-container">
      <SeoHead config={LIBRARY_SEO} jsonLd={libraryJsonLd} />
      {/* 1. Hyperspace Tunnel Archive Intro */}
      <HyperspaceArchiveIntro onSelectSofa={openSofaModal} />

      <div id="archive-catalog" className="library-catalog">
        <div className="library-catalog-nav">
          <Link to="/" className="btn-secondary library-back-btn">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Main</span>
          </Link>
        </div>

        <header className="library-header">
          <span className="tech-badge">Bangalore Custom Sofa Catalog</span>
          <h1>Bespoke Sofa Archive</h1>
          <div className="separator" />
          <p>
            Every L-shaped sectional, grand sofa, sofa-cum-bed, loveseat, and accent chair can be custom-built to your room dimensions and upholstered in 500+ fabrics or Italian leathers at our HAL 3rd Stage, Bangalore workshop.
          </p>
        </header>

        {/* 2. Category Filter Chips */}
        <div className="filter-bar" role="tablist" aria-label="Filter by seating type">
          {CATEGORY_LABELS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`filter-btn ${activeFilter === filter.value ? 'active' : ''}`}
              onClick={() => handleCategoryChange(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* 3. Color Swatch Filter Bar */}
        <div className="color-filter-bar" role="group" aria-label="Filter by upholstery color">
          {COLOR_FILTERS.map((colorOpt) => {
            const count = SOFA_CATALOG.filter((s) => {
              const matchesCat = activeFilter === 'all' || s.category === activeFilter;
              const matchesCol = colorOpt.value === 'all' || s.colors.includes(colorOpt.value);
              return matchesCat && matchesCol;
            }).length;

            return (
              <button
                key={colorOpt.value}
                type="button"
                className={`color-chip ${activeColor === colorOpt.value ? 'active' : ''}`}
                onClick={() => setActiveColor(colorOpt.value)}
                disabled={count === 0 && colorOpt.value !== 'all'}
              >
                <span
                  className="color-swatch-dot"
                  style={{ background: colorOpt.hex }}
                  aria-hidden="true"
                />
                <span>{colorOpt.label}</span>
                <span className="color-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* 4. Catalog Meta Bar + Sort Toggle */}
        <div className="catalog-toolbar">
          <span className="catalog-count">
            Showing <strong>{filteredSofas.length}</strong> of {SOFA_CATALOG.length} designs
          </span>
          <div className="sort-pills" role="group" aria-label="Sort designs">
            <span className="sort-label">Sort:</span>
            {(
              [
                { value: 'set', label: 'Grouped Sets' },
                { value: 'color', label: 'By Color' },
                { value: 'name', label: 'A–Z' },
              ] as { value: SortMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`sort-pill ${sortMode === opt.value ? 'active' : ''}`}
                onClick={() => setSortMode(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5. High-Fidelity Product Cards Grid */}
        {filteredSofas.length === 0 ? (
          <div className="empty-filter-state">
            <p>No seating designs match this category and color combination.</p>
            <button
              type="button"
              className="filter-btn active"
              onClick={() => {
                handleCategoryChange('all');
                setActiveColor('all');
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <motion.div
            ref={gridRef}
            className="product-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            key={`${activeFilter}-${activeColor}-${sortMode}`}
          >
            {filteredSofas.map((sofa) => {
              const viewCount = sofa.gallery?.length ?? 1;
              const secondarySrc = viewCount > 1 ? sofa.gallery?.[1] : undefined;
              return (
                <motion.div
                  key={sofa.id}
                  className="product-card"
                  variants={cardVariants}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={handleCardPointerLeave}
                  onClick={() => openSofaModal(sofa)}
                >
                  <div className="card-tilt-shell">
                    <div className="product-image-wrapper">
                      <img
                        src={toGridThumbSrc(sofa.src)}
                        alt={`${sofa.name} — ${sofa.colorLabel} custom ${sofa.category} by Yadhu Associates Bangalore`}
                        loading="lazy"
                        decoding="async"
                        className="card-primary-img"
                      />
                      {secondarySrc && (
                        <img
                          src={toGridThumbSrc(secondarySrc)}
                          alt={`${sofa.name} alternate angle — bespoke ${sofa.category} Bangalore`}
                          loading="lazy"
                          decoding="async"
                          className="card-secondary-img"
                        />
                      )}
                    </div>
                    <div className="product-card-details">
                      <div className="editorial-meta-top">
                        <span className="editorial-index">{sofa.category}</span>
                        {(viewCount > 1 || sofa.setName) && (
                          <span className="editorial-set-tag">
                            <Layers size={11} aria-hidden="true" />
                            <span>{viewCount > 1 ? `${viewCount} Photos` : sofa.setName}</span>
                          </span>
                        )}
                      </div>
                      <h3>{sofa.name}</h3>
                      <p>{sofa.description}</p>
                      <div className="editorial-card-footer">
                        <span className="card-color-row">
                          <span
                            className="color-swatch-dot"
                            style={{ backgroundColor: sofa.colorHex }}
                            aria-hidden="true"
                          />
                          <span>{sofa.colorLabel}</span>
                        </span>
                        <span className="editorial-inspect-cue">
                          <span>Inspect</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* 6. Fullscreen Details Drawer Modal Overlay (portaled above Navbar & ScrollCompanion) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedSofa && (
              <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setSelectedSofa(null)}
              >
                <motion.div
                  className="modal-content-wrapper"
                  initial={{ scale: 0.96, y: 14, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.96, y: 10, opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="modal-close-btn"
                    onClick={() => setSelectedSofa(null)}
                    aria-label="Close details"
                  >
                    <X size={20} />
                  </button>

                  {/* Left Side: Full Uncropped Photo Frame */}
                  <div className="modal-media">
                    <img
                      src={modalImages[activeGalleryIdx] ?? selectedSofa.src}
                      alt={selectedSofa.name}
                    />
                  </div>

                  {/* Right Side: Clean Overview & Angle Switcher */}
                  <div className="modal-specs-container">
                    <div className="modal-meta-row">
                      <span className="modal-header-meta">{selectedSofa.category}</span>
                      <span className="modal-color-tag">
                        <span
                          className="color-swatch-dot"
                          style={{ backgroundColor: selectedSofa.colorHex }}
                          aria-hidden="true"
                        />
                        {selectedSofa.colorLabel}
                      </span>
                    </div>
                    <h2>{selectedSofa.name}</h2>
                    <p className="modal-description">{selectedSofa.description}</p>

                    {selectedSofa.setName && (
                      <div className="modal-set-note">
                        <Layers size={14} aria-hidden="true" />
                        <span>Part of {selectedSofa.setName}</span>
                      </div>
                    )}

                    {modalImages.length > 1 && (
                      <div className="modal-angles-block">
                        <span className="modal-angles-label">Photos in this set</span>
                        <div className="modal-gallery-thumbs" role="group" aria-label="Angle views">
                          {modalImages.map((imgSrc, idx) => (
                            <button
                              key={imgSrc}
                              type="button"
                              className={`modal-thumb-btn ${activeGalleryIdx === idx ? 'active' : ''}`}
                              onClick={() => setActiveGalleryIdx(idx)}
                              aria-label={`View angle ${idx + 1}`}
                            >
                              <img src={imgSrc} alt={`${selectedSofa.name} angle ${idx + 1}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};

export default Library;
