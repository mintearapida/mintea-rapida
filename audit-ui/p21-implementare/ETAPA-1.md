# P21 — Etapa 1 de implementare (3 stickere)

Data: 2026-12-19. Decizii primite: domeniu „toate categoriile, în etape”; zaruri cu T3r2; înlocuire după verificare, cu originalele păstrate în Git.

## Ce s-a schimbat în aplicație
| Fișier | Modificare |
|---|---|
| `src/lib/pieceArt.ts` | `🐙` → `/p21/pieces/caracatita.webp`; `🚲` → `/p21/pieces/bicicleta.webp` |
| `src/components/Glyph.tsx` | `GAME_ART.dice` → `/p21/games/dice.webp` |

## Fișiere noi (originalele rămân neschimbate în repo)
| Fișier nou | Sursă | Format | Dimensiune | Octeți |
|---|---|---|---|---|
| `public/p21/pieces/caracatita.webp` | `audit-ui/p21-transfer/prototip-T1-caracatita.png` | sticker RGBA 512×512, lossy q92 | 512 px | 28 262 |
| `public/p21/pieces/bicicleta.webp` | `audit-ui/p21-transfer/prototip-T2r2-bicicleta.png` | sticker RGBA 512×512, lossy q92 | 512 px | 53 600 |
| `public/p21/games/dice.webp` | `audit-ui/p21-transfer/prototip-T3r2-zaruri.png` | sticker RGBA 512×512, lossy q92 | 512 px | 34 864 |

Originale: `public/pieces/caracatita.webp` (~7.7 KB), `public/pieces/bicicleta.webp`, `public/games/dice.webp` (~7.9 KB) — rămân în repo, nu sunt șterse.

## Verificări
- `tsc --noEmit`: OK.
- `eslint src --quiet`: OK.
- `vitest run`: 55 fișiere, 407 teste, toate trecute.
- `npm run build`: OK. (`next-env.d.ts` modificat de build, restaurat cu `git checkout`.)
- Server de producție (`next start` pe 0.0.0.0:3100): cele 3 fișiere noi → HTTP 200, `image/webp`; cele 2 originale → HTTP 200.
- Alfă: aceeași număr de pixeli transparenți ca sursa (verificat).
- Eroare RGB medie în subiect față de sursă: 1.92 / 3.14 / 2.38 (compresie lossy).

## Ce NU s-a verificat încă
- Afișarea în ecranele reale (cardul de joc, meniul de piese) la 360 px, în light și dark. Nu a fost făcută captură în aplicație.
- Valorile zarurilor la dimensiunea aplicației: T3r2 are 18 puncte vizibile confirmate pe fețele vizibile; fețele nevizibile rămân neverificate.
- Lizibilitatea zarurilor la 56 px: NU este rezolvată (vezi secțiunea 12.4 din `DIRECTIE-ARTISTICA-P21-REGULI.md`). Zarurile din aplicație au acum o problemă cunoscută de lizibilitate, acceptată explicit prin decizia de a folosi T3r2.
- Proveniența și drepturile imaginilor noi: generate cu modelul de imagini al sesiunii, cu prompturi documentate în audit-ui/p21-transfer. Nu există licență terță.

## Ce rămâne din P21 (etape următoare)
1. Restul pieselor (≈116), jocurilor (≈53), insignelor (19), cursurilor, nivelurilor, misiunilor.
2. Toy tile-urile (24) — format tile netestat, separat.
3. Racheta hero `orbit.jpg` — rămâne separată, neatinsă.
4. Captură în aplicație pentru cele 3 stickere noi, la 360 px, light și dark.
5. Eliminarea originalelor din cod: doar după verificarea fiecărei înlocuiri; ele rămân în Git.
