# P72 — Optimizarea imaginilor

## Ce am găsit (înainte)
- Desenul heavy din zona de start pe `/`: `public/orbit.jpg` (1717×916, 93,5 KB), fundalul rachetei `.sky`.
- Racheta e afișată pe mobil la 151×101 px CSS (`cover`). La 3x, asta înseamnă ~453×303 px fizici. Originalul e de ~6x mai mare decât nevoia.
- `public/tests/citire.webp` (1254×1254, 177 KB) e afișat la 128 px CSS (`TestsHubView`, `Art size={128}`). La 3x: 384 px.
- Cursurile au deja variante WebP (13–20 KB). Fișierele `courses/*.jpg` (117–240 KB) nu sunt referențiate în cod. Nu se încarcă.

## Ce am schimbat
| Fișier | Modificare |
|---|---|
| `public/orbit-m.webp` (nou) | 720 px lățime, WebP q80, pentru ≤580 px |
| `public/orbit-t.webp` (nou) | 1100 px lățime, WebP q80, pentru ≤760 px |
| `public/orbit-d.webp` (nou) | 1600 px lățime, WebP q80, pentru desktop |
| `public/tests/citire-448.webp` (nou) | 448 px, WebP q82, pentru ilustrația testului |
| `src/app/dashboard.css` | `.sky` pe desktop: `orbit-d.webp`; regulă nouă la final: ≤760 px `orbit-t.webp`, ≤580 px `orbit-m.webp` |
| `src/lib/constants.ts` | `TEST_ILLUSTRATIONS.citire` → `/tests/citire-448.webp` |
| `src/screens/__tests__/p25-testsHub.test.tsx` | aserțiunile actualizate la noul nume |

Originalele (`orbit.jpg`, `citire.webp`) nu au fost șterse. `orbit.jpg` rămâne pentru imaginea OG (`routeData.ts`, `layout.tsx`).

## Reducere (KB)
| Fișier | Sursă | Variantă | Reducere |
|---|---|---|---|
| orbit (m, 720) | 93,5 | 14,5 | 84 % |
| orbit (t, 1100) | 93,5 | 24,4 | 74 % |
| orbit (d, 1600) | 93,5 | 39,0 | 58 % |
| citire (448) | 177,4 | 30,7 | 83 % |

Pe `/` (Slow 4G, același script `masoara.cjs`): imagini **189 → 110 KB** transfer; total **654 → 575 KB**. Date: `audit-ui/p71-buget/inainte.json` și `dupa-p72.json`.

## Margini la densitate mare
`audit-ui/p72-imagini/margini.cjs`: varianta comparată cu originalul redus la aceeași dimensiune (3x). Diferența medie pe fâșia de 6 px de margine e sub 1 din 255 (0,76–0,85). Diferența medie din interior e 2,05–3,63. Nu există artefacte de margine. Diferențele maxime (74–150) apar local, la contururi fine. Sunt normale la comprimare cu pierdere.

## Transparență
Nu am nevoie de transparență: toate sursele sunt fără canal alfa (verificat cu `sharp`).

## Ce nu s-a schimbat (și de ce)
- `/jocuri` rămâne cu 149 KB de imagini: iconițele jocurilor din `public/games/` și `public/pieces/`. P21 interzicea înlocuirea lor. Nu le-am atins. Pot fi reduse printr-o decizie separată.
- Nu am aplicat `<picture>` cu AVIF. Browserele mobile acceptă WebP. AVIF ar adăuga o variantă în plus fără câștig măsurat.

## Ce nu s-a putut verifica
- Afișarea pe dispozitiv real și la densitate 3x reală. Verificarea de margini e pe pixeli, nu pe ecran.
- Nu am schimbat și nu am verificat cadrele de tablet (761–1024 px) cu varianta `orbit-d` la densitate mare.
