// P79 — rute canonice (404 pentru segmente inexistente), noindex pe paginile private, sitemap fără stări interne
import { describe, expect, it } from 'vitest';
import { isCanonicalPath, metadataFor } from '../routeData';
import sitemap from '../../app/sitemap';
import robots from '../../app/robots';

describe('P79 — indexare', () => {
  it('acceptă doar rutele care există', () => {
    for (const ok of ['/', '/jocuri', '/jocuri/online', '/teste', '/calcul-rapid', '/calcul-rapid/3', '/clasament/calcul-rapid', '/parinte/cod']) {
      expect(isCanonicalPath(ok), ok).toBe(true);
    }
  });

  it('respinge segmentele în plus, nivelurile inexistente și secțiunile necunoscute', () => {
    for (const bad of ['/nu-exista', '/jocuri/inexistent', '/calcul-rapid/xyz', '/calcul-rapid/99', '/calcul-rapid/3/4', '/clasament/xyz', '/chess/1']) {
      expect(isCanonicalPath(bad), bad).toBe(false);
    }
  });

  it('paginile private au noindex, cele publice nu', () => {
    expect(metadataFor('/progres')).toMatchObject({ robots: { index: false, follow: false } });
    expect(metadataFor('/parinte')).toMatchObject({ robots: { index: false, follow: false } });
    expect(metadataFor('/calcul-rapid')).not.toHaveProperty('robots');
  });

  it('sitemap: doar adrese publice, fără hash și fără pagini private', () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.length).toBeGreaterThan(40);
    expect(urls.some((u) => u.includes('#'))).toBe(false);
    expect(urls.some((u) => /\/(progres|cont|parinte|clasament|raporteaza)/.test(u))).toBe(false);
    expect(urls).toContain('https://mintea-rapida.vercel.app/calcul-rapid');
  });

  it('robots: privatele sunt excluse, indexarea publică rămâne', () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.allow).toBe('/');
    expect(rule.disallow).toEqual(expect.arrayContaining(['/progres', '/cont', '/parinte']));
  });
});
