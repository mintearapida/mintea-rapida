import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CURIOSITIES, makeCuriosityQuestion } from '../curiosities';
import { withSeed } from '../seedRandom';
import {
  CHALLENGE_SIZE,
  formatCountdown,
  generateChallengeQuestions,
  getChallengeItems,
  getChallengeItemsForSeed,
  getChallengeSeed,
  getChallengeStreak,
  msToMidnight,
  recordChallengePlay,
  type ChallengeData,
  type ChallengePlay,
} from '../dailyChallenge';

const DAY = 86_400_000;

function play(dateKey: string, correct: number, timeMs = 10_000, at = 0): ChallengePlay {
  return { dateKey, correct, total: CHALLENGE_SIZE, timeMs, at, official: true };
}

function historyOf(keys: string[]): Record<string, ChallengePlay> {
  const history: Record<string, ChallengePlay> = {};
  for (const k of keys) history[k] = play(k, 4);
  return history;
}

describe('selecția provocării zilei', () => {
  it('aceeași dată → aceleași întrebări (comparabilitate între jucători)', () => {
    const a = getChallengeItems('2026-12-16');
    const b = getChallengeItems('2026-12-16');
    expect(a).toEqual(b);
  });

  it('date diferite → selecții diferite (de obicei)', () => {
    const a = getChallengeItems('2026-12-16');
    const b = getChallengeItems('2026-12-17');
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
  });

  it('are 3 curiozități cu fapte DISTINCTE + 2 provocări mecanice distincte, nivel GREU', () => {
    for (const day of ['2026-01-01', '2026-06-15', '2026-12-31']) {
      const items = getChallengeItems(day);
      expect(items).toHaveLength(CHALLENGE_SIZE);
      const curios = items.filter((i) => i.id === 'curio');
      const mechs = items.filter((i) => i.id !== 'curio');
      expect(curios).toHaveLength(3);
      expect(mechs).toHaveLength(2);
      // Faptele curiozităților sunt distincte în set
      expect(new Set(curios.map((i) => i.fact)).size).toBe(3);
      for (const c of curios) {
        expect(typeof c.fact).toBe('number');
        expect(c.fact!).toBeGreaterThanOrEqual(0);
        expect(c.fact!).toBeLessThan(CURIOSITIES.length);
      }
      // Mecanicele sunt tipuri diferite, cu nivel greu (2/3)
      expect(new Set(mechs.map((i) => i.id)).size).toBe(2);
      for (const m of mechs) {
        expect(m.lv >= 2).toBe(true);
      }
    }
  });

  it('întrebările-curiozitate au exact 4 variante; toate întrebările au index corect valid', () => {
    const items = getChallengeItems('2026-12-16');
    const qs = generateChallengeQuestions(items, getChallengeSeed('2026-12-16'));
    qs.forEach((q, i) => {
      if (items[i].id === 'curio') expect(q.options).toHaveLength(4);
      else expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.correctIdx).toBeGreaterThanOrEqual(0);
      expect(q.correctIdx).toBeLessThan(q.options.length);
    });
  });

  it('semințe diferite → selecții diferite', () => {
    expect(getChallengeItemsForSeed(1)).not.toEqual(getChallengeItemsForSeed(2));
    expect(getChallengeItemsForSeed(getChallengeSeed('2026-12-16'))).toEqual(
      getChallengeItems('2026-12-16')
    );
  });

  it('generarea întrebărilor e identică pentru aceeași semință (markup reprodus)', () => {
    const items = getChallengeItems('2026-12-16');
    const seed = getChallengeSeed('2026-12-16');
    const q1 = generateChallengeQuestions(items, seed);
    const q2 = generateChallengeQuestions(items, seed);
    expect(q1).toHaveLength(CHALLENGE_SIZE);
    for (let i = 0; i < q1.length; i++) {
      const m1 = renderToStaticMarkup(<>{q1[i].prompt}</>);
      const m2 = renderToStaticMarkup(<>{q2[i].prompt}</>);
      expect(m1).toBe(m2);
      expect(m1.length).toBeGreaterThan(0);
      expect(q1[i].correctIdx).toBe(q2[i].correctIdx);
      expect(q1[i].options).toHaveLength(q2[i].options.length);
    }
  });
});

