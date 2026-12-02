import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceTagAttr(html, regex, replacement) {
  return regex.test(html) ? html.replace(regex, replacement) : html;
}

function applyHeadSeo(templateHtml, seoConfig, jsonLd) {
  let html = templateHtml;

  html = replaceTagAttr(
    html,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(seoConfig.title)}</title>`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seoConfig.description)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="keywords" content="${escapeHtml(seoConfig.keywords)}" />`
  );
  html = replaceTagAttr(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(seoConfig.canonicalUrl)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(seoConfig.canonicalUrl)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(seoConfig.title)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(seoConfig.description)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(seoConfig.ogImage)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeHtml(seoConfig.ogImageAlt)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(seoConfig.title)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(seoConfig.description)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(seoConfig.ogImage)}" />`
  );
  html = replaceTagAttr(
    html,
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeHtml(seoConfig.ogImageAlt)}" />`
  );

  // Safe JSON-LD serialization (escape '<' to prevent closing script tag)
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  const jsonLdTag = `<script id="yvd-structured-data" type="application/ld+json">${serializedJsonLd}</script>`;

  html = html.replace(/<script\s+id="yvd-structured-data"[^>]*>[\s\S]*?<\/script>/i, '');
  html = html.replace('</head>', `    ${jsonLdTag}\n  </head>`);
  return html;
}

function renderSharedFooterHtml(seo) {
  return `
      <footer>
        <h2>Yadhu Associates — HAL 3rd Stage, Bangalore</h2>
        <address>
          5th Cross, HAL 3rd Stage, Muniswamappa Layout, B.D.A. Main Road, HAL Bangalore - 560017
        </address>
        <p>Phone &amp; WhatsApp: <a href="tel:+919341133441">${escapeHtml(seo.BRAND_PHONE_DISPLAY)}</a> | Email: <a href="mailto:${escapeHtml(seo.BRAND_EMAIL)}">${escapeHtml(seo.BRAND_EMAIL)}</a></p>
        <p>Hours: Mon - Sat: 9:00 AM – 7:00 PM (Sun: Closed) | GSTIN: ${escapeHtml(seo.BRAND_GSTIN)}</p>
        <nav aria-label="Primary links">
          <a href="/">Home</a> |
          <a href="/library">Bespoke Sofa Archive</a> |
          <a href="/#services">Bangalore Services &amp; FAQ</a> |
          <a href="${escapeHtml(seo.GOOGLE_MAPS_URL)}">Google Business Profile</a>
        </nav>
      </footer>`;
}

const SEO_SNAPSHOT_STYLE =
  'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';

function renderHomeSnapshot({
  seo,
  services,
  areas,
  faqs,
  sofas,
  reviews,
  categoryLinks,
  comparisonRows,
  processSteps,
  reupholsterySnippet,
}) {
  const servicesHtml = services
    .map(
      (s) => `
        <article>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.summary)}</p>
          <ul>${s.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
        </article>`
    )
    .join('');

  const categoryLinksHtml = categoryLinks
    .map(
      (c) => `
        <li><a href="${escapeHtml(c.href)}">${escapeHtml(c.label)}</a> — ${escapeHtml(c.description)}</li>`
    )
    .join('');

  const comparisonHtml = comparisonRows
    .map(
      (row) => `
        <tr>
          <th scope="row">${escapeHtml(row.feature)}</th>
          <td>${escapeHtml(row.yadhu)}</td>
          <td>${escapeHtml(row.showroom)}</td>
        </tr>`
    )
    .join('');

  const processHtml = processSteps
    .map(
      (p) => `
        <li><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.detail)}</li>`
    )
    .join('');

  const faqsHtml = faqs
    .map(
      (f) => `
        <article>
          <h3>${escapeHtml(f.question)}</h3>
          <p>${escapeHtml(f.answer)}</p>
        </article>`
    )
    .join('');

  const featuredCatalogHtml = sofas
    .slice(0, 12)
    .map(
      (sofa) => `
        <li>
          <strong>${escapeHtml(sofa.name)}</strong> (${escapeHtml(sofa.category)}, ${escapeHtml(sofa.colorLabel)}): ${escapeHtml(sofa.description)}
        </li>`
    )
    .join('');

  const reviewsHtml = reviews
    .slice(0, 6)
    .map(
      (r) => `
        <article>
          <p>&ldquo;${escapeHtml(r.text)}&rdquo;</p>
          <footer>— ${escapeHtml(r.authorName)} (5/5 Google Review)</footer>
        </article>`
    )
    .join('');

  return `
    <div data-seo-snapshot="true" style="${SEO_SNAPSHOT_STYLE}">
      <header>
        <nav aria-label="Site navigation">
          <a href="/">Yadhu Associates</a> |
          <a href="/#bespoke">Bespoke Process</a> |
          <a href="/#portfolio">Portfolio</a> |
          <a href="/library">Sofa Archive</a> |
          <a href="/#services">Services &amp; FAQ</a>
        </nav>
      </header>
      <main>
        <section>
          <h1>Built to your room. Never off a rack.</h1>
          <p>Commission custom sofas, L-shaped sectionals, and full sofa repair &amp; reupholstery in Bangalore—shaped to your exact dimensions and fabric at Yadhu Associates, HAL 3rd Stage.</p>
          <p><a href="/library">Explore the Detailed Sofa Library</a></p>
        </section>
        <section>
          <h2>Endless Options. Uncompromising Quality.</h2>
          <p>Every Yadhu Associates piece is crafted at our HAL 3rd Stage workshop in Bangalore—whether building a new custom sectional from scratch or restoring your existing sofa with fresh foam and upholstery. Choose from over 500 curated fabrics, Italian leathers, and hardwood frames.</p>
          <ul>
            <li>Signature Hand-Stitching</li>
            <li>Ergonomic Memory Foam</li>
            <li>Hardwood Framework</li>
            <li>Custom Dimensions</li>
          </ul>
        </section>
        <section id="services">
          <h2>Custom Sofas &amp; Sofa Restoration in Bangalore</h2>
          ${servicesHtml}
          <h3>Explore Made-to-Order Silhouettes</h3>
          <ul>${categoryLinksHtml}</ul>
          <h3>${escapeHtml(reupholsterySnippet.question)}</h3>
          <p>${escapeHtml(reupholsterySnippet.answer)}</p>
          <table>
            <thead>
              <tr><th scope="col">Criteria</th><th scope="col">Yadhu Associates</th><th scope="col">Off-the-Rack Showroom</th></tr>
            </thead>
            <tbody>${comparisonHtml}</tbody>
          </table>
          <h3>How to Commission a Custom Sofa or Repair in Bangalore</h3>
          <ol>${processHtml}</ol>
          <p>Areas served in Bangalore: ${escapeHtml(areas.join(', '))}</p>
        </section>
        <section id="portfolio">
          <h2>Featured Bespoke Sofa Builds</h2>
          <ul>${featuredCatalogHtml}</ul>
        </section>
        <section id="reviews">
          <h2>Verified Google Reviews (${escapeHtml(seo.GOOGLE_RATING_VALUE)} ★ across ${escapeHtml(seo.GOOGLE_REVIEW_COUNT)} reviews)</h2>
          ${reviewsHtml}
        </section>
        <section id="faq">
          <h2>Frequently Asked Questions</h2>
          ${faqsHtml}
        </section>
      </main>
      ${renderSharedFooterHtml(seo)}
    </div>`;
}

