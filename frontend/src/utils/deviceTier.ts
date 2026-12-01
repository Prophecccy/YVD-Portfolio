/**
 * Detects constrained hardware or reduced-motion preferences so animations and
 * WebGL scenes can scale GPU/CPU cost smoothly on lower-end devices.
 */
export function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const memoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;

  if (cores <= 4 || memoryGb <= 4) {
    return true;
  }

  return window.innerWidth <= 768 && window.matchMedia('(pointer: coarse)').matches;
}

/**
 * Syncs `data-perf="lite" | "full"` on the root document element so CSS rules
 * can disable costly blur/filter repaints on constrained devices.
 */
export function syncPerfTierAttribute(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.perf = isLowPowerDevice() ? 'lite' : 'full';
}

let atlasPrefetched = false;

/**
 * Warms `/portfolio/hyperspace-atlas.webp` into browser cache on link hover/focus
 * so navigating to `/library` renders the 3D tunnel immediately.
 */
export function prefetchHyperspaceAtlas(): void {
  if (atlasPrefetched || typeof window === 'undefined') return;
  atlasPrefetched = true;
  const img = new Image();
  img.decoding = 'async';
  img.src = '/portfolio/hyperspace-atlas.webp';
}

let flyProgress = 0;

export function setFlythroughProgress(progress: number): void {
  flyProgress = Math.min(1, Math.max(0, progress));
}

export function getFlythroughProgress(): number {
  return flyProgress;
}

export function toGridThumbSrc(src: string): string {
  return src.replace(/\/portfolio\/([^/]+)\.[^.]+$/, '/portfolio/marquee/$1.webp');
}
