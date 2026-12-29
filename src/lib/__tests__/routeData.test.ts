import { describe, it, expect } from 'vitest';
import { GAMES, GAME_MAP, LV, isFreeGame } from '../constants';
import {
  GAME_SLUGS,
  SLUG_TO_GAME,
  pathForState,
  parsePath,
  metaFor,
  metadataFor,
  GROUP_IDS,
} from '../routeData';

describe('routeData: slug-urile jocurilor', () => {
  it('fiecare joc din GAMES are slug unic', () => {
    const slugs = GAMES.map((g) => GAME_SLUGS[g.id]);
    expect(slugs.every(Boolean)).toBe(true);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('SLUG_TO_GAME este inversul lui GAME_SLUGS', () => {
    for (const [id, slug] of Object.entries(GAME_SLUGS)) {
      expect(SLUG_TO_GAME[slug]).toBe(id);
    }
  });

  it('slug-urile sunt URL-safe (fără diacritice/spații)', () => {
    for (const slug of Object.values(GAME_SLUGS)) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('toate slug-urile din GAME_SLUGS corespund unui joc real sau special', () => {
    for (const id of Object.keys(GAME_SLUGS)) {
      expect(GAME_MAP[id], `id necunoscut: ${id}`).toBeTruthy();
    }
  });
});

describe('routeData: roundtrip stare ↔ cale', () => {
  it('home, secțiuni și legale', () => {
    for (const v of ['home', 'games', 'tests', 'cursuri', 'prog', 'login', 'terms', 'privacy', 'report'] as const) {
      const p = pathForState({ view: v })!;
      expect(p).toBeTruthy();
      expect(parsePath(p)?.view).toBe(v);
    }
    expect(parsePath('/')?.view).toBe('home');
  });

  it('fiecare joc: /{slug} → pick, /{slug}/{nivel} → game (sau pick pentru jocuri cu cont)', () => {
    for (const g of GAMES) {
      const slug = GAME_SLUGS[g.id];
      const pick = parsePath('/' + slug)!;
      expect(pick.view, g.id).toBe(g.id === 'chess' ? 'chess' : g.id === 'dame' ? 'dame' : g.id === 'duel' ? 'duel' : 'pick');
      if (isFreeGame(g.id)) {
        const lv = parsePath(`/${slug}/2`)!;
        expect(lv.view).toBe('game');
        expect(lv.gameId).toBe(g.id);
        expect(lv.level).toBe(1);
      }
      // calea generată din stare se parsează înapoi
      const back = parsePath(pathForState({ view: 'game', gameId: g.id, level: 2 })!)!;
      expect(back.gameId).toBe(g.id);
    }
  });

  it('nivelurile validează 1..LV.length, restul cad pe pick', () => {
    const slug = GAME_SLUGS['calc'];
    expect(parsePath(`/${slug}/1`)!.level).toBe(0);
    expect(parsePath(`/${slug}/${LV.length}`)!.level).toBe(LV.length - 1);
    const over = parsePath(`/${slug}/99`)!;
    expect(over.view).toBe('pick');
    const under = parsePath(`/${slug}/0`)!;
    expect(under.view).toBe('pick');
  });

  it('clasament simplu și per joc', () => {
    expect(parsePath('/clasament')!.view).toBe('lb');
    const lb = parsePath('/clasament/' + GAME_SLUGS['calc'])!;
    expect(lb.view).toBe('lb');
    expect(lb.lbGame).toBe('calc');
    expect(pathForState({ view: 'lb', lbGame: 'calc' })).toBe('/clasament/' + GAME_SLUGS['calc']);
  });

  it('grupuri din hub-ul de jocuri', () => {
    for (const grp of GROUP_IDS) {
      const p = parsePath('/jocuri/' + grp)!;
      expect(p.view).toBe('grp');
      expect(p.groupId).toBe(grp);
    }
  });

  it('rute speciale (provocare, test citire, duel)', () => {
    expect(parsePath('/provocarea-zilei')!.view).toBe('challenge');
    expect(parsePath('/test-citire')!.view).toBe('readtest');
    expect(parsePath('/duelul-mintii')!.view).toBe('duel');
    expect(pathForState({ view: 'challenge' })).toBe('/provocarea-zilei');
    expect(pathForState({ view: 'duel' })).toBe('/duelul-mintii');
  });

  it('cale necunoscută → null (aplicația merge la acasă)', () => {
    expect(parsePath('/ceva-care-nu-exista')).toBeNull();
    expect(parsePath('/adunare')).toBeNull(); // fostul exemplu NU e slug — 'calc' = calcul-rapid
  });

  it('res rămâne pe calea jocului', () => {
    expect(pathForState({ view: 'res', gameId: 'calc', level: 1 })).toBe('/calcul-rapid/2');
    expect(pathForState({ view: 'loading' })).toBeNull();
  });
});

describe('routeData: meta per pagină', () => {
  it('fiecare joc are titlu și descriere unice, cu numele jocului', () => {
    const titles = new Set<string>();
    for (const g of GAMES) {
      const m = metaFor('/' + GAME_SLUGS[g.id]);
      expect(m.title).toContain(g.n);
      expect(m.description.length).toBeGreaterThan(30);
      titles.add(m.title);
    }
    expect(titles.size).toBe(GAMES.length);
  });

  it('pagina de nivel include nivelul în titlu', () => {
    const m = metaFor('/' + GAME_SLUGS['calc'] + '/3');
    expect(m.title).toContain('nivelul 3');
  });

  it('paginile fixe au meta propriu', () => {
    expect(metaFor('/termeni').title).toContain('Termeni');
    expect(metaFor('/provocarea-zilei').title).toContain('Provocarea');
    expect(metaFor('/').title).toContain('Mintea Rapidă');
  });

  it('brandul apare exact o dată în titlu (un singur proprietar al sufixului)', () => {
    const count = (t: string) => t.split('Mintea Rapidă').length - 1;
    expect(count(metaFor('/').title)).toBe(1);
    expect(count(metaFor('/jocuri').title)).toBe(1);
    expect(count(metaFor('/provocarea-zilei').title)).toBe(1);
    expect(count(metaFor('/' + GAME_SLUGS['calc']).title)).toBe(1);
  });

  it('metadataFor oferă OG complet: siteName, titlu, descriere, imagine, url canonic', () => {
    const md = metadataFor('/');
    expect(md.openGraph.siteName).toBe('Mintea Rapidă');
    expect(md.openGraph.title).toContain('Mintea Rapidă');
    expect(md.openGraph.description.length).toBeGreaterThan(30);
    expect(md.openGraph.images[0].url).toBe('/og-mintea-1200x630.jpg'); // P78: imagine socială 1200×630
    expect(md.openGraph.url).toBe('https://mintea-rapida.vercel.app');
    expect(md.alternates.canonical).toBe('https://mintea-rapida.vercel.app');
    const sub = metadataFor('/provocarea-zilei');
    expect(sub.openGraph.url).toBe('https://mintea-rapida.vercel.app/provocarea-zilei');
    expect(sub.alternates.canonical).toBe(sub.openGraph.url);
  });
});
