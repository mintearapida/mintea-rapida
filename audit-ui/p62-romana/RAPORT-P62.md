# P62 — Revizia limbii române

## Ce s-a găsit și s-a reparat
- **Plural greșit după 20**: `plural()` (`src/lib/i18n.tsx`) returna „zile” pentru 20, 101 etc. Corect în română: „20 de zile”, „101 de zile”. Am adăugat `roCountPrefix()` și `countWord()`.
- Apelurile care afișează un număr folosesc acum `countWord()`:
  - `src/components/ProgressView.tsx`: serie zilnică (≈ linia 248) și „teste finalizate” (≈ 429).
  - `src/screens/GamesHubView.tsx`: „N jocuri” (≈ 303).
  - `src/components/ChallengeView.tsx`: „N zile la rând” și „Record: N zile” (șablon, cu `roCountPrefix`).
- `src/lib/__tests__/p62-plural-ro.test.ts`: 1 → „zi”, 2 și 19 → „zile”, 20 și 101 → „de zile”; în rusă nu apare „de”. 3/3 trec.

## Verificat
- Scanare automată a celor 1398 de chei din `src/lib/translations.ts`: spațiu înainte de punctuație, spații duble, puncte duble, spații de la margini. Rezultatul e în mare parte fals pozitiv (linii continue din textele legale, fragmente concatenate). Singurul semnal real din această categorie e „7 + 5 = ?” — intenționat, e un exemplu de exercițiu.
- Scanare pentru cuvinte fără diacritice (inca, esti, incearca, raspuns…): nu am găsit erori. Cele care apar sunt forme corecte („timp”, „limba”, „Pagina”).
- Diacritice: nu există cediliă (ş, ţ) în cod sau în traduceri; se folosește virgula dedesubt (ș, ț).
- `npx tsc --noEmit` OK; `npx vitest run` — vezi rezultatul din mesajul de final.

## Neverificat / de revizuit
- Nu am citit toate șirurile un cuvânt cu cuvânt; am verificat categoriile automate și plural. Un corector uman ar trebui să treacă prin textele juridice (Termeni, Confidențialitate), unde sunt fraze lungi.
- „101 de zile”: regula generală cere „de” după 20; forma „101 zile” apare uneori în uz. Am ales regula generală; de confirmat cu un corector.
- Textele de accesibilitate (aria-label) sunt în aceeași tabelă de traduceri când trec prin `tr()`; cele scrise direct în JSX nu au fost extrase separat (P63 le acoperă).
