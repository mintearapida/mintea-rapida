import { useEffect, useState } from 'react';
import { challengeKey } from '../lib/dailyChallenge';

/**
 * Cheia zilei pentru provocarea zilnică: se actualizează la fiecare 15 s și la
 * revenirea în filă (focus). NU se folosește în runda activă — acolo setul de
 * întrebări rămâne fix până la final.
 */
export function useDayKey() {
  const [day, setDay] = useState(() => challengeKey());
  useEffect(() => {
    const update = () => setDay(challengeKey());
    const id = window.setInterval(update, 15_000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', update);
    };
  }, []);
  return day;
}