function renderLibrarySnapshot({ seo, sofas }) {
  const itemsHtml = sofas
    .map(
      (sofa) => `
        <article>
          <h2>${escapeHtml(sofa.name)}</h2>
          <p>Category: ${escapeHtml(sofa.category)} | Color: ${escapeHtml(sofa.colorLabel)}</p>
          <p>${escapeHtml(sofa.description)}</p>
        </article>`
    )
    .join('');

  return `
    <div data-seo-snapshot="true" style="${SEO_SNAPSHOT_STYLE}">
      <header>
        <nav aria-label="Site navigation">
          <a href="/">Home</a> |
          <a href="/library">Bespoke Sofa Archive</a>
        </nav>
      </header>
      <main>
        <h1>Bespoke Sofa Archive</h1>
        <p>Every L-shaped sectional, grand sofa, sofa-cum-bed, loveseat, and accent chair can be custom-built to your room dimensions and upholstered in 500+ fabrics or Italian leathers at our HAL 3rd Stage, Bangalore workshop.</p>
        <section>${itemsHtml}</section>
      </main>
      ${renderSharedFooterHtml(seo)}
    </div>`;
}

function buildLlmsFullText({
  seo,
  services,
  areas,
  faqs,
  sofas,
  reviews,
  comparisonRows,
  processSteps,
  reupholsterySnippet,
}) {
  const serviceLines = services
    .map(
      (s) =>
        `### ${s.title}\n${s.summary}\n${s.highlights.map((h) => `- ${h}`).join('\n')}`
    )
    .join('\n\n');

  const comparisonLines = comparisonRows
    .map((r) => `- **${r.feature}:** Yadhu Associates (${r.yadhu}) vs Showroom (${r.showroom})`)
    .join('\n');

  const processLines = processSteps
    .map((p) => `${p.step}. **${p.title}:** ${p.detail}`)
    .join('\n');

  const sofaLines = sofas
    .map(
      (sofa, i) =>
        `${i + 1}. **${sofa.name}** (${sofa.category} · ${sofa.colorLabel}${sofa.setName ? ` · ${sofa.setName}` : ''}): ${sofa.description}`
    )
    .join('\n');

  const faqLines = faqs
    .map((f) => `### ${f.question}\n${f.answer}`)
    .join('\n\n');

  const reviewLines = reviews
    .slice(0, 12)
    .map((r) => `- **${r.authorName}** (5★): "${r.text}"`)
    .join('\n');

  return `# ${seo.BRAND_NAME} — Complete Catalog, Services & FAQ Reference (Bangalore)

Canonical Website: ${seo.SITE_URL}/
Sofa Catalog: ${seo.SITE_URL}/library
Address: 5th Cross, HAL 3rd Stage, Muniswamappa Layout, B.D.A. Main Road, HAL Bangalore - 560017, Karnataka, India
Phone & WhatsApp: ${seo.BRAND_PHONE_DISPLAY}
Email: ${seo.BRAND_EMAIL}
Hours: Monday - Saturday, 9:00 AM - 7:00 PM (Sunday Closed)
GSTIN: ${seo.BRAND_GSTIN}
Google Business Rating: ${seo.GOOGLE_RATING_VALUE}/5 (${seo.GOOGLE_REVIEW_COUNT} reviews) — ${seo.GOOGLE_MAPS_URL}

## Bangalore Areas Served
${areas.join(', ')}

## Services in Bangalore
${serviceLines}

## ${reupholsterySnippet.question}
${reupholsterySnippet.answer}

### Custom / Reupholstered vs. Showroom Sofas
${comparisonLines}

### 4-Step Bangalore Workshop Process
${processLines}

## Custom Sofa & Seating Catalog (${sofas.length} Designs)
${sofaLines}

## Frequently Asked Questions
${faqLines}

## Selected Verified 5-Star Client Reviews
${reviewLines}
`;
}

