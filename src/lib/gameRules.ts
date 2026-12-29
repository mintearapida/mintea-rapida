import { storage } from './storage';

/**
 * Regulile jocurilor (P0-3) — text scurt, la imperativ, înțeles de copii.
 * Cheia e textul RO și se afișează prin `tr()` (traducerea RU e în translations.ts).
 * DOAR instrucțiuni de joc; nu conțin promisiuni educaționale.
 */
export const GAME_RULES: Record<string, string> = {
  calc: 'Alege răspunsul corect la cât mai multe calcule. Ai 30 de secunde — răspunsurile corecte la rând îți aduc puncte în plus!',
  flash: 'Urmărește numerele care apar pe rând și adună-le în minte. Scrie suma când se termină șirul.',
  read: 'Citește cuvântul care apare o clipă, apoi alege-l dintre variante. Cuvântul dispare repede — fii pe fază!',
  pairs: 'Întoarce câte două cărți și găsește toate perechile la fel. Cu cât folosești mai puține încercări, cu atât scorul e mai mare.',
  color: 'Cuvântul spune o culoare, dar e scris în altă culoare. Alege culoarea în care e SCRIS cuvântul, nu ce spune. Ai 30 de secunde!',
  digits: 'Memorează șirul de cifre, apoi scrie-l la loc. Fiecare nivel adaugă încă o cifră.',
  react: 'Atinge forma care apare cât mai repede poți. Ai 30 de secunde — viteza îți aduce punctele!',
  odd: 'Printre litere se ascunde una diferită. Găsește-o rapid — ai 30 de secunde!',
  order: 'Atinge numerele în ordine crescătoare, cât mai repede. Dacă greșești, încearcă din nou ordinea.',
  cmp: 'Compară cele două calcule și alege care dă mai mult. Ai 30 de secunde să răspunzi la cât mai multe!',
  simon: 'Privește ordinea luminilor colorate, apoi repet-o atingând. Fiecare tură adaugă încă o lumină.',
  count: 'Numără obiectele dintr-o privire și alege răspunsul. Ai 30 de secunde!',
  blank: 'Completează numărul lipsă din calcul. Ai 30 de secunde!',
  green: 'Atinge DOAR cercurile verzi și evită-le pe celelalte. Ai 30 de secunde — atenția face toată treaba!',
  seq: 'Găsește regula șirului de numere și alege ce urmează. Ai 30 de secunde!',
  even: 'Spune dacă numărul e par, impar sau multiplu al numărului cerut. Ai 30 de secunde!',
  tbl: 'Răspunde rapid la înmulțiri din tabla înmulțirii. Ai 30 de secunde!',
  tf: 'Verifică dacă calculul afișat e corect și alege „Adevărat” sau „Fals”. Ai 30 de secunde!',
  mx: 'Găsește numărul cerut (cel mai mare, cel mai mic…) dintre variante. Ai 30 de secunde!',
  miss: 'Cuvântul are o literă lipsă. Completează-l alegând litera potrivită. Ai 30 de secunde!',
  typo: 'Un singur cuvânt e scris corect. Găsește-l pe acela. Ai 30 de secunde!',
  vow: 'Alege dacă litera afișată e vocală sau consoană. Ai 30 de secunde!',
  abc: 'Atinge literele în ordine alfabetică, de la A la Z, cât mai repede.',
  recall: 'Memorează lista de cuvinte, apoi scrie câte îți amintești. Ai timp să te gândești — fără cronometru.',
  size: 'Atinge cercul cel mai mare dintre cele afișate. Ai 30 de secunde!',
  dice: 'Adună punctele de pe zaruri și alege suma corectă. Ai 30 de secunde!',
  logic: 'O imagine nu se potrivește cu celelalte. Găsește-o pe aceea. Ai 30 de secunde!',
  est: 'Rotunjește repede și alege răspunsul cel mai apropiat. Ai 30 de secunde!',
  rev: 'Scrie cifrele afișate în ordine inversă, de la ultima la prima.',
  anag: 'Literele unui cuvânt sunt amestecate. Pune-le la loc, în ordinea bună.',
  pic: 'Privește imaginea și alege cuvântul potrivit. Ai 30 de secunde!',
  syl: 'Pune silabele în ordinea corectă ca să formezi cuvântul.',
  lcount: 'Numără literele din cuvânt și alege cifra corectă. Ai 30 de secunde!',
  back: 'Citește cuvântul de la coadă la cap și alege ce iese. Ai 30 de secunde!',
  where: 'Ține minte unde sunt obiectele, apoi alege unde se află cel cerut.',
  pat: 'Privește modelul din pătrățele și repetă-l exact.',
  nback: 'Urmărește literele pe rând și spune dacă litera curentă e la fel ca cea de dinainte. Ai 30 de secunde!',
  gone: 'Ține minte obiectele afișate, apoi alege care a dispărut.',
  hunt: 'Găsește toate literele cerute printre celelalte. Ai 30 de secunde!',
  clock: 'Privește ceasul și alege ora corectă. Ai 30 de secunde!',
  sent: 'Completează cuvântul lipsă din propoziție. Ai 30 de secunde!',
  syn: 'Alege cuvântul care înseamnă la fel ca cel afișat. Ai 30 de secunde!',
  pattern: 'Găsește regula din șirul de forme și alege ce urmează. Ai 30 de secunde!',
  money: 'Calculează prețul și restul, ca la magazin. Ai 30 de secunde!',
  cal: 'Răspunde la întrebări despre zile, luni și date. Ai 30 de secunde!',
  redball: 'Urmărește biluța roșie printre schimbări și rămâi cu ochii pe ea. Se amestecă repede — fii atent!',
};

/** Jocurile cu tutorial propriu (șah, dame, duel) nu au nevoie de card de reguli. */
const TUTORIAL_GAMES = new Set(['chess', 'dame', 'duel']);

export function rulesFor(gameId: string): string | null {
  return GAME_RULES[gameId] ?? null;
}

export function needsRuleCard(gameId: string): boolean {
  return !TUTORIAL_GAMES.has(gameId) && Boolean(GAME_RULES[gameId]);
}

const SEEN_KEY = 'mr_rules_seen';

export function hasSeenRule(gameId: string): boolean {
  const seen = storage.get<string[]>(SEEN_KEY);
  return Array.isArray(seen) && seen.includes(gameId);
}

export function markRuleSeen(gameId: string): void {
  const seen = storage.get<string[]>(SEEN_KEY);
  const next = Array.isArray(seen) ? seen : [];
  if (!next.includes(gameId)) storage.set(SEEN_KEY, [...next, gameId]);
}

/**
 * P41 — demonstrație scurtă, în afara rundei punctate (doar text, fără cronometru,
 * fără scor). Apare în cardul „Cum se joacă” la cerere; „Am înțeles” o sare, iar
 * butonul „?” o redeschide. Nu scrie nimic în record.
 */
export const GAME_EXAMPLES: Record<string, string> = {
  calc: 'Exemplu: 7 + 5 = ? Răspunsul corect e 12. Un răspuns greșit nu aduce puncte, dar nu se scade nimic.',
  flash: 'Exemplu: apar pe rând 3, apoi 5, apoi 2. Suma lor e 3 + 5 + 2 = 10.',
  read: 'Exemplu: apare pentru o clipă „MERE”. Dintre variantele „MARE”, „MERE”, „MIERE” alegi „MERE”.',
  pairs: 'Exemplu: întorci „🍎”, apoi „🍌”. Nu sunt la fel, deci se întorc înapoi. Ține minte unde e fiecare.',
};
