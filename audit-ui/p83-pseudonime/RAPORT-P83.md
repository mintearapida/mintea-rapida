# P83 — Pseudonime în clasament (Child Safety)

**Skill:** `review-child-safety` / echivalent instalat (`design-mobile-privacy-controls`, `apply-authorization-control`); skill-ul exact „Child Safety” nu există în sursa grimoire-core.

## Vizibilitatea înainte de modificare (explicată înainte de publicare)
| Ce | Cine vede | Cum |
|---|---|---|
| Clasament săptămânal `leaderboard(g, lv)` | **anonim** (funcția nu cere cont) și oricine | RPC returna `p.name` + avatar pentru top 100 |
| Clasament total `leaderboard_total()` | utilizatori autentificați | `p.name` pentru top 100 |
| Clasament streak `leaderboard_streaks()` | utilizatori autentificați | `p.name` pentru top 100 |
| Link de provocare / rezultat duel (`#/provocare/…`, `#/rezultat/…`) | oricine primește linkul (prin share) | codul conținea `name` = numele din profil |
| Pseudonimizarea din UI (`shownName`) | doar cosmetică | numele real ajungea în browser, în răspunsul RPC |

Verificat în producție (tranzacție cu `rollback`): `anon` poate apela `leaderboard` (`has_function_privilege = true`).

## Modificări făcute în repo
1. **`supabase/migrations/2026-12-30_p83_pseudonyms.sql`** (NEAPLICATĂ): `leaderboard`, `leaderboard_total`, `leaderboard_streaks` returnează `'#<rang>'` pentru orice rând care nu este al utilizatorului curent; numele propriu rămâne. Semnături identice (`CREATE OR REPLACE`), deci clientul vechi nu se rupe.
2. **`src/components/LeaderboardView.tsx`**: afișează `Jucător <rang>` (localizat RO/RU) pentru `#…`; păstrează fallback-ul vechi.
3. **`src/components/ChallengeView.tsx`**: în codurile partajate (provocare și rezultat duel) nu mai pleacă numele real; se trimite aliasul `tr('Jucător')`. Numele rămâne afișat doar local.

## Dovezi
- Migrarea a fost testată **în producție, într-o tranzacție anulată** (`begin … rollback`), cu rol `authenticated` sintetic:
  - `leaderboard_total`: 1 rând, **0 nume reale expuse**, 1 pseudonim.
  - `leaderboard_streaks`: 1 rând, **0 nume reale expuse**.
  - Nu am testat în această etapă rolul `anon` după migrare (rămâne de făcut după aprobare). Din definiția funcției, anonimul (fără auth.uid) primește doar pseudonime.
- `npx tsc --noEmit`: fără erori.

## Criterii
- ✅ Explică vizibilitatea înainte de publicare (tabelul de mai sus).
- ⚠️ „Verifică și previzualizarea linkului”: am verificat codul (linkul conține acum doar aliasul și scorul; fragmentul `#` nu ajunge la server). Nu am deschis un link real într-un browser de test nou; pagina de previzualizare (OG) este statică și nu conține nume.

## Ce NU este făcut / așteaptă aprobare
- **Migrarea nu este aplicată pe producție.** Până la aprobare, clasamentul din producție încă expune numele. Aplicarea este o modificare de producție: cere acordul tău explicit.
- Linkurile de provocare generate **înainte** de modificare conțin încă numele vechi (nu pot fi schimbate).
- Testele de browser pentru clasament nu au fost rulate pe aplicația nouă (depind de P88).
