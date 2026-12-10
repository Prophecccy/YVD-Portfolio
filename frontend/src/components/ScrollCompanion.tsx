import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, useScroll, useSpring, useTransform, useMotionValue, useMotionValueEvent } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { ArrowUp, ArrowDown, GripVertical } from 'lucide-react';
import { setFlythroughProgress } from '../utils/deviceTier';
import './ScrollCompanion.css';

interface SectionItem {
  id: string;
  code: string;
  label: string;
}

const HOME_SECTIONS: SectionItem[] = [
  { id: 'hero', code: '01', label: 'Vision' },
  { id: 'bespoke', code: '02', label: 'Bespoke' },
  { id: 'showcase', code: '03', label: 'Geometry' },
  { id: 'portfolio', code: '04', label: 'Portfolio' },
  { id: 'reviews', code: '05', label: 'Reviews' },
  { id: 'contact', code: '06', label: 'Contact' },
];

const LIBRARY_SECTIONS: SectionItem[] = [
  { id: 'top', code: '01', label: 'Gallery' },
  { id: 'archive-catalog', code: '02', label: 'Catalog' },
  { id: 'contact', code: '03', label: 'Contact' },
];

interface ScrollCompanionProps {
  onFlythroughChange?: (active: boolean, sectionIndex?: number) => void;
}

