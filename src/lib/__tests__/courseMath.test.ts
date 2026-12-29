import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  MATH_COURSE,
  PRACTICE_ROUND,
  pickPracticeRound,
  loadCourseProgress,
  rezultat,
  saveCourseProgress,
  starsFor,
} from '../courseMath';

/** Evaluează o expresie aritmetică elementară cu + − × : și paranteze, precedență ×,: peste +,−. */
function evalExpr(expr: string): number {
  const tokens = expr.replace(/\s+/g, '').match(/\d+|[()+\-×:]/g);
  if (!tokens) throw new Error(`Expresie goală: ${expr}`);
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  function parseFactor(): number {
    let v: number;
    if (peek() === '(') {
      next();
      v = parseExpr();
      if (next() !== ')') throw new Error(`Paranteză neînchisă: ${expr}`);
    } else {
      v = parseInt(next(), 10);
      if (Number.isNaN(v)) throw new Error(`Token invalid în: ${expr}`);
    }
    while (peek() === '×' || peek() === ':') {
      const op = next();
      let rhs: number;
      if (peek() === '(') {
        next();
        rhs = parseExpr();
        if (next() !== ')') throw new Error(`Paranteză neînchisă: ${expr}`);
      } else {
        rhs = parseInt(next(), 10);
      }
      v = op === '×' ? v * rhs : v / rhs;
    }
    return v;
  }
  function parseExpr(): number {
    let v = parseFactor();
    while (peek() === '+' || peek() === '−') {
      const op = next();
      const rhs = parseFactor();
      v = op === '+' ? v + rhs : v - rhs;
    }
    return v;
  }
  const result = parseExpr();
  if (pos !== tokens.length) throw new Error(`Tokenuri rămase în: ${expr}`);
  return result;
}

