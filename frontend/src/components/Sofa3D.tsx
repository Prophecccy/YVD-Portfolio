import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, useGLTF } from '@react-three/drei';
import { Suspense, useRef, useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { useInView } from 'framer-motion';
import WebGLErrorBoundary from './WebGLErrorBoundary';
import { isLowPowerDevice } from '../utils/deviceTier';

// Begin fetching the GLB immediately on module load (during initial curtain hold)
useGLTF.preload('/models/sofa.glb');

// Shared 3D Simplex Noise + Divergence-Free Curl Noise for fluid dust currents
const GLSL_SIMPLEX_CURL = /* glsl */ `
  vec4 permute(vec4 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }
  vec4 taylorInvSqrt(vec4 r) {
    return 1.79284291400159 - 0.85373472095314 * r;
  }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  vec3 snoiseVec3(vec3 x) {
    return vec3(
      snoise(x),
      snoise(x + vec3(31.416, -47.853, 12.793)),
      snoise(x + vec3(-26.183, 19.442, 41.917))
    );
  }

  vec3 curlNoise(vec3 p) {
    const float e = 0.05;
    vec3 dx = vec3(e, 0.0, 0.0);
    vec3 dy = vec3(0.0, e, 0.0);
    vec3 dz = vec3(0.0, 0.0, e);

    vec3 p_x0 = snoiseVec3(p - dx);
    vec3 p_x1 = snoiseVec3(p + dx);
    vec3 p_y0 = snoiseVec3(p - dy);
    vec3 p_y1 = snoiseVec3(p + dy);
    vec3 p_z0 = snoiseVec3(p - dz);
    vec3 p_z1 = snoiseVec3(p + dz);

    float x = (p_y1.z - p_y0.z) - (p_z1.y - p_z0.y);
    float y = (p_z1.x - p_z0.x) - (p_x1.z - p_x0.z);
    float z = (p_x1.y - p_x0.y) - (p_y1.x - p_y0.x);

    return vec3(x, y, z) / (2.0 * e);
  }

  float distToSegment(vec3 p, vec3 a, vec3 b, out vec3 closest) {
    vec3 ab = b - a;
    float lenSq = dot(ab, ab);
    float t = lenSq > 0.00001 ? clamp(dot(p - a, ab) / lenSq, 0.0, 1.0) : 0.0;
    closest = a + ab * t;
    return length(p - closest);
  }
`;

const SIM_QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SIM_CLEAR_FRAGMENT = /* glsl */ `
  void main() {
    gl_FragColor = vec4(0.0);
  }
`;

// FBO Pass 1: Integrate fluid velocity (cursor swipe momentum, ragged erosion, 2-octave curl eddies, buoyancy, curved return)
const SIM_VEL_FRAGMENT = /* glsl */ `
  uniform sampler2D tPos;
  uniform sampler2D tVel;
  uniform sampler2D tRest;
  uniform sampler2D tNorm;
  uniform sampler2D tRand;

  uniform float uDt;
  uniform float uTime;
  uniform float uBrushActive;
  uniform float uBrushSpeed;
  uniform vec3 uBrushA;
  uniform vec3 uBrushB;
  uniform vec3 uBrushVel;

  varying vec2 vUv;

  ${GLSL_SIMPLEX_CURL}

  void main() {
    vec4 posData = texture2D(tPos, vUv);
    vec3 offset = posData.xyz;
    float life = posData.w;

    vec4 velData = texture2D(tVel, vUv);
    vec3 vel = velData.xyz;
    float energy = velData.w;

    vec3 restPos = texture2D(tRest, vUv).xyz;
    vec3 normal = normalize(texture2D(tNorm, vUv).xyz + vec3(0.0, 0.0001, 0.0));
    vec4 rand = texture2D(tRand, vUv); // x: mobility, y: swirlSeed, z: twinkle, w: buoyancy
    vec3 curPos = restPos + offset;

    float brushHit = 0.0;
    if (uBrushActive > 0.5) {
      vec3 closestPt;
      float dist = distToSegment(curPos, uBrushA, uBrushB, closestPt);

      // Organic 3D ragged noise breaks up the circular brush into feathery ash/dust strands
      float coarseErode = snoise(restPos * 7.2 + vec3(uTime * 0.14));
      float fineErode = snoise(restPos * 18.5 - vec3(0.0, uTime * 0.28, 0.0));
      float erodedDist = dist + coarseErode * 0.068 + fineErode * 0.026 - (rand.x - 0.62) * 0.036;

      float brushRadius = 0.20 + min(0.075, uBrushSpeed * 0.035);
      brushHit = smoothstep(brushRadius, brushRadius * 0.14, erodedDist);

      if (brushHit > 0.001) {
        vec3 away = curPos - closestPt;
        vec3 radial = length(away) > 0.0001 ? normalize(away) : normal;
        vec3 liftDir = normalize(mix(normal, radial, 0.52) + vec3(0.0, 0.28, 0.0));

        vec3 velAxis = uBrushSpeed > 0.05 ? normalize(uBrushVel) : vec3(0.0, 1.0, 0.0);
        vec3 swirl = cross(radial, velAxis);

        float response = 0.45 + rand.x * 0.65;
        vec3 impulse =
          uBrushVel * (0.42 + rand.x * 0.55) +
          liftDir * (0.12 + min(0.22, uBrushSpeed * 0.12)) +
          swirl * (0.14 * (rand.y - 0.5) * 2.0);

        vel += impulse * response * brushHit * min(uDt * 16.0, 1.0);
        energy = max(energy, brushHit);
      }
    }

    float offLen = length(offset);
    if (life > 0.002 || energy > 0.002 || offLen > 0.0015) {
      // Multi-octave divergence-free 3D curl wind field
      vec3 macroEddy = curlNoise(curPos * 3.6 + vec3(uTime * 0.13, -uTime * 0.10, uTime * 0.08));
      vec3 microEddy = curlNoise(curPos * 9.4 - vec3(uTime * 0.22, uTime * 0.17, 0.0));
      vec3 airflow = macroEddy * 0.14 + microEddy * 0.052;

      float airCarry = smoothstep(0.02, 0.35, life);
      vel += airflow * (0.45 + rand.x * 0.85) * airCarry * uDt * 3.2;

      // Subtle warm thermal updraft for lightweight motes
      vel.y += (rand.x - 0.38) * 0.095 * airCarry * uDt;

      // Smooth curved return only once airborne life cools down (avoids straight-line rewind)
      if (brushHit < 0.05) {
        float homingWeight = smoothstep(0.42, 0.0, life);
        if (homingWeight > 0.001) {
          vec3 toRest = -offset;
          vec3 tangentSwirl = cross(offset, vec3(0.15, 1.0, 0.1));
          vel += (toRest * 3.4 + tangentSwirl * (0.35 + (rand.y - 0.5) * 0.3)) * homingWeight * uDt * 1.9;
        }
      }

      // Aerodynamic air drag + soft terminal speed cap
      float drag = exp(-uDt * (2.25 + (1.0 - rand.x) * 1.45));
      vel *= drag;

      float spd = length(vel);
      if (spd > 0.72) {
        vel *= 0.72 / spd;
      }

      energy = max(0.0, energy - uDt * 0.42);
      gl_FragColor = vec4(vel, energy);
    } else {
      gl_FragColor = vec4(0.0);
    }
  }
`;

// FBO Pass 2: Integrate offset from rest position & particle airborne lifetime
const SIM_POS_FRAGMENT = /* glsl */ `
  uniform sampler2D tPos;
  uniform sampler2D tVel;
  uniform sampler2D tRest;
  uniform sampler2D tRand;

  uniform float uDt;
  uniform float uTime;
  uniform float uBrushActive;
  uniform float uBrushSpeed;
  uniform vec3 uBrushA;
  uniform vec3 uBrushB;

  varying vec2 vUv;

  ${GLSL_SIMPLEX_CURL}

  void main() {
    vec4 posData = texture2D(tPos, vUv);
    vec3 offset = posData.xyz;
    float life = posData.w;

    vec4 velData = texture2D(tVel, vUv);
    vec3 vel = velData.xyz;

    vec3 restPos = texture2D(tRest, vUv).xyz;
    vec4 rand = texture2D(tRand, vUv);
    vec3 curPos = restPos + offset;

    float brushHit = 0.0;
    if (uBrushActive > 0.5) {
      vec3 closestPt;
      float dist = distToSegment(curPos, uBrushA, uBrushB, closestPt);
      float coarseErode = snoise(restPos * 7.2 + vec3(uTime * 0.14));
      float fineErode = snoise(restPos * 18.5 - vec3(0.0, uTime * 0.28, 0.0));
      float erodedDist = dist + coarseErode * 0.068 + fineErode * 0.026 - (rand.x - 0.62) * 0.036;
      float brushRadius = 0.20 + min(0.075, uBrushSpeed * 0.035);
      brushHit = smoothstep(brushRadius, brushRadius * 0.14, erodedDist);
    }

    offset += vel * uDt;

    // Gentle spatial envelope keeps floating dust around the sofa showcase volume
    float maxDrift = 0.24 + rand.x * 0.14;
    float offLen = length(offset);
    if (offLen > maxDrift) {
      float clampedLen = mix(offLen, maxDrift, min(uDt * 6.0, 1.0));
      offset *= clampedLen / offLen;
    }

    if (brushHit > 0.005) {
      life = max(life, brushHit);
    } else {
      float decayRate = 0.26 + (1.0 - rand.x) * 0.16;
      life = max(0.0, life - uDt * decayRate);
    }

    if (life <= 0.002 && length(offset) < 0.0022 && length(vel) < 0.012) {
      offset = vec3(0.0);
      life = 0.0;
    }

    gl_FragColor = vec4(offset, life);
  }
`;

// Particle Render Pass: reads simulated offset & velocity textures with optical sunbeam dust motes
const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D tPos;
  uniform sampler2D tVel;
  uniform float uHasSim;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointScale;
  uniform float uOpacity;

  attribute vec2 aUv;
  attribute vec3 aRestPos;
  attribute vec3 aNormal;
  attribute vec3 aRandom;
  attribute vec3 aColor;

  varying float vScatter;
  varying float vLight;
  varying float vAlpha;
  varying float vGlint;
  varying vec3 vColor;

  void main() {
    vec3 n = normalize(aNormal);
    vec3 offset = vec3(0.0);
    float life = 0.0;
    vec3 vel = vec3(0.0);

    if (uHasSim > 0.5) {
      vec4 posData = texture2D(tPos, aUv);
      vec4 velData = texture2D(tVel, aUv);
      offset = posData.xyz;
      life = posData.w;
      vel = velData.xyz;
    }

    float offLen = length(offset);
    float speed = length(vel);
    float scatter = clamp(max(life, offLen / 0.24), 0.0, 1.0);

    // Subtle idle surface breathing only while attached at rest
    float idleBreath = sin(uTime * 1.35 + aRandom.y * 6.2831) * 0.0018 * (1.0 - scatter);
    vec3 pos = aRestPos + n * (0.003 + idleBreath) + offset;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // View-space sculptural lighting from key + rim directions
    vec3 viewNormal = normalize(normalMatrix * n);
    float keyLight = max(dot(viewNormal, normalize(vec3(0.55, 0.72, 0.65))), 0.0);
    float rimLight = pow(1.0 - max(dot(viewNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.2);
    vLight = 0.36 + keyLight * 0.64 + rimLight * 0.48;

    // Optical sunbeam shimmer as airborne grains tumble through light
    float twinkleWave = sin(uTime * (3.2 + aRandom.z * 7.4) + aRandom.x * 31.4159 + (offset.x + offset.y) * 20.0 + speed * 8.0);
    float glint = pow(0.5 + 0.5 * twinkleWave, 4.0);
    vGlint = glint * scatter;

    vScatter = scatter;
    vColor = aColor;

    // Natural thinning & translucent dissipation as dust drifts away from sculpture
    float outerFade = 1.0 - smoothstep(0.14, 0.35, offLen);
    float airTranslucency = mix(1.0, 0.24 + glint * 0.68, smoothstep(0.08, 0.55, scatter));
    vAlpha = uOpacity * (0.86 + aRandom.z * 0.14) * airTranslucency * outerFade;

    // Fine weight-stratified dust sizing (mostly crisp sub-pixel wisps with soft bokeh glints)
    float airborneScale = mix(0.42, 1.02, aRandom.x * 0.6 + glint * 0.4);
    float size = uPointScale * (0.68 + aRandom.z * 0.68) * mix(1.0, airborneScale, scatter);
    gl_PointSize = clamp(size * uPixelRatio / max(-mvPosition.z, 0.4), 1.0, 7.5);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vScatter;
  varying float vLight;
  varying float vAlpha;
  varying float vGlint;
  varying vec3 vColor;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    // Transition from crisp sculpted surface grains to soft airy sunlit dust motes
    float crispDisc = smoothstep(0.5, 0.12, d);
    float airyMote = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 1.85);
    float shape = mix(crispDisc, airyMote, smoothstep(0.10, 0.60, vScatter));

    vec3 sunbeamAmber = vec3(0.92, 0.74, 0.32);
    vec3 warmSpark = vec3(1.0, 0.94, 0.80);

    vec3 baseLit = vColor * vLight;
    vec3 dustTone = mix(baseLit, sunbeamAmber, smoothstep(0.10, 0.65, vScatter) * 0.72);
    vec3 finalColor = mix(dustTone, warmSpark, vGlint * 0.85);

    gl_FragColor = vec4(finalColor, shape * vAlpha);
  }
`;

interface SampledParticlesResult {
  geometry: THREE.BufferGeometry;
  boundingBox: THREE.Box3;
  restData: Float32Array;
  normData: Float32Array;
  randData: Float32Array;
}

function buildSofaParticles(scene: THREE.Group, texSize: number): SampledParticlesResult {
  const targetCount = texSize * texSize;
  scene.updateMatrixWorld(true);
  const rootInverse = new THREE.Matrix4().copy(scene.matrixWorld).invert();

  const meshes: { mesh: THREE.Mesh; area: number; color: THREE.Color }[] = [];
  const boundingBox = new THREE.Box3();
  const tempBox = new THREE.Box3();

  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      const geom = mesh.geometry;
      if (!geom || !geom.attributes.position) return;

      geom.computeBoundingBox();
      if (geom.boundingBox) {
        tempBox.copy(geom.boundingBox).applyMatrix4(mesh.matrixWorld).applyMatrix4(rootInverse);
        boundingBox.union(tempBox);
        const size = new THREE.Vector3();
        tempBox.getSize(size);
        const approxArea = Math.max(0.001, 2 * (size.x * size.y + size.y * size.z + size.x * size.z));

        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        let rawColor: THREE.Color;
        if (mesh.userData.originalColor instanceof THREE.Color) {
          rawColor = mesh.userData.originalColor.clone();
        } else {
          rawColor =
            mat && 'color' in mat && mat.color instanceof THREE.Color
              ? mat.color.clone()
              : new THREE.Color('#d8d4ca');
          mesh.userData.originalColor = rawColor.clone();
        }

        // Lift dark materials into luminous architectural silver/champagne tones so particles read cleanly
        const hsl = { h: 0, s: 0, l: 0 };
        rawColor.getHSL(hsl);
        const lifted = new THREE.Color().setHSL(
          hsl.s > 0.15 ? hsl.h : 0.11,
          Math.min(0.45, Math.max(0.08, hsl.s)),
          Math.max(0.58, Math.min(0.88, hsl.l * 0.7 + 0.45))
        );

        meshes.push({ mesh, area: approxArea, color: lifted });
      }
    }
  });

  if (boundingBox.isEmpty()) {
    boundingBox.setFromCenterAndSize(new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.2, 0.6, 0.8));
  }

  const totalArea = meshes.reduce((acc, m) => acc + m.area, 0) || 1;
  const positions = new Float32Array(targetCount * 3);
  const restPositions = new Float32Array(targetCount * 3);
  const normals = new Float32Array(targetCount * 3);
  const randoms = new Float32Array(targetCount * 3);
  const colors = new Float32Array(targetCount * 3);
  const uvs = new Float32Array(targetCount * 2);

  // 4-channel GPU textures matching texSize * texSize
  const restData = new Float32Array(targetCount * 4);
  const normData = new Float32Array(targetCount * 4);
  const randData = new Float32Array(targetCount * 4);

  for (let i = 0; i < targetCount; i++) {
    const ix = i % texSize;
    const iy = Math.floor(i / texSize);
    uvs[i * 2] = (ix + 0.5) / texSize;
    uvs[i * 2 + 1] = (iy + 0.5) / texSize;
  }

  const samplePos = new THREE.Vector3();
  const sampleNorm = new THREE.Vector3();
  const localMatrix = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();

  let offset = 0;

  meshes.forEach((entry, idx) => {
    const isLast = idx === meshes.length - 1;
    const count = isLast
      ? Math.max(0, targetCount - offset)
      : Math.min(targetCount - offset, Math.round((entry.area / totalArea) * targetCount));

    if (count <= 0) return;

    const sampler = new MeshSurfaceSampler(entry.mesh).build();
    localMatrix.multiplyMatrices(rootInverse, entry.mesh.matrixWorld);
    normalMatrix.getNormalMatrix(localMatrix);

    for (let i = 0; i < count; i++) {
      sampler.sample(samplePos, sampleNorm);
      samplePos.applyMatrix4(localMatrix);
      sampleNorm.applyMatrix3(normalMatrix).normalize();

      const particleIdx = offset + i;
      const i3 = particleIdx * 3;
      const i4 = particleIdx * 4;

      positions[i3] = samplePos.x;
      positions[i3 + 1] = samplePos.y;
      positions[i3 + 2] = samplePos.z;

      restPositions[i3] = samplePos.x;
      restPositions[i3 + 1] = samplePos.y;
      restPositions[i3 + 2] = samplePos.z;

      normals[i3] = sampleNorm.x;
      normals[i3 + 1] = sampleNorm.y;
      normals[i3 + 2] = sampleNorm.z;

      const rx = 0.28 + Math.random() * 0.72; // Mobility / inverse grain weight
      const ry = Math.random();
      const rz = Math.random();
      const rw = Math.random();

      randoms[i3] = rx;
      randoms[i3 + 1] = ry;
      randoms[i3 + 2] = rz;

      restData[i4] = samplePos.x;
      restData[i4 + 1] = samplePos.y;
      restData[i4 + 2] = samplePos.z;
      restData[i4 + 3] = rz;

      normData[i4] = sampleNorm.x;
      normData[i4 + 1] = sampleNorm.y;
      normData[i4 + 2] = sampleNorm.z;
      normData[i4 + 3] = 1.0;

      randData[i4] = rx;
      randData[i4 + 1] = ry;
      randData[i4 + 2] = rz;
      randData[i4 + 3] = rw;

      const shade = 0.88 + Math.random() * 0.24;
      colors[i3] = Math.min(1, entry.color.r * shade);
      colors[i3 + 1] = Math.min(1, entry.color.g * shade);
      colors[i3 + 2] = Math.min(1, entry.color.b * shade);
    }

    offset += count;
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aUv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('aRestPos', new THREE.BufferAttribute(restPositions, 3));
  geometry.setAttribute('aNormal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  return { geometry, boundingBox, restData, normData, randData };
}

interface SimulationContext {
  posTargets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  velTargets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  restTex: THREE.DataTexture;
  normTex: THREE.DataTexture;
  randTex: THREE.DataTexture;
  velMat: THREE.ShaderMaterial;
  posMat: THREE.ShaderMaterial;
  quadMesh: THREE.Mesh;
  simScene: THREE.Scene;
  simCam: THREE.OrthographicCamera;
  readIdx: 0 | 1;
}

interface ParticleSofaModelProps {
  opacity: React.MutableRefObject<number>;
  rotGroupRef: React.RefObject<THREE.Group | null>;
  isMobile: boolean;
  isLowPower: boolean;
  onLoad?: () => void;
}

// 1. High-density Particle Sculpture with GPU Ping-Pong Curl-Noise Dust Simulation
const ParticleSofaModel: React.FC<ParticleSofaModelProps> = ({
  opacity,
  rotGroupRef,
  isMobile,
  isLowPower,
  onLoad,
}) => {
  const { scene } = useGLTF('/models/sofa.glb');
  const { gl, camera, pointer } = useThree();

  const texSize = isLowPower ? 64 : isMobile ? 128 : 192; // 4,096 potato / 16,384 mobile / 36,864 desktop particles

  const { geometry, boundingBox, restData, normData, randData } = useMemo(
    () => buildSofaParticles(scene, texSize),
    [scene, texSize]
  );

  useEffect(() => {
    onLoad?.();
  }, [onLoad]);

  const shaderMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const simRef = useRef<SimulationContext | null>(null);

  const placeholderTex = useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const shaderArgs = useMemo(() => {
    return {
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      uniforms: {
        tPos: { value: placeholderTex as THREE.Texture },
        tVel: { value: placeholderTex as THREE.Texture },
        uHasSim: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: isLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5) },
        uPointScale: { value: isLowPower ? 9.5 : isMobile ? 7.2 : 8.0 },
        uOpacity: { value: 0 },
      },
    };
  }, [isMobile, isLowPower, placeholderTex]);

  useEffect(() => {
    const isWebGL2 = gl.capabilities.isWebGL2;
    const hasFloatRT = Boolean(isWebGL2 && gl.extensions.get('EXT_color_buffer_float'));
    const hasHalfRT = Boolean(isWebGL2 && gl.extensions.get('EXT_color_buffer_half_float'));
    const rtType = hasFloatRT ? THREE.FloatType : hasHalfRT ? THREE.HalfFloatType : null;

    if (!rtType) {
      return;
    }

    const mkDataTex = (buf: Float32Array) => {
      const tex = new THREE.DataTexture(buf, texSize, texSize, THREE.RGBAFormat, THREE.FloatType);
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.needsUpdate = true;
      return tex;
    };

    const restTex = mkDataTex(restData);
    const normTex = mkDataTex(normData);
    const randTex = mkDataTex(randData);

    const rtOpts: THREE.RenderTargetOptions = {
      type: rtType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    };

    const posTargets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] = [
      new THREE.WebGLRenderTarget(texSize, texSize, rtOpts),
      new THREE.WebGLRenderTarget(texSize, texSize, rtOpts),
    ];
    const velTargets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] = [
      new THREE.WebGLRenderTarget(texSize, texSize, rtOpts),
      new THREE.WebGLRenderTarget(texSize, texSize, rtOpts),
    ];

    const simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const simScene = new THREE.Scene();
    const quadGeom = new THREE.PlaneGeometry(2, 2);

    const clearMat = new THREE.ShaderMaterial({
      vertexShader: SIM_QUAD_VERTEX,
      fragmentShader: SIM_CLEAR_FRAGMENT,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false,
    });

    const quadMesh = new THREE.Mesh(quadGeom, clearMat);
    simScene.add(quadMesh);

    const prevTarget = gl.getRenderTarget();
    for (const rt of [...posTargets, ...velTargets]) {
      gl.setRenderTarget(rt);
      gl.render(simScene, simCam);
    }
    gl.setRenderTarget(prevTarget);
    clearMat.dispose();

    const velMat = new THREE.ShaderMaterial({
      vertexShader: SIM_QUAD_VERTEX,
      fragmentShader: SIM_VEL_FRAGMENT,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tPos: { value: posTargets[0].texture },
        tVel: { value: velTargets[0].texture },
        tRest: { value: restTex },
        tNorm: { value: normTex },
        tRand: { value: randTex },
        uDt: { value: 0.016 },
        uTime: { value: 0 },
        uBrushActive: { value: 0 },
        uBrushSpeed: { value: 0 },
        uBrushA: { value: new THREE.Vector3() },
        uBrushB: { value: new THREE.Vector3() },
        uBrushVel: { value: new THREE.Vector3() },
      },
    });

    const posMat = new THREE.ShaderMaterial({
      vertexShader: SIM_QUAD_VERTEX,
      fragmentShader: SIM_POS_FRAGMENT,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tPos: { value: posTargets[0].texture },
        tVel: { value: velTargets[1].texture },
        tRest: { value: restTex },
        tRand: { value: randTex },
        uDt: { value: 0.016 },
        uTime: { value: 0 },
        uBrushActive: { value: 0 },
        uBrushSpeed: { value: 0 },
        uBrushA: { value: new THREE.Vector3() },
        uBrushB: { value: new THREE.Vector3() },
      },
    });

    // Pre-compile FBO curl-noise & integration shaders during initial load
    quadMesh.material = velMat;
    gl.compile(simScene, simCam);
    quadMesh.material = posMat;
    gl.compile(simScene, simCam);

    simRef.current = {
      posTargets,
      velTargets,
      restTex,
      normTex,
      randTex,
      velMat,
      posMat,
      quadMesh,
      simScene,
      simCam,
      readIdx: 0,
    };

    return () => {
      simRef.current = null;
      posTargets[0].dispose();
      posTargets[1].dispose();
      velTargets[0].dispose();
      velTargets[1].dispose();
      restTex.dispose();
      normTex.dispose();
      randTex.dispose();
      velMat.dispose();
      posMat.dispose();
      quadGeom.dispose();
    };
  }, [gl, texSize, restData, normData, randData]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      placeholderTex.dispose();
    };
  }, [geometry, placeholderTex]);

  // Track pointer activity & swipe velocity inside the canvas DOM element
  const pointerActiveRef = useRef(false);
  const activeCooldownRef = useRef(0);
  const hasLastHitRef = useRef(false);
  const lastMidRef = useRef(new THREE.Vector3());
  const smoothBrushVelRef = useRef(new THREE.Vector3());
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const invMat = useMemo(() => new THREE.Matrix4(), []);
  const localRay = useMemo(() => new THREE.Ray(), []);
  const segA = useMemo(() => new THREE.Vector3(), []);
  const segB = useMemo(() => new THREE.Vector3(), []);
  const midLocal = useMemo(() => new THREE.Vector3(), []);
  const rawVel = useMemo(() => new THREE.Vector3(), []);
  const expandedBox = useMemo(
    () => boundingBox.clone().expandByScalar(0.14),
    [boundingBox]
  );

  useEffect(() => {
    const dom = gl.domElement;
    const handleEnter = () => {
      pointerActiveRef.current = true;
    };
    const handleLeave = () => {
      pointerActiveRef.current = false;
      hasLastHitRef.current = false;
    };

    dom.addEventListener('pointermove', handleEnter, { passive: true });
    dom.addEventListener('pointerdown', handleEnter, { passive: true });
    dom.addEventListener('pointerleave', handleLeave, { passive: true });

    return () => {
      dom.removeEventListener('pointermove', handleEnter);
      dom.removeEventListener('pointerdown', handleEnter);
      dom.removeEventListener('pointerleave', handleLeave);
    };
  }, [gl]);

  useFrame((state, delta) => {
    if (document.body.classList.contains('is-flythrough-dragging')) return;
    const mat = shaderMaterialRef.current;
    if (!mat) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    mat.uniforms.uTime.value = elapsed;
    mat.uniforms.uOpacity.value = opacity.current;

    const sim = simRef.current;
    if (!sim) {
      mat.uniforms.uHasSim.value = 0;
      return;
    }

    let brushActive = 0;
    if (pointerActiveRef.current && rotGroupRef.current && opacity.current > 0.15) {
      raycaster.setFromCamera(pointer, camera);

      invMat.copy(rotGroupRef.current.matrixWorld).invert();
      localRay.copy(raycaster.ray).applyMatrix4(invMat);

      let tMin = -Infinity;
      let tMax = Infinity;
      let hit = true;

      const ox = localRay.origin.x, oy = localRay.origin.y, oz = localRay.origin.z;
      const dx = localRay.direction.x, dy = localRay.direction.y, dz = localRay.direction.z;
      const bMin = expandedBox.min;
      const bMax = expandedBox.max;

      const axes: [number, number, number, number][] = [
        [ox, dx, bMin.x, bMax.x],
        [oy, dy, bMin.y, bMax.y],
        [oz, dz, bMin.z, bMax.z],
      ];

      for (const [o, d, minB, maxB] of axes) {
        if (Math.abs(d) < 1e-8) {
          if (o < minB || o > maxB) {
            hit = false;
            break;
          }
        } else {
          let t1 = (minB - o) / d;
          let t2 = (maxB - o) / d;
          if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
          }
          if (t1 > tMin) tMin = t1;
          if (t2 < tMax) tMax = t2;
          if (tMin > tMax) {
            hit = false;
            break;
          }
        }
      }

      if (hit && tMax >= 0) {
        brushActive = 1;
        const entryT = Math.max(tMin, 0);
        segA.copy(localRay.origin).addScaledVector(localRay.direction, entryT);
        segB.copy(localRay.origin).addScaledVector(localRay.direction, tMax);
        midLocal.lerpVectors(segA, segB, 0.5);

        if (hasLastHitRef.current && dt > 0.0001) {
          rawVel.subVectors(midLocal, lastMidRef.current).divideScalar(dt);
          const rawLen = rawVel.length();
          if (rawLen > 1.45) rawVel.multiplyScalar(1.45 / rawLen);
          smoothBrushVelRef.current.lerp(rawVel, 0.38);
        } else {
          smoothBrushVelRef.current.set(0, 0, 0);
          hasLastHitRef.current = true;
        }
        lastMidRef.current.copy(midLocal);
      } else {
        hasLastHitRef.current = false;
        smoothBrushVelRef.current.multiplyScalar(Math.exp(-dt * 10.0));
      }
    } else {
      hasLastHitRef.current = false;
      smoothBrushVelRef.current.multiplyScalar(Math.exp(-dt * 10.0));
    }

    if (brushActive > 0) {
      activeCooldownRef.current = 5.5;
    } else {
      activeCooldownRef.current = Math.max(0, activeCooldownRef.current - dt);
    }

    // Skip heavy 3D curl-noise FBO passes completely while sculpture is at rest
    if (activeCooldownRef.current <= 0) {
      mat.uniforms.tPos.value = sim.posTargets[sim.readIdx].texture;
      mat.uniforms.tVel.value = sim.velTargets[sim.readIdx].texture;
      mat.uniforms.uHasSim.value = 1;
      return;
    }

    const brushSpeed = smoothBrushVelRef.current.length();
    const readIdx = sim.readIdx;
    const writeIdx: 0 | 1 = readIdx === 0 ? 1 : 0;

    // 1. Velocity update pass
    sim.velMat.uniforms.tPos.value = sim.posTargets[readIdx].texture;
    sim.velMat.uniforms.tVel.value = sim.velTargets[readIdx].texture;
    sim.velMat.uniforms.uDt.value = dt;
    sim.velMat.uniforms.uTime.value = elapsed;
    sim.velMat.uniforms.uBrushActive.value = brushActive;
    sim.velMat.uniforms.uBrushSpeed.value = brushSpeed;
    (sim.velMat.uniforms.uBrushA.value as THREE.Vector3).copy(segA);
    (sim.velMat.uniforms.uBrushB.value as THREE.Vector3).copy(segB);
    (sim.velMat.uniforms.uBrushVel.value as THREE.Vector3).copy(smoothBrushVelRef.current);

    sim.quadMesh.material = sim.velMat;
    const prevTarget = gl.getRenderTarget();
    gl.setRenderTarget(sim.velTargets[writeIdx]);
    gl.render(sim.simScene, sim.simCam);

    // 2. Position & life integration pass
    sim.posMat.uniforms.tPos.value = sim.posTargets[readIdx].texture;
    sim.posMat.uniforms.tVel.value = sim.velTargets[writeIdx].texture;
    sim.posMat.uniforms.uDt.value = dt;
    sim.posMat.uniforms.uTime.value = elapsed;
    sim.posMat.uniforms.uBrushActive.value = brushActive;
    sim.posMat.uniforms.uBrushSpeed.value = brushSpeed;
    (sim.posMat.uniforms.uBrushA.value as THREE.Vector3).copy(segA);
    (sim.posMat.uniforms.uBrushB.value as THREE.Vector3).copy(segB);

    sim.quadMesh.material = sim.posMat;
    gl.setRenderTarget(sim.posTargets[writeIdx]);
    gl.render(sim.simScene, sim.simCam);
    gl.setRenderTarget(prevTarget);

    sim.readIdx = writeIdx;

    // 3. Bind live simulation textures to main point-cloud shader
    mat.uniforms.tPos.value = sim.posTargets[writeIdx].texture;
    mat.uniforms.tVel.value = sim.velTargets[writeIdx].texture;
    mat.uniforms.uHasSim.value = 1;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={shaderMaterialRef} args={[shaderArgs]} />
    </points>
  );
};

interface ProceduralSofaProps {
  isMobile: boolean;
  opacity: number;
}

// 2. High-fidelity Procedural Fallback Sofa (Velvet cushions + Gold legs)
const ProceduralSofa: React.FC<ProceduralSofaProps> = ({ opacity }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (mat) {
            mat.transparent = true;
            mat.opacity = opacity;
          }
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main Seat Upholstery */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.9, 0.15, 0.45]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Backrest Cushion */}
      <mesh position={[0, 0.3, -0.2]}>
        <boxGeometry args={[0.9, 0.3, 0.08]} />
        <meshStandardMaterial color="#1f1f1f" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Left Armrest */}
      <mesh position={[-0.47, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.32, 0.46]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Right Armrest */}
      <mesh position={[0.47, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.32, 0.46]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Modern Cylinder Gold Trim Legs */}
      {/* Front Left */}
      <mesh position={[-0.43, -0.08, 0.18]} rotation={[0.1, 0, -0.05]}>
        <cylinderGeometry args={[0.015, 0.008, 0.22]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.15} metalness={0.95} />
      </mesh>
      {/* Front Right */}
      <mesh position={[0.43, -0.08, 0.18]} rotation={[0.1, 0, 0.05]}>
        <cylinderGeometry args={[0.015, 0.008, 0.22]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.15} metalness={0.95} />
      </mesh>
      {/* Back Left */}
      <mesh position={[-0.43, -0.08, -0.18]} rotation={[-0.1, 0, -0.05]}>
        <cylinderGeometry args={[0.015, 0.008, 0.22]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.15} metalness={0.95} />
      </mesh>
      {/* Back Right */}
      <mesh position={[0.43, -0.08, -0.18]} rotation={[-0.1, 0, 0.05]}>
        <cylinderGeometry args={[0.015, 0.008, 0.22]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.15} metalness={0.95} />
      </mesh>
    </group>
  );
};

interface SceneContentProps {
  isMobile: boolean;
  isLowPower: boolean;
  isModelLoaded: boolean;
  setIsModelLoaded: (loaded: boolean) => void;
}

// 3. Shared Scene Content for Uniform Synchronization
const SceneContent: React.FC<SceneContentProps> = ({ isMobile, isLowPower, isModelLoaded, setIsModelLoaded }) => {
  const rotRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  const glbOpacityRef = useRef(0);
  const proceduralOpacityRef = useRef(1);
  const lastReportedOpacityRef = useRef(1);
  const [proceduralOpacity, setProceduralOpacity] = useState(1);
  const tiltRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!isMobile) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      // Normalize beta (front-back tilt around ~45deg holding angle) and gamma (left-right)
      const normY = THREE.MathUtils.clamp((e.gamma || 0) / 35, -1, 1);
      const normX = THREE.MathUtils.clamp(((e.beta || 45) - 45) / 35, -1, 1);
      tiltRef.current.x = normX;
      tiltRef.current.y = normY;
    };

    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [isMobile]);

  useFrame(() => {
    if (document.body.classList.contains('is-flythrough-dragging')) return;
    if (rotRef.current) {
      // Rotate the shared parent so fallback & heavy assets rotate in sync
      rotRef.current.rotation.y += 0.003;

      const targetScale = isMobile ? 1.55 : 3.0;
      const targetY = isMobile ? 0.55 : -0.6;

      if (!initialized.current) {
        rotRef.current.scale.setScalar(targetScale * 0.7);
        rotRef.current.position.y = targetY + 0.6;
        initialized.current = true;
      }

      const currentScale = rotRef.current.scale.x;
      const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.05);
      rotRef.current.scale.setScalar(nextScale);

      const currentY = rotRef.current.position.y;
      const nextY = THREE.MathUtils.lerp(currentY, targetY, 0.05);
      rotRef.current.position.y = nextY;

      if (isMobile) {
        rotRef.current.rotation.x = THREE.MathUtils.lerp(
          rotRef.current.rotation.x,
          tiltRef.current.x * 0.16,
          0.06
        );
        rotRef.current.rotation.z = THREE.MathUtils.lerp(
          rotRef.current.rotation.z,
          -tiltRef.current.y * 0.12,
          0.06
        );
        rotRef.current.position.x = THREE.MathUtils.lerp(
          rotRef.current.position.x,
          tiltRef.current.y * 0.25,
          0.06
        );
      }
    }

    // Smoothly animate the cross-fade opacity values
    if (isModelLoaded) {
      if (glbOpacityRef.current < 1) {
        glbOpacityRef.current = THREE.MathUtils.lerp(glbOpacityRef.current, 1, 0.04);
        if (glbOpacityRef.current > 0.99) glbOpacityRef.current = 1;
      }
      if (proceduralOpacityRef.current > 0) {
        proceduralOpacityRef.current = THREE.MathUtils.lerp(proceduralOpacityRef.current, 0, 0.04);
        if (proceduralOpacityRef.current < 0.01) proceduralOpacityRef.current = 0;
        if (
          proceduralOpacityRef.current === 0 ||
          Math.abs(lastReportedOpacityRef.current - proceduralOpacityRef.current) >= 0.04
        ) {
          lastReportedOpacityRef.current = proceduralOpacityRef.current;
          setProceduralOpacity(proceduralOpacityRef.current);
        }
      }
    }
  });

  return (
    <group ref={rotRef}>
      {/* Instant Fallback Sofa */}
      {proceduralOpacity > 0 && (
        <ProceduralSofa isMobile={isMobile} opacity={proceduralOpacity} />
      )}

      {/* Real High-Detail Particle Sculpture */}
      <Suspense fallback={null}>
        <ParticleSofaModel
          opacity={glbOpacityRef}
          rotGroupRef={rotRef}
          isMobile={isMobile}
          isLowPower={isLowPower}
          onLoad={() => setIsModelLoaded(true)}
        />
      </Suspense>
    </group>
  );
};

interface ShaderWarmupProps {
  isModelLoaded: boolean;
  onReady?: () => void;
}

/** Pre-compiles scene shaders & bakes 1 demand frame behind the initial curtain so scroll-in never hitches. */
const ShaderWarmup: React.FC<ShaderWarmupProps> = ({ isModelLoaded, onReady }) => {
  const { gl, scene, camera, invalidate } = useThree();
  const warmedRef = useRef(false);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (!isModelLoaded || warmedRef.current) return;
    warmedRef.current = true;
    gl.compile(scene, camera);
    invalidate();
    const raf = window.requestAnimationFrame(() => {
      onReadyRef.current?.();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isModelLoaded, gl, scene, camera, invalidate]);

  return null;
};

interface Sofa3DProps {
  onReady?: () => void;
}

const Sofa3D: React.FC<Sofa3DProps> = ({ onReady }) => {
  const webglRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const isInView = useInView(webglRef, { margin: "250px" });
  
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isLowPower, setIsLowPower] = useState(() => isLowPowerDevice());
  const [isModelLoaded, setIsModelLoaded] = useState(false);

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

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsLowPower(isLowPowerDevice());
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const shadowY = isMobile ? 0.55 : -0.6;

  return (
    <div ref={webglRef} style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      {/* 1. Visually Stunning Brutalist Loader Overlay - Minimal Bottom Indicator */}
      {!isModelLoaded && (
        <div style={{
          position: 'absolute',
          bottom: isMobile ? '70px' : '24px',
          left: isMobile ? '24px' : '5vw',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 20,
          pointerEvents: 'none',
          fontFamily: "'Inter', sans-serif"
        }}>
          {/* Elegant Circular Spinner with Pulsing Glow Ring */}
          <div className="sofa-loader-spinner" style={{
            width: '14px',
            height: '14px',
            border: '2px solid rgba(255, 255, 255, 0.1)',
            borderTop: '2px solid #D4AF37', // Luxury Mustard Gold
            borderRadius: '50%',
            animation: 'sofa-spin 1s linear infinite'
          }} />
          {/* Subtle gold pulsing typography */}
          <span style={{
            fontSize: '9px',
            letterSpacing: '2px',
            color: '#ffffff',
            textShadow: '0 1px 4px rgba(0, 0, 0, 0.6)',
            textTransform: 'uppercase',
            fontWeight: 500,
            opacity: 0.8,
            animation: 'sofa-fade 1.5s ease-in-out infinite alternate'
          }}>
            Streaming High-Detail Asset
          </span>
        </div>
      )}

      {/* Styled animation keyframes scoping */}
      <style>{`
        @keyframes sofa-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes sofa-fade {
          0% { opacity: 0.45; }
          100% { opacity: 0.95; }
        }
      `}</style>

      {/* 2. Premium 3D Canvas (mounted eagerly behind the initial curtain so shaders & particles pre-compile before scroll) */}
      <div style={{
        width: '100%',
        height: '100%'
      }}>
        <WebGLErrorBoundary fallback={null}>
          <Canvas 
            dpr={isLowPower ? [1, 1] : [1, 1.25]} /* Cap pixel ratio to keep integrated GPUs silky smooth */
            frameloop={isInView ? "always" : "demand"}
            gl={{ powerPreference: "high-performance", alpha: true, antialias: false }} 
            camera={{ position: [0, 2, 5], fov: 45 }}
            onCreated={({ gl }) => {
              glRef.current = gl;
            }}
          >
        {/* Soft ambient light */}
        <ambientLight intensity={0.7} />
        
        {/* Warm main spot light */}
        <directionalLight 
          position={[8, 8, 8]} 
          intensity={1.8} 
          castShadow={!isLowPower} 
          shadow-mapSize={[512, 512]}
        />
        
        {/* Soft fill light */}
        <directionalLight 
          position={[-8, 4, 8]} 
          intensity={1.0} 
        />
        
        {/* Rim light to define outline contour silhouettes */}
        <directionalLight 
          position={[0, 6, -10]} 
          intensity={2.5} 
        />
        
        {/* Top highlight light */}
        <directionalLight 
          position={[0, 10, 0]} 
          intensity={1.4} 
        />

        <SceneContent 
          isMobile={isMobile} 
          isLowPower={isLowPower}
          isModelLoaded={isModelLoaded} 
          setIsModelLoaded={setIsModelLoaded} 
        />
        <ShaderWarmup isModelLoaded={isModelLoaded} onReady={onReady} />

            {!isLowPower && (
              <ContactShadows position={[0, shadowY, 0]} opacity={0.4} scale={10} blur={2.5} far={4} resolution={256} frames={1} />
            )}
          </Canvas>
        </WebGLErrorBoundary>
      </div>
    </div>
  );
};

export default Sofa3D;
