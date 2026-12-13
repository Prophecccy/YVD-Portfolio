import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Sofa3D from '../components/Sofa3D';
import DualMarqueeGallery from '../components/DualMarqueeGallery';
import LiquidCursorReveal from '../components/LiquidCursorReveal';
import GoogleReviewsSection from '../components/GoogleReviewsSection';
import BangaloreServicesFaq from '../components/BangaloreServicesFaq';
import SeoHead from '../components/SeoHead';
import { SOFA_CATALOG } from '../data/sofas';
import { prefetchHyperspaceAtlas } from '../utils/deviceTier';
import { HOME_SEO } from '../utils/seo';
import { buildHomeJsonLd } from '../utils/schema';
import './Home.css';

const HERO_TRANSITION = {
  duration: 0.42,
  ease: [0.16, 1, 0.3, 1] as const,
};

const FEATURED_SOFA = SOFA_CATALOG[0];
const SECONDARY_SOFA = SOFA_CATALOG[1];
const TERTIARY_SOFA = SOFA_CATALOG[4];

const Home = () => {
  const [bespokeInView, setBespokeInView] = useState(false);
  const [showcaseInView, setShowcaseInView] = useState(false);
  const is3DReadyRef = useRef(false);
  const tryOpenRef = useRef<(() => void) | null>(null);
  const [heroCurtainState, setHeroCurtainState] = useState<'closed' | 'opening' | 'done'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'done';
    }
    return 'closed';
  });

  const handle3DReady = useCallback(() => {
    is3DReadyRef.current = true;
    tryOpenRef.current?.();
  }, []);

  const bespokeRef = useRef<HTMLDivElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();
  const homeJsonLd = useMemo(() => buildHomeJsonLd(), []);

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  useEffect(() => {
    if (heroCurtainState !== 'closed') return;

    let raf1 = 0;
    let raf2 = 0;
    let opened = false;
    let minHoldElapsed = false;
    let pageLoaded = document.readyState === 'complete';

    const tryOpen = (force = false) => {
      if (opened) return;
      if (!force && (!minHoldElapsed || !pageLoaded || !is3DReadyRef.current)) return;
      opened = true;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setHeroCurtainState('opening');
        });
      });
    };

    tryOpenRef.current = () => tryOpen();

    const minHoldTimer = window.setTimeout(() => {
      minHoldElapsed = true;
      tryOpen();
    }, 420);

    // Keep curtain sealed until page load + 3D shader warm-up finish (or 1800ms max so slow connections never hang)
    const fallbackTimer = window.setTimeout(() => {
      tryOpen(true);
    }, 1800);

    const handleLoad = () => {
      pageLoaded = true;
      tryOpen();
    };

    if (!pageLoaded) {
      window.addEventListener('load', handleLoad, { once: true });
    }

    return () => {
      tryOpenRef.current = null;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(minHoldTimer);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('load', handleLoad);
    };
  }, [heroCurtainState]);

  useEffect(() => {
    if (heroCurtainState !== 'opening') return;
    const doneTimer = window.setTimeout(() => {
      setHeroCurtainState('done');
    }, 1350);
    return () => window.clearTimeout(doneTimer);
  }, [heroCurtainState]);

  useEffect(() => {
    const handleScroll = () => {
      if (bespokeRef.current) {
        const rect = bespokeRef.current.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          setBespokeInView(true);
        }
      }
      if (showcaseRef.current) {
        const rect = showcaseRef.current.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          setShowcaseInView(true);
        }
      }
    };

    // Listen to scroll events on both window and document
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initial check in case they are already in view on load
    handleScroll();
    // Run another check after assets load
    window.addEventListener('load', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll);
      window.removeEventListener('load', handleScroll);
    };
  }, []);

  return (
    <div className="home-container">
      <SeoHead config={HOME_SEO} jsonLd={homeJsonLd} />
      {/* 1. Asymmetric 3-Column Bento Hero Section with Architectural Veil Reveal */}
      <section className="hero" id="hero" aria-label="Yadhu Associates Custom Sofas Bangalore Hero">
        {/* Full-viewport architectural curtain: portaled to body so it covers Navbar & ScrollCompanion */}
        {heroCurtainState !== 'done' &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className={`hero-intro-backdrop ${heroCurtainState === 'opening' ? 'is-open' : ''}`}
              aria-hidden="true"
            >
              <div className="hero-intro-veil hero-intro-veil-top" />
              <div className="hero-intro-veil hero-intro-veil-bottom" />

              <div className="hero-intro-stage">
                <div className="hero-cover-bar hero-cover-bar-top">
                  <span className="hero-cover-meta">YADHU ASSOCIATES</span>
                  <span className="hero-cover-meta">EST. BANGALORE</span>
                </div>

                <div className="hero-cover-center">
                  <img
                    src="/logo.png"
                    alt=""
                    className="hero-cover-logo"
                    width={72}
                    height={72}
                  />
                  <div className="hero-cover-rule" />
                  <div className="hero-cover-title">
                    <span className="hero-cover-line">We Craft</span>
                    <span className="hero-cover-line hero-cover-line-accent">Bespoke Seating</span>
                  </div>
                </div>

                <div className="hero-cover-bar hero-cover-bar-bottom">
                  <span className="hero-cover-meta">100% BESPOKE</span>
                  <span className="hero-cover-meta">SIGNATURE ARCHITECTURE</span>
                </div>
              </div>
            </div>,
            document.body
          )}

        <div className={`hero-portal-clip ${heroCurtainState === 'closed' ? 'is-veiled' : 'is-revealed'}`}>
          <div className="hero-bento">
          {/* Left Column: Title + Subhead + Secondary Detail Media */}
          <motion.div
            className="hero-cell hero-cell-headline"
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={HERO_TRANSITION}
          >
            <span className="tech-badge">
              Yadhu Associates &bull; Bangalore Custom Sofas &amp; Reupholstery
            </span>
            <h1>
              Built to your room. <br />
              <span className="glow-text">Never off a rack.</span>
            </h1>
            <p className="hero-subhead">
              Commission custom sofas, L-shaped sectionals, and full sofa repair &amp; reupholstery in Bangalore, shaped to your exact dimensions and fabric.
            </p>
          </motion.div>

          <motion.div
            className="hero-cell hero-cell-media"
            initial={{ y: 14, opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...HERO_TRANSITION, delay: 0.045 }}
          >
            <div className="hero-thumb-wrap">
              <img
                src={SECONDARY_SOFA.src}
                alt={`${SECONDARY_SOFA.name}, custom taupe chaise sectional crafted in Bangalore`}
                loading="eager"
                decoding="async"
                width={640}
                height={420}
              />
            </div>
          </motion.div>

          {/* Center Column: Tall Focal Product Image */}
          <motion.figure
            className="hero-cell hero-cell-focal"
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ ...HERO_TRANSITION, delay: 0.045 }}
          >
            <img
              src={FEATURED_SOFA.src}
              alt={`${FEATURED_SOFA.name}, bespoke L-shaped modular sectional by Yadhu Associates Bangalore`}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              width={900}
              height={1100}
            />
          </motion.figure>

          {/* Right Column: Showcase Sofa + Supporting Copy + Single Primary CTA */}
          <motion.figure
            className="hero-cell hero-cell-spec"
            initial={{ y: 14, opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...HERO_TRANSITION, delay: 0.09 }}
          >
            <img
              src={TERTIARY_SOFA.src}
              alt={`${TERTIARY_SOFA.name}, bespoke champagne modular sofa Bangalore`}
              loading="eager"
              decoding="async"
              width={640}
              height={420}
            />
          </motion.figure>

          <motion.div
            className="hero-cell hero-cell-note"
            initial={{ y: 14, opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...HERO_TRANSITION, delay: 0.12 }}
          >
            <span className="hero-meta-label">Tailored Fit</span>
            <p className="hero-note-text">
              Start from any silhouette in the gallery and adjust width, seat depth, and fabric to fit your floor plan.
            </p>
          </motion.div>

          <motion.div
            className="hero-cell hero-cell-cta"
            initial={{ y: 12, opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...HERO_TRANSITION, delay: 0.14 }}
          >
            <LiquidCursorReveal
              className="hero-cta-reveal-stage"
              revealSrc="/portfolio/hero-collage-atlas.webp"
              blobScale={0.9}
            >
              <Link
                to="/library"
                className="btn-primary hero-primary-cta"
                onPointerEnter={prefetchHyperspaceAtlas}
                onFocus={prefetchHyperspaceAtlas}
              >
                <span className="hero-cta-surface" aria-hidden="true" />
                <span className="hero-cta-label">Explore the Library</span>
                <span className="hero-cta-arrow-wrap" aria-hidden="true">
                  <ArrowRight size={17} />
                </span>
              </Link>
            </LiquidCursorReveal>
          </motion.div>
        </div>

        {/* Architectural Marquee Divider pinned to bottom */}
        <div className="tech-marquee-container">
          <div className="tech-marquee">
            <span>• YADHU ASSOCIATES • CUSTOM SOFAS &amp; FURNITURE • SIGNATURE CRAFTSMANSHIP • 100% BESPOKE • YADHU ASSOCIATES • CUSTOM SOFAS &amp; FURNITURE • SIGNATURE CRAFTSMANSHIP • 100% BESPOKE • </span>
          </div>
        </div>
        </div>
      </section>

      {/* 2. The Bespoke Process */}
      <section className="bespoke" id="bespoke">
        <div className="bespoke-grid">
          <div 
            ref={bespokeRef}
            className={`bespoke-image-wrapper ${bespokeInView ? 'is-visible' : ''}`}
          >
            <div className="bespoke-curtain" />
            <LiquidCursorReveal
              topSrc="/portfolio/bespoke-top.webp"
              topAlt="Ochre & Royal Blue Bespoke Sofa"
              revealSrc="/portfolio/bespoke-reveal.webp"
              hintLabel="Stir cursor to reveal finish"
            />
          </div>

          <div className="bespoke-content">
            <motion.div
              initial="hidden"
              animate={bespokeInView ? 'visible' : 'hidden'}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.1
                  }
                }
              }}
            >
              <motion.h2 
                className="section-title"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
              >
                Endless Options.
              </motion.h2>
              <motion.div 
                className="separator"
                variants={{
                  hidden: { scaleX: 0, originX: 0 },
                  visible: { scaleX: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
              />
              <motion.h3 
                className="section-subtitle"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
              >
                Uncompromising Quality.
              </motion.h3>
              <motion.p 
                className="section-text"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
              >
                Every Yadhu Associates piece is built in our HAL 3rd Stage &amp; Murugeshpalya shop in Bangalore, whether we are making a{' '}
                <Link to="/custom-sofas-bangalore" className="gold-link">
                  custom sofa or L-shaped sectional
                </Link>{' '}
                from scratch, or handling{' '}
                <Link to="/sofa-repair-bangalore" className="gold-link">
                  sofa repair &amp; reupholstery
                </Link>{' '}
                with fresh foam and fabric. Pick from over 500 fabric and Italian leather books on solid hardwood frames.
              </motion.p>
              
              <motion.ul 
                className="bespoke-features"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.08
                    }
                  }
                }}
              >
                {[
                  "Signature Hand-Stitching",
                  "Ergonomic Memory Foam",
                  "Hardwood Framework",
                  "Custom Dimensions"
                ].map((feature, idx) => (
                  <motion.li 
                    key={idx}
                    variants={{
                      hidden: { opacity: 0, x: -15 },
                      visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
                    }}
                  >
                    <span className="bullet"></span> {feature}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. The 3D Engine Showcase */}
      <section className="showcase-3d" id="showcase">
        <div 
          ref={showcaseRef}
          className={`showcase-black-cut ${showcaseInView ? 'is-visible' : ''}`}
        />
        
        <div className="newspaper-bg"></div>
        <div className="showcase-content">
          <Sofa3D onReady={handle3DReady} />
          <motion.div 
            className="showcase-text"
            initial="hidden"
            animate={showcaseInView ? 'visible' : 'hidden'}
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.12
                }
              }
            }}
          >
            <motion.h2
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
              }}
            >
              Signature Geometry.
            </motion.h2>
            <motion.div 
              className="separator showcase-separator" 
              style={{ margin: "1.5rem 0" }}
              variants={{
                hidden: { scaleX: 0, originX: 0 },
                visible: { scaleX: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
              }}
            />
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
              }}
            >
              Every piece we manufacture is a masterclass in structural integrity. We blend architectural precision with premium, hand-selected materials to deliver seating that acts as the absolute anchor of your living space.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* 4. Dual-Row Infinite Portfolio */}
      <DualMarqueeGallery />

      {/* 5. Google 5-Star Client Reviews */}
      <GoogleReviewsSection />

      {/* 6. Bangalore Services & Workshop FAQ */}
      <BangaloreServicesFaq />

    </div>
  );
};
export default Home;
