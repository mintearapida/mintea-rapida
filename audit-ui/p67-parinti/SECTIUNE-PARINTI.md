# Despre Mintea Rapidă — pentru părinți

**Ce este gratuit.** Patru jocuri pot fi jucate fără cont: Calcul rapid, Suma fulger, Citire rapidă și Perechi. Celelalte jocuri, testele și jocurile online (șah, dame, duelul minții) necesită cont.

**Rolul contului.** Contul se creează de un adult, de regulă prin WhatsApp. Cu cont, progresul copilului se salvează și pe server, astfel că apare și pe alt dispozitiv după conectare. Contul este necesar pentru jocurile online și pentru testul de viteză de citire. Raportul pentru părinte se deschide din zona părinților, după o întrebare de control pentru adulți.

**Unde se salvează progresul.**
- Fără cont: pe dispozitivul pe care se joacă (memoria browserului). Nimic nu pleacă pe server.
- Cu cont: pe dispozitiv și pe server. La conectare, progresul de pe server se combină cu cel de pe dispozitiv.

**Ce înseamnă ștergerea datelor locale.** Dacă ștergeți datele site-ului din setările browserului, se șterg doar progresul și recordurile salvate pe acel dispozitiv. Pentru un cont, progresul de pe server rămâne și revine la următoarea conectare. Pentru ștergerea completă a contului, există în zona părinților opțiunea „Șterge contul și toate datele”; trebuie scris ȘTERGE pentru confirmare. Atunci se șterg contul, datele de pe server și cele de pe dispozitiv, iar sesiunea se închide.

**Cum ne contactați.** Pe WhatsApp, la numărul +373 67 385 931 (același număr care apare în aplicație la „Scrie-mi pe WhatsApp”).

---

## Verificarea fiecărei afirmații

| Afirmație | Unde e verificată în cod |
|---|---|
| Patru jocuri gratuite: Calcul rapid, Suma fulger, Citire rapidă, Perechi | `src/lib/constants.ts`: `FREE_IDS = ['calc', 'flash', 'read', 'pairs']` |
| Testele și jocurile online cer cont | `READING_LOCKMSG` („Testul de viteză de citire e doar pentru conturi”); `src/lib/constants.ts`, `DuelGame`, `BoardGames` (jocuri online) |
| Contul se creează de un adult, de regulă prin WhatsApp | `src/lib/legalInfo.ts`/Termeni (secțiunea de conturi): „Conturile se creează de către Operator, la cerere (de regulă prin WhatsApp)” |
| Progresul cu cont se salvează pe server | `src/useApp.tsx`: `sendOrQueue(me.id, 'score', …)` și `'round'` la finalul rundei |
| La conectare se combină progresul de pe server cu cel local | `src/useApp.tsx` (~linia 220): `mergeProgress(merged, serverProgressToData(sp))` |
| Fără cont, progresul rămâne pe dispozitiv | `src/lib/progress.ts`: cheia `mr_prog_guest`; `src/lib/storage.ts`: `mr_guest` |
| Ștergerea contului cere confirmarea „ȘTERGE” | `src/screens/ParentReportView.tsx`: `delText` acceptă ȘTERGE / STERGE / УДАЛИ |
| Ștergerea contului șterge datele de pe server și de pe dispozitiv | `ParentReportView.tsx`: RPC `mr_delete_account`, apoi `saveGuest({})`, `saveProgress(null|me.id, emptyProgress())`, `handleSignOut()` |
| Raportul pentru părinte are poartă pentru adulți | `src/components/ParentGate.tsx` (întrebare de control înainte de raport) |
| Contact prin WhatsApp, +373 67 385 931 | `src/lib/constants.ts`: `WA_ACCESS_URL`, `WA_REPORT_URL`; `src/lib/legalInfo.ts`: `CONTACT_PHONE` |

## Ce NU am inclus, pe motiv de verificare
- **Adresa de e-mail.** În `src/lib/legalInfo.ts`, `CONTACT_EMAIL = '[EMAIL DE CONTACT]'` este încă un marcaj de loc. Nu se publică până nu există o adresă reală, verificată de cineva.
- Termenele de păstrare a datelor (30 de zile la codul de vizualizare etc.): nu sunt incluse; apar în politica de confidențialitate și trebuie verificate separat (P68–P70 sau P76+).

## Neverificat
- Numărul de WhatsApp este cel din cod; nu s-a verificat că răspunde (trebuie testat de cineva cu telefonul).
- Comportamentul „progres de pe server revine după ștergerea datelor locale” e verificat prin cod (fuzionare la conectare), nu printr-un test cu cont real.
- Textul este în română. Versiunea rusă trebuie tradusă și revizuită (P64 pentru regulă).
