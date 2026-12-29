# P68 — Calitatea întrebărilor (Curriculum QA)

## Ce s-a verificat
| Set | Ce | Cantitate |
|---|---|---|
| Curs de matematică (`src/lib/courseMathContent.ts`, 24 de capitole) | exerciții de practică | 300 |
| Enunțuri aritmetice rezolvate automat (`a op b`, `? op b = c`, „Cât este 1/2 din N”, „A : D cu rest”) | soluție comparată cu opțiunea marcată corect | 101 |
| Generatoarele de întrebări (`src/lib/quizGenerators.tsx`, 24 de jocuri, niveluri 0–2) | eșantioane | 9 648 |

Test automat: `src/lib/__tests__/p68-curriculum-qa.test.ts`. Raport: `audit-ui/p68-curriculum/raport.json` (set, identificator, tip, detaliu).

## Constatări și reparații
1. **`fractii#2` — „Care fracție este mai mare?”**: enunțul nu spune care fracții se compară; opțiunile erau „1/3 / 1/2 / …”. Acum: „Care fracție este mai mare: 1/3 sau 1/2?” (RO și RU). Răspunsul corect (1/2) și indicele nu s-au schimbat.
2. **`fractii#43` — „O pizza … Ana a mâncat 2 părți. Ce fracție a mâncat?”**: opțiunile 2/3 și 4/6 aveau aceeași valoare (distractori echivalenți între ei). Am înlocuit 4/6 cu 3/6. Răspunsul corect 2/6 rămâne, la același indice.
3. **Verificarea numerică a fracțiilor** (regula „opțiuni echivalente”) a fost adăugată în test; înainte compara doar numere întregi.

## Verificat automat, fără probleme
- Opțiuni distincte, indice corect valid, în cele 300 de exerciții și în 9 648 de întrebări generate.
- Niciun enunț duplicat în curs.
- Împărțirile cu rest („3 rest 1”): câtul și restul corespund cu `A = c·D + r`, `r < D`, pentru enunțurile în formă „A : D”.

## Verificat manual (citire)
- Toate cele 223 de enunțuri cu „Care”, „Ce”, „Cât”, „Câte”, „Cum” (curs, RO). Constatările de mai sus sunt rezultatul acestei citiri. Nu au mai rămas ambiguități evidente în română.
- Nu s-a citit manual varianta rusă a fiecărui enunț și nici enunțurile fără cuvânt-întrebare („Scrie cu cifre: …”, „Completează: …”). Acestea pot conține ambiguități încă nedetectate.

## Limitări
- Enunțurile-problemă (cu context) nu se pot rezolva automat; verificarea lor e doar manuală, parțială.
- Generatoarele: verificarea acoperă distinctivitatea și indicele, nu corectitudinea răspunsului corect (aceasta depinde de fiecare generator). Pentru acestea recomand un test de corectitudine pe generator, nu s-a făcut aici.
- Toate testele din `src/lib` trec (341), `tsc` OK.
