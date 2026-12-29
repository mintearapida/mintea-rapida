import type { MetadataRoute } from 'next';
import { SITE_URL, SLUG_TO_GAME } from '../lib/routeData';

// P79 — doar adrese publice reale (fără stări interne, fără hash, fără pagini private).
export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ['', '/jocuri', '/teste', '/cursuri', '/termeni', '/confidentialitate'];
  const games = Object.keys(SLUG_TO_GAME).map((slug) => `/${slug}`);
  return [...fixed, ...games].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.6,
  }));
}
