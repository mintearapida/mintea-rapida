# P70 — Revizie editorială finală (RO și RU)

Data: 2026-12-19 · Branch: `arena/f714f306-mintea-rapida` · Nimic nu e publicat.

## Ce s-a verificat
- Rute: `/`, `/jocuri`, `/cursuri`, `/teste`, `/progres`, `/cont`, `/termeni`, `/confidentialitate`, în RO și RU, 390 px (`revizie.cjs`, `raport-automat.json`).
- Subsol (footer) și pagini legale (`LegalPages`), cu capturi de control (`control.cjs`).
- Marcaje rămase (`{var}`, `undefined`, `NaN`, `TODO`, `lorem`, `placeholder`): găsite doar în paginile legale.
- Linkuri goale pe pagina principală: 0. Răspunsuri HTTP 200 pentru toate rutele verificate.

## Constatări

| # | Constatare | Unde | Captură de control | Stare |
|---|---|---|---|---|
| 1 | Emailul de contact e placeholder `[EMAIL DE CONTACT]` (11 apariții în Termeni, 4 în Confidențialitate) | `src/lib/legalInfo.ts` linia 17 | `control-ru-termeni.png`, `control-ru-confidentialitate.png` | Blocaj pentru publicare. Necesită adresa reală a operatorului. |
| 2 | Date ale operatorului lipsă: `[IDNO]`, `[ADRESA COMPLETĂ]`, denumirea firmei | `src/lib/legalInfo.ts` | aceleași capturi | Blocaj. Necesită datele juridice reale. Nu le-am inventat. |
| 3 | Titlurile și descrierile paginilor sunt statice, în română, și în modul RU | `src/lib/routeData.ts` (`fixed`, `metaFor`), `document.title` în `src/useApp.tsx` | `control-ru-termeni.png` (titlu în tab nu apare în captură, verificat din raport) | Neremediat. Necesită traducere RU a metadatelor, ținând cont de prerender. |
| 4 | Corpul paginilor legale are text românesc în modul RU (fragmente numeroase în `ru/termeni`, `ru/confidentialitate`) | `LegalPages.tsx`, multe apeluri `tr()` cu text lung | `control-ru-termeni.png` | Neremediat. Textul juridic RU necesită traducere și revizuire de un jurist. |
| 5 | Subsolul în RU este tradus („Условия и положения”, „Конфиденциальность”, „Сообщить о проблеме”) | `footer` | `control-ru-footer.png` | Fără problemă. |

## Ce nu am remediat și de ce
- Punctele 1–2 cer date reale ale operatorului. Nu le inventez.
- Punctele 3–4 cer traducere și, pentru text juridic, revizuire umană. Nu declar text juridic RU aprobat.
- Pentru pagina principală și paginile de joc, nu am găsit marcaje sau texte provizorii în RO sau RU.

## Limitări
- Verificarea automată a acoperit primele 15 fragmente cu diacritice per pagină RU. Lista completă de text românesc în legale nu a fost parcursă cuvânt cu cuvânt.
- Capturile de control sunt în `audit-ui/p70-revizie/` și pot fi citite cu `read_file`. Captura `control-ru-termeni.png` e cu înălțime mare și e greu de citit la scală redusă.
- Glosarul P69 (`audit-ui/p69-glosar/GLOSAR.md`) a fost folosit ca referință pentru termeni; nu am verificat fiecare ecran de rezultat de duel în RU.

## Actualizare — implementare finală
- **Corectare**: constatarea 4 de mai sus era greșită. Corpul paginilor legale în RU e deja tradus. Diacriticele găsite erau doar placeholderele din `legalInfo.ts` (ex. `[NUMELE TĂU COMPLET]`).
- **Implementat**: titlurile și descrierile paginilor în RU (`localizeMeta` în `src/lib/routeData.ts`, aplicat în `useApp.tsx`). Numele și descrierile celor 49 de jocuri vin din dicționarul RU (0 lipsuri). Un `MutationObserver` reaplică titlul dacă React 19 îl rescrie. Test: `src/lib/__tests__/p70-meta-ru.test.ts`. Verificare în browser: `audit-ui/p70-revizie/meta-ru.json` (RU pe 5 rute, fără erori în consolă).
- **Nerezolvat, imposibil fără date**: emailul și datele operatorului (`[EMAIL DE CONTACT]`, `[IDNO]`, `[ADRESA COMPLETĂ]`, denumirea). Trebuie completate în `src/lib/legalInfo.ts` de operator. Nu le-am inventat.
- **Nerezolvat, necesită jurist**: textul legal RU e o traducere automată de lucru, neverificată juridic.
- **Limitare SEO**: titlurile statice din prerender rămân în română. RU se aplică doar în browser, după încărcare.
