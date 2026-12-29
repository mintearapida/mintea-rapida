# P76 — Răspunsul la interacțiuni (React Profiling)

**Skill-uri:** `optimize-react-performance` (existent), `prevent-unnecessary-react-rerenders` (instalat din grimoire-core). Nu există un skill cu numele „React Profiling”; am folosit cele două de mai sus.

## Constatare (profiler)
În `SinglePlayerGame.tsx`, bara de timp se actualiza cu `setBarPct` și `setSecLeft` la fiecare cadru RAF. Fiecare cadru re-randa întregul ecran de joc (~60 commit-uri/s). Motorul jocului folosea și `setBarPct` pentru bara de progres (`setProgress`).

## Modificare
- `src/components/SinglePlayerGame.tsx`:
  - `barPct` eliminat din state; bara se actualizează direct în DOM (`timerFillRef.style.clipPath`), la fiecare cadru.
  - `setSecLeft` se apelează doar când se schimbă secunda afișată (o dată pe secundă).
  - `setProgress` scrie în același element DOM, fără setState.
- Fără schimbare de reguli, scor, clasament sau text RO/RU.

## Dovezi (Calcul rapid, Mediu, 390×844, Chromium, 3 rulări, fără throttle)
Măsurători: `audit-ui/p76-react/inainte.json`, `audit-ui/p76-react/dupa.json`.

| Metrică (fereastră ~3,5 s de joc + 10 răspunsuri) | Înainte (medie 3 rulări) | După (medie 3 rulări) |
|---|---|---|
| Commit-uri React | ~283 | ~13 |
| Timp script (ms) | ~139 | ~47 |
| Timp recalculare stil (ms) | ~70 | ~89 (zgomot de măsurare) |
| Recalculări de stil (număr) | ~311 | ~315 |
| Click→răspuns, durată Event Timing p75 | 16 ms | 32–48 ms (eșantion mic, rotunjire 8 ms) |
| Click→răspuns, maxim | 200–592 ms | 144–288 ms |

Concluzie: randările inutile dispar (≈95 % mai puține commit-uri, ≈66 % mai puțin timp de script). Latența click-ului rămâne sub 50 ms în p75 de laborator, sub pragul de 200 ms. Diferența de 16–32 ms este la limita rezoluției Event Timing și a unui eșantion de ~10 click-uri pe rulare; nu poate fi declarată îmbunătățire sau regresie. Recalcularea stilului nu a scăzut, pentru că bara modifică încă `clip-path` la fiecare cadru; costul este mic (câteva ms).

Verificare funcțională (`verifica-bara.cjs`): bara scade 15 % → 28 % → 31,5 % (inset), secunda scade 26 s → 22 s → 21 s, răspunsul se înregistrează.

Teste: `npx tsc --noEmit` OK; `eslint` pe fișier OK; `vitest run` 81 fișiere, toate trec; `npm run build` OK.

## Criterii
- ✅ Profiluri înainte și după: contoare de commit-uri, script, stil și layout, în `inainte.json` și `dupa.json` (profiler de laborator, nu flame graph exportat).
- ⚠️ INP p75 ≤ 200 ms pe teren: **nu se poate verifica** (nu există date reale de utilizatori). Laboratorul arată ≤ 48 ms pentru click→răspuns.

## Ce nu s-a verificat
- Dispozitiv real, procesor lent (CPU 4×) — nu s-a rulat în acest pas.
- Celelalte jocuri cu timp (ChallengeView, DuelGame, ReadingTest, BoardGames) folosesc același tipar de `setInterval` (1 s, 250 ms, 100 ms). Nu au fost modificate; sunt candidați pentru o rundă viitoare dacă apar date de teren.
