# P71 — Bugetul de încărcare (vizită rece, mobil)

Data: 2026-12-19 · Build: `next start` pe `main`-ul branch-ului (înainte de P72–P75). Măsurători de laborator, nu date reale de utilizatori.

## Configurația (identică pentru „înainte” și „după”)
- `audit-ui/p71-buget/masoara.cjs`: Chromium headless, viewport 390×844 @3x, `isMobile`, context nou (fără cache).
- Rețea: Slow 4G emulat (1,6 Mbps jos, 750 kbps sus, RTT 150 ms). CPU 4x.
- Transfer comprimat = `encodedDataLength` din CDP (ce trece prin rețea). Sursă = lungimea corpului decodat (`Network.getResponseBody`). Cele două cifre sunt separate.

## Măsurători „înainte” (`inainte.json`)

| Rută | Cereri | Transfer comprimat | Sursă decodată | FCP | LCP | CLS | Load |
|---|---|---|---|---|---|---|---|
| `/` | 28 | **654 KB** | 1583 KB | 842 ms | **3956 ms** (SECTION.orbit) | 0,019 | 1958 ms |
| `/jocuri` | 29 | 614 KB | 1543 KB | 867 ms | 867 ms (div.loading-brand) | 0,001 | 1914 ms |

Pe `/`, pe grupe (transfer / sursă):
- Scripturi: 14 fișiere, **361,5 KB / 1193 KB** (cea mai mare parte).
- Imagini: 9 fișiere, **189 KB / 187 KB**.
- Fonturi: 2 woff2 (nunito latin și latin-ext), **74 KB / 73 KB**.
- CSS: 2 fișiere, 26 KB / 119 KB.
- HTML: 3,7 KB / 10,7 KB.

Cele mai grele resurse pe `/`: `/orbit.jpg` 93,8 KB (sursă 93,5 KB, deci nu e comprimat suplimentar); cinci scripturi între 42 și 70 KB comprimat; `toy2.webp` 21,9 KB.

## Bugete propuse (pornind de la măsurători)

| Categorie | Buget (transfer comprimat, `/`) | Stare înainte | Observație |
|---|---|---|---|
| Total | ≤ 500 KB | 654 KB | depășit |
| Scripturi inițiale | ≤ 250 KB | 361,5 KB | depășit; atac principal în P75 |
| Imagini înainte de LCP | ≤ 120 KB | 189 KB (94 KB doar orbit.jpg) | depășit; atac în P72–P73 |
| Fonturi | ≤ 75 KB | 74 KB | în buget; latin-ext nu se taie pentru că ș și ț (RO) sunt în el |
| CSS | ≤ 30 KB | 26 KB | în buget |
| LCP (lab, Slow 4G, 4x CPU) | ≤ 2,5 s | 3956 ms | depășit; ținta reală e p75 pe date de teren |
| CLS | ≤ 0,1 | 0,019 | în buget |

Bugetele sunt propuneri de lucru. Nu le-am validat cu date de teren (CrUX sau RUM), care nu sunt disponibile în sandbox.

## Ce nu s-a putut verifica
- Date reale de utilizatori (p75). Măsurătorile sunt de laborator, cu un singur profil de rețea.
- Dispozitiv mobil real. CPU 4x e o aproximare.
- Pagina de joc (`/jocuri/...`) și paginile cu sesiune activă nu au fost măsurate aici. Vor intra în comparația finală.
- Cifrele „după” apar în P75 și în raportul final, cu același script.