/** Răspunsul corect pentru o întrebare, calculat din textul ei. NaN dacă modelul nu o acoperă. */
function solveByModel(q: string, options: string[]): number {
  const frac: RegExpMatchArray | null = q.match(/^Cât este (\d+)\/(\d+) din (\d+)\?$/);
  if (frac) {
    const res = (parseInt(frac[1], 10) / parseInt(frac[2], 10)) * parseInt(frac[3], 10);
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  // Completează/Găsește: ? OP b = c  (op invers: + → c−b; × → c/b; − → c+b)
  const missL = q.match(/^(?:Completează|Găsește numărul): \? ([+×−]) (\d+) = (\d+)$/);
  if (missL) {
    const op = missL[1];
    const b = parseInt(missL[2], 10);
    const c = parseInt(missL[3], 10);
    const res = op === '+' ? c - b : op === '×' ? c / b : c + b;
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  // a OP ? = c (+ → c−a; − → c+a; × → c/a)
  const midQ = q.match(/^(?:Completează|Găsește numărul): (\d+) ([+×−]) \? = (\d+)$/);
  if (midQ) {
    const a = parseInt(midQ[1], 10);
    const op = midQ[2];
    const c = parseInt(midQ[3], 10);
    const res = op === '+' ? c - a : op === '−' ? c + a : c / a;
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  // a : ? = b
  const missD = q.match(/^(?:Completează|Găsește numărul): (\d+) : \? = (\d+)$/);
  if (missD) {
    const res = parseInt(missD[1], 10) / parseInt(missD[2], 10);
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  // expr simple
  const expr = q.match(/^(?:Cât face|Calculează ușor|Calculează:|Cât este) (.+)\?$/);
  if (expr && /^[\d\s()+\-×:]+$/.test(expr[1])) {
    const res = evalExpr(expr[1]);
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  const aduna = q.match(/^Adună: (.+)$/);
  if (aduna && /^[\d\s()+\-×:]+$/.test(aduna[1])) {
    const res = evalExpr(aduna[1]);
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  const scade = q.match(/^Scade: (.+)$/);
  if (scade && /^[\d\s()+\-×:]+$/.test(scade[1])) {
    const res = evalExpr(scade[1]);
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  // cât mai mare: a decât b → a − b
  const maiMare = q.match(/^Cu cât mai mare este (\d+) decât (\d+)\?$/);
  if (maiMare) {
    const res = parseInt(maiMare[1], 10) - parseInt(maiMare[2], 10);
    return options.findIndex((o) => parseInt(o.trim(), 10) === res);
  }
  return -1;
}

describe('Structura cursului', () => {
  it('are 6 capitole, fiecare cu 4 lecții și 5 probleme rezolvate', () => {
    expect(MATH_COURSE.chapters).toHaveLength(6);
    for (const ch of MATH_COURSE.chapters) {
      expect(ch.theory, ch.id).toHaveLength(4);
      expect(ch.solved, ch.id).toHaveLength(5);
    }
  });

  it('fiecare capitol are 50 de întrebări practice', () => {
    for (const ch of MATH_COURSE.chapters) {
      expect(ch.practice, ch.id).toHaveLength(50);
    }
  });

  it('toate textele au ro și ru ne-goale', () => {
    for (const ch of MATH_COURSE.chapters) {
      for (const s of ch.theory) {
        expect(s.title.ro.trim(), `${ch.id}: title.ro`).not.toBe('');
        expect(s.title.ru.trim(), `${ch.id}: title.ru`).not.toBe('');
        expect(s.body.ro.trim(), `${ch.id}: body.ro`).not.toBe('');
        expect(s.body.ru.trim(), `${ch.id}: body.ru`).not.toBe('');
      }
      for (const s of ch.solved) {
        expect(s.problem.ro.trim(), `${ch.id}: problem.ro`).not.toBe('');
        expect(s.problem.ru.trim(), `${ch.id}: problem.ru`).not.toBe('');
        expect(s.answer.ro.trim(), `${ch.id}: answer.ro`).not.toBe('');
        expect(s.answer.ru.trim(), `${ch.id}: answer.ru`).not.toBe('');
        expect(s.steps.length, `${ch.id}: steps`).toBeGreaterThan(0);
        for (const st of s.steps) {
          expect(st.ro.trim(), `${ch.id}: step.ro`).not.toBe('');
          expect(st.ru.trim(), `${ch.id}: step.ru`).not.toBe('');
        }
      }
      for (const s of ch.practice) {
        expect(s.q.ro.trim(), `${ch.id}: q.ro`).not.toBe('');
        expect(s.q.ru.trim(), `${ch.id}: q.ru`).not.toBe('');
        expect(s.expl.ro.trim(), `${ch.id}: expl.ro`).not.toBe('');
        expect(s.expl.ru.trim(), `${ch.id}: expl.ru`).not.toBe('');
      }
    }
  });

  it('practica: între 3 și 4 opțiuni, correctIdx valid, opțiuni distincte, fără duplicate per capitol', () => {
    for (const ch of MATH_COURSE.chapters) {
      const seen = new Set<string>();
      for (const p of ch.practice) {
        expect(p.options.length, `${ch.id}: ${p.q.ro.slice(0, 30)}`).toBeGreaterThanOrEqual(3);
        expect(p.options.length, `${ch.id}: ${p.q.ro.slice(0, 30)}`).toBeLessThanOrEqual(4);
        expect(p.correctIdx).toBeGreaterThanOrEqual(0);
        expect(p.correctIdx).toBeLessThan(p.options.length);
        const roOpts = p.options.map((o) => o.ro);
        expect(new Set(roOpts).size, `${ch.id}: opțiuni duplicate la "${p.q.ro}"`).toBe(roOpts.length);
        for (const o of p.options) {
          expect(o.ro.trim()).not.toBe('');
          expect(o.ru.trim()).not.toBe('');
        }
        const key = p.q.ro.trim();
        expect(seen.has(key), `Întrebare duplicată în ${ch.id}: "${key}"`).toBe(false);
        seen.add(key);
      }
    }
  });

  it('RU nu conține cuvinte cu litere latine (zero românism în RU)', () => {
    const latin = /[A-Za-z]/;
    for (const ch of MATH_COURSE.chapters) {
      for (const s of ch.theory) {
        expect(latin.test(s.title.ru), `${ch.id}: title.ru "${s.title.ru}"`).toBe(false);
        expect(latin.test(s.body.ru), `${ch.id}: body.ru "${s.body.ru}"`).toBe(false);
        if (s.example) expect(latin.test(s.example.ru), `${ch.id}: example.ru`).toBe(false);
      }
      for (const s of ch.solved) {
        expect(latin.test(s.problem.ru), `${ch.id}: problem.ru "${s.problem.ru}"`).toBe(false);
        expect(latin.test(s.answer.ru), `${ch.id}: answer.ru "${s.answer.ru}"`).toBe(false);
        for (const st of s.steps) {
          expect(latin.test(st.ru), `${ch.id}: step.ru "${st.ru}"`).toBe(false);
        }
      }
      for (const s of ch.practice) {
        expect(latin.test(s.q.ru), `${ch.id}: q.ru "${s.q.ru}"`).toBe(false);
        expect(latin.test(s.expl.ru), `${ch.id}: expl.ru "${s.expl.ru}"`).toBe(false);
        for (const o of s.options) {
          expect(latin.test(o.ru), `${ch.id}: opt.ru "${o.ru}"`).toBe(false);
        }
      }
    }
  });

  it('matematica întrebărilor cu model este corectă (calcul din enunț)', () => {
    for (const ch of MATH_COURSE.chapters) {
      for (const p of ch.practice) {
        const idx = solveByModel(p.q.ro, p.options.map((o) => o.ro));
        if (idx >= 0) {
          expect(idx, `${ch.id}: "${p.q.ro}"`).toBe(p.correctIdx);
        }
      }
    }
  });

  it('acoperire: cel puțin 55 de întrebări validate automat per total', () => {
    let count = 0;
    for (const ch of MATH_COURSE.chapters) {
      for (const p of ch.practice) {
        if (solveByModel(p.q.ro, p.options.map((o) => o.ro)) >= 0) count++;
      }
    }
    expect(count).toBeGreaterThanOrEqual(55);
  });

  it('verificări punctuale pe conținutul real (calculat manual)', () => {
    const spot: Array<[string, string]> = [
      ['Cât face 300 + 40 + 2?', '342'],
      ['Într-o clasă sunt 28 de băieți și 23 de fete. Câți copii sunt în clasă?', '51'],
      ['Bunica are 65 de ouă. A vândut 40. Câte ouă mai are?', '25'],
      ['Andrei a strâns 120 de timbre, iar Mihai 80. Câte timbre au împreună?', '200'],
      ['O cutie are 100 de creioane. S-au dat 35. Câte creioane au rămas?', '65'],
      ['La spectacol au venit 150 de copii și 80 de adulți. Câți spectatori sunt în total?', '230'],
      ['Într-un parc sunt 240 de pomi, dintre care 60 de salcâmi. Câți pomi NU sunt salcâmi?', '180'],
      ['Ana are 45 de lei, iar mama i-a mai dat 25. Câți lei are acum?', '70'],
      ['Într-o cutie sunt 90 de bomboane: 50 cu ciocolată, restul cu vanilie. Câte bomboane cu vanilie sunt?', '40'],
      ['Cât face 47 + 28?', '75'],
      ['Mama a dat 20 de lei pe pâine și 15 lei pe lapte. Ce rest primește dintr-o bancnotă de 50 de lei?', '15 lei'],
      ['Andrei avea 350 de lei. A primit 125 de lei și a cheltuit 80. Câți lei are acum?', '395'],
      ['Mama a cumpărat 2 pâini a câte 4 lei și un lapte de 6 lei. Câți lei a plătit?', '14'],
      ['Un tren avea 250 de călători. La prima stație au coborât 80, la a doua 60. Câți călători au rămas?', '110'],
      ['Ana are 120 de lei. A cumpărat o carte de 65 de lei și creioane de 15 lei. Câți lei mai are?', '40'],
      ['Din 150 de ouă s-au folosit 70 pentru prăjituri și 30 pentru clătite. Câte ouă au rămas?', '50'],
      ['O fermă are 320 de găini și 180 de rațe. Câte păsări sunt în total?', '500'],
      ['Tata a mers 245 km în prima zi și 198 km în a doua. Câți km a mers în total?', '443'],
      ['Găsește numărul: 120 + ? − 40 = 100', '20'],
      ['Calculează: 2 + 3 × 5', '17'],
      ['Bunica a cumpărat 5 pungi cu câte 8 mere. Câte mere are în total?', '40'],
      ['Într-o cutie sunt 6 rânduri cu câte 7 creioane. Câte creioane sunt în 3 astfel de cutii?', '126'],
      ['Cât face 3 × 3 + 3 + 3?', '15'],
      ['Cât face 4 × 9 + 4?', '40'],
      ['Cât face 6 × 5 + 5 × 4?', '50'],
      ['Cum împărțim 30 la 7?', '4 rest 2'],
      ['Împărțitorul este 4, iar câtul este 6. Care este numărul împărțit?', '24'],
      ['50 de bomboane se pun în pungi a câte 8. Câte pungi pline ies și câte bomboane rămân?', '6 pungi și 2 rămase'],
      ['Ce înseamnă 17 : 5 = 3 rest 2?', '17 = 5 × 3 + 2'],
      ['48 de bomboane se împart egal la 4 prieteni, iar fiecare mănâncă 5 bomboane. Câte bomboane îi mai rămân fiecăruia?', '7'],
      ['Cât este 13 : 4?', '3 rest 1'],
      ['Împărțitorul este 4, câtul este 7, iar restul 2. Care este numărul împărțit?', '30'],
      ['Cât este 40 : 6?', '6 rest 4'],
      ['Cât face 24 : 4 + 5?', '11'],
      ['Ai 50 de lei și cumperi o carte de 27 de lei. Ce rest primești?', '23 lei'],
      ['Un dreptunghi are laturile de 7 cm și 3 cm. Care este perimetrul?', '20 cm'],
      ['Un pătrat are perimetrul 20 cm. Cât are latura?', '5 cm'],
      ['Un dreptunghi are perimetrul 18 cm și lățimea 4 cm. Cât are lungimea?', '5 cm'],
      ['Mihai doarme de la 9 seara până la 7 dimineața. Câte ore doarme?', '10'],
      ['2 m 30 cm + 1 m 20 cm = …', '3 m 50 cm'],
      ['Un dreptunghi are perimetrul 20 cm și lungimea 6 cm. Cât are lățimea?', '4 cm'],
      ['Un drum de 1 km a fost parcurs în 2 părți egale. Câți metri are fiecare parte?', '500'],
      ['Mara are 4 stickere. Luca are de 3 ori mai multe. Câte stickere au împreună?', '16'],
      ['O pizza are 8 felii. Ana mănâncă 2 felii, iar Bogdan 3. Ce fracție au mâncat împreună?', '5/8'],
      ['O grădină are 30 de flori: 1/2 sunt lalele, restul trandafiri. Câți trandafiri sunt?', '15'],
      ['Din 18 creioane, 1/3 sunt verzi, 1/2 sunt albastre, restul galbene. Câte creioane galbene sunt?', '3'],
      ['Jumătate dintr-un număr este 8. Care este numărul?', '16'],
      ['A patra parte dintr-un număr este 6. Care este numărul?', '24'],
      ['Un tort are 12 felii. Mihai ia 1/4 din tort, iar Ana 1/2. Câte felii au luat împreună?', '9'],
    ];
    const all = MATH_COURSE.chapters.flatMap((c) => c.practice);
    for (const [q, correct] of spot) {
      const item = all.find((p) => p.q.ro === q);
      expect(item, `lipsește: ${q}`).toBeTruthy();
      if (!item) continue;
      const idx = item.options.findIndex((o) => o.ro === correct);
      expect(idx, `opțiune lipsă "${correct}" la: ${q}`).toBeGreaterThanOrEqual(0);
      expect(idx, `răspuns greșit la: ${q}`).toBe(item.correctIdx);
    }
  });
});

describe('Progres', () => {
  const stub = () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => void store.clear(),
    });
    return store;
  };
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('round-trip: scores + seen + wip', () => {
    stub();
    const data = {
      scores: { numere: 5, fractii: 4 },
      seen: { numere: [0, 3, 7], fractii: [] },
      wip: { numere: { round: [1, 4, 9], idx: 2, score: 1 } },
    };
    saveCourseProgress(data);
    expect(loadCourseProgress()).toEqual(data);
  });

  it('tolerează date corupte sau parțiale', () => {
    stub();
    localStorage.setItem('mr_course_math', 'not-json');
    expect(loadCourseProgress()).toEqual({ scores: {}, seen: {}, wip: {} });
    localStorage.setItem('mr_course_math', JSON.stringify({ scores: { numere: 2 } }));
    expect(loadCourseProgress()).toEqual({ scores: { numere: 2 }, seen: {}, wip: {} });
    localStorage.setItem('mr_course_math', JSON.stringify({ foo: 1 }));
    expect(loadCourseProgress()).toEqual({ scores: {}, seen: {}, wip: {} });
    // rundă WIP invalidă = ignorată, nu blochează încărcarea
    localStorage.setItem(
      'mr_course_math',
      JSON.stringify({ scores: { numere: 1 }, seen: {}, wip: { numere: { round: 'x', idx: 'y', score: null } } }),
    );
    expect(loadCourseProgress()).toEqual({ scores: { numere: 1 }, seen: {}, wip: {} });
  });
});

describe('pickPracticeRound', () => {
  it('trage exact 12 indici unici', () => {
    for (let k = 0; k < 20; k++) {
      const r = pickPracticeRound([], 50);
      expect(r).toHaveLength(12);
      expect(new Set(r).size).toBe(12);
      for (const i of r) {
    expect(i).toBeGreaterThanOrEqual(0);
    expect(i).toBeLessThan(50);
  }
    }
  });

  it('prioritizează întrebările nevăzute', () => {
    const seen = Array.from({ length: 38 }, (_, i) => i); // 0–37 văzute
    for (let k = 0; k < 10; k++) {
      const r = pickPracticeRound(seen, 50);
      const unseenDrawn = r.filter((i) => i >= 38);
      expect(unseenDrawn).toHaveLength(12); // exact cele 12 rămase
    }
    const seen2 = Array.from({ length: 30 }, (_, i) => i); // 20 nevăzute
    for (let k = 0; k < 10; k++) {
      const r = pickPracticeRound(seen2, 50);
      const unseenDrawn = r.filter((i) => i >= 30);
      expect(unseenDrawn).toHaveLength(12);
      expect(unseenDrawn.every((i) => i >= 30)).toBe(true);
    }
  });

  it('completează cu repetări când se epuizează banca', () => {
    const seenAll = Array.from({ length: 50 }, (_, i) => i);
    for (let k = 0; k < 20; k++) {
      const r = pickPracticeRound(seenAll, 50);
      expect(r).toHaveLength(12);
      expect(new Set(r).size).toBe(12);
      expect(r.every((i) => i >= 0 && i < 50)).toBe(true);
    }
  });

  it('respectă mărimea rundei și băncile mici', () => {
    expect(pickPracticeRound([], 5, 12)).toHaveLength(5);
    expect(new Set(pickPracticeRound([], 5, 12)).size).toBe(5);
    const r = pickPracticeRound([0, 1], 4, 3);
    expect(r).toHaveLength(3);
    expect(new Set(r).size).toBe(3);
    expect(r.slice(0, 2).sort()).toEqual([2, 3]); // nevăzutele întâi
  });

  it('PRACTICE_ROUND = 12', () => {
    expect(PRACTICE_ROUND).toBe(12);
  });
});

describe('starsFor', () => {
  it('praguri corecte', () => {
    expect(starsFor(12, 12)).toBe(3);
    expect(starsFor(10, 12)).toBe(3);
    expect(starsFor(8, 12)).toBe(2);
    expect(starsFor(7, 12)).toBe(1);
    expect(starsFor(6, 12)).toBe(1);
    expect(starsFor(5, 12)).toBe(0);
  });
});

describe('rezultat (clasificare pentru recapitulare, ghid V2.0)', () => {
  it('corect din prima încercare → direct', () => {
    expect(rezultat([true])).toBe('direct');
    expect(rezultat([true, false])).toBe('direct');
  });

  it('greșit apoi corect → asistat (zero puncte competitive)', () => {
    expect(rezultat([false, true])).toBe('asistat');
    expect(rezultat([false, false, true])).toBe('asistat');
  });

  it('fără succes → în lucru; fără încercări → neînceput', () => {
    expect(rezultat([false])).toBe('în lucru');
    expect(rezultat([false, false])).toBe('în lucru');
    expect(rezultat([])).toBe('neînceput');
  });
});

describe('indicii (pilot adunări, ghid V2.0 pasul 6)', () => {
  it('hint: ro/ru ne-goale, RU fără litere latine', () => {
    const latin = /[A-Za-z]/;
    let count = 0;
    for (const ch of MATH_COURSE.chapters) {
      for (const p of ch.practice) {
        if (!p.hint) continue;
        count += 1;
        expect(p.hint.ro.trim(), `${ch.id}: hint.ro gol la "${p.q.ro}"`).not.toBe('');
        expect(p.hint.ru.trim(), `${ch.id}: hint.ru gol la "${p.q.ro}"`).not.toBe('');
        expect(latin.test(p.hint.ru), `${ch.id}: hint.ru "${p.hint.ru}"`).toBe(false);
      }
    }
    // pilotul acoperă adunările din „Adunarea și scăderea”
    expect(count).toBeGreaterThanOrEqual(20);
  });

  it('pilotul: indiciile sunt pe întrebări de adunare', () => {
    const withHint = MATH_COURSE.chapters.flatMap((c) =>
      c.practice.filter((p) => p.hint).map((p) => p.q.ro),
    );
    for (const q of withHint) {
      // P44: indiciile acoperă și scăderea ("−"), nu doar adunarea
      expect(
        /\+|−|sum|adun|scad|plătit|total|mai (mare|mult)|vândut|cheltu|rămas|rămân|rest|diferen|cu cât/i.test(q),
        `fără semn de adunare sau scădere: "${q}"`,
      ).toBe(true);
    }
    // cel puțin 20 de întrebări din capitolul pilot au deja indiciu
    const ch = MATH_COURSE.chapters.find((c) => c.title.ro === 'Adunarea și scăderea');
    expect(ch).toBeTruthy();
    const hinted = ch!.practice.filter((p) => p.hint).length;
    expect(hinted).toBeGreaterThanOrEqual(20);
  });
});

// P35 — reluarea: date valide se restaurează; date incompatibile se ignoră (repornire curată).
describe('P35 — validarea rundei întrerupte', () => {
  const stubStore = () => {
    const store: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
    });
    return store;
  };
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const cases: Array<[string, unknown, boolean]> = [
    ['poziție validă', { round: [1, 4, 9], idx: 2, score: 1 }, true],
    ['poziție în afara rundei', { round: [1, 4, 9], idx: 3, score: 0 }, false],
    ['scor mai mare decât poziția', { round: [1, 4, 9], idx: 1, score: 2 }, false],
    ['rundă goală', { round: [], idx: 0, score: 0 }, false],
    ['scor negativ', { round: [1, 4], idx: 1, score: -1 }, false],
  ];

  for (const [label, wip, keep] of cases) {
    it(`${label}: ${keep ? 'se păstrează' : 'se ignoră'}`, () => {
      const store = stubStore();
      store['mr_course_math'] = JSON.stringify({ scores: {}, seen: {}, wip: { numere: wip } });
      const got = loadCourseProgress();
      expect(Boolean(got.wip.numere)).toBe(keep);
    });
  }
});