describe('seria de zile (streak)', () => {
  const now = new Date(2026, 11, 16, 12); // 16 dec 2026

  it('serie curentă continuă de azi sau de ieri', () => {
    const keys = ['2026-12-14', '2026-12-15', '2026-12-16'];
    const s = getChallengeStreak(historyOf(keys), now);
    expect(s.current).toBe(3);
    expect(s.playedToday).toBe(true);
  });

  it('fără joc azi, seria de ieri rămâne „în viață” dar nu se numără azi', () => {
    const keys = ['2026-12-13', '2026-12-14', '2026-12-15'];
    const s = getChallengeStreak(historyOf(keys), now);
    expect(s.current).toBe(3);
    expect(s.playedToday).toBe(false);
  });

  it('o zi pierdută rupe seria curentă, dar recordul rămâne', () => {
    const keys = ['2026-12-10', '2026-12-11', '2026-12-14', '2026-12-15'];
    const s = getChallengeStreak(historyOf(keys), now);
    expect(s.current).toBe(2);
    expect(s.best).toBe(2);
    // best istoric real = 2 (10-11)
    const longer = getChallengeStreak(historyOf(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-15', '2026-12-16']), now);
    expect(longer.best).toBe(3);
  });

  it('last7 marchează corect zilele jucate și azi', () => {
    const keys = ['2026-12-15', '2026-12-16'];
    const s = getChallengeStreak(historyOf(keys), now);
    expect(s.last7).toHaveLength(7);
    expect(s.last7[6].isToday).toBe(true);
    expect(s.last7[6].played).toBe(true);
    expect(s.last7[5].played).toBe(true);
    expect(s.last7[4].played).toBe(false);
  });
});

describe('recordChallengePlay', () => {
  const now = new Date(2026, 11, 16, 12);

  it('păstrează cel mai bun rezultat al zilei (mai multe corecte)', () => {
    let data: ChallengeData = { history: {}, bestStreak: 0 };
    data = recordChallengePlay(data, play('2026-12-16', 2, 20_000, 1), now);
    data = recordChallengePlay(data, play('2026-12-16', 4, 30_000, 2), now);
    expect(data.history['2026-12-16'].correct).toBe(4);
  });

  it('la egalitate de corecte câștigă timpul mai mic', () => {
    let data: ChallengeData = { history: {}, bestStreak: 0 };
    data = recordChallengePlay(data, play('2026-12-16', 3, 25_000, 1), now);
    data = recordChallengePlay(data, play('2026-12-16', 3, 18_000, 2), now);
    expect(data.history['2026-12-16'].timeMs).toBe(18_000);
  });

  it('un rezultat mai slab nu îl înlocuiește pe cel bun', () => {
    let data: ChallengeData = { history: {}, bestStreak: 0 };
    data = recordChallengePlay(data, play('2026-12-16', 5, 12_000, 1), now);
    data = recordChallengePlay(data, play('2026-12-16', 1, 40_000, 2), now);
    expect(data.history['2026-12-16'].correct).toBe(5);
    expect(data.history['2026-12-16'].timeMs).toBe(12_000);
  });

  it('actualizează bestStreak din seriile istorice', () => {
    let data: ChallengeData = { history: {}, bestStreak: 0 };
    for (const k of ['2026-12-14', '2026-12-15', '2026-12-16']) {
      data = recordChallengePlay(data, play(k, 3), now);
    }
    expect(data.bestStreak).toBe(3);
  });
});

describe('utilitare de timp', () => {
  it('msToMidnight e între 0 și 24h', () => {
    const ms = msToMidnight(new Date(2026, 5, 1, 13, 30));
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThanOrEqual(DAY);
  });

  it('formatCountdown afișează h:mm:ss', () => {
    expect(formatCountdown(3 * 3600_000 + 25 * 60_000 + 7_000)).toBe('3:25:07');
    expect(formatCountdown(0)).toBe('0:00:00');
  });
});

describe('bancul de curiozități', () => {
  it('fiecare curiozitate are 4 variante DISTINCTE, text în ambele limbi și index corect valid', () => {
    expect(CURIOSITIES.length).toBeGreaterThanOrEqual(20);
    for (const c of CURIOSITIES) {
      expect(c.options).toHaveLength(4);
      expect(c.correct).toBeGreaterThanOrEqual(0);
      expect(c.correct).toBeLessThan(4);
      expect(c.q.ro.trim().length).toBeGreaterThan(5);
      expect(c.q.ru.trim().length).toBeGreaterThan(5);
      const roTexts = c.options.map((o) => o.ro.trim());
      const ruTexts = c.options.map((o) => o.ru.trim());
      expect(new Set(roTexts).size).toBe(4);
      expect(new Set(ruTexts).size).toBe(4);
      for (const o of c.options) {
        expect(o.ro.trim().length).toBeGreaterThan(0);
        expect(o.ru.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('makeCuriosityQuestion e determinist sub withSeed (aceeași amestecare)', () => {
    const run = () =>
      withSeed(777, () => {
        const q = makeCuriosityQuestion(CURIOSITIES[0]);
        return {
          html: renderToStaticMarkup(<>{q.prompt}</>),
          opts: q.options.map((o) => renderToStaticMarkup(<>{o}</>)),
          correctIdx: q.correctIdx,
        };
      });
    expect(run()).toEqual(run());
  });

  it('după amestecare, varianta corectă rămâne în poziția correctIdx', () => {
    for (let s = 0; s < 20; s++) {
      withSeed(1000 + s, () => {
        const c = CURIOSITIES[s % CURIOSITIES.length];
        const q = makeCuriosityQuestion(c);
        const correctText = renderToStaticMarkup(<>{q.options[q.correctIdx]}</>);
        expect(correctText).toContain(c.options[c.correct].ro);
      });
    }
  });
});
