# P74 — Stabilitatea paginii (layout)

Ținta: CLS ≤ 0,1 · niciun buton nu sare sub deget.

## Măsurători (`cls.cjs`, `butoane.cjs`)
Mobil 390×844 @3x, context nou per rută. Două variante: fără throttling și Slow 4G + CPU 4x. Două stări: fără progres și cu progres salvat (`mr_prog_guest`, cu 12 runde, 3 recorduri, serie 1 zi, verificată pe ecran).

| Rută | CLS fără throttling (fără / cu progres) | CLS Slow 4G + CPU 4x (fără / cu progres) | Sursa deplasării |
|---|---|---|---|
| `/` | 0 / 0 | **0,0194 / 0,0194** | `main#continut.landing`, la ~3,3 s |
| `/progres`, `/jocuri`, `/cont`, `/cursuri`, `/teste` | 0 / 0 | 0,0009 | fără deplasări semnificative |

Toate valorile sunt sub 0,1.

## Butoane
- `butoane.cjs` (Slow 4G + CPU 4x, `/`): la 1,5 s pagina nu are niciun buton vizibil. La 3,0 s apar 26. La final rămân 26, cu aceleași poziții.
- Nicio poziție de buton nu s-a schimbat după ce a devenit vizibil.
- Consecința: în primele ~3 s, pe `/`, nu există un buton pe care să apese cineva. Apariția întregii pagini e deplasarea de 0,0185 din CLS.

## Restaurarea sesiunii (criteriul din prompt)
- Nu am putut verifica un utilizator autentificat. Sandbox-ul nu are credențiale de cont, iar sesiunea reală vine din Supabase.
- Blocurile de profil din aplicație nu au fost măsurate în starea „cont restaurat”. Rămâne neverificat.
- Ce am măsurat: starea de invitat, cu progres salvat local. Nu a apărut nicio deplasare la afișarea progresului.

## Ce s-a schimbat
- Nimic în cod. P74 e verificare: CLS și butoane sunt sub prag.
- Rezervarea de spațiu pentru artă și fonturi nu era necesară pe măsurători: nu s-a văzut nicio deplasare atribuită unui font sau unei imagini. Nu am verificat explicit `font-display` (fontsource) și nu am analizat codul de rezervare a spațiului.

## Ce nu s-a putut verifica
- Restaurarea sesiunii unui cont real (blocurile de profil).
- Date de teren (CrUX/RUM) pentru CLS.
- Dispozitiv real cu degetul.

## Fișiere
- `audit-ui/p74-stabilitate/cls.cjs`, `inainte-fara.json`, `inainte-throttle.json`
- `audit-ui/p74-stabilitate/butoane.cjs`, `butoane.json`
