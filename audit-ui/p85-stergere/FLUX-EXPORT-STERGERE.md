# P85 — Ștergerea și recuperarea datelor (Data Lifecycle)

**Skill:** `design-data-lifecycle-policy` / `write-privacy-policy` (echivalent instalat; `data-lifecycle` nu există în sursă).

## Flux de ștergere de cont (cum funcționează acum)
1. Părintele deschide „Raportul copilului” → secțiunea de ștergere a contului (`ParentReportView`).
2. **Confirmare înainte de operația ireversibilă:** trebuie scris cuvântul `ȘTERGE` (sau varianta fără diacritice / în rusă `УДАЛИ`). Fără el butonul nu acționează (`deleteAccount`).
3. Se apelează `mr_delete_account()` (funcție SECURITY DEFINER, `auth.uid()`): șterge `auth.users`.
4. **Cascadă** (verificată în producție, `pg_constraint`): toate tabelele legate de utilizator au `ON DELETE CASCADE`: `profiles`, `scores`, `user_progress`, `user_daily_stats`, `user_best_stars`, `user_badges`, `user_recent_plays`, `parent_view_codes`, `parent_links` (ambele sensuri), `parent_settings`, `board_games`, `duel_games`, `auth.identities/sessions`.
5. Local: se golesc progresul și datele de invitat, apoi (P85, nou) `clearAccountLocalData()`: coada offline, progresul de curs, statisticile duelului, provocarea salvată, cache-urile copiilor și progresul invitatului. Limba, tema și sunetul **rămân**.

## Verificare (date sintetice, tranzacție anulată, producție)
Un utilizator sintetic cu profil și un scor → `mr_delete_account()` în contextul lui:
| Verificare | Rezultat |
|---|---|
| conturi `auth.users` rămase cu emailul sintetic | **0** |
| profiluri rămase | **0** |
| scoruri orfane (user_id fără cont) | **0** |
Testul rulează într-o tranzacție și se anulează (`rollback`), deci nu lasă date.

Teste locale: `src/lib/__tests__/p85-stergere-cont.test.ts` (2 teste, trec): șterge datele contului, păstrează limba/tema/sunetul.

## Efectul asupra grupurilor și a altor persoane (decizie de proprietar)
- **Jocuri cu adversar** (`board_games`, `duel_games`): cascada șterge partidele ambilor jucători. Adversarul își pierde istoricul partidei comune. Alternativă (nerealizată): anonimizarea rândului în loc de ștergere. **Cere decizie.**
- **Legături părinte–copil** (`parent_links`): ștergerea părintelui elimină legătura, dar nu contul copilului. Ștergerea copilului elimină legătura cu părintele.
- **Clasamente**: rândurile dispar din clasamente imediat.

## Export
- Singura formă existentă este **tipărirea** raportului copilului (`printReportArea` → `window.print()`), disponibilă părintelui, fără descărcare de fișier.
- **Nu există export structurat (JSON/CSV)** al datelor. Este un gol față de principiul portabilității. Nu l-am implementat: cere design și decizie.

## Recuperare și copii de rezervă
- **Nu există recuperare** după ștergere. Operația este definitivă în aplicație.
- Copiile de rezervă Supabase: **termenul de păstrare nu este verificat**. Depinde de planul proiectului (nu l-am citit în dashboard). Trebuie notat în politica de confidențialitate (P86) ca excepție: datele pot rămâne în backup-uri până la expirarea lor.
- Jurnalele Vercel și Supabase: retenție neverificată (vezi P81).

## Ce NU s-a verificat
- Un cont real (nu sintetic) nu a fost șters.
- Ștergerea din browser (clic real) nu a fost testată; testul acoperă logica de date și curățarea locală.
- Termenul real al backup-urilor.
