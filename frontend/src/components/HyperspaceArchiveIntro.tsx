import { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion, useScroll, useSpring, useTransform, useInView } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import * as THREE from 'three';
import { SOFA_CATALOG } from '../data/sofas';
import type { Sofa } from '../data/sofas';
import WebGLErrorBoundary from './WebGLErrorBoundary';
import { isLowPowerDevice } from '../utils/deviceTier';
import './HyperspaceArchiveIntro.css';

const RINGS = 10;
const SLOTS_PER_RING = 12;
const RADIUS = 2.85;
const RING_PITCH = 2.55;
const TILE_LENGTH = 2.38;
const TUNNEL_SPAN = RINGS * RING_PITCH; // 25.5 units
const NEAR_BOUND = 2.5;
const FAR_BOUND = NEAR_BOUND - TUNNEL_SPAN; // -23.0 units
const BASE_FOV = 64;

// Pre-baked 8x5 WebP atlas packing all catalog images (~336KB vs 17MB / 36 requests)
const ATLAS_COLS = 8;
const ATLAS_ROWS = Math.max(1, Math.ceil(SOFA_CATALOG.length / ATLAS_COLS));

interface TunnelTileData {
  id: string;
  ring: number;
  slot: number;
  sofa: Sofa;
  sofaIndex: number;
  theta: number;
  baseZ: number;
  radiusJitter: number;
}

interface TunnelSceneProps {
  tiles: TunnelTileData[];
  smoothProgress: ReturnType<typeof useSpring>;
  onSelectSofa?: (sofa: Sofa) => void;
}

const TunnelScene: React.FC<TunnelSceneProps> = ({ tiles, smoothProgress, onSelectSofa }) => {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ringRollRef = useRef(0);
  const smoothWarpRef = useRef(0);
  const lastProgressRef = useRef(smoothProgress.get());
  const hoveredIdxRef = useRef<number | null>(null);

  // Load single pre-baked WebP atlas texture (~336KB) & 2 shared materials
  const atlasResources = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const texture = loader.load('/portfolio/hyperspace-atlas.webp');
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const baseMat = new THREE.MeshBasicMaterial({
      map: texture,
      color: '#FFFFFF',
      side: THREE.BackSide,
    });
    const hoverMat = new THREE.MeshBasicMaterial({
      map: texture,
      color: '#F5C518',
      side: THREE.BackSide,
    });

    return { texture, baseMat, hoverMat };
  }, []);

  // Build 1 compact curved CylinderGeometry per unique sofa pointing UVs into its atlas cell
  const sofaGeometries = useMemo(() => {
    const slotAngle = (Math.PI * 2) / SLOTS_PER_RING;
    const seamGap = 0.024;
    const uScale = 1 / ATLAS_COLS;
    const vScale = 1 / ATLAS_ROWS;

    return SOFA_CATALOG.map((_, idx) => {
      const col = idx % ATLAS_COLS;
      const row = Math.floor(idx / ATLAS_COLS);
      const u0 = col * uScale + 0.003;
      const uSpan = uScale - 0.006;
      const v0 = 1 - (row + 1) * vScale + 0.003;
      const vSpan = vScale - 0.006;

      const geom = new THREE.CylinderGeometry(
        RADIUS,
        RADIUS,
        TILE_LENGTH,
        8,
        1,
        true,
        -slotAngle * 0.5 + seamGap * 0.5,
        slotAngle - seamGap
      );

      const uv = geom.attributes.uv;
      for (let k = 0; k < uv.count; k++) {
        const flippedU = 1 - uv.getX(k);
        const origV = uv.getY(k);
        uv.setXY(k, u0 + flippedU * uSpan, v0 + origV * vSpan);
      }
      uv.needsUpdate = true;
      return geom;
    });
  }, []);

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
      sofaGeometries.forEach((g) => g.dispose());
      atlasResources.baseMat.dispose();
      atlasResources.hoverMat.dispose();
      atlasResources.texture.dispose();
    };
  }, [sofaGeometries, atlasResources]);

  useFrame((frameState, delta) => {
    if (document.body.classList.contains('is-flythrough-dragging')) return;

    const dt = Math.min(delta, 0.05);
    const currentProgress = smoothProgress.get();
    const progDelta = currentProgress - lastProgressRef.current;
    lastProgressRef.current = currentProgress;

    const instSpeed = dt > 0.0001 ? Math.abs(progDelta) / dt : 0;
    const targetWarp = Math.min(1, instSpeed * 1.45);
    smoothWarpRef.current = THREE.MathUtils.lerp(
      smoothWarpRef.current,
      targetWarp,
      1 - Math.exp(-dt * 9)
    );

    const warp = smoothWarpRef.current;
    const zStretch = 1 + warp * 2.2;
    const travel = currentProgress * (TUNNEL_SPAN * 1.55);

    ringRollRef.current += dt * 0.045 + progDelta * 0.65;

    const persp = frameState.camera as THREE.PerspectiveCamera;
    const targetFov = BASE_FOV + warp * 28;
    if (Math.abs(persp.fov - targetFov) > 0.05) {
      persp.fov = targetFov;
      persp.updateProjectionMatrix();
    }

    for (let i = 0; i < tiles.length; i++) {
      const group = groupRefs.current[i];
      if (!group) continue;

      const tile = tiles[i];
      const rawZ = tile.baseZ + travel;
      const wrappedZ =
        ((((rawZ - FAR_BOUND) % TUNNEL_SPAN) + TUNNEL_SPAN) % TUNNEL_SPAN) + FAR_BOUND;

      group.position.z = wrappedZ * zStretch;
      group.rotation.z = tile.theta + ringRollRef.current;
      group.scale.z = zStretch;
    }
  });

  const handlePointerOver = useCallback(
    (idx: number) => {
      hoveredIdxRef.current = idx;
      const mesh = meshRefs.current[idx];
      if (mesh) mesh.material = atlasResources.hoverMat;
      document.body.style.cursor = 'pointer';
    },
    [atlasResources]
  );

  const handlePointerOut = useCallback(
    (idx: number) => {
      if (hoveredIdxRef.current === idx) {
        hoveredIdxRef.current = null;
        document.body.style.cursor = '';
      }
      const mesh = meshRefs.current[idx];
      if (mesh) mesh.material = atlasResources.baseMat;
    },
    [atlasResources]
  );

  return (
    <>
      <color attach="background" args={['#0B0B0B']} />
      <fog attach="fog" args={['#0B0B0B', 10, 26]} />

      {tiles.map((tile, i) => (
        <group
          key={tile.id}
          ref={(el) => {
            groupRefs.current[i] = el;
          }}
          position={[0, 0, tile.baseZ]}
          rotation={[0, 0, tile.theta]}
          scale={[tile.radiusJitter, tile.radiusJitter, 1]}
        >
          <mesh
            ref={(el) => {
              meshRefs.current[i] = el;
            }}
            geometry={sofaGeometries[tile.sofaIndex]}
            material={atlasResources.baseMat}
            rotation={[Math.PI * 0.5, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              handlePointerOver(i);
            }}
            onPointerOut={() => handlePointerOut(i)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSofa?.(tile.sofa);
            }}
          />
        </group>
      ))}
    </>
  );
};

