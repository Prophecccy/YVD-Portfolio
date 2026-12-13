import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getFlythroughAnchors, getFlythroughProgress, progressToSectionFloatIndex } from '../utils/deviceTier';
import './FlythroughLODStage.css';

interface FlythroughLODStageProps {
  active: boolean;
}

const HOME_LOD_CARDS = [
  {
    code: '01',
    title: 'Built to your room.',
    kicker: 'Vision • Architectural Hero',
    layout: 'bento',
  },
  {
    code: '02',
    title: 'Endless Options.',
    kicker: 'Bespoke • Custom Craft',
    layout: 'split',
  },
  {
    code: '03',
    title: 'Signature Geometry.',
    kicker: '3D Sculpture • Particle Form',
    layout: 'geometry',
  },
  {
    code: '04',
    title: 'The Portfolio.',
    kicker: 'Portfolio • 32 Custom Designs',
    layout: 'marquee',
  },
  {
    code: '05',
    title: 'Five-Star Impressions.',
    kicker: 'Reviews • Verified Google 5★',
    layout: 'reviews',
  },
  {
    code: '06',
    title: 'Services & FAQ.',
    kicker: 'Workshop • Custom Sofas & Repair',
    layout: 'services',
  },
  {
    code: '07',
    title: 'Design Your Legacy.',
    kicker: 'Contact • Yadhu Associates',
    layout: 'footer',
  },
] as const;

const LIBRARY_LOD_CARDS = [
  {
    code: '01',
    title: 'The Detailed Gallery',
    kicker: 'Intro • Curved Cylinder',
    layout: 'tunnel',
  },
  {
    code: '02',
    title: 'Curated Filters',
    kicker: 'Filter • Seating & Upholstery Color',
    layout: 'filters',
  },
  {
    code: '03',
    title: 'Gallery Collection',
    kicker: 'Catalog • 32 Custom Silhouettes',
    layout: 'grid',
  },
  {
    code: '04',
    title: 'Design Your Legacy.',
    kicker: 'Contact • Yadhu Associates',
    layout: 'footer',
  },
] as const;

const CUSTOM_SOFAS_LOD_CARDS = [
  {
    code: '01',
    title: 'Custom Sofas Bangalore.',
    kicker: 'Overview • Made-to-Measure Seating',
    layout: 'split',
  },
  {
    code: '02',
    title: 'Workshop Process.',
    kicker: 'Process • Frame, Foam & Upholstery',
    layout: 'services',
  },
  {
    code: '03',
    title: 'Client Reviews.',
    kicker: 'Reviews • Verified Google 5★',
    layout: 'reviews',
  },
  {
    code: '04',
    title: 'Custom Sofa FAQ.',
    kicker: 'FAQ • Sizing, Fabrics & Delivery',
    layout: 'filters',
  },
  {
    code: '05',
    title: 'Design Your Legacy.',
    kicker: 'Contact • Yadhu Associates',
    layout: 'footer',
  },
] as const;

const SOFA_REPAIR_LOD_CARDS = [
  {
    code: '01',
    title: 'Sofa Repair Bangalore.',
    kicker: 'Overview • Reupholstery & Refilling',
    layout: 'split',
  },
  {
    code: '02',
    title: 'Restoration Process.',
    kicker: 'Process • Strip, Rebuild & Re-Cover',
    layout: 'services',
  },
  {
    code: '03',
    title: 'Client Reviews.',
    kicker: 'Reviews • Verified Google 5★',
    layout: 'reviews',
  },
  {
    code: '04',
    title: 'Sofa Repair FAQ.',
    kicker: 'FAQ • Foam Density, Cost & Pickup',
    layout: 'filters',
  },
  {
    code: '05',
    title: 'Design Your Legacy.',
    kicker: 'Contact • Yadhu Associates',
    layout: 'footer',
  },
] as const;

// Smooth inclination angle (degrees) along continuous curved page waterfall
function rampAngleAt(s: number): number {
  if (s >= 0) {
    // Foreground flattens subtly toward viewer at bottom
    return Math.max(24, 46 - s * 10);
  }
  // Passed sections curve steeply upward toward top horizon sky
  return Math.min(84, 46 + (-s) * 20);
}

