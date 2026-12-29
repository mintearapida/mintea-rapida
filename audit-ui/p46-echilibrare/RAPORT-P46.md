# P46 — Echilibrarea jocurilor (Calcul rapid, niveluri 0–3)

**Ce s-a făcut:** o simulare (4 000 de întrebări pe nivel și scor 0 / 30 / 60) a generatorului real `generateQuizQuestion('calc', …)`. Rezultatele sunt în `simulare.json`. Testul: `src/lib/__tests__/p46-simulare-echilibrare.test.ts`. **Nu s-a schimbat niciun nivel, niciun multiplicator și niciun record.**

**Limite:** timpul de rezolvare NU e măsurat (nu avem telemetrie de timp per întrebare). Simularea arată ce conține întrebarea, nu cât durează s-o rezolvi. Propunerile de timp sunt ipoteze de verificat cu date reale.

## Un exemplu per nivel (din simulare, scor 30)

| Nivel | Exemplu | Răspuns | Variante |
|---|---|---|---|
| 0 Ușor (×1) | 11 − 10 = ? | 1 | 0, 5, 7, 1 |
| 1 Mediu (×1,5) | 17 + 4 = ? | 21 | 25, 27, 21, 16 |
| 2 Greu (×2) | 2 + 29 = ? | 31 | 32, 31, 30, 27 |
| 3 Avansat (×3) | 39 + 28 − 50 = ? | 17 | 14, 17, 19, 11 |

Verificare manuală: 11 − 10 = 1; 17 + 4 = 21; 2 + 29 = 31; 39 + 28 = 67, 67 − 50 = 17. ✓

## Comparație între niveluri vecine (medii pe 4 000 de întrebări)

| Nivel (scor 30) | Variante | Cifre ale răspunsului | % scăderi | % cu ≥ 2 operații | Operand max observat |
|---|---|---|---|---|---|
| 0 → 1 | 4 → 4 | 1,56 → 1,62 | 50 → 50 | 0 → 0 | 18 → 22 |
| 1 → 2 | 4 → 4 | 1,62 → 1,79 | 50 → 33 | 0 → 0 | 22 → 32 |
| 2 → 3 | 4 → 4 | 1,79 → 1,83 | 33 → 56 | 0 → 34 | 32 → 74 |

Scor 0 și 60 urmează aceeași tendință (vezi `simulare.json`).

## Ce arată

1. **Numărul de variante nu diferențiază nivelurile:** 4 la toate. Șansa de ghicire e 25 % la toate.
2. **Saltul cel mare e între 2 și 3:** apar operații duble (≈34 % din întrebări) și operanzi până la ~74 la scor 30. Multiplicatorul crește de la ×2 la ×3 (+50 % puncte). Ar fi corect ca dificultatea să crească în aceeași proporție.
3. **Între 0 și 1 creșterea e mică:** operanzii cresc de la ~18 la ~22, iar cifrele răspunsului cu 0,06. Nivelul 1 se simte aproape ca nivelul 0, cu un multiplicator de 1,5.
4. **Scăderile apar și la nivelul 0 (≈50 %)** — pentru copii mici asta poate fi mai greu decât pare din cod. Nu e o eroare, dar merită verificat cu date.

## Propuneri

### A. Compatibile cu recordurile existente (nu schimbă punctajul)
- **A1.** Nivelul 2: introdu o șansă mică (ex. 15 %) de întrebări cu două operații, ca saltul spre nivelul 3 să fie treptat. Nu schimbă multiplicatorii.
- **A2.** Nivelul 0: reduce ponderea scăderilor sub 50 % (ex. 30 %), pentru începători. Modifică doar generatorul.
- **A3.** Verificare: după ce apar date reale de timp, măsoară timpul median per nivel înainte de orice ajustare.

### B. Incompatibile cu scorul (separate, NU aplicate)
- **B1.** Schimbarea multiplicatorilor (×1, ×1,5, ×2, ×3) sau a pragurilor de stele. Ar face recordurile vechi și noi incomparabile. Necesită decizie explicită și, de regulă, un câmp de versiune pentru scor.
- **B2.** Schimbarea numărului de variante (4 → 3 la nivelul 0). Șansa de ghicire crește la 33 %, deci scorurile noi nu mai sunt comparabile cu cele vechi.

## Ce nu s-a verificat
- Timpul real de rezolvare per nivel (lipsesc date).
- Efectul asupra jucătorilor (nu avem experiment).
- Nivelurile celorlalte jocuri (scope: doar „Calcul rapid”, jocul gratuit cu cele mai multe niveluri).
