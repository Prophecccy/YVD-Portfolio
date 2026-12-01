import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_ROOT = path.resolve(__dirname, '..');
const SOFAS_TS = path.join(FRONTEND_ROOT, 'src', 'data', 'sofas.ts');
const PUBLIC_PORTFOLIO = path.join(FRONTEND_ROOT, 'public', 'portfolio');

function parseCatalogImages() {
  const source = fs.readFileSync(SOFAS_TS, 'utf8');
  const catalogSrcs = [];
  const uniqueCollage = [];
  const seen = new Set();

  // Extract primary `src: '/portfolio/...'` in exact SOFA_CATALOG order
  const srcMatches = source.matchAll(/src:\s*'(\/portfolio\/[^']+)'/g);
  for (const m of srcMatches) {
    const rel = m[1];
    catalogSrcs.push(rel);
    if (!seen.has(rel)) {
      seen.add(rel);
      uniqueCollage.push(rel);
    }
  }

  // Append unique gallery entries matching HERO_COLLAGE_SRCS order
  const allMatches = source.matchAll(/'(\/portfolio\/[^']+)'/g);
  for (const m of allMatches) {
    const rel = m[1];
    if (!seen.has(rel)) {
      seen.add(rel);
      uniqueCollage.push(rel);
    }
  }

  return { catalogSrcs, uniqueCollage };
}

