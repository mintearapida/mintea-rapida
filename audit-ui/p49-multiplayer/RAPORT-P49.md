# P49 — QA multiplayer: două sesiuni din aceeași invitație

## Ce am comparat
Duelul cu link (`src/lib/duel.ts`, `src/components/ChallengeView.tsx`, `src/lib/dailyChallenge.ts`):
- **Ordinea întrebărilor**: din semință (`getChallengeItemsForSeed` + `generateChallengeQuestions`), reproductibilă între sesiuni (testat cu `Math.random` diferit între rulări).
- **Punctaj**: corecte, apoi timp activ (rotunjit la 100 ms), apoi remiză. Verdictul e simetric (testat).
- **Mesajul final**: „Ai câștigat!” / „De data asta ai pierdut.” / „Egalitate!” — derivat din aceeași funcție `verdict`.
- **Dublare**: rezultatul e înregistrat în `handleDuelFinish` o singură dată per fază `done`.

Test: `src/lib/__tests__/p49-duel-doua-sesiuni.test.ts` — 14/14.

## Constatare importantă (neremediată, necesită decizie)
Duelul **online** (`src/components/DuelGame.tsx`) nu se potrivește cu `supabase/functions-online.sql` din repo:
- Client: `duel_get({gid})`, `duel_join()`, `duel_answer({gid, idx})`, `duel_cancel({gid})`, `duel_leave({gid})`; așteaptă câmpuri `s_me`, `s_opp`, `result: 'me'|'opp'|'draw'`.
- SQL din repo: nu există `duel_get`; există `duel_view(p_game_id)`, `duel_answer(p_game_id, p_ans)`; returnează `s1`, `s2`, `result: 'me'|'opponent'|'draw'`.
- La fel, `bg_move` (șah/dame): client `(gid, uci, new_fen, outcome)`, SQL `(p_game_id, p_from, p_to, p_promo)`.

Nu știu ce versiune e deployată în Supabase. Am lăsat neschimbat (schimbarea serverului/bazei de date ține de un deploy, deci cere acord). Efect posibil: finalul duelului online poate arăta scor/rezultat greșit dacă serverul din repo e cel live. **Acțiune recomandată**: confirmați ce funcții rulează în Supabase; apoi aliniem clientul sau SQL-ul.

## Ce nu s-a putut verifica
- Duel online cu două conturi reale (nu avem backend/conturi de test).
- Redeschiderea unui link în browser (doar logica pură, testată).
