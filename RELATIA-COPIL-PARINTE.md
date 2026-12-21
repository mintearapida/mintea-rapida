# RELAȚIA COPIL–PĂRINTE — proiectarea accesului și a asocierii conturilor

**Etapa:** Product Strategy — Child & Parent Experience · **Ramura:** `arena/f714f306-mintea-rapida`
**Întrebarea-cheie a etapei:** cum conectăm experiența copilului cu cea a părintelui **sigur și simplu**, fără să construim inutil un sistem complex de autentificare?
**Limite:** fără grupuri/clase/profesori; fără modificări de cod sau DB în această etapă (acest document = proiectare); **RO/RU integral**.

---

## 1. Ce EXISTĂ deja (verificat în cod și în baza de date)

| Element | Stare | Dovada |
|---|---|---|
| Cont propriu pentru copil (identitate unică) | ✅ | Supabase Auth: `username` → email sintetic (`MAIL_DOMAIN`), `signInWithPassword` (`useApp.tsx`) |
| Crearea contului de către adult | ✅ | conturile se creează la cererea părintelui/tutorelui, pe WhatsApp (`LoginView`, `WA_ACCESS_URL`); Legea 133/2011 MD respectată în `LegalPages` |
| Progres propriu al copilului | ✅ | `scores`/`weekly_best`/`all_time_best` (server, RLS `auth.uid()`) + progres detaliat local (`mr_prog_<userId>`, `mr_guest`) |
| Datele copilului **nu** sunt vizibile altor utilizatori | ✅ parțial | RLS la toate RPC-urile (`my_scores`, `submit_score`, `leaderboard`) — datele proprii sunt private; **clasamentul** arată scoruri cu **pseudonime stabile** („Jucător NN"), numele real doar proprietarului (`LeaderboardView.shownName` — „protecția minorilor") |
| Părintele nu poate modifica accidental rezultatele | ❌ **nu e proiectat** | azi părintele folosește **același cont** (deține parola) — dacă joacă din el, scrie runde în istoricul copilului; nu există mod „vizualizare" |
| Cont separat de părinte | ❌ nu există | niciun câmp de rol (`profiles` = id, name, avatar), nicio tabelă de legătură |
| Asociere părinte ↔ copil | ❌ nu există | nu există cod de familie, invitații sau permisiuni |
| Acces/permisiuni clare | ⚠️ parțial | `viewPolicy.ts` (oaspete vs. cont) e clar pentru copil; pentru părinte nu există deloc un concept de acces |

## 2. Separarea „implementat" vs. „de dezvoltat"

