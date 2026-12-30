// @vitest-environment jsdom
// P87 — starea aplicației: miezul nopții, revenirea în filă, runda activă, eliberarea resurselor.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useDayKey } from '../useDayKey';
import { challengeKey, getChallengeItems } from '../../lib/dailyChallenge';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// Ceas simulat: ziua din meniu (ca în HomeView) și setul provocării calculat din ea.
const menu: { day: string; items: string }[] = [];
function MenuProbe() {
  const day = useDayKey();
  useEffect(() => {
    menu.push({ day, items: JSON.stringify(getChallengeItems(day)) });
  }, [day]);
  return null;
}

function mount(): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<MenuProbe />);
  });
  return root;
}

describe('P87 — provocarea din meniu', () => {
  afterEach(() => {
    vi.useRealTimers();
    menu.length = 0;
    document.body.innerHTML = '';
  });

  it('la miezul nopții meniul trece la noua provocare (altă zi, alt set)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 23, 59, 50));
    const root = mount();
    const ieri = menu[menu.length - 1];
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 20, 0, 0, 20));
      vi.advanceTimersByTime(15_000);
    });
    const azi = menu[menu.length - 1];
    expect(ieri.day).toBe('2026-12-19');
    expect(azi.day).toBe('2026-12-20');
    expect(azi.items).not.toBe(ieri.items);
    act(() => root.unmount());
  });

  it('revenirea în filă după miezul nopții actualizează meniul', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
    const root = mount();
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 21, 8, 0, 0));
      window.dispatchEvent(new Event('focus'));
    });
    expect(menu[menu.length - 1].day).toBe('2026-12-21');
    act(() => root.unmount());
  });
});

describe('P87 — runda începută păstrează setul inițial', () => {
  it('setul fixat la începutul rundei nu se schimbă când ceasul trece în ziua următoare', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 22, 0, 0));
    // Ziua rundei se fixează la start (ca roundDay în ChallengeView) și nu se mai recalculează.
    const roundDay = challengeKey();
    const setInitial = JSON.stringify(getChallengeItems(roundDay));
    vi.setSystemTime(new Date(2026, 11, 20, 0, 30, 0));
    expect(challengeKey()).toBe('2026-12-20');
    expect(JSON.stringify(getChallengeItems(roundDay))).toBe(setInitial);
    vi.useRealTimers();
  });
});

describe('P87 — eliberarea resurselor', () => {
  it('după demontare nu mai rulează intervalul sau ascultătorul de focus', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 12, 0, 0));
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const root = mount();
    const focusAdd = addSpy.mock.calls.find((c) => c[0] === 'focus')?.[1];
    act(() => root.unmount());
    expect(removeSpy.mock.calls.some((c) => c[0] === 'focus' && c[1] === focusAdd)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    addSpy.mockRestore();
    removeSpy.mockRestore();
    vi.useRealTimers();
  });
});
