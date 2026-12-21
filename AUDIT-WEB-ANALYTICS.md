# Audit Web Analytics — performanță mobil (lab vs real)

**Etapă:** Audit și strategie · **Data:** 2026-12-21 (UTC) · **Skill aplicat:** `web-analytics` v1.5.0
(`jeremylongshore/tons-of-skills-marketplace`, instalat la `.claude/skills/web-analytics/`)

Metodologia skill-ului aplicată: set de date limitat (mediu, mărime resurse, LCP, CLS), mediană +
rapoarte brute păstrate, **separare strictă laborator / date reale**, fiecare afirmație etichetată
([Observație] / [Comparație] / [Ipotereză] / [Recomandare]), sursele indisponibile numite explicit,
fără inferarea zerourilor. **Fără trackere instalate** — măsurătorile folosesc exclusiv
PerformanceObserver + Resource Timing + evenimente CDP de rețea în sesiunea de browser măsurată.

---

## 1. Rezumat

[Observație] Trei măsurători mobile × două scenarii (prima vizită, prima rundă), pe **build-ul de
producție cu variabilele de mediu identice cu producția** (sha `40eb363`, arbore identic cu `5739f39`
de pe `main`, cel livrat la `mintea-rapida.vercel.app`):

| Scenariu (mediană din 3) | LCP | CLS | FCP | TTFB | Resurse (pe fir) | Cereri | Timp până la prima rundă |
|---|---|---|---|---|---|---|---|
| **Prima vizită** (landing) | **3456 ms** | **0.0185** | 912 ms | 151 ms | **945 KB** | 26 | — |
| **Prima rundă** (Calcul rapid n.1) | **952 ms** | **0.0805** | 952 ms | 152 ms | **457 KB** | 18 | **6529 ms** |

[Comparație] Contra pragurilor Core Web Vitals (web.dev): CLS „bun" la ambele scenarii (sub 0,1);
LCP-ul primei vizite (3456 ms) cade în banda „necesită îmbunătățire" (2.500–4.000 ms) la acest regim
de throttling; LCP-ul rundei (952 ms) e „rapid" (sub 2.500 ms), dar cu rezerva de la §3.3.

[Observație] **Datele reale (utilizatori reali) nu sunt disponibile în acest mediu** — vezi §4.
Cifrele de mai sus sunt **exclusiv de laborator**.

## 2. Mediul de măsurare (fiecare raport brut îl conține identic)