| Funcționalitate dorită | Stare | Dezvoltare necesară |
|---|---|---|
| Copil cu cont propriu și progres propriu | ✅ implementat | — |
| Părintele vede informațiile copilului | ⚠️ doar implicit (în contul copilului, ecranul „Progres" al copilului) | „Zona Părintelui" + raport read-only (`EXPERIENTA-PARINTE.md`) |
| Datele copilului invizibile altora | ✅ implementat (RLS + pseudonime) | menținut; verificat la fiecare ecran nou |
| Părintele nu poate modifica rezultatele | ❌ | modul read-only al zonei de părinte (P0) +, opțional, cod de vizualizare separat (P1) |
| Permisiuni clare | ❌ | matricea din §4 + UI care numește explicit modul („Mod vizualizare") |
| Asociere sigură părinte–copil | ❌ | §3 — soluția propusă în trepte |

## 3. Analiza opțiunilor de asociere (recomandarea etapei)

> **Recomandarea importantă primită:** să nu creăm încă un cont separat de părinte dacă nu e necesar; să analizăm întâi dacă infrastructura actuală permite asocierea sigură. **Concluzia analizei: DA — permite, în trepte.**

### Opțiunea A — „Zona Părintelui" în contul copilului ✅ **RECOMANDAT (P0)**
**Cum funcționează:** copilul are contul propriu (există). Părintele, care **a creat deja contul și deține parola**, deschide din aplicație „👤 Zona părintelui" → poartă de adult (întrebare tip adult / cod PIN stabilit de el la prima folosire) → **raport strict read-only**.
**De ce e suficient acum:**
- Nu există nicio familie cu mai mulți copii demonstrată în date (4 profiluri în DB); modelul real actual = „un adult = un cont de copil administrat".
- Zero modificări de autentificare, zero tabele noi, zero RLS nou.
- Respectă principiul: **asocierea există deja prin deținerea credențialelor** — trebuie doar un mod sigur de vizualizare, nu o nouă identitate.
**Limite (onest):** poarta de adult e descurajare, nu securitate (copilul poate ghici răspunsul — de aceea raportul e read-only și nu conține date sensibile); partajarea parolei între părinte și copil rămâne un risc de confuzie (mitigat prin poartă + notă „ai intrat în modul părinte").

### Opțiunea B — „Cod de vizualizare pentru părinte" (read-only, revocabil) ⏭️ **P1, doar cu aprobarea modificării de date**
**Cum funcționează:** din „Zona Părintelui", copilul/părintele generează un **cod unic de vizualizare** (o dată la 30 de zile, se poate revoca). Părintele îl introduce pe **dispozitivul lui** (pagina „Raport părinte") și vede raportul **fără parola copilului**.
**Ce aduce față de A:** părintele nu mai are nevoie de parola copilului (separare reală a accesului); copilul nu poate „șterge" raportul fără să știe că părintele are codul (e vizibil în zona lui).
**Cost:** o coloană de token în `profiles` sau un tabel mic `parent_view_tokens` (hash, expirare, `revoked_at`) + RLS pentru citire pe bază de token. **= modificare de bază de date → cere aprobarea explicită a proprietarului** (regula etapei).

### Opțiunea C — Cont de părinte separat, cu legătură 1-N către copii ⛔ **P2 — doar dacă cercetarea confirmă**
**Cum ar funcționa:** autentificare separată pentru adult (email), tabel `parent_links` (parent_id → child_id, permisiuni), invitație prin cod, RLS extins, flux de acceptare a legăturii.
**De ce NU acum:** e un sistem complet de autentificare și permisiuni (complexitate mare: recuperări de cont, dezactivări, conflicte, multi-copil, securitatea codurilor de invitație) pentru o nevoie **neverificată**. Se construiește doar dacă interviurile cu părinții arată că A/B nu acoperă familiile reale (frați pe același dispozitiv, mai multe conturi).

**Ordinea recomandată:** **A (P0) → validare cu părinți → B (P1) doar dacă partajarea parolei se dovedește o problemă → C (P2) doar dacă apar familii cu mai mulți copii.**

## 4. Matricea de permisiuni (țintă)

| Acțiune | Copil (în contul lui) | Părinte — Zona Părintelui (A) | Părinte — cod vizualizare (B) | Alți utilizatori |
|---|---|---|---|---|
| Joacă, salvează runde/recorduri | ✅ | ❌ (nu apare butonul de joc în raport) | ❌ | — |
| Vede progresul detaliat (raport) | ✅ („Progres" obișnuit) | ✅ read-only | ✅ read-only | ❌ |
| Vede numele/„porecla" copilului | ✅ | ✅ | ✅ | ❌ (în clasament: pseudonim „Jucător NN") |
| Modifică rezultate/setări | ✅ (ale lui) | ❌ | ❌ | ❌ |
| Șterge istoric local (dispozitiv) | ✅ (setări) | ⚠️ P1, cu confirmare dublă | ❌ | ❌ |
| Șterge contul | ⚠️ prin procesul existent | ⚠️ P1, link clar + confirmare | ❌ | ❌ |
| Generează/revocă codul de vizualizare | ✅ (din zona părintelui) | ✅ | — | ❌ |

## 5. Riscuri de securitate și confidențialitate + mitigări

| Risc | Severitate | Mitigare |
|---|---|---|
| Copilul trece poarta de adult și intră în raport | Mic (raportul e doar citire, datele sunt ale familiei) | Poartă cu întrebare tip adult; raport fără acțiuni; ⚠️ [IPOTEZĂ] H17 — acceptabilitate |
| Părintele joacă din contul copilului „să vadă cum e" și poluează istoricul | Mediu | **Modul read-only** rezolvă vizualizarea; în plus, în „Zona părintelui" o notă: „Rundele jucate de tine apar în istoricul copilului" |
| Codul de vizualizare (B) e copiat/pierdut | Mediu | token cu expirare (30 zile), revocabil dintr-un clic, hash la stocare, afișat o singură dată, „cod nou" invalidează vechiul |
| Contul copilului e partajat (parolă știută de mai mulți) | Mediu | recomandare în UI: „Parola e pentru copil; tu folosește Zona părintelui/codul"; posibilitatea schimbării parolei din zona părintelui (P1) |
| Date personale reale ale copilului în profil | Mare (conformitate) | păstrat: doar poreclă + avatar emoji; interdicții explicite în `LegalPages`; verificare la orice ecran nou |
| Expunerea în clasament | Mic-Mediu (deja mitigat) | pseudonime stabile (implementat); retragere prin ștergerea contului (existent); ⚠️ H10 de validat cu părinții |
| Pierderea progresului la schimbarea dispozitivului | Mediu | migrarea invitat→cont (P0, `EXPERIENTA-COPIL.md` §2.10) + sincronizarea `mr_record_round`/`mr_get_progress` |
| Accesul unui adult neautorizat prin „recuperare pe WhatsApp" | Mediu | fluxul de recuperare rămâne uman (verificare de către operator) — documentat ca proces, nu automatizat |

## 6. Criterii de succes măsurabile (relație)

| Criteriu | Țintă | Măsurare |
|---|---|---|
| Părintele accesează raportul fără parola copilului (după B) sau din 2 apăsări (A) | 5/5 părinți în test | test moderat |
| 0 modificări accidentale ale datelor copilului din modul părinte | 100 % (read-only verificat prin teste) | teste automate pe `ParentReportView` |
| Copilul înțelege că „Zona părintelui" nu e partea lui | ≥ 4/5 copii | observație |
| Asocierea (A) se face fără niciun pas de configurare tehnică | 0 pași noi de cont | revizie tehnică |

## 7. Ipoteze (relație) — toate ⚠️ [NEVALIDATE]

**Reiau din `STRATEGIE-PRODUS.md`:** H6 (contul unic administrat de adult e acceptabil), H10 (vizibilitatea în clasament e acceptabilă). **Noi:** H17 (poarta de adult e suficientă), H18 (părinții nu au nevoie de cont propriu separat — de confirmat în interviuri înainte de P2), H19 (familiile din audiența actuală au un singur copil pe platformă — dacă nu, urcă prioritatea opțiunii C), H20 (codul de vizualizare B e preferat partajării parolei — test de preferință în interviu).

**Actualizare (2026-12-21):** H18 a primit **decizia de produs** (proprietar): părintele doar *vede* ce a
făcut copilul — **fără cont separat pentru părinte** (mod vizualizare cu cod, `ParentCodeView` +
`ChildReportBody`, doar-citire). Acceptabilitatea rămâne de confirmat cu părinți reali (BL-3).

## 8. Checklist recuperare cont (operator) — BL-4

Procesul de recuperare („conturile se creează/deblochează la cerere, de regulă prin WhatsApp” —
`LegalPages.tsx`) are risc de acces neautorizat (§5). Pașii minimi de verificare umană:

1. **Identificarea contului:** cereți emailul contului și porecla copilului. NU comunicați parola veche.
2. **Dovada utilizării:** cereți un detaliu din activitatea recentă (un joc jucat recent, o zi de
   joc sau un scor aproximativ) — se verifică din raportul la care aveți acces, nu din poze.
3. **Canalul:** dacă cererea vine pe WhatsApp, confirmați cu un apel vocal scurt înainte de a
   schimba ceva. La orice dubiu — refuzați și cereți confirmare suplimentară.
4. **Remedierea:** setați o **parolă temporară** și comunicați-o prin același canal verificat;
   rugați explicit ca parola să fie schimbată apoi din **Zona Părintelui** („Schimbă parola
   copilului”).
5. **Registrul:** notați data, canalul și ce s-a schimbat (minim: email, dată, acțiune) —
   necesar pentru întrebările GDPR privind accesul la date.

Recomandarea echivalentă e afișată și în UI, la „Schimbă parola copilului”: *„Parola e pentru
copil; tu folosește Zona Părintelui. Dacă ați pierdut parola, recuperarea se face prin WhatsApp,
la operator.”*