function getLayoutOffsetTop(el: HTMLElement): number {
  let top = 0;
  let cur: HTMLElement | null = el;
  while (cur) {
    top += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return top;
}

const ScrollCompanion: React.FC<ScrollCompanionProps> = ({ onFlythroughChange }) => {
  const location = useLocation();
  const sections = useMemo(
    () => (location.pathname === '/library' ? LIBRARY_SECTIONS : HOME_SECTIONS),
    [location.pathname]
  );

  const railRef = useRef<HTMLDivElement>(null);
  const isFlythroughRef = useRef(false);
  const onFlythroughChangeRef = useRef(onFlythroughChange);
  useEffect(() => {
    onFlythroughChangeRef.current = onFlythroughChange;
  }, [onFlythroughChange]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFlythrough, setIsFlythrough] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  // Direct motion value used while dragging so cursor <-> handle stays locked 1:1 with zero spring lag
  const displayProgress = useMotionValue(0);

  useMotionValueEvent(smoothScroll, 'change', (latest) => {
    if (!isFlythroughRef.current) {
      displayProgress.set(latest);
    }
  });

  const travelerTop = useTransform(displayProgress, [0, 1], ['0%', '100%']);
  const ringRotate = useTransform(displayProgress, [0, 1], [0, 360]);

  const cachedOffsetsRef = useRef<number[]>([]);
  const prevPctRef = useRef(-1);
  const prevIdxRef = useRef(-1);
  const flyHudPctRef = useRef<HTMLSpanElement>(null);
  const flyHudSectionRef = useRef<HTMLSpanElement>(null);
  const travelerCodeRef = useRef<HTMLSpanElement>(null);
  const travelerLabelRef = useRef<HTMLSpanElement>(null);
  const dragPctRef = useRef<HTMLSpanElement>(null);

  const measureSectionOffsets = useCallback(() => {
    cachedOffsetsRef.current = sections.map((sec) => {
      if (sec.id === 'top') return 0;
      const el = document.getElementById(sec.id);
      return el ? getLayoutOffsetTop(el) : 0;
    });
  }, [sections]);

  const computeSectionFromScrollY = useCallback((scrollYVal: number): number => {
    const triggerY = scrollYVal + window.innerHeight * 0.45;
    let current = 0;
    const offsets = cachedOffsetsRef.current;
    for (let i = 0; i < offsets.length; i++) {
      if (triggerY >= offsets[i]) {
        current = i;
      }
    }
    return current;
  }, []);

  useEffect(() => {
    measureSectionOffsets();
    const ro = new ResizeObserver(measureSectionOffsets);
    ro.observe(document.documentElement);
    window.addEventListener('resize', measureSectionOffsets, { passive: true });
    window.addEventListener('load', measureSectionOffsets, { passive: true });

    const updateActiveSection = () => {
      if (isFlythroughRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.round(Math.min(1, Math.max(0, window.scrollY / maxScroll)) * 100);
      const nextIdx = computeSectionFromScrollY(window.scrollY);
      if (pct !== prevPctRef.current) {
        prevPctRef.current = pct;
        setScrollPercent(pct);
      }
      if (nextIdx !== prevIdxRef.current) {
        prevIdxRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    };

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureSectionOffsets);
      window.removeEventListener('load', measureSectionOffsets);
      window.removeEventListener('scroll', updateActiveSection);
    };
  }, [computeSectionFromScrollY, measureSectionOffsets]);

  const scrollToSection = useCallback((id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleMedallionClick = useCallback(() => {
    const isLast = activeIndex >= sections.length - 1;
    if (isLast) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      scrollToSection(sections[activeIndex + 1].id);
    }
  }, [activeIndex, sections, scrollToSection]);

  const handleScrubPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.companion-tick')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    if (location.pathname === '/library') {
      handleMedallionClick();
      return;
    }

    e.preventDefault();
    const startY = e.clientY;
    let activatedFly = false;
    let latestProgress = displayProgress.get();

    // Cache layout offsets once on drag start — zero DOM reads per pointermove frame!
    const railRect = railRef.current?.getBoundingClientRect();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const sectionOffsets = sections.map((sec) => {
      if (sec.id === 'top') return 0;
      const el = document.getElementById(sec.id);
      return el ? getLayoutOffsetTop(el) : 0;
    });

    const getIdxForProgress = (p: number): number => {
      if (location.pathname === '/library') {
        if (p < 0.28) return 0;
        if (p < 0.56) return 1;
        if (p < 0.85) return 2;
        return 3;
      }
      const triggerY = p * maxScroll + window.innerHeight * 0.45;
      let idx = 0;
      sectionOffsets.forEach((off, i) => {
        if (triggerY >= off) idx = i;
      });
      return idx;
    };

    const scrubToClientY = (clientY: number) => {
      if (!railRect) return;
      const p = Math.min(1, Math.max(0, (clientY - railRect.top) / Math.max(1, railRect.height)));
      latestProgress = p;

      displayProgress.set(p);
      setFlythroughProgress(p);
      window.dispatchEvent(new CustomEvent('yvd-fly-progress', { detail: p }));

      // Direct DOM updates during drag: zero React re-renders on ScrollCompanion, App, or FlythroughLODStage
      const pct = Math.round(p * 100);
      prevPctRef.current = pct;
      const pctLabel = `${pct}%`;
      if (flyHudPctRef.current) flyHudPctRef.current.textContent = pctLabel;
      if (dragPctRef.current) dragPctRef.current.textContent = pctLabel;

      const lodIdx = getIdxForProgress(p);
      const navIdx =
        location.pathname === '/library'
          ? lodIdx === 0
            ? 0
            : lodIdx <= 2
              ? 1
              : 2
          : Math.min(lodIdx, sections.length - 1);

      if (navIdx !== prevIdxRef.current) {
        prevIdxRef.current = navIdx;
        const sec = sections[navIdx] || sections[0];
        if (flyHudSectionRef.current) flyHudSectionRef.current.textContent = `${sec.code} ${sec.label}`;
        if (travelerCodeRef.current) travelerCodeRef.current.textContent = sec.code;
        if (travelerLabelRef.current) travelerLabelRef.current.textContent = sec.label;
      }
    };

    const activateFly = (clientY: number) => {
      if (activatedFly) return;
      activatedFly = true;
      isFlythroughRef.current = true;

      const currentP = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      latestProgress = currentP;
      setFlythroughProgress(currentP);
      window.dispatchEvent(new CustomEvent('yvd-fly-progress', { detail: currentP }));
      document.body.classList.add('is-flythrough-dragging');
      setIsFlythrough(true);

      const lodIdx = getIdxForProgress(currentP);
      onFlythroughChangeRef.current?.(true, lodIdx);
      scrubToClientY(clientY);
    };

    const holdTimer = window.setTimeout(() => {
      activateFly(startY);
    }, 110);

    const handleMove = (ev: PointerEvent) => {
      if (!activatedFly && Math.abs(ev.clientY - startY) >= 5) {
        window.clearTimeout(holdTimer);
        activateFly(ev.clientY);
      } else if (activatedFly) {
        scrubToClientY(ev.clientY);
      }
    };

    const cleanup = (isClickCandidate: boolean) => {
      window.clearTimeout(holdTimer);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      document.body.classList.remove('is-flythrough-dragging');

      if (activatedFly) {
        isFlythroughRef.current = false;
        setActiveIndex(Math.max(0, prevIdxRef.current));
        setScrollPercent(Math.round(latestProgress * 100));
        setIsFlythrough(false);
        onFlythroughChangeRef.current?.(false);
        window.scrollTo({
          top: latestProgress * maxScroll,
          behavior: 'instant' as ScrollBehavior,
        });
      } else if (isClickCandidate) {
        handleMedallionClick();
      }
    };

    const handleUp = () => cleanup(true);
    const handleCancel = () => cleanup(false);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
  };

  const isLibrary = location.pathname === '/library';
  const activeSection = sections[activeIndex] || sections[0];
  const isAtEnd = activeIndex >= sections.length - 1;

  if (location.pathname !== '/') {
    return null;
  }

  return (
    <>
      {isFlythrough && (
        <div className="flythrough-hud" role="status" aria-live="polite">
          <span className="flythrough-hud-dot" aria-hidden="true" />
          <span className="flythrough-hud-title">3D Flythrough</span>
          <span className="flythrough-hud-sep">&bull;</span>
          <span ref={flyHudSectionRef} className="flythrough-hud-section">
            {activeSection.code} {activeSection.label}
          </span>
          <span ref={flyHudPctRef} className="flythrough-hud-pct">{scrollPercent}%</span>
        </div>
      )}

      <aside
        className={`scroll-companion ${isHovered ? 'is-hovered' : ''} ${isFlythrough ? 'is-flythrough' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Page scroll navigator and 3D flythrough scrubber"
      >
        <div
          ref={railRef}
          className="companion-rail"
          onPointerDown={handleScrubPointerDown}
          title={isLibrary ? 'Click to jump to next section' : 'Hold & drag to fly through page in 3D'}
        >
          {/* Crimson stitched progress fill (GPU scaleY transform) */}
          <motion.div
            className="companion-rail-fill"
            style={{ scaleY: displayProgress }}
          />

          {/* Section anchor ticks */}
          {sections.map((sec, idx) => {
            const topPercent = sections.length > 1 ? (idx / (sections.length - 1)) * 100 : 0;
            const isActive = idx === activeIndex;
            return (
              <button
                key={sec.id}
                type="button"
                className={`companion-tick ${isActive ? 'active' : ''}`}
                style={{ top: `${topPercent}%` }}
                onClick={() => scrollToSection(sec.id)}
                aria-label={`Jump to ${sec.label}`}
              >
                <span className="tick-tooltip">
                  {sec.code} &middot; {sec.label}
                </span>
                <span className="tick-dot" />
              </button>
            );
          })}

          {/* Traveling YVD Rivet Medallion (GPU translateY inside rail height) */}
          <motion.div
            className="companion-rail-mover"
            style={{ y: travelerTop }}
          >
            <div className="companion-traveler">
              <button
                type="button"
                className="traveler-pill"
                title={isAtEnd ? 'Click: top | Hold & drag: 3D flythrough' : `Click: ${sections[activeIndex + 1]?.label} | Hold & drag: 3D flythrough`}
              >
                <span ref={travelerCodeRef} className="traveler-code">{activeSection.code}</span>
                <span ref={travelerLabelRef} className="traveler-label">{activeSection.label}</span>
                {!isLibrary && (
                  <span className="traveler-drag-hint">
                    <GripVertical size={10} aria-hidden="true" />
                    <span ref={dragPctRef}>{isFlythrough ? `${scrollPercent}%` : 'Hold & Drag'}</span>
                  </span>
                )}
              </button>

              <button
                type="button"
                className="traveler-medallion"
                aria-label="Hold and drag for 3D page flythrough, or click to scroll to next section"
              >
                <motion.span
                  className="medallion-stitch-ring"
                  style={{ rotate: ringRotate }}
                />
                <span className="medallion-core">
                  {isAtEnd ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </aside>
    </>
  );
};

export default ScrollCompanion;
