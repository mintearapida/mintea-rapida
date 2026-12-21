/**
 * BL-8 (roadmap constatări): sugestia blândă „mai ușor puțin” — anti-frustrare.
 * NU schimbă mecanica, scorul, stelele sau dificultatea: doar OFERĂ copilului
 * opțiunea de a coborî un nivel după mai multe greșeli consecutive. Decizia
 * rămâne a copilului („Continui așa” închide sugestia pentru rundă).
 */

/** Câte greșeli consecutive declanșează sugestia. */
export const EASIER_MISS_STREAK = 5;

/**
 * Sugestia apare doar când: suficiente greșeli consecutive, există un nivel mai
 * jos (lv >= 1) și nu a fost deja arătată/închisă în runda curentă.
 */
export function shouldSuggestEasier(streak: number, level: number, alreadyHandled: boolean): boolean {
  return streak >= EASIER_MISS_STREAK && level >= 1 && !alreadyHandled;
}
