import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView } from 'framer-motion';
import { isLowPowerDevice } from '../utils/deviceTier';
import './LiquidCursorReveal.css';

interface LiquidCursorRevealProps {
  topSrc?: string;
  topAlt?: string;
  revealSrc?: string;
  revealCollageSrcs?: string[];
  collageCols?: number;
  collageRows?: number;
  blobScale?: number;
  className?: string;
  children?: ReactNode;
  hintLabel?: string;
}

const MAX_NODES = 10;

function drawSofaTile(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (sw <= 0 || sh <= 0) return;

  const targetRatio = dw / dh;
  const imgRatio = sw / sh;
  const zoom = 1.28;

  let cropW: number;
  let cropH: number;
  if (imgRatio > targetRatio) {
    cropH = sh / zoom;
    cropW = cropH * targetRatio;
  } else {
    cropW = sw / zoom;
    cropH = cropW / targetRatio;
  }

  // Lower focal bias frames the sofa silhouette rather than showroom wall signage
  const sx = Math.max(0, Math.min(sw - cropW, (sw - cropW) * 0.5));
  const sy = Math.max(0, Math.min(sh - cropH, (sh - cropH) * 0.74));

  ctx.drawImage(img, sx, sy, cropW, cropH, dx, dy, dw, dh);
}

