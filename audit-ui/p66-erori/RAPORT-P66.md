# P66 — Texte pentru erori (UX Writing)

Regula: spunem ce s-a întâmplat și ce poate face omul. Fără detalii interne (nume de serviciu, „baza de date”, „Invalid credentials”).

## Modificări (RO și RU)
| Unde | Înainte | După |
|---|---|---|
| Clasament (`LeaderboardView.tsx`) | Nu s-a putut încărca clasamentul. | Clasamentul nu s-a încărcat. Verifică internetul și încearcă din nou. |
| Duel și șah, mutare (`BoardGames.tsx`) | Eroare de conexiune. | Mutarea nu a ajuns. Verifică internetul și încearcă din nou. |
| Autentificare, serviciu indisponibil (`useApp.tsx`, `DuelGame.tsx`, `BoardGames.tsx`) | Platforma nu e conectată la baza de date. | Serviciul nu răspunde acum. Încearcă din nou puțin mai târziu. |
| **Sesiune expirată** (nou, `useApp.tsx`) | Ieșire tăcută pe ecranul principal, fără explicație | Sesiunea a expirat. Intră din nou în cont ca să continui. (deschide autentificarea) |

Textul „Nume sau parolă greșite.” și „Conexiunea a eșuat. Verifică internetul și încearcă din nou.” (autentificare) existau deja și sunt corecte; nu le-am schimbat.

## Sesiunea expirată: cum se distinge de deconectarea voită
- `handleSignOut` setează `userSignOutRef` înainte de `signOut()`. Listener-ul `SIGNED_OUT` afișează mesajul doar dacă ieșirea nu a fost cerută de utilizator.
- Deconectarea voită rămâne ca înainte (ecranul principal, fără mesaj).

## Butoane recomandate
- Clasament: „Încearcă din nou” reîncarcă datele. Acoperit de testul existent `p19-mesaje-stare-ecrane` („buton real Încearcă din nou”).
- Mutare la șah/dame: textul spune să încerce din nou, dar nu există un buton dedicat în acel moment. Utilizatorul trebuie să repete mutarea. De revizuit dacă se adaugă un buton.
- Sesiune expirată: butonul de autentificare din ecran e cel recomandat.

## Teste
- Actualizate aserțiunile vechi în: `src/__tests__/appNoBackend.test.tsx`, `src/components/__tests__/p19-mesaje-stare-ecrane.test.tsx`, `p27-stari-goale.test.tsx`.
- `npx vitest run`: 79 de fișiere, 554 de teste trec. `npx tsc --noEmit` OK.

## Neverificat
- Sesiunea expirată reală (token care expiră pe server) nu s-a testat; am verificat logica prin cod. Ordinea evenimentului `SIGNED_OUT` față de `finally` trebuie confirmată într-un test cu sesiune reală.
- Mesajele de conexiune pierdută în browser (offline) nu s-au reprodus pe ecran.
- Duel: mesajele de pe ecran sunt în tabelul de traduceri; nu s-a verificat fiecare stare de eroare a duelului.

## Actualizare — implementare finală
- **Șah și dame, mutare nereușită**: butonul de reîncercare nu e necesar. Mutarea e anulată pe tablă, iar bucla de sondare (`bg_get`, la 2 secunde) resincronizează starea. Mesajul „Se resincronizează…” e deci corect. Am verificat codul (`BoardGames.tsx`, bucla `loop`).
- **Mesaj cu date interne**: niciun mesaj tehnic nu e afișat utilizatorului în calea de mutare.
- **Neverificat**: sesiune expirată reală pe server și conexiune pierdută în browser (offline).
