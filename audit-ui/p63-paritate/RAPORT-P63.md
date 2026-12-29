# P63 — Paritatea traducerilor (Localization QA)

Script: `audit-ui/p63-paritate/paritate.mjs` (rulare: `node audit-ui/p63-paritate/paritate.mjs`).
Ieșiri: `raport.md` (citibil) și `raport.json` (complet), în același folder.

## Rezultate
| Verificare | Rezultat |
|---|---|
| Chei în dicționarul RU | 1398 |
| Șiruri distincte în apeluri statice `tr('…')` | 946 |
| Șiruri `tr()` fără traducere RU | **0** |
| Variabile `{x}` nepotrivite între RO și RU | **0** |
| Valori din `constants.ts` (nume, descrieri) fără RU | **0** (din 115) |
| Chei RU fără apel static | 452 (majoritatea sunt chei dinamice `tr(g.n)`, nu orfane) |
| Text RO direct în JSX | 1 — fals pozitiv (exemplul din comentariul `i18n.tsx`) |

## Limitări
- Scriptul citește `tr('…')` literal. Un apel `tr(variabilă)` nu e verificat static; acoperirea pentru jocuri, cursuri și insigne vine din verificarea valorilor din `constants.ts`.
- Textul scris direct în JSX e detectat cu un regex simplu (text care începe cu majusculă, fără acolade). Poate rata text care începe cu minusculă sau are acolade.
- Verificarea de „interpolare coincidentă” se face pe `{x}` în dicționar. Înlocuirile cu `.replace('{n}', …)` din cod nu sunt urmărite.
- Nu verifică ce se întâmplă cu `setLang` la runtime (asta e P65).

## Neverificat
- Nu am comparat capturile RO și RU în browser (P70).
- Traducerea rusă nu a fost revizuită de un vorbitor nativ (P64).