function buildCollagePlan(srcs: string[], cols: number, rows: number): number[] {
  const n = srcs.length;
  const grid: number[] = new Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      let pick = idx < n ? idx : (idx + Math.floor(n / 2)) % n;
      if (n > 2) {
        const left = c > 0 ? grid[idx - 1] : -1;
        const above = r > 0 ? grid[idx - cols] : -1;
        while (pick === left || pick === above) {
          pick = (pick + 1) % n;
        }
      }
      grid[idx] = pick;
    }
  }
  return grid;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 aPosition;
  uniform vec4 uBounds;
  varying vec2 vUv;

  void main() {
    vec2 unit = aPosition * 0.5 + 0.5;
    vec2 boundedUv = mix(uBounds.xy, uBounds.zw, unit);
    vUv = boundedUv;
    gl_Position = vec4(boundedUv * 2.0 - 1.0, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uRevealTex;
  uniform float uCanvasRatio;
  uniform float uRevealImgRatio;
  uniform float uTime;
  uniform vec2 uNodes[${MAX_NODES}];
  uniform float uRadii[${MAX_NODES}];

  vec2 coverUv(vec2 uv, float canvasRatio, float imgRatio) {
    vec2 s = vec2(1.0);
    if (canvasRatio > imgRatio) {
      s.y = imgRatio / canvasRatio;
    } else {
      s.x = canvasRatio / imgRatio;
    }
    return (uv - 0.5) * s + 0.5;
  }

  float fluidNoise(vec2 p, float t) {
    float n = sin(p.x * 9.5 + t * 2.1) * cos(p.y * 8.7 - t * 1.7);
    n += 0.55 * sin(p.x * 18.0 - p.y * 14.0 + t * 2.8);
    n += 0.3 * cos(p.x * 27.0 + p.y * 23.0 - t * 3.3);
    return n * 0.032;
  }

  void main() {
    vec2 aspect = vec2(uCanvasRatio, 1.0);
    vec2 p = vUv * aspect;

    // Organic curl perturbation on lookup coordinate for viscous edge ripple
    vec2 swirl = vec2(
      fluidNoise(p, uTime),
      fluidNoise(p + vec2(3.7, 1.9), uTime * 1.1)
    );
    vec2 warpedP = p + swirl;

    float field = 0.0;
    for (int i = 0; i < ${MAX_NODES}; i++) {
      float r = uRadii[i];
      if (r > 0.002) {
        vec2 nodeP = uNodes[i] * aspect;
        vec2 d = warpedP - nodeP;
        float distSq = dot(d, d);
        float k = max(0.0, 1.0 - distSq / (r * r * 2.5));
        field += k * k * k;
      }
    }

    float revealMask = smoothstep(0.56, 0.74, field);
    float rim = smoothstep(0.46, 0.64, field) * (1.0 - smoothstep(0.66, 0.88, field));

    if (revealMask < 0.01 && rim < 0.01) {
      discard;
    }

    vec2 revealUv = coverUv(vUv + swirl * 0.35, uCanvasRatio, uRevealImgRatio);
    vec3 revealCol = texture2D(uRevealTex, clamp(revealUv, 0.002, 0.998)).rgb;
    vec3 goldRim = vec3(0.96, 0.77, 0.10);

    vec3 outColor = revealCol + goldRim * rim * 0.55;
    float alpha = clamp(revealMask + rim * 0.85, 0.0, 1.0);

    gl_FragColor = vec4(outColor * alpha, alpha);
  }
`;

interface FluidNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const LiquidCursorReveal: React.FC<LiquidCursorRevealProps> = ({
  topSrc,
  topAlt = '',
  revealSrc,
  revealCollageSrcs,
  collageCols = 12,
  collageRows = 10,
  blobScale = 1,
  className = '',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isNearViewport = useInView(containerRef, { once: true, margin: '350px' });
  const [isStirring, setIsStirring] = useState(false);

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || !isNearViewport) return;
    if (!revealSrc && (!revealCollageSrcs || revealCollageSrcs.length === 0)) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRevealTex = gl.getUniformLocation(program, 'uRevealTex');
    const uCanvasRatio = gl.getUniformLocation(program, 'uCanvasRatio');
    const uRevealImgRatio = gl.getUniformLocation(program, 'uRevealImgRatio');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uBounds = gl.getUniformLocation(program, 'uBounds');
    const uNodes = gl.getUniformLocation(program, 'uNodes[0]');
    const uRadii = gl.getUniformLocation(program, 'uRadii[0]');

    // Upload revealed sofa texture (either single photo or micro-tile collage canvas)
    const revealTex = gl.createTexture();
    let imgRatio = 1.25;
    let texReady = false;
    let disposed = false;

    const uploadTextureSource = (source: TexImageSource, ratio: number) => {
      if (disposed || !revealTex) return;
      imgRatio = ratio;
      gl.bindTexture(gl.TEXTURE_2D, revealTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      texReady = true;
    };

    if (revealCollageSrcs && revealCollageSrcs.length > 0) {
      const tileW = 76;
      const tileH = 72;
      const gap = 2;
      const atlasCanvas = document.createElement('canvas');
      atlasCanvas.width = collageCols * tileW + (collageCols + 1) * gap;
      atlasCanvas.height = collageRows * tileH + (collageRows + 1) * gap;
      const ctx = atlasCanvas.getContext('2d');
      const atlasRatio = atlasCanvas.width / Math.max(1, atlasCanvas.height);

      if (ctx) {
        ctx.fillStyle = '#0b0b0b';
        ctx.fillRect(0, 0, atlasCanvas.width, atlasCanvas.height);

        const plan = buildCollagePlan(revealCollageSrcs, collageCols, collageRows);
        let settledCount = 0;
        let pendingUpload = false;

        const scheduleUpload = () => {
          if (pendingUpload || disposed) return;
          pendingUpload = true;
          requestAnimationFrame(() => {
            pendingUpload = false;
            uploadTextureSource(atlasCanvas, atlasRatio);
          });
        };

        revealCollageSrcs.forEach((src, srcIdx) => {
          const tileImg = new Image();
          tileImg.crossOrigin = 'anonymous';
          tileImg.onload = () => {
            if (disposed) return;
            for (let cell = 0; cell < plan.length; cell++) {
              if (plan[cell] !== srcIdx) continue;
              const row = Math.floor(cell / collageCols);
              const col = cell % collageCols;
              const dx = gap + col * (tileW + gap);
              const dy = gap + row * (tileH + gap);
              drawSofaTile(ctx, tileImg, dx, dy, tileW, tileH);
            }
            settledCount += 1;
            if (settledCount === 1 || settledCount % 6 === 0 || settledCount === revealCollageSrcs.length) {
              scheduleUpload();
            }
          };
          tileImg.onerror = () => {
            settledCount += 1;
            if (settledCount === revealCollageSrcs.length) {
              scheduleUpload();
            }
          };
          tileImg.src = src;
        });
      }
    } else if (revealSrc) {
      const img = new Image();
      img.decoding = 'async';
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        uploadTextureSource(img, img.naturalWidth / Math.max(1, img.naturalHeight));
      };
      img.src = revealSrc;
    }

    // Fluid node pool
    const nodes: FluidNode[] = Array.from({ length: MAX_NODES }, () => ({
      x: -2,
      y: -2,
      vx: 0,
      vy: 0,
      radius: 0,
    }));
    const nodePosFlat = new Float32Array(MAX_NODES * 2);
    const nodeRadiiFlat = new Float32Array(MAX_NODES);

    let headIdx = 0;
    let lastX = 0.5;
    let lastY = 0.5;
    let hasLast = false;
    let rafId = 0;
    let isRunning = false;
    let startTime = performance.now();
    let lastFrameTime = performance.now();

    let cachedRect = container.getBoundingClientRect();
    let rectDirty = false;
    let canvasRatio = Math.max(0.1, cachedRect.width / Math.max(1, cachedRect.height));

    const refreshRect = () => {
      cachedRect = container.getBoundingClientRect();
      rectDirty = false;
      const area = cachedRect.width * cachedRect.height;
      const maxDpr = isLowPowerDevice() || area > 180000 ? 0.75 : 1.0;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.round(cachedRect.width * dpr));
      const h = Math.max(1, Math.round(cachedRect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      canvasRatio = w / Math.max(1, h);
    };

    refreshRect();

    const ro = new ResizeObserver(refreshRect);
    ro.observe(container);

    const markRectDirty = () => {
      rectDirty = true;
    };

    const renderFrame = (now: number) => {
      if (document.body.classList.contains('is-flythrough-dragging')) {
        rafId = 0;
        isRunning = false;
        setIsStirring(false);
        return;
      }

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      let totalEnergy = 0;
      let minU = 1;
      let maxU = 0;
      let minV = 1;
      let maxV = 0;
      const safeAspect = Math.max(0.25, canvasRatio);

      for (let i = 0; i < MAX_NODES; i++) {
        const n = nodes[i];
        if (n.radius > 0.002) {
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          const damp = Math.exp(-dt * 4.2);
          n.vx *= damp;
          n.vy *= damp;
          n.radius *= Math.exp(-dt * 1.15);
          if (n.radius < 0.003) n.radius = 0;
          totalEnergy += n.radius;

          if (n.radius > 0.002) {
            const reachV = n.radius * 1.65 + 0.05;
            const reachU = reachV / safeAspect;
            if (n.x - reachU < minU) minU = n.x - reachU;
            if (n.x + reachU > maxU) maxU = n.x + reachU;
            if (n.y - reachV < minV) minV = n.y - reachV;
            if (n.y + reachV > maxV) maxV = n.y + reachV;
          }
        }
        nodePosFlat[i * 2] = n.x;
        nodePosFlat[i * 2 + 1] = n.y;
        nodeRadiiFlat[i] = n.radius;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const clampedMinU = Math.max(0, minU);
      const clampedMaxU = Math.min(1, maxU);
      const clampedMinV = Math.max(0, minV);
      const clampedMaxV = Math.min(1, maxV);

      if (texReady && totalEnergy > 0.002 && clampedMaxU > clampedMinU && clampedMaxV > clampedMinV) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, revealTex);
        gl.uniform1i(uRevealTex, 0);
        gl.uniform1f(uCanvasRatio, canvasRatio);
        gl.uniform1f(uRevealImgRatio, imgRatio);
        gl.uniform1f(uTime, (now - startTime) / 1000);
        gl.uniform4f(uBounds, clampedMinU, clampedMinV, clampedMaxU, clampedMaxV);
        gl.uniform2fv(uNodes, nodePosFlat);
        gl.uniform1fv(uRadii, nodeRadiiFlat);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (totalEnergy > 0.002) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        isRunning = false;
        setIsStirring(false);
      }
    };

    const startLoop = () => {
      if (!isRunning) {
        isRunning = true;
        lastFrameTime = performance.now();
        startTime = performance.now();
        setIsStirring(true);
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const spawnBlob = (u: number, v: number, vx: number, vy: number, radius: number) => {
      const slot = nodes[headIdx];
      slot.x = u;
      slot.y = v;
      slot.vx = Math.max(-0.85, Math.min(0.85, vx));
      slot.vy = Math.max(-0.85, Math.min(0.85, vy));
      slot.radius = radius * blobScale;
      headIdx = (headIdx + 1) % MAX_NODES;
      startLoop();
    };

    const handlePointerEnter = () => {
      refreshRect();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (rectDirty) refreshRect();
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;

      const u = (e.clientX - cachedRect.left) / cachedRect.width;
      const v = 1 - (e.clientY - cachedRect.top) / cachedRect.height;

      if (!hasLast) {
        lastX = u;
        lastY = v;
        hasLast = true;
        spawnBlob(u, v, 0, 0, 0.16);
        return;
      }

      const dx = u - lastX;
      const dy = v - lastY;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.012) {
        const speedBoost = Math.min(0.08, dist * 0.45);
        spawnBlob(u, v, dx * 6.5, dy * 6.5, 0.14 + speedBoost);
        lastX = u;
        lastY = v;
      }
    };

    const isCoarsePointer =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;
    let lastUserInteraction = 0;

    const handlePointerDown = (e: PointerEvent) => {
      lastUserInteraction = performance.now();
      refreshRect();
      if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
      const u = (e.clientX - cachedRect.left) / cachedRect.width;
      const v = 1 - (e.clientY - cachedRect.top) / cachedRect.height;
      hasLast = true;
      lastX = u;
      lastY = v;
      spawnBlob(u, v, 0, 0, isCoarsePointer ? 0.28 : 0.21);
    };

    const handlePointerLeave = () => {
      hasLast = false;
    };

    let ambientTimer: number | null = null;
    if (isCoarsePointer) {
      let phase = 0;
      ambientTimer = window.setInterval(() => {
        if (disposed || document.hidden) return;
        if (performance.now() - lastUserInteraction < 2200) return;
        phase += 0.55;
        const u = 0.5 + 0.28 * Math.sin(phase);
        const v = 0.5 + 0.22 * Math.sin(phase * 1.6 + 0.8);
        spawnBlob(u, v, Math.cos(phase) * 0.12, Math.cos(phase * 1.6) * 0.1, 0.17);
      }, 480);
    }

    const releaseContextOnPageHide = () => {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    window.addEventListener('pagehide', releaseContextOnPageHide);
    window.addEventListener('scroll', markRectDirty, { passive: true });
    window.addEventListener('resize', markRectDirty, { passive: true });

    container.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      disposed = true;
      if (ambientTimer !== null) window.clearInterval(ambientTimer);
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pagehide', releaseContextOnPageHide);
      window.removeEventListener('scroll', markRectDirty);
      window.removeEventListener('resize', markRectDirty);
      container.removeEventListener('pointerenter', handlePointerEnter);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointerleave', handlePointerLeave);
      gl.deleteTexture(revealTex);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [revealSrc, revealCollageSrcs, collageCols, collageRows, blobScale, reducedMotion, isNearViewport]);

  return (
    <div
      ref={containerRef}
      className={`liquid-reveal-stage ${isStirring ? 'is-stirring' : ''} ${className}`.trim()}
    >
      {topSrc && (
        <img
          src={topSrc}
          alt={topAlt}
          className="bespoke-image liquid-top-image"
          decoding="async"
        />
      )}
      {children}
      {!reducedMotion && isNearViewport && <canvas ref={canvasRef} className="liquid-reveal-canvas" />}
    </div>
  );
};

export default LiquidCursorReveal;
