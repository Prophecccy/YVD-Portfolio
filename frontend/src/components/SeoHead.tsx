import { useEffect } from 'react';
import type { RouteSeoConfig } from '../utils/seo';

interface SeoHeadProps {
  config: RouteSeoConfig;
  jsonLd: Record<string, unknown>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const SeoHead: React.FC<SeoHeadProps> = ({ config, jsonLd }) => {
  useEffect(() => {
    document.title = config.title;
    upsertMeta('name', 'description', config.description);
    upsertMeta('name', 'keywords', config.keywords);
    upsertCanonical(config.canonicalUrl);

    upsertMeta('property', 'og:title', config.title);
    upsertMeta('property', 'og:description', config.description);
    upsertMeta('property', 'og:url', config.canonicalUrl);
    upsertMeta('property', 'og:type', config.ogType);
    upsertMeta('property', 'og:image', config.ogImage);
    upsertMeta('property', 'og:image:alt', config.ogImageAlt);

    upsertMeta('name', 'twitter:title', config.title);
    upsertMeta('name', 'twitter:description', config.description);
    upsertMeta('name', 'twitter:image', config.ogImage);
    upsertMeta('name', 'twitter:image:alt', config.ogImageAlt);

    const scriptId = 'yvd-structured-data';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }, [config, jsonLd]);

  return null;
};

export default SeoHead;