// Integrate seam-to-seam continuous spine position (y, z) with lightweight 6-step quadrature
function computeContinuousSpine(s: number, slabHeight: number): { y: number; z: number; rotX: number } {
  const steps = Math.max(1, Math.min(6, Math.ceil(Math.abs(s) * 3)));
  const ds = s / steps;
  let y = 0;
  let z = 0;

  for (let i = 0; i < steps; i++) {
    const midS = (i + 0.5) * ds;
    const rad = (rampAngleAt(midS) * Math.PI) / 180;
    const stepLen = ds * slabHeight;
    y += stepLen * Math.cos(rad);
    z += stepLen * Math.sin(rad);
  }

  return { y, z, rotX: rampAngleAt(s) };
}

const FlythroughLODStage: React.FC<FlythroughLODStageProps> = ({ active }) => {
  const location = useLocation();
  const isLibrary = location.pathname === '/library';
  const cards = isLibrary
    ? LIBRARY_LOD_CARDS
    : location.pathname === '/custom-sofas-bangalore'
      ? CUSTOM_SOFAS_LOD_CARDS
      : location.pathname === '/sofa-repair-bangalore'
        ? SOFA_REPAIR_LOD_CARDS
        : HOME_LOD_CARDS;

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coordTrRef = useRef<HTMLSpanElement>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    if (active) {
      const clamped = getFlythroughProgress();
      targetProgressRef.current = clamped;
      currentProgressRef.current = clamped;
    }
  }, [active]);

  useEffect(() => {
    const onProgress = (ev: Event) => {
      const custom = ev as CustomEvent<number>;
      if (typeof custom.detail === 'number') {
        targetProgressRef.current = Math.min(1, Math.max(0, custom.detail));
      }
    };
    window.addEventListener('yvd-fly-progress', onProgress);
    return () => window.removeEventListener('yvd-fly-progress', onProgress);
  }, []);

  useEffect(() => {
    if (!active) return;

    let rafId = 0;
    const isMobile = window.innerWidth < 768;
    const slabHeight = isMobile ? 310 : 440;
    const halfSlabHeight = slabHeight * 0.5;
    const prevZIndices = new Array<number>(cards.length).fill(-1);
    let prevNearestIdx = -1;

    const applyProgress = (p: number) => {
      const anchors = getFlythroughAnchors();
      const floatIdx = progressToSectionFloatIndex(p, anchors, cards.length);
      let nearestIdx = 0;
      let nearestAbsS = Infinity;

      cards.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const s = idx - floatIdx;
        const absS = Math.abs(s);
        if (absS < nearestAbsS) {
          nearestAbsS = absS;
          nearestIdx = idx;
        }

        const { y, z, rotX } = computeContinuousSpine(s, slabHeight);

        let opacity = 1;
        if (s > 1.35 || s < -3.4) {
          opacity = 0;
        } else if (s > 0.65) {
          opacity = Math.max(0, 1 - (s - 0.65) / 0.7);
        } else if (s < -2.1) {
          opacity = Math.max(0, 1 - (-s - 2.1) / 1.3);
        }

        el.style.transform = `translate3d(-50%, ${(y - halfSlabHeight).toFixed(1)}px, ${z.toFixed(
          1
        )}px) rotateX(${rotX.toFixed(1)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';

        const nextZ = Math.round(100 - absS * 10);
        if (nextZ !== prevZIndices[idx]) {
          prevZIndices[idx] = nextZ;
          el.style.zIndex = String(nextZ);
        }
      });

      if (nearestIdx !== prevNearestIdx) {
        prevNearestIdx = nearestIdx;
        navRowRefs.current.forEach((rowEl, i) => {
          rowEl?.classList.toggle('is-current', i === nearestIdx);
        });
        if (coordTrRef.current && cards[nearestIdx]) {
          coordTrRef.current.textContent = `SPATIAL INDEX // ${cards[nearestIdx].code}`;
        }
      }
    };

    const renderCurve = () => {
      rafId = 0;
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) < 0.0005) {
        currentProgressRef.current = targetProgressRef.current;
        applyProgress(currentProgressRef.current);
        return;
      }

      currentProgressRef.current += diff * 0.28;
      applyProgress(currentProgressRef.current);

      if (activeRef.current) {
        rafId = requestAnimationFrame(renderCurve);
      }
    };

    const wakeLoop = () => {
      if (activeRef.current && rafId === 0) {
        rafId = requestAnimationFrame(renderCurve);
      }
    };

    applyProgress(currentProgressRef.current);
    window.addEventListener('yvd-fly-progress', wakeLoop);
    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener('yvd-fly-progress', wakeLoop);
    };
  }, [active, cards]);

  return (
    <div className={`flythrough-lod-stage ${active ? 'is-active' : ''}`} aria-hidden="true">
      {/* Flanking 3D Architectural Telemetry Space */}
      <div className="flythrough-lod-backdrop">
        <div className="flythrough-lod-glow" />
        <div className="flythrough-reticle reticle-left" />
        <div className="flythrough-reticle reticle-right" />
        <span className="flythrough-coord coord-tl">AXIS Y-Z // 46°–84° WARP</span>
        <span ref={coordTrRef} className="flythrough-coord coord-tr">SPATIAL INDEX // {cards[0]?.code}</span>
      </div>

      {/* Left Mini Chapter Navigation Rail mirroring video layout */}
      <aside className="flythrough-side-nav">
        <span className="fly-nav-label">SECTIONS</span>
        {cards.map((c, idx) => (
          <div
            key={c.code}
            ref={(el) => {
              navRowRefs.current[idx] = el;
            }}
            className={`fly-nav-row ${idx === 0 ? 'is-current' : ''}`}
          >
            <span className="fly-nav-code">{c.code}</span>
            <span className="fly-nav-name">{c.title.replace('.', '')}</span>
          </div>
        ))}
      </aside>

      {/* Perspective Ramp Corridor */}
      <div className="flythrough-lod-viewport">
        <div className="flythrough-lod-curve-space">
          {cards.map((card, idx) => {
            return (
              <div
                key={card.code}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`lod-slab lod-slab--${card.layout}`}
              >
                <div className="lod-slab-head">
                  <span className="lod-code">{card.code}</span>
                  <span className="lod-kicker">{card.kicker}</span>
                  <span className="lod-title">{card.title}</span>
                </div>

                {/* High-Elevation Popped 3D Modules */}
                <div className="lod-scene">
                  {card.layout === 'bento' && (
                    <div className="lod-bento">
                      <div className="lod-panel lod-z-mid">
                        <span className="lod-mini-tag">Yadhu Associates</span>
                        <strong>BUILT TO YOUR ROOM. NEVER OFF A RACK.</strong>
                        <span className="lod-mini-sub">Tailored widths, depths &amp; upholstery</span>
                      </div>
                      <div className="lod-photo-frame lod-z-pop">
                        <img src="/portfolio/flythrough/sofa-1.webp" alt="" loading="eager" decoding="async" />
                        <span className="lod-float-badge">01 / Taupe Sectional</span>
                      </div>
                      <div className="lod-panel lod-panel-right lod-z-high">
                        <span className="lod-mini-tag">Warm Taupe</span>
                        <span className="lod-cta-chip">Explore Library &rarr;</span>
                      </div>
                    </div>
                  )}

                  {card.layout === 'split' && (
                    <div className="lod-split">
                      <div className="lod-photo-frame lod-z-pop">
                        <img src="/portfolio/flythrough/sofa-2.webp" alt="" loading="eager" decoding="async" />
                      </div>
                      <div className="lod-panel lod-z-mid">
                        <span className="lod-mini-tag">Endless Options</span>
                        <strong>Hand-Stitched Craftsmanship</strong>
                        <div className="lod-feature-chips lod-z-high">
                          <span>500+ Fabrics</span>
                          <span>Italian Leathers</span>
                          <span>Hardwood Core</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {card.layout === 'geometry' && (
                    <div className="lod-geometry">
                      <div className="lod-particle-orbit lod-z-pop">
                        <span className="orbit-ring outer" />
                        <span className="orbit-ring inner" />
                        <span className="orbit-core" />
                      </div>
                      <div className="lod-panel lod-z-mid">
                        <span className="lod-mini-tag">GPU Fluid Curl Physics</span>
                        <strong>Cursor-Carved Particle Dissolve</strong>
                        <span className="lod-mini-sub">Real-time FBO particle sculpture</span>
                      </div>
                    </div>
                  )}

                  {card.layout === 'marquee' && (
                    <div className="lod-marquee">
                      <div className="lod-marquee-strip lod-z-pop">
                        {[
                          '/portfolio/flythrough/sofa-12.webp',
                          '/portfolio/flythrough/sofa-28.webp',
                          '/portfolio/flythrough/sofa-35.webp',
                          '/portfolio/flythrough/sofa-23.webp',
                        ].map((src) => (
                          <div key={src} className="lod-mini-thumb">
                            <img src={src} alt="" loading="eager" decoding="async" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {card.layout === 'tunnel' && (
                    <div className="lod-tunnel">
                      <div className="lod-tunnel-rings lod-z-pop">
                        <span className="t-ring t1" />
                        <span className="t-ring t2" />
                        <span className="t-ring t3" />
                      </div>
                      <div className="lod-tunnel-thumbs lod-z-mid">
                        <img src="/portfolio/flythrough/sofa-1.webp" alt="" loading="eager" decoding="async" />
                        <img src="/portfolio/flythrough/sofa-2.webp" alt="" loading="eager" decoding="async" />
                        <img src="/portfolio/flythrough/sofa-35.webp" alt="" loading="eager" decoding="async" />
                      </div>
                    </div>
                  )}

                  {card.layout === 'filters' && (
                    <div className="lod-filters">
                      <div className="lod-tabs lod-z-mid">
                        <span className="active">All Seating</span>
                        <span>Sectionals</span>
                        <span>Grand Sofas</span>
                        <span>Loveseats</span>
                        <span>Chairs</span>
                      </div>
                      <div className="lod-swatches lod-z-pop">
                        {[
                          '#F2EFE9',
                          '#C2B49F',
                          '#8A8D8F',
                          '#8E5338',
                          '#E3B928',
                          '#286E61',
                          '#235689',
                        ].map((hex) => (
                          <span key={hex} className="lod-swatch" style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    </div>
                  )}

                  {card.layout === 'grid' && (
                    <div className="lod-grid">
                      {[
                        '/portfolio/flythrough/sofa-1.webp',
                        '/portfolio/flythrough/sofa-28.webp',
                        '/portfolio/flythrough/sofa-30.webp',
                        '/portfolio/flythrough/sofa-35.webp',
                      ].map((src) => (
                        <div key={src} className="lod-grid-card lod-z-pop">
                          <img src={src} alt="" loading="eager" decoding="async" />
                        </div>
                      ))}
                    </div>
                  )}

                  {card.layout === 'reviews' && (
                    <div className="lod-reviews">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="lod-panel lod-z-pop">
                          <span className="lod-mini-tag">★★★★★ Verified</span>
                          <span className="lod-mini-sub">Google 5-Star Client Impression</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {card.layout === 'services' && (
                    <div className="lod-services">
                      {[
                        { tag: '01 / Custom', sub: 'Made-to-Measure Sofas & L-Sectionals' },
                        { tag: '02 / Restore', sub: 'Reupholstery & 40-Density Foam Refill' },
                        { tag: '03 / Guide', sub: 'Bangalore Workshop Specs & FAQ' },
                      ].map((item) => (
                        <div key={item.tag} className="lod-panel lod-z-pop">
                          <span className="lod-mini-tag">{item.tag}</span>
                          <span className="lod-mini-sub">{item.sub}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {card.layout === 'footer' && (
                    <div className="lod-footer">
                      <div className="lod-panel lod-z-mid">
                        <span className="lod-mini-tag">Yadhu Associates &bull; Vivid Designs</span>
                        <strong>Commission Custom Sofas &amp; Interiors</strong>
                      </div>
                      <div className="lod-footer-pills lod-z-pop">
                        <span className="lod-cta-chip">WhatsApp Studio</span>
                        <span className="lod-cta-chip dark">+91 93411 33441</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FlythroughLODStage;
