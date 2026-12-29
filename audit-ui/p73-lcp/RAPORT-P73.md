# P73 — Prioritatea bannerului (LCP)

Ținta: LCP ≤ 2,5 s la p75 pe date reale. Măsurătorile de aici sunt de laborator (Slow 4G, CPU 4x, `audit-ui/p71-buget/masoara.cjs`). Nu sunt date de teren.

## Elementul LCP real (pe `/`)
- LCP raportat: `SECTION.orbit` (secțiunea cu racheta; racheta e elementul `.sky`, fundal CSS `orbit.jpg` → `orbit-m/t/d.webp`).
- Secțiunea nu e în HTML-ul serverului. Serverul trimite doar `loading-brand`. Secțiunea e randată după ce `view` iese din `'loading'` (`useApp.tsx`, după `boot`).

## Cascada de rețea (înainte → după), ms față de prima cerere
| Resursă | Înainte | După |
|---|---|---|
| `orbit-m.webp` (racheta) pornește / se termină | 3192 / 3745 | **187 / 671** |
| Primul val de scripturi (CSS + JS inițial) | 173 → 1864 | aceeași |
| Al doilea val de scripturi (după boot) | 2046 → 2980 | aceeași (ultimul se termină la 3037) |
| LCP (`SECTION.orbit`) | 3931 | 3986 |
| CLS | 0,0194 | 0,0194 |

## Ce s-a schimbat
- `src/app/layout.tsx`: `preloadRachetaOrbit()` cu `preload()` din `react-dom`. Trei linkuri, fiecare cu `media`: ≤580 px `orbit-m.webp`, 581–760 px `orbit-t.webp`, ≥761 px `orbit-d.webp`, `fetchPriority: high`. Se descarcă o singură variantă per ecran.
- Nimic altceva. Ordinea randării, autentificarea și bootul n-au fost modificate.

## Ce arată datele
- Racheta nu mai e întârziată: se descarcă în 0,5 s, nu în 3,5 s.
- LCP-ul nu s-a mișcat. Secțiunea apare abia după bootul JavaScript (~3 s în acest profil). Imaginea nu mai e elementul care întârzie.
- Cauza reală e lanțul JavaScript: primul val (14 scripturi, 361 KB transfer) plus al doilea val după boot. Ținta de 2,5 s cere reducerea acestui lanț.

## Ce nu am făcut și de ce
- Nu am randat secțiunea înainte de boot. Ar schimba fluxul de autentificare și restaurare a sesiunii, ceea ce cerința interzice implicit (P22: nu schimbăm autentificarea). Ar fi o decizie separată.
- Nu am schimbat ordinea scripturilor. Asta intră în P75 (separarea modulelor de joc).

## Ce nu s-a putut verifica
- LCP la p75 pe date reale. Nu există în sandbox (CrUX sau RUM).
- LCP fără throttling sau pe dispozitiv real.
- Ținta de 2,5 s NU e atinsă în laborator (3,99 s). Nu o declar atinsă.

## Fișiere
- `src/app/layout.tsx`
- Măsurători: `audit-ui/p71-buget/cascada-dupa-p72.json`, `cascada-dupa-p73.json`, script `audit-ui/p71-buget/masoara.cjs`.

## Actualizare — implementare finală
Cauza reală a fost al doilea val de scripturi: `Client.tsx` încărca `App` cu `dynamic(..., { ssr: false })`, deci aplicația începea după primul val.

- `src/app/Client.tsx`: import static al `App`; montare doar pe client (`useSyncExternalStore`, fără efect). HTML-ul serverului rămâne ecranul de încărcare, în RO. Așa dispare nepotrivirea de hidratare (React #418) pe care o producea `BrandName` în RU.
- Măsurători (`audit-ui/p73-lcp/orbit-aparitie.cjs`, `audit-ui/p71-buget/dupa-p73b.json`):

| Condiție | Înainte | După |
|---|---|---|
| Fără throttling: LCP | nemăsurat | **830 ms** |
| Slow 4G + CPU 4x: LCP | 3931–4047 ms | **3641 ms** |
| Slow 4G + CPU 4x: scripturi încep | 173 → al doilea val până la 3037 ms | toate la 166 ms, ultimul se termină la 2622 ms |
| Slow 4G + CPU 4x: secțiunea `.orbit` apare în DOM | 2871 ms | 2845 ms |

- **Ținta 2,5 s**: atinsă fără throttling (830 ms). Sub Slow 4G + CPU 4x rămâne peste (3,6 s). Dispozitivele reale stau între cele două cazuri. Fără date de teren (p75) nu pot declara ținta atinsă.
- Ce rămâne ca să scadă și în cazul lent: execuția JavaScript (framework, Supabase, dicționarul de traduceri). Reducerea lor ar atinge bootul și autentificarea, deci nu am făcut-o fără acord separat.
