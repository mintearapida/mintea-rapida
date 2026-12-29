import { describe, it, expect } from 'vitest';
import { metaFor, localizeMeta } from '../routeData';

describe('P70 — titluri și descrieri RU', () => {
  it('RO rămâne neschimbat', () => {
    const m = metaFor('/jocuri');
    expect(localizeMeta(m, 'ro')).toBe(m);
  });
  it('paginile fixe au titlu RU', () => {
    expect(localizeMeta(metaFor('/progres'), 'ru').title).toBe('Твой прогресс | Быстрый Ум');
    expect(localizeMeta(metaFor('/termeni'), 'ru').title).toBe('Условия и положения | Быстрый Ум');
    expect(localizeMeta(metaFor('/provocarea-zilei'), 'ru').title).toBe('Испытание дня | Быстрый Ум');
  });
  it('jocurile și nivelurile au nume RU din dicționar', () => {
    const t = localizeMeta(metaFor('/calcul-rapid'), 'ru');
    expect(t.title).toContain('Быстрый счёт');
    expect(t.title).not.toMatch(/Calcul|Mintea/);
    const lvl = localizeMeta(metaFor('/calcul-rapid/2'), 'ru');
    expect(lvl.title).toContain('уровень 2');
  });
  it('pagina de start are titlu RU', () => {
    expect(localizeMeta(metaFor('/'), 'ru').title).toBe('Быстрый Ум – развивающие игры для детей');
  });
});