- **Țintă:** build de producție local (`next build` + `next start`), `sha 40eb363` = `5739f39` pe
  `main` (dovada egalității arborilor: merge PR #46). Variabile `NEXT_PUBLIC_SUPABASE_URL` /
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` = cele din producție (chei publice).
- **De ce local:** rețeaua sandbox-ului blochează `mintea-rapida.vercel.app`
  (`ERR_CONNECTION_CLOSED` din Chromium, `000` din curl) și API-ul PageSpeed Insights / CrUX
  (neatingibil). Vezi §5.
- **Dispozitiv emulat:** Motorola moto g power (2022) — viewport 390×844, DPR 3, touch, UA mobil.
- **Throttling (Lighthouse, simulated):** CPU 4×, rețea Slow4G — 1,6 Mbps descărcare / 0,75 Mbps
  încărcare / 150 ms latență.
- **Profil:** context nou per rulare (fără cache, fără cookie-uri) = prima vizită reală.
- **Instrumente:** Node v22.22.3, Chromium 158.0.8127.0 (headless, `@sparticuz/chromium` +
  `playwright-core` 1.66), script `scripts/web-vitals-lab.mjs`. Fus orar: UTC (timestamp-e ISO).
- **Fereastra de măsurare:** navigație → `load` → +4 s fix (finalizare LCP/CLS); pentru rundă se
  închide modalul „Am înțeles" (flux real) și se așteaptă apariția butoanelor de răspuns.

## 3. Date de LABORATOR (3 rulări per scenariu; mediană + brute)

### 3.1 Prima vizită — `/`

| Rulare | LCP (ms) | CLS | FCP (ms) | TTFB (ms) | Resurse (KB) | Cereri |
|---|---|---|---|---|---|---|
| 1 | 3456 | 0.0185 | 916 | 152 | 945 | 26 |
| 2 | 3392 | 0.0185 | 856 | 151 | 945 | 26 |
| 3 | 3476 | 0.0185 | 912 | 151 | 945 | 26 |
| **Mediană** | **3456** | **0.0185** | **912** | **151** | **945** | **26** |

[Observație] Elementul LCP la toate rulările: `SECTION.orbit` (secțiunea hero, fundal SVG data-URI,
74.318 px²). Rețeaua: 0 răspunsuri din cache (prima vizită verificată).

**Resurse pe tip (mediană, bytes pe fir — CDP `loadingFinished.encodedDataLength`):**

| Tip | Cereri | Pe fir | Observație |
|---|---|---|---|
| JS | 12 | 348.406 (340 KB) | 12 chunk-uri Turbopack |
| Imagini | 10 | 517.105 (505 KB) | `orbit.jpg` (96 KB) + toy0–toy7.webp (37–71 KB fiecare) |
| Fonturi | 2 | 75.316 (74 KB) | Nunito latin + latin-ext (woff2) |
| CSS | 1 | 23.235 (23 KB) | — |
| Document | 1 | 3.672 | HTML |

[Observație] Imaginile reprezintă **55%** din totalul primei vizite (505 KB din 945 KB).
[Comparație] Verificare încrucișată pe disc: `orbit.jpg` 95.777 B disc ↔ 96.060 B pe fir (header-e);
fontul Nunito 39.128 B ↔ 39.428 B — mărimile raportate sunt reale.

### 3.2 Prima rundă — `/calcul-rapid/1` (oaspete, nivelul 1)

| Rulare | LCP (ms) | CLS | TTFB (ms) | Resurse (KB) | Cereri | Timp până la prima rundă (ms) |
|---|---|---|---|---|---|---|
| 1 | 952 | 0.0805 | 152 | 457 | 18 | 5086 |
| 2 | 952 | 0.0805 | 152 | 457 | 18 | 6529 |
| 3 | 3560 | 0.0805 | 151 | 457 | 18 | 9161 |
| **Mediană** | **952** | **0.0805** | **152** | **457** | **18** | **6529** |

[Observație] Dovada pornirii rundei (în fiecare raport brut, `dovada_runda`): întrebare = DA,
cronometru = DA, scor = DA, **modal închis = DA**. Definiția „prima rundă pornită": întrebare
vizibilă + modalul de reguli închis (jocul e cu adevărat disponibil). Ruta directă către joc e mai
ușoară decât landing-ul: **457 KB / 18 cereri** (fără imagini: arta apare abia la ecranul de
rezultat), JS suplimentar de joc (+17 KB). CLS 0,0805 vine din închiderea modalului de reguli +
așezarea rundei — rămâne în banda „bun". Rularea 3 (LCP 3560 ms) e variație de throttling pe
flash-ul de brand; mediana rămâne robustă.

### 3.3 Rezerva despre LCP-ul rundei

[Observație] Elementul LCP înregistrat = `DIV.loading-brand` (flash-ul de brand de la intrarea în
joc), nu întrebarea. **Întrebarea devine vizibilă (cu modal închis) la mediană 6529 ms** (Slow4G +
CPU 4×; rulări: 5086 / 6529 / 9161 ms), conform aceluiași instrument. Citirea corectă: randarea de
start e „rapidă", conținutul primei runde — la ~6,5 s sub acest regim de rețea.
[Ipotereză] Pe o conexiune 4G reală, fără throttling artificial, timpul până la prima rundă e
semnificativ mai mic; nu am putut măsura asta aici (vezi §5).

## 4. Date REALE (utilizatori reali) — SEPARAT de laborator

**Status: INDISPONIBILE în acest mediu. Nu instalez trackere (constrângere), deci nu creez surse
noi de date.** Sursele care ar putea oferi date reale și starea lor:

| Sursă | Stare | Detalii |
|---|---|---|
| Chrome UX Report (CrUX) via PageSpeed Insights | **Neatingibilă** | API-ul `googleapis.com` e blocat din acest mediu (fetch eșuat). [Ipotereză] Chiar dacă ar fi accesibil, un site cu trafic mic probabil nu are acoperire CrUX (p75 pe 28 zile). |
| Vercel Web Analytics | **Configurat la nivel de proiect, date neatinsibile** | Setările de deployment arată resursa Web Analytics activă (`webAnalytics.id`), dar conectorul Vercel nu expune metrici de analitică; nu pot confirma dacă primește date reale. NEVERIFICAT. |
| Vercel Speed Insights | **Fără date** | `speedInsights.hasData: false` la ultima inspecție a deployment-ului. |
| Trackere proprii (Umami/GA4/…) | **Neinstalate** | Codul aplicației nu conține niciun tracker (verificat: `src/` fără analytics/gtag/etc.). Constrângerea „fără trackere" respectată. |

[Observație] Conform contractului skill-ului: **nu inferăm zerouri** pentru datele reale; câmpul
rămâne „indisponibil", nu „0".

## 5. Ce nu am putut verifica

1. **Rulări de laborator direct pe URL-ul de producție** — conexiunea din sandbox către
   `mintea-rapida.vercel.app` e blocată (`ERR_CONNECTION_CLOSED`); măsurătorile sunt pe build
   identic local. Diferența rămasă: rețeaua reală Vercel/CDN (TTFB real vs 151 ms locale).
2. **Valori de teren (field p75) LCP/CLS** — fără CrUX accesibil și fără trackere; vezi §4.
3. **Prima rundă cu cont autentificat** — rulările sunt ca oaspete (contul-gazdă e blocat de
   rețeaua sandbox către supabase.co); parcursul autentificat rămâne NEVERIFICAT.
4. **Varianta RU a rundei** — nu a fost scenariu de măsurare (aceleași bundle-uri de JS/CSS).

## 6. Fișiere vizate

| Fișier | Rol |
|---|---|
| `scripts/web-vitals-lab.mjs` | instrumentul de măsurare (nou, fără dependențe noi) |
| `AUDIT-WEB-ANALYTICS.md` | acest raport (nou) |
| `.claude/skills/web-analytics/` | skill-ul instalat (SKILL.md + references/) |
| `audit-ui/etapa-6-analitica/` | dovezi: `mediana.json`, `raw/vizita-run1..3.json`, `raw/runda-run1..3.json`, `MOBIL-prima-vizita.png`, `MOBIL-prima-runda.png` (în afara git-ului, conform convenției) |

[Observație] `src/` **neatinse**: funcțiile existente și suportul RO/RU sunt păstrate integral
(fără modificări de cod în această etapă; testele rămân 273✓).

## 7. Istoricul corecțiilor („reglează, implementează, verifică")

1. Prima versiune a colectorului: ResourceTiming raportează 0 bytes în acest Chromium headless →
   comutat pe evenimente CDP de rețea (bytes pe fir) + verificare încrucișată pe disc (§3.1).
2. Set de rulări pe build **fără** `NEXT_PUBLIC_SUPABASE_*` → pagina de joc rămânea pe loading
   (variabilele sunt inliniate la build) → reconstruit cu mediul identic producției, re-măsurat.
3. Rundă măsurată pe ruta greșită `/jocuri/calcul-rapid` (hub-ul de jocuri) → ruta reală
   `/calcul-rapid/1` + închiderea modalului „Am înțeles" (fluxul real al primei runde).
4. Cursă de timing: la CPU 4×, modalul de reguli se montează uneori DUPĂ butoanele de răspuns
   (click-ul simplu rata) → închidere cu reîncercări până la dispariție; dovada `modalInchis`
   verificată la finalul fiecărei rulări. Seturile intermediare au fost suprascrise; în `raw/`
   sunt doar rulările finale valide.

## 8. Recomandări (doar recomandări — fără promisiuni)

- [Recomandare] Imaginile de pe landing (505 KB, 55% din total) sunt principalul candidat la
  optimizare viitoare (decizie separată, cu aprobare explicită înainte de orice publicare).
- [Recomandare] Păstrați separarea lab/real în orice raport viitor: cifrele de laborator de aici
  nu descriu experiența utilizatorilor reali (§4).
