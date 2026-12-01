import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SOFA_CATALOG } from '../data/sofas';
import type { Sofa } from '../data/sofas';
import { prefetchHyperspaceAtlas, toGridThumbSrc } from '../utils/deviceTier';
import './DualMarqueeGallery.css';

interface MarqueeRowProps {
  images: Sofa[];
  direction: 1 | -1; // 1 = moves right-to-left, -1 = moves left-to-right
  speed?: number;
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({ images, direction, speed = 0.8 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isDraggingRef = useRef(false);
  const dragDirtyRef = useRef(false);
  const isVisibleRef = useRef(true);
  const halfWidthRef = useRef(0);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const offsetRef = useRef<number | null>(null);

  const duplicatedImages = [...images, ...images];

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animationFrameId = 0;
    let lastTime = performance.now();

    const updateHalfWidth = () => {
      halfWidthRef.current = track.scrollWidth / 2;
      if (halfWidthRef.current > 0 && offsetRef.current === null) {
        offsetRef.current = direction === -1 ? halfWidthRef.current : 0;
        track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
      }
    };

    const tick = (time: number) => {
      if (!isVisibleRef.current || document.hidden || mq.matches) {
        animationFrameId = 0;
        return;
      }

      const delta = Math.min(time - lastTime, 48);
      lastTime = time;

      const halfWidth = halfWidthRef.current;
      if (halfWidth > 0 && !document.body.classList.contains('is-flythrough-dragging')) {
        if (offsetRef.current === null) {
          offsetRef.current = direction === -1 ? halfWidth : 0;
        }

        if (!isDraggingRef.current) {
          let next = offsetRef.current + direction * speed * (delta / 16);
          if (next >= halfWidth) next -= halfWidth;
          if (next < 0) next += halfWidth;
          offsetRef.current = next;
          track.style.transform = `translate3d(${-next}px, 0, 0)`;
        } else if (dragDirtyRef.current) {
          dragDirtyRef.current = false;
          track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
        }
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    const syncLoopState = () => {
      const shouldRun = isVisibleRef.current && !document.hidden && !mq.matches;
      if (shouldRun && animationFrameId === 0) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(tick);
      } else if (!shouldRun && animationFrameId !== 0) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    updateHalfWidth();
    const ro = new ResizeObserver(updateHalfWidth);
    ro.observe(track);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        syncLoopState();
      },
      { rootMargin: '200px' }
    );
    io.observe(container);

    document.addEventListener('visibilitychange', syncLoopState);
    mq.addEventListener('change', syncLoopState);
    syncLoopState();

    return () => {
      if (animationFrameId !== 0) cancelAnimationFrame(animationFrameId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', syncLoopState);
      mq.removeEventListener('change', syncLoopState);
    };
  }, [direction, speed]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = e.clientX;
    startOffsetRef.current = offsetRef.current ?? 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without an active pointer ID
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const halfWidth = halfWidthRef.current;
    if (halfWidth <= 0) return;

    const dx = (e.clientX - startXRef.current) * 1.35;
    let next = (startOffsetRef.current - dx) % halfWidth;
    if (next < 0) next += halfWidth;
    offsetRef.current = next;
    dragDirtyRef.current = true;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    dragDirtyRef.current = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
  };

  return (
    <div
      ref={containerRef}
      className={`marquee-container ${isDragging ? 'is-dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="marquee-track" ref={trackRef}>
        {duplicatedImages.map((sofa, idx) => (
          <div key={`${sofa.id}-${idx}`} className="marquee-item">
            <img
              src={toGridThumbSrc(sofa.src)}
              alt={sofa.name}
              draggable={false}
              loading="lazy"
              decoding="async"
            />
            <div className="hover-badge">
              <span className="hover-name">{sofa.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const DualMarqueeGallery = () => {
  const half = Math.ceil(SOFA_CATALOG.length / 2);
  const row1Images = SOFA_CATALOG.slice(0, half);
  const row2Images = SOFA_CATALOG.slice(half);

  return (
    <section className="dual-marquee-wrapper" id="portfolio">
      <div className="marquee-header">
        <h2>The Portfolio.</h2>
        <p>Drag to explore. Hover to focus.</p>
      </div>
      <MarqueeRow images={row1Images} direction={1} speed={0.8} />
      <MarqueeRow images={row2Images} direction={-1} speed={0.65} />
      <div className="marquee-cta">
        <Link
          to="/library"
          className="btn-secondary tech-cta"
          onPointerEnter={prefetchHyperspaceAtlas}
          onFocus={prefetchHyperspaceAtlas}
        >
          Enter Gallery
        </Link>
      </div>
    </section>
  );
};

export default DualMarqueeGallery;
