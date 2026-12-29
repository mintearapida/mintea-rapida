import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/routeData';

// P79 — excluderea din index NU înlocuiește autorizarea: paginile private rămân protejate.
// Rutele de test/galerie au noindex în metadata (nu sunt listate aici, ca să nu apară în robots.txt).
// de aplicație; aici doar cerem motoarelor de căutare să nu le indexeze.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/progres', '/cont', '/parinte', '/clasament', '/raporteaza', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