function buildCollagePlan(srcs, cols, rows) {
  const n = srcs.length;
  const grid = new Array(cols * rows);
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

function resolvePublicFile(relWebPath) {
  return path.join(FRONTEND_ROOT, 'public', relWebPath.replace(/^\//, ''));
}

function buildHyperspaceAtlas(catalogSrcs, tmpDir) {
  const cols = 8;
  const rows = Math.max(1, Math.ceil(catalogSrcs.length / cols));
  const cell = 256;
  const totalSlots = cols * rows;

  const args = ['-y'];
  for (let i = 0; i < catalogSrcs.length; i++) {
    args.push('-i', resolvePublicFile(catalogSrcs[i]));
  }
  // Solid dark fallback input for unused trailing slots
  args.push('-f', 'lavfi', '-i', `color=c=#141414:s=${cell}x${cell}`);

  const filters = [];
  const xstackInputs = [];
  const layoutParts = [];

  for (let slot = 0; slot < totalSlots; slot++) {
    const col = slot % cols;
    const row = Math.floor(slot / cols);
    if (slot < catalogSrcs.length) {
      filters.push(
        `[${slot}:v]scale=${cell}:${cell}:force_original_aspect_ratio=increase,crop=${cell}:${cell}:(iw-${cell})/2:(ih-${cell})/2,setsar=1[t${slot}]`
      );
      xstackInputs.push(`[t${slot}]`);
    } else {
      xstackInputs.push(`[${catalogSrcs.length}:v]`);
    }
    layoutParts.push(`${col * cell}_${row * cell}`);
  }

  filters.push(`${xstackInputs.join('')}xstack=inputs=${totalSlots}:layout=${layoutParts.join('|')}[out]`);
  args.push('-filter_complex', filters.join(';'), '-map', '[out]', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78');

  const outPath = path.join(PUBLIC_PORTFOLIO, 'hyperspace-atlas.webp');
  const scriptPath = path.join(tmpDir, 'hyperspace_filter.txt');
  const filterComplexIdx = args.indexOf('-filter_complex');
  fs.writeFileSync(scriptPath, args[filterComplexIdx + 1], 'utf8');
  args[filterComplexIdx] = '-filter_complex_script';
  args[filterComplexIdx + 1] = scriptPath;
  args.push(outPath);

  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  return outPath;
}

function buildHeroCollageAtlas(uniqueCollage, tmpDir) {
  const cols = 12;
  const rows = 10;
  const tileW = 76;
  const tileH = 72;
  const gap = 2;
  const totalW = cols * tileW + (cols + 1) * gap;
  const totalH = rows * tileH + (rows + 1) * gap;

  const plan = buildCollagePlan(uniqueCollage, cols, rows);
  const args = ['-y', '-f', 'lavfi', '-i', `color=c=#0b0b0b:s=${totalW}x${totalH}`];

  for (let i = 0; i < uniqueCollage.length; i++) {
    args.push('-i', resolvePublicFile(uniqueCollage[i]));
  }

  const filters = [];
  const usedCounts = new Array(uniqueCollage.length).fill(0);
  for (const srcIdx of plan) usedCounts[srcIdx] += 1;

  for (let i = 0; i < uniqueCollage.length; i++) {
    if (usedCounts[i] === 0) continue;
    // Slight 1.28x zoom biased toward lower 74% frames the sofa silhouette inside tiny tiles
    const cropChain =
      `[${i + 1}:v]` +
      `scale='max(${tileW},${Math.round(tileW * 1.28)})':'max(${tileH},${Math.round(tileH * 1.28)})':force_original_aspect_ratio=increase,` +
      `crop=${tileW}:${tileH}:(iw-${tileW})/2:(ih-${tileH})*0.74,setsar=1`;

    if (usedCounts[i] === 1) {
      filters.push(`${cropChain}[u${i}_0]`);
    } else {
      const splitOuts = Array.from({ length: usedCounts[i] }, (_, k) => `[u${i}_${k}]`).join('');
      filters.push(`${cropChain},split=${usedCounts[i]}${splitOuts}`);
    }
  }

  const nextCopyIdx = new Array(uniqueCollage.length).fill(0);
  let cur = '[0:v]';
  for (let cell = 0; cell < plan.length; cell++) {
    const srcIdx = plan[cell];
    const copyNum = nextCopyIdx[srcIdx]++;
    const row = Math.floor(cell / cols);
    const col = cell % cols;
    const dx = gap + col * (tileW + gap);
    const dy = gap + row * (tileH + gap);
    const nextLabel = cell === plan.length - 1 ? '[out]' : `[c${cell}]`;
    filters.push(`${cur}[u${srcIdx}_${copyNum}]overlay=${dx}:${dy}${nextLabel}`);
    cur = nextLabel;
  }

  const scriptPath = path.join(tmpDir, 'hero_collage_filter.txt');
  fs.writeFileSync(scriptPath, filters.join(';'), 'utf8');

  const outPath = path.join(PUBLIC_PORTFOLIO, 'hero-collage-atlas.webp');
  args.push(
    '-filter_complex_script',
    scriptPath,
    '-map',
    '[out]',
    '-frames:v',
    '1',
    '-c:v',
    'libwebp',
    '-quality',
    '80',
    outPath
  );
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  return outPath;
}

function buildFlythroughThumbs() {
  const outDir = path.join(PUBLIC_PORTFOLIO, 'flythrough');
  fs.mkdirSync(outDir, { recursive: true });
  const needed = ['sofa-1.jpg', 'sofa-2.jpg', 'sofa-12.jpg', 'sofa-23.jpg', 'sofa-28.jpg', 'sofa-30.jpg', 'sofa-35.jpg'];
  for (const name of needed) {
    const srcPath = path.join(PUBLIC_PORTFOLIO, name);
    const outPath = path.join(outDir, name.replace(/\.jpg$/i, '.webp'));
    execFileSync(
      'ffmpeg',
      ['-y', '-i', srcPath, '-vf', "scale='min(420,iw)':-2", '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', outPath],
      { stdio: 'inherit' }
    );
  }
  return outDir;
}

function buildBespokePair() {
  const pairs = [
    { src: 'sofa-2.jpg', out: 'bespoke-top.webp' },
    { src: 'sofa-23.jpg', out: 'bespoke-reveal.webp' },
  ];
  for (const item of pairs) {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        path.join(PUBLIC_PORTFOLIO, item.src),
        '-vf',
        "scale='min(900,iw)':-2",
        '-frames:v',
        '1',
        '-c:v',
        'libwebp',
        '-quality',
        '82',
        path.join(PUBLIC_PORTFOLIO, item.out),
      ],
      { stdio: 'pipe' }
    );
  }
}

function buildGridThumbnails(uniqueCollage) {
  const outDir = path.join(PUBLIC_PORTFOLIO, 'marquee');
  fs.mkdirSync(outDir, { recursive: true });
  for (const relWebPath of uniqueCollage) {
    const base = path.basename(relWebPath).replace(/\.[^.]+$/, '.webp');
    const outPath = path.join(outDir, base);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        resolvePublicFile(relWebPath),
        '-vf',
        "scale='min(540,iw)':-2",
        '-frames:v',
        '1',
        '-c:v',
        'libwebp',
        '-quality',
        '80',
        outPath,
      ],
      { stdio: 'pipe' }
    );
  }
  return outDir;
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yvd-atlases-'));
try {
  const { catalogSrcs, uniqueCollage } = parseCatalogImages();
  console.log(`Building atlases from ${catalogSrcs.length} catalog entries (${uniqueCollage.length} unique images)...`);
  const hypOut = buildHyperspaceAtlas(catalogSrcs, tmpDir);
  const heroOut = buildHeroCollageAtlas(uniqueCollage, tmpDir);
  const flyDir = buildFlythroughThumbs();
  buildBespokePair();
  const gridDir = buildGridThumbnails(uniqueCollage);
  console.log('Generated:', {
    hyperspaceBytes: fs.statSync(hypOut).size,
    heroCollageBytes: fs.statSync(heroOut).size,
    bespokeTopBytes: fs.statSync(path.join(PUBLIC_PORTFOLIO, 'bespoke-top.webp')).size,
    bespokeRevealBytes: fs.statSync(path.join(PUBLIC_PORTFOLIO, 'bespoke-reveal.webp')).size,
    flythroughDir: flyDir,
    gridThumbCount: fs.readdirSync(gridDir).length,
  });
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
