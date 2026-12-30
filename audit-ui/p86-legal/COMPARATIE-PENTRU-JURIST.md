# P86 — Pagini legale și consimțământ (Privacy Review)

**Skill:** `write-privacy-policy` (instalat, echivalent pentru `privacy-review`). **Aprobarea juridică rămâne explicit umană.** Acest document este o pregătire pentru jurist, nu un aviz juridic. Nu am modificat `LegalPages.tsx`.

## 1. Comparația paginilor legale cu inventarul de date (P81) și cu serviciile reale
| Subiect | Ce spun paginile (`LegalPages.tsx`) | Ce face aplicația (cod / producție) | Stare |
|---|---|---|---|
| Furnizor de bază date și autentificare | Supabase, „servere în UE” | Supabase, proiect `eu-central-1` (Frankfurt) | ✅ consistent |
| Găzduire aplicație | **nemenționată** | Vercel; funcțiile rulează în `iad1` (SUA) | ❌ lipsește; „servere în UE” nu este adevărat pentru funcțiile Vercel |
| Email săptămânal | **nemenționat** (la destinatari) | Resend primește adresa părintelui, **numele copilului**, statistici și ultimele 20 de jocuri (P81) | ❌ lipsește; date ale copilului către un terț |
| Plăți / abonamente | „Procesatorul de plăți”, „Abonamente” | **nu există cod de plată** în aplicație (doar text în pagini și în traduceri) | ⚠️ descrie un serviciu neimplementat. Nu se activează nimic, dar textul trebuie aliniat |
| WhatsApp (Meta) | destinatar, dacă contactezi prin WhatsApp | link de contact | ✅ |
| Analytics / publicitate | „nu folosim cookie-uri de publicitate sau urmărire” | nu există SDK de analytics în `src/` sau `package.json`. Proiectul Vercel are un ID de Web Analytics (neverificat dacă e activ) | ⚠️ de confirmat în dashboard Vercel |
| Cookie-uri / stocare locală | doar tehnice | `localStorage` (preferințe, progres invitat) | ✅ |
| Nume afișat în clasamente | „Consimțământul tău: afișarea numelui… în clasamente” | după P83 (migrarea pregătită, neaplicată), alții văd doar pseudonim | ⚠️ textul trebuie actualizat după aplicarea P83 |
| Vârsta copilului (14 ani) | „Conturile copiilor sub 14 ani se creează la cererea părintelui” | **Nu există înregistrare în aplicație** (doar `signInWithPassword`) și nu există verificare de vârstă. Conturile sunt create în afara aplicației | ❌ nu se poate verifica din cod; jurist + proprietar |
| Consimțământ parental | cerut pentru sub 14 ani | nu există un pas de consimțământ în aplicație | ❌ de definit |
| Email săptămânal opt-in | nu apare explicit ca „opțional” | `weekly_email_opt_in` are **default `false`** (verificat în producție) | ✅ serviciul opțional nu se activează fără acord |
| Ștergere și export | drepturi (acces, copie, ștergere, portabilitate) | ștergere: da (P85). Export structurat: **nu există** (doar tipărire) | ⚠️ portabilitatea nu este implementată |
| Păstrarea în backup | „ștergem sau anonimizăm” | backup-urile Supabase: termen neverificat (P85) | ⚠️ de adăugat ca excepție |

## 2. Decizii pentru jurist și proprietar (nu se rezolvă de agent)
1. **Vârsta**: confirmarea vârstei și modul în care părintele își dă acordul (înainte de crearea contului copilului). Aplicația nu are acest pas.
2. **Email către Resend**: se trimite numele copilului. Opțiuni: trimite doar prenumele/pseudonimul, sau include Resend în politică și în DPA.
3. **Servicii opționale**: emailul săptămânal rămâne oprit până la acordul părintelui (implementat: default `false`). Nu activa nimic înainte de avizul juridic.
4. **Plăți**: textul despre abonamente și procesatorul de plăți trebuie scos sau marcat „în pregătire” până există implementare.
5. **Transferuri în afara UE**: Vercel funcționează în SUA (`iad1`). Clauze contractuale standard sau decizie de a muta funcțiile în UE.
6. **Portabilitatea**: export structurat (JSON) sau acceptarea tipăririi ca mijloc de export.
7. **Date de identificare ale operatorului**: `src/lib/legalInfo.ts` are încă placeholder-e (`OPERATOR_NAME`, `OPERATOR_IDNO`, `OPERATOR_ADDRESS`, `CONTACT_EMAIL`). Paginile nu pot fi publicate cu ele.

## 3. Ce s-a verificat în cod
- `weekly_email_opt_in`: default `false` (producție, `information_schema`).
- Nu există SDK de analytics, nu există cod de plată, nu există înregistrare în aplicație.
- Placeholder-ele din `legalInfo.ts` sunt încă prezente (verificat în fișier).

## 4. Ce NU s-a făcut
- Nu s-au modificat textele legale. Orice modificare trece prin jurist.
- Nu s-a activat niciun serviciu opțional.
- Nu s-a verificat dashboard-ul Vercel (Web Analytics) și nici contractele cu furnizorii.
