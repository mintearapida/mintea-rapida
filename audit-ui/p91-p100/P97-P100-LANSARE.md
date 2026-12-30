# P97–P100 — Domeniu, decizia de lansare, publicarea controlată, primele 72 de ore

## P97 — Domeniul și distribuirea (Launch Operations)
**Stare: INCONSISTENT — necesită decizie. Nu s-au modificat DNS-ul sau setările.**
Criteriul „Un singur domeniu canonic” **nu este îndeplinit**. Domenii citate în cod și documente:
| Unde | Domeniu |
|---|---|
| `DEPLOY.md` (instrucțiuni DNS) | `mintea-rapida.com` (6 apariții) |
| `src/lib/routeData.ts` (`SITE_URL`, canonice, OG) | `https://mintea-rapida.vercel.app` |
| `src/lib/legalInfo.ts` (`SITE_URL`, contact) | `mintearapida.ro` |
| `src/lib/duel.ts` (fallback pentru linkuri de provocare) | `mintearapida.md` |
Consecință: canonicele, sitemap-ul și linkurile de provocare trimit spre domenii diferite. Linkurile vechi de provocare (`#/provocare/…`) depind de domeniul pe care îl deschide cel care le primește.
- **Verificat:** HTTPS și certificate pe `mintea-rapida.vercel.app`; `robots.txt` și `sitemap.xml` referă `mintea-rapida.vercel.app` (P79).
- **Neverificat:** dacă `mintea-rapida.com`, `mintearapida.ro` și `mintearapida.md` sunt cumpărate, în ce stare sunt și unde duc. Nu am acces la DNS.
- **Favicon:** prezența favicon-ului nu a fost verificată în această sesiune.
- **Linkuri de invitație:** structura e `#/provocare/<cod>` și `#/rezultat/<cod>`; funcționează pe orice domeniu care servește aplicația.
- **Modificările DNS** trebuie pregătite separat și aprobate. Nu au fost pregătite în acest pas, deoarece domeniul canonic nu este decis.

## P98 — Decizia de lansare (Release QA)
**Recomandare: AMÂNARE motivată.** Nu se recomandă lansarea publică acum.

| Domeniu | Dovadă | Stare | Blocant? |
|---|---|---|---|
| Browser (Chromium) | P88, flux joc gratuit | ✅ | nu |
| Browser (WebKit, Firefox) | — | ❌ neexecutat | **da** (criteriul P88 cere toate trei) |
| Accesibilitate | P55, P57 (rapoarte anterioare) | ⚠️ cititor de ecran, contrast neverificate pe dispozitiv | **da** |
| Performanță | P76 (laborator), P73 (LCP/CLS pe teren neverificat) | ⚠️ | nu |
| Confidențialitate | P81, P82 (aplicat), P83 (**neaplicat**), P86 (textele legale nedecise) | ❌ | **da** |
| Restaurare | P96 (nerepetat) | ❌ | **da** |
| Testare cu familii | P93 (pregătit) | ❌ fără sesiuni | **da** |
| Legal | `legalInfo.ts` cu placeholder-e | ❌ | **da** |
| Preview izolat | P92 blocat | ❌ | **da** |
| Domeniu canonic | P97 inconsistent | ❌ | **da** |
| CI | P90 | ✅ | nu |

**Blocanți (7):** WebKit/Firefox; cititor de ecran; migrarea P83 neaplicată; restaurare nerepetată; sesiuni cu familii; placeholder-e legale; preview neizolat; domeniu nedecis. (Preview-ul și domeniul sunt contate separat în tabel: 9 rânduri marcate „da”, cu suprapuneri.)
Criteriul „Fără blocante”: **nu este îndeplinit**. Criteriul „Cere acordul proprietarului înainte de merge sau deploy”: **îndeplinit** — nu s-a făcut niciun merge sau deploy.

## P99 — Publicarea controlată (Production Release)
**Stare: NEEXECUTAT, fără autorizare explicită.** Regula: „Execută doar cu autorizare explicită”.
Ce s-ar face (plan, nu executat):
1. Merge `arena/f714f306-mintea-rapida` → `main` (`gh pr merge <număr> --merge`), după acord.
2. Promovarea deployment-ului corespunzător commit-ului aprobat (nu rebuild), cu `commit id` notat.
3. Verificări: pagina de start, o rundă gratuită, autentificarea de test (cont sintetic), afișarea rezultatului.
4. Notează versiunea și ora, sau starea „în așteptare”.
5. La eșec critic: revenire la `dpl_DNJg…` (P96).
Versiune propusă spre aprobare: commit `ee93f22` (sau mai nou, dacă se mai adaugă). **Nu s-a notat nicio oră de publicare: nu a avut loc.**

## P100 — Primele 72 de ore (Post-launch Review)
**Stare: ÎN AȘTEPTARE. Nu s-au făcut verificări la 1, 24, 72 h**, pentru că nu a avut loc o publicare.
- Planul de verificări (când există o publicare): la 1 h — disponibilitate `/` și `/api/health`, erori în `ErrorBoundary`, timp până la prima rundă (măsurat manual, pe cont sintetic); la 24 h și 72 h — aceleași + numărul de salvări eșuate și clasamentul.
- **Incidente:** niciun incident înregistrat (nu există publicare). Format pentru viitor: stare, responsabil (placeholder: *de desemnat de proprietar*).
- **Comparație cu reperul inițial:** nu există date de producție noi; reperul (LCP/INP) este din laborator.
- **Următoarele trei îmbunătățiri propuse** (din datele existente, nu din măsurători de producție):
  1. Rezolvarea blocanților din P98 (WebKit/Firefox, migrarea P83, textele legale).
  2. Un proiect Supabase separat pentru preview, ca să nu mai scrie în producție (P92).
  3. Un domeniu canonic unic, cu redirecționări de la celelalte (P97).
- **Nu s-au inventat indicatori.**