interface HyperspaceArchiveIntroProps {
  onSelectSofa?: (sofa: Sofa) => void;
}

const HyperspaceArchiveIntro: React.FC<HyperspaceArchiveIntroProps> = ({ onSelectSofa }) => {
  const runwayRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const isTunnelInView = useInView(runwayRef, { margin: '100px' });
  const [isLowPower] = useState(() => isLowPowerDevice());

  useEffect(() => {
    const releaseContext = () => {
      const renderer = glRef.current;
      if (!renderer) return;
      glRef.current = null;
      const rawCtx = renderer.getContext();
      renderer.dispose();
      rawCtx?.getExtension('WEBGL_lose_context')?.loseContext();
    };
    window.addEventListener('pagehide', releaseContext);
    return () => {
      window.removeEventListener('pagehide', releaseContext);
      releaseContext();
    };
  }, []);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const tiles = useMemo<TunnelTileData[]>(() => {
    const list: TunnelTileData[] = [];
    let idx = 0;
    for (let ring = 0; ring < RINGS; ring++) {
      const ringThetaOffset = (ring % 2) * (Math.PI / SLOTS_PER_RING);
      for (let slot = 0; slot < SLOTS_PER_RING; slot++) {
        const sofaIndex = idx % SOFA_CATALOG.length;
        list.push({
          id: `ring-${ring}-slot-${slot}`,
          ring,
          slot,
          sofa: SOFA_CATALOG[sofaIndex],
          sofaIndex,
          theta: (slot / SLOTS_PER_RING) * Math.PI * 2 + ringThetaOffset,
          baseZ: FAR_BOUND + ring * RING_PITCH,
          radiusJitter: ring % 2 === 0 ? 1.0 : 0.996,
        });
        idx++;
      }
    }
    return list;
  }, []);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.35,
  });

  const stageOpacity = useTransform(smoothProgress, [0, 0.85, 1], [1, 1, 0.12]);

  if (prefersReducedMotion) {
    return (
      <section className="hyperspace-reduced" aria-label="The Detailed Archive">
        <div className="hyperspace-topbar">
          <Link to="/" className="btn-secondary hyperspace-back-btn">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Main</span>
          </Link>
        </div>
        <header className="library-header">
          <span className="tech-badge">The Curated Product Index</span>
          <h2>THE DETAILED ARCHIVE</h2>
          <div className="separator" />
          <p>
            A comprehensive database showcasing the meticulous design, custom proportions, and luxury material options for each custom-engineered piece in the Yadhu Associates catalog.
          </p>
        </header>
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      className="hyperspace-runway"
      aria-label="Hyperspace Archive Intro"
    >
      <motion.div className="hyperspace-sticky" style={{ opacity: stageOpacity }}>
        {/* Full-bleed WebGL Curved Cylinder Tunnel using single 8MB Texture Atlas */}
        <div className="hyperspace-canvas-wrap">
          <WebGLErrorBoundary fallback={<div className="hyperspace-fallback-bg" />}>
            <Canvas
              dpr={isLowPower ? [1, 1] : [1, 1.25]}
              frameloop={isTunnelInView ? 'always' : 'demand'}
              camera={{ position: [0, 0, 1.5], fov: BASE_FOV, near: 0.1, far: 100 }}
              gl={{ antialias: !isLowPower, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                glRef.current = gl;
              }}
            >
              <TunnelScene
                tiles={tiles}
                smoothProgress={smoothProgress}
                onSelectSofa={onSelectSofa}
              />
            </Canvas>
          </WebGLErrorBoundary>
        </div>

        {/* Unobstructed Vanishing Core Emblem with YVD Logo */}
        <div className="hyperspace-core-emblem" aria-hidden="true">
          <div className="hyperspace-core-halo" />
          <div className="hyperspace-core-ring">
            <img src="/logo.png" alt="YVD" className="hyperspace-core-logo" />
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default HyperspaceArchiveIntro;
