# P21 — Inventar ilustrații (pasul 2, fără modificări ale aplicației)

Data: 2026-12-19. Scop: inventarul resurselor grafice înainte de implementare.

## Categorii și volum

| Categorie | Fișiere | Format | Dimensiune | Utilizare în cod |
|---|---|---|---|---|
| Ilustrații toy (`public/toy0–24.webp`, fără toy20) | 24 | tile opac RGB | 1254×1254 | `Art.tsx`; HomeView, GamesHubView, TestsHubView, ResultView, ProgressView |
| Racheta hero (`public/orbit.jpg`) | 1 | fundal JPEG | 1717×916 | `dashboard.css` (secțiunea `.orbit`), HomeView, layout.tsx (OG/Twitter) |
| Jocuri (`public/games/*.webp`) | 54 | sticker RGBA | 256×256 | `Glyph.tsx` (GAME_ART), GameCard, GamesHubView |
| Piese (`public/pieces/*.webp`) | 119 | sticker RGBA | 256×256 | `pieceArt.ts` (mapare emoji→piesă), joc cu piese |
| Insigne (`public/badges/*.webp`) | 19 | sticker RGBA | 256×256 | recompense și progres |
| Cursuri (`public/courses/*`) | 7 webp + 7 jpg | sticker RGBA + JPG | 256×256 | `courseMathContent.ts`, `routeData.ts` |
| Niveluri (`public/levels/*.webp`) | 4 | sticker RGBA | 256×256 | `routeData.ts`, PickView |
| Misiuni (`public/missions/*.webp`) | 3 | sticker RGBA | 256×256 | ProgressView |
| Icon aplicație (`public/icon.png`) | 1 | PNG paletizat | 512×512 | manifest / icon |
| Candidați neaprobați (`art-candidates/*.png`) | 9 | PNG | variabil | nu sunt referințe de producție |
| Glyph vectorial (`Glyph.tsx`) | cod | SVG inline | — | ~50 iconuri, inclusiv racheta `rocket` |

Total ilustrații raster din `public/`: **~240** (26 + 119 + 54 + 19 + 14 + 4 + 3 + icon).

## Componente și ecrane (fișiere care referă imagini)
`src/app/dashboard.css`, `src/app/layout.tsx`, `src/components/Art.tsx`, `src/components/Glyph.tsx`, `src/components/ProgressView.tsx`, `src/lib/courseMathContent.ts`, `src/lib/pieceArt.ts`, `src/lib/routeData.ts`, `src/screens/HomeView.tsx`, `src/screens/PickView.tsx`.

## Probleme de inventar
1. **Formate inconsistente**: toy = tile opac 1254 px; restul = sticker 256 px cu alfa. Nu există un format unic.
2. **Surse lipsă**: `gen/pieces`, `gen/games`, `gen/levels` lipsesc din repo. Sursele toy0–7 nu există în repo (RAPORT-REMEDIERE-VIZUALA §1).
3. **Proveniență necunoscută**: nu există licență sau atribuire pentru ilustrațiile existente (P12-ILUSTRATII-INVENTAR declară generare cu prompturi pentru pieces/games/badges; restul nu are atribuire). Nu se declară drepturi clarificate.
4. **Duplicate posibile**: `courses/*.jpg` și `courses/*.webp` (aceeași sursă în două formate); `badges/` și `courses/cover` cu registre diferite.
5. **Inconsistențe de registru**: `courses/cover` și `gen/courses/ch1` diferă de seria toy (P05-COERENTA-GRAFICA PR-5).
6. **Emoji mapate la ilustrații**: `pieceArt.ts` și `Glyph.tsx` mapează emoji la fișiere; orice schimbare trebuie păstrată în mapare.
7. **Valori funcționale în imagini**: zarurile (`games/dice.webp`) și piesele cu cifre/litere au informație funcțională. Orice redesign cere verificarea valorilor.
8. **Lipsă test**: formatul tile nu a fost testat; ilustrațiile cu text și detalii foarte mici nu au fost testate.

## Ce s-a verificat în acest pas
- Existența fișierelor de referință: T1, T2r2, T3r2 și v5-B există la căile indicate.
- Numărul și dimensiunile fișierelor din `public/` (scripturi PIL).
- Utilizările în cod (grep pe `src/`).

## Ce nu s-a verificat încă
- Ecranele exacte pentru fiecare fișier din `pieces/` și `games/`.
- Duplicatele reale prin hash (nu s-a rulat).
- Afișarea pe 360 px în aplicație.
