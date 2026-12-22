# P11 — PALETA DE CULORI · Tabel de tokenuri și organizare (Design Tokens)

**Etapa:** Identitate vizuală · **Data:** 2026-12-21 · **Evaluator:** AGENT-B (`arena/f714f306-mintea-rapida`)
**Skill aplicat:** `design-tokens` (instalat la `.claude/skills/design-tokens/`, sursă
`ilikescience/design-tokens-skill` — DTCG: structură tokeni `$value`, aliasare, theming
light/dark; referințe `reference/format.md`, `reference/color.md`, `reference/resolver.md`).
**Stare:** implementare locală pe branch, **NEPUBLICATĂ** (fără PR/deploy, conform instrucțiunii).

---

## 1. Starea verificată întâi (2026-12-21)

`main` = `b2a91ba` (toate livrabilele anterioare merge-uite), arbore de lucru curat față de
`main` înainte de P11. Build `next` 0 erori. Sistemul de culori NU e o anarhie: există deja
tokenuri, dar în **trei straturi paralele** (vezi §2), cu suprapuneri și contradicții.

## 2. Arhitectura actuală a culorilor (ce am găsit)

| Strat | Unde | Ce conține | Consumatori |
|---|---|---|---|
| A. Paleta semantică principală | `globals.css` `:root` (linia 10) + `html.dark` (linia 82) | ~60 tokenuri: `--bg-*`, `--ink*`, `--card*`, `--pri-*`, `--start-*`, `--ok*`, `--bad*`, `--gold*`, `--flame*`, `--blue*`, `--panel-*`, `--bd*`, `--accent*` + aliasuri Tailwind `@theme` (`--color-ink` etc.) | clase Tailwind + stiluri componente din `globals.css` |
| B. Tokenuri „per-hex” generate | `globals.css` `:root` (linia 885+, „Variabile per-culoare (generate pentru tema dark)”) | sute de `--h-<hex>: <hex>`, cu remapări în `html.dark` | stiluri inline din componente TSX (`var(--h-bfe2f5)` etc.) |
| C. Stratul „dashboard” | `dashboard.css` `html` (linia 1) + `html.dark` (linia 10) | 7 tokenuri de rol: `--paper`, `--type`, `--sub`, `--violet`, `--soft`, `--surface`, `--edge` | stilurile din `dashboard.css` (inclusiv `body`) |

**Ordinea de import** (`src/app/layout.tsx`): `globals.css` → `dashboard.css` (ultimul câștigă la
egalitate de specificitate). Prin urmare `body { background: var(--paper) }` din dashboard.css
**umbrește** gradientul `linear-gradient(175deg, var(--bg-top)…)` din globals.css:217 —
tokenurile `--bg-top/--bg-mid/--bg-bot` sunt **moarte** (definite, dar fără efect).

## 3. TABELUL TOKENURILOR — rol, lumină, întunecat, utilizare

### Hârtie — fundalul principal

| Token | Tema luminoasă | Tema întunecată | Utilizare |
|---|---|---|---|
| `--rol-hartie` → `--paper` | `#f7f8fe` | `#12132a` | `body` — fundalul efectiv al aplicației |
| `--rol-hartie-umbrita` → `--bg-top/mid/bot` | `#e4f1fe`/`#edf1fc`/`#d5e7fa` | `#171a28`/`#14161f`/`#1a1c29` | **legacy umbrit** (gradientul din globals e înlocuit de `--paper`) |

### Suprafețe — carduri, panouri, meniuri, dialoguri

| Token | Lumină | Întunecat | Utilizare |
|---|---|---|---|
| `--rol-suprafata` → `--surface` | `white` | `#20213e` | panouri, meniuri, dialoguri (dashboard) |
| `--rol-suprafata-2` → `--soft` | `#f0ebff` | `#342959` | suprafețe accentuate (fundal mov deschis) |
| `--rol-suprafata-card` → `--card` | `#fdfeff` | `#1e2130` | carduri jocuri |
| `--rol-suprafata-card-2` → `--card-2` | `#f6fbff` | `#242736` | carduri secundare |
| `--rol-suprafata-card-3` → `--card-3` | `#eaf4fd` | `#2a2d3f` | carduri terțiare |
| `--rol-suprafata-input` → `--input-bg` | `#f6fbff` | `#242736` | câmpuri de formular |

### Text — principal, secundar, discret