async function run() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run `vite build` before prerender-seo.mjs.');
  }

  const baseTemplate = fs.readFileSync(indexHtmlPath, 'utf8');
  const vite = await createServer({
    root: rootDir,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const seo = await vite.ssrLoadModule('/src/utils/seo.ts');
    const schema = await vite.ssrLoadModule('/src/utils/schema.ts');
    const sofasMod = await vite.ssrLoadModule('/src/data/sofas.ts');
    const faqMod = await vite.ssrLoadModule('/src/data/faq.ts');
    const reviewsMod = await vite.ssrLoadModule('/src/data/reviews.ts');

    const homeJsonLd = schema.buildHomeJsonLd();
    const libraryJsonLd = schema.buildLibraryJsonLd();

    const homeSnapshot = renderHomeSnapshot({
      seo,
      services: faqMod.BANGALORE_SERVICES,
      areas: faqMod.BANGALORE_SERVICE_AREAS,
      faqs: faqMod.FAQ_ITEMS,
      sofas: sofasMod.SOFA_CATALOG,
      reviews: reviewsMod.VERIFIED_GOOGLE_REVIEWS,
      categoryLinks: faqMod.CATEGORY_QUICK_LINKS,
      comparisonRows: faqMod.SOFA_COMPARISON_ROWS,
      processSteps: faqMod.BESPOKE_PROCESS_STEPS,
      reupholsterySnippet: faqMod.REUPHOLSTERY_VS_NEW_SNIPPET,
    });

    const librarySnapshot = renderLibrarySnapshot({
      seo,
      sofas: sofasMod.SOFA_CATALOG,
    });

    // 1. Pre-render Home -> dist/index.html
    let homeHtml = applyHeadSeo(baseTemplate, seo.HOME_SEO, homeJsonLd);
    homeHtml = homeHtml.replace('<div id="root"></div>', `<div id="root">${homeSnapshot}</div>`);
    fs.writeFileSync(indexHtmlPath, homeHtml, 'utf8');

    // 2. Pre-render Library -> dist/library.html (served at /library via Vercel cleanUrls: true)
    let libraryHtml = applyHeadSeo(baseTemplate, seo.LIBRARY_SEO, libraryJsonLd);
    libraryHtml = libraryHtml.replace('<div id="root"></div>', `<div id="root">${librarySnapshot}</div>`);
    fs.writeFileSync(path.join(distDir, 'library.html'), libraryHtml, 'utf8');

    // 3. Generate llms-full.txt in both public/ and dist/
    const llmsFull = buildLlmsFullText({
      seo,
      services: faqMod.BANGALORE_SERVICES,
      areas: faqMod.BANGALORE_SERVICE_AREAS,
      faqs: faqMod.FAQ_ITEMS,
      sofas: sofasMod.SOFA_CATALOG,
      reviews: reviewsMod.VERIFIED_GOOGLE_REVIEWS,
      comparisonRows: faqMod.SOFA_COMPARISON_ROWS,
      processSteps: faqMod.BESPOKE_PROCESS_STEPS,
      reupholsterySnippet: faqMod.REUPHOLSTERY_VS_NEW_SNIPPET,
    });
    fs.writeFileSync(path.join(publicDir, 'llms-full.txt'), llmsFull, 'utf8');
    fs.writeFileSync(path.join(distDir, 'llms-full.txt'), llmsFull, 'utf8');

    console.log(
      `[prerender-seo] Generated dist/index.html, dist/library.html, and llms-full.txt (${sofasMod.SOFA_CATALOG.length} catalog items, ${faqMod.FAQ_ITEMS.length} FAQs).`
    );
  } finally {
    await vite.close();
  }
}

run().catch((err) => {
  console.error('[prerender-seo] Failed:', err);
  process.exit(1);
});