| Token | Lumină | Întunecat | Utilizare |
|---|---|---|---|
| `--rol-text` → `--type` | `#202146` | `#f6f4ff` | text principal (stiluri dashboard) |
| `--rol-text-concurent` → `--ink` | `#253358` | `#eceaf4` | text principal (stiluri globals/Tailwind) — **concurent, de unificat** |
| `--rol-text-secundar` → `--sub` | `#555978` | `#c6c7e0` | text secundar (dashboard); `--ink-soft` (#5b6a91/#c4bfda) în globals |
| `--rol-text-discret` → `--ink-3` | `#8397bb` | `#8b87a4` | text discret (+ `--ink-4` #93a3c4/#6b6880) |

### Contur — borduri, separatoare, delimitări

| Token | Lumină | Întunecat | Utilizare |
|---|---|---|---|
| `--rol-contur` → `--edge` | `#e8e9f4` | `#393956` | delimitări panouri/carduri (dashboard) |
| `--rol-contur-fin` → `--bd` | `#bfe2f5` | `#2e3247` | borduri fine (globals); `--bd-2` #cfe8f8/#272a3c |
| `--rol-contur-lip` → `--bd-lip` | `#8ec5e8` | `#3b4058` | „buza” 3D a bordurilor (stil jucărie) |
| `--rol-focus` → `--focus-ring` | `#7c5cf5` | `#8b7cf0` | inel de focus (violet) |

### Acțiune — butoane și elemente interactive

| Token | Lumină | Întunecat | Utilizare | Regulă |
|---|---|---|---|---|
| `--rol-navigare` → `--pri-1` | `#7c5cf5` | `#6b44e0` | **VIOLET — navigare** (butoane primare, tab activ, hero) | **rezervă: violetul rămâne navigarea** |
| `--rol-navigare-2` → `--pri-2` | `#9a63ef` | `#8c4de1` | treapta 2 a gradientului de navigare (`--pri-lip` #5636c9/#4a2bb0 = buza) | idem |
| `--rol-actiune` → `--violet` | `#6641df` | `#baa6ff` | accent de acțiune (stiluri dashboard) — **concurent cu `--pri-1`** | idem |
| `--rol-pornire-runda` → `--start-2` | `#ffd43b` | *moștenit `#ffd43b`* | **GALBEN — pornirea rundei** (`.toy-start`, `.landing .launch`) | **rezervă exclusivă** (comentariu existent în cod) |
| `--rol-pornire-runda-1` → `--start-1` | `#ffe566` | *moștenit* | treapta 1 a gradientului de pornire | idem |
| `--rol-pornire-rama` → `--start-lip` | `#eca721` | *moștenit* | buza butonului de pornire (`--start-ink` #2b2150 = text pe galben) | idem |
| `--rol-pericol` → `--accent` | `#e23b48` | `#f2496b` | acțiuni de pericol/ștergere, accente roșii | — |

**Observație (deliberată, de păstrat):** `--start-*` nu sunt redefinite în `html.dark` —
**galbenul de pornire rămâne identic în ambele teme** (identitate vizuală consecventă).

### Stimuli de joc / informaționali — **ÎNGHEȚAȚI, nu se recolorează**

| Familie | Lumină (exemplu) | Întunecat | Utilizare |
|---|---|---|---|
| `--rol-stimul-corect` → `--ok` (+ `--ok-dark/lip/soft/ink/bd`) | `#26cc6b` | `#2fd476` | **stimul „corect”** în răspunsurile jocurilor + stare de succes |
| `--rol-stimul-gresit` → `--bad` (+ familia) | `#ff5d6c` | `#ff6472` | **stimul „greșit”** în răspunsuri + stare de eroare |
| `--rol-stimul-auriu` → `--gold` (+ familia) | `#ffd45e` | `#ffd45e` | stele, recompense, recorduri |
| `--rol-stimul-flacara` → `--flame` (+ familia) | `#f97316` | `#ff8c42` | serii („streak”) |
| `--rol-stimul-info` → `--blue-*` | `#2b547e` | `#9fd0f5` | informare (badge-uri albastre) |
| familia `--h-*` (sute de valori) | per-hex | remapări în `html.dark` | culorile de răspuns/stimuli din jocuri, prin stiluri inline TSX |

### Decorativ — fără semnificație informațională

`--panel-pink/blue/gold/mint` (#ffe4f0/#e4f3ff/#fff3c4/#e5f9f6 → #2e1c30/#17222f/#2e2812/#122b28),
`--shine`, `--glow-1`, `--glow-2`, blob-urile de fundal, gradientele de titlu. Acestea POT fi
reinterpretate oricând fără a afecta semnificațiile.

## 4. dashboard.css vs globals.css — suprapuneri, contradicții, valori hardcodate

1. **Trei violete concurente pentru același rol:** `--pri-1 #7c5cf5` (globals) vs `--violet
   #6641df` (dashboard) vs **hardcodate** `#6942e7`/`#4b2dbe` (dashboard:191,195,871-875),
   `#5724d5`/`#6434e5` (dashboard:747). Plus un hack: `--h-e23b48: #6942e7` (linia 871) —
   **un token cu nume de roșu e remapat ca violet** în contexte dark (`--h-b32733: #4b2dbe` idem).
2. **Două familii de text:** `--ink*` (globals) vs `--type/--sub` (dashboard) — valori apropiate
   dar nu identice (#253358 vs #202146).
3. **Două familii de contur:** `--bd*` (#bfe2f5) vs `--edge` (#e8e9f4).
4. **Hârtie dublă:** gradientul `--bg-*` (globals) vs `--paper` (dashboard) — cel din urmă
   câștigă; `--bg-*` = tokenuri moarte (a se șterge sau reutiliza explicit, cu aprobare).
5. **Valori hardcodate rămase** în `dashboard.css` (exemple): `#ff9824` outline (liniile 68, 345),
   `#ffdf49` text (277), `#6942e7`/`#4b2dbe` (191, 195), gradient mov (747), zeci de pasteluri
   și alburi-alpha (`#ffffffde`, `#fff5cf`, `#ffe7f3`…); în `globals.css`: `#f04db8/#ef6a92/#f68a65`
   (linia 830, titlu în dark). Toate sunt candidate la tokenizare — **neatinse în P11**.
6. **Duplicat minor:** `--accent-warm` în dark = `#f68a65` = identic cu `--accent-2` dark.

## 5. Implementare (centralizare fără schimbarea comportamentului)

**Singura modificare de produs:** un strat de aliasuri semantic `--rol-*` în `globals.css`
(imediat după blocul `html.dark`, înaintea aliasurilor Tailwind). Fiecare alias **referă** un
token existent — nicio valoare nouă, niciun consumator mutat ⇒ **impact vizual ZERO, prin
construcție** (temele funcționează pentru că aliasurile se rezolvă pe același element `html`
pe care se definesc tokenii de temă).

**Înainte** (rolurile erau implicite, răspândite în 3 straturi):
```css
/* body desenat de dashboard.css, text de globals.css, contur din ambele… */
body { background: var(--paper); }
```

**După** (vocabular de rol explicit, deasupra tokenilor existenți):
```css
:root {
  --rol-hartie: var(--paper);
  --rol-suprafata: var(--surface);
  --rol-text: var(--type);
  --rol-contur: var(--edge);
  --rol-navigare: var(--pri-1);        /* VIOLET — navigare (rezervă) */
  --rol-pornire-runda: var(--start-2); /* GALBEN — pornire rundă (rezervă) */
  --rol-stimul-corect: var(--ok);      /* ÎNGHEȚAT */
  --rol-stimul-gresit: var(--bad);     /* ÎNGHEȚAT */
  /* … vezi blocul complet din src/app/globals.css */
}
```

Nicio regulă CSS existentă nu a fost modificată; stimulii de joc nu au fost atinși; violetul de
navigare și galbenul de pornire sunt marcați ca rezervați în comentariile de token.

## 6. Fișiere modificate și motivul

| Fișier | Modificare | Motiv |
|---|---|---|
| `src/app/globals.css` | **+1 bloc `:root` cu 31 de aliasuri `--rol-*`** (după `html.dark`); corecție de sintaxă într-un comentariu (`*/` închidea prematur blocul) | stratul semantic cerut (Hârtie/Suprafețe/Text/Contur/Acțiune + stimuli/decor); fără el rolurile rămâneau implicite în 3 straturi |
| `scripts/p11-themes-shots.mjs` | **nou** (instrument QA) | capturi pentru ambele teme pe zonele cerute |
| `P11-PALETA-CULORI.md` | **nou** | acest livrabil |

**Nimic altceva** — zero modificări în componente TSX, zero în `dashboard.css`, zero la mecanicile
jocurilor, zero la traduceri (RO/RU intacte).

## 7. Exemple înainte/după pentru zonele relevante · capturi

Zone verificate vizual (capturi în `audit-ui/p11-themes/`, 14 fișiere):
`home-light-390.jpg` / `home-dark-390.jpg` (navigare violet + „Începe provocarea” galben),
`home-light-1440.jpg` / `home-dark-1440.jpg` (desktop), `hub-light/dark-390.jpg` (suprafețe card),
`joc-light/dark-390.jpg` (stimuli de răspuns — **nemodificați**), `rezultat-light/dark-390.jpg`,
`meniu-light/dark-390.jpg` (meniu deschis), `dialog-light/dark-390.jpg` (poarta părintelui).

Deoarece modificarea este doar un strat de aliasuri (fără consumatori), capturile „înainte” și
„după” sunt **identice pixel cu pixel prin construcție** — diferența de cod (`git diff`) arată
exclusiv adăugarea blocului de aliasuri. Verificarea vizuală a celor 14 capturi confirmă:
violet păstrat la navigare/hero, galben păstrat la pornirea rundei, text și controale lizibile
în ambele teme, stimuli de răspuns cu aceleași culori.

## 8. Teste executate și rezultate (2026-12-21)

| Test | Rezultat |
|---|---|
| `tsc --noEmit` | **0 erori** |
| `eslint .` | **0 erori** |
| `vitest run` | **286/286 teste (42 fișiere)** — inclusiv integritate RO/RU, praguri stele, motoare |
| `next build` | **0 erori** |
| `scripts/release-acceptance-probe.mjs` (regresie completă) | **80/80 verificări, 0 eșecuri** — RO/RU × 390/1440: acces fără cont, 10 secțiuni, comutare temă (dovedită funcțională în toate combinațiile), comutare limbă, runde cu rezultat, 0 chei lipsă, 0 erori consolă |
| `scripts/p11-themes-shots.mjs` | 14 capturi (ambele teme × 6 zone + desktop) |

**Criterii de acceptare:**
- ✅ Ambele teme funcționează corect (sondă 80/80 + capturi).
- ✅ Navigarea păstrează violetul (capturi; `--pri-*`/`--violet` neatins).
- ✅ Pornirea rundelor păstrează galbenul (capturi; `--start-*` neatins, inclusiv în dark).
- ✅ Stimulii de răspuns nu sunt recolorați (familiile `--ok/--bad/--h` neatinsă; `git diff` doar adăugări).
- ✅ Textul și controalele rămân vizibile în ambele teme (capturi).
- ✅ Zero regresii vizuale sau funcționale (286/286 + 80/80 + build 0).

## 9. Probleme rămase și aspecte neverificate

**Rămase (propuneri — necesită acordul tău înainte de orice schimbare vizuală):**
1. Unificarea violetelor (`--pri-1`/`--violet`/hardcodate `#6942e7`-`#4b2dbe`-`#5724d5`) într-o
   singură familie — ar schimba nuanțe, deci necesită aprobare + verificare vizuală.
2. Unificarea familiilor de text (`--ink*` vs `--type/--sub`) și de contur (`--bd*` vs `--edge`).
3. Ștergerea sau reutilizarea tokenurilor moarte `--bg-top/mid/bot`.
4. Tokenizarea valorilor hardcodate din `dashboard.css` (outline `#ff9824`, `#ffdf49`, pasteluri,
   alburi-alpha) și din `globals.css:830`; eliminarea hack-ului `--h-e23b48 → violet`.
5. Migrarea graduală a consumatorilor pe `--rol-*` (opțională; acum aliasurile stau la dispoziție).
6. `--accent-warm` duplicat în dark.

**Neverificate:** comparație automată pixel-înainte/după (dedusă din natura modificării, nu
rulată); alte browsere decât Chromium headless; fiecare joc în parte (s-au verificat
`calcul-rapid` și provocarea zilei — restul folosesc aceleași tokenuri comune).

**Funcții și RO/RU:** integral păstrate (zero componente eliminate, zero modificări de mecanici,
zero modificări în `translations.ts`). **Nimic publicat** — modificările stau local pe branch,
fără PR și fără deploy, până la acordul tău explicit.
