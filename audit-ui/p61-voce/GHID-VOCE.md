# Vocea Mintea Rapidă — ghid de exprimare (P61)

**Ton:** cald, direct, scurt. Vorbim la persoana a doua, cu „tu”. Nu ținem lecții și nu dăm note.

**Reguli**
1. O singură acțiune pe instrucțiune („Atinge răspunsul corect”, nu „Atinge răspunsul corect și apoi continuă”).
2. Niciun mesaj nu judecă inteligența sau talentul („ești deștept”, „nu ești bun”, „devii tot mai rapid”).
3. Eșecul se descrie ca rezultat al rundei, nu al copilului („Runda a fost mai grea”, nu „Ai pierdut”).
4. Nu punem presiune de viteză: fără „încă puțin și”, fără „grăbește-te”, fără comparații cu alții.
5. Nicio promisiune care nu poate fi ținută („vei reuși”).
6. Fără jargon tehnic (sesiune, token, cache) în mesajele pentru copil. Pentru părinți, termenii sunt explicați.
7. Emoji doar acolo unde este deja în interfață; nu se adaugă în instrucțiuni.

## Zece mesaje: înainte și după

| # | Înainte (RO) | După (RO) | Motiv |
|---|---|---|---|
| 1 | Rundă grea — mai încearcă! 🌈 | Runda a fost mai grea. Poți încerca din nou oricând. 🌈 | Fără îndemn de presiune; eșecul e al rundei |
| 2 | Aproape! Încă puțin și bați recordul! 💪 | Aproape! O rundă în plus și poate iese mai bine. 💪 | Nu punem presiune pe record |
| 3 | Bine jucat! Cu exercițiu devii tot mai rapid! ⭐ | Bine jucat! Cu exercițiu îți iese tot mai ușor. ⭐ | Ușurința, nu viteza |
| 4 | Uimitor! Devii tot mai rapid! 🚀 | Super! Ai făcut progrese constante. 🚀 | Viteza nu e criteriul |
| 5 | Ai pierdut de data asta. Revanșă? | Partida s-a încheiat. Vrei revanșă? | „Ai pierdut” pune eșecul pe copil |
| 6 | 😔 Ai pierdut | 😔 Partida s-a încheiat | Același motiv |
| 7 | Rezultat salvat. Încearcă din nou pentru stele. | Rezultatul e salvat. Poți încerca din nou pentru stele. | O singură acțiune, fără „pentru” ambiguu |
| 8 | Nu-i nimic! Încearcă din nou — vei reuși! 🤗 | Nu-i nimic. Încearcă din nou, când ești gata. 🤗 | Fără promisiune („vei reuși”) |
| 9 | Nicio problemă, prima încercare e de încălzire. Mai încearcă! 🌈 | Nicio problemă, prima încercare e de încălzire. Poți încerca din nou. 🌈 | „Mai încearcă!” e ordin; înlocuit cu opțiune |
| 10 | Răspuns greșit. Încearcă din nou. (poarta pentru părinți) | **nemodificat** | Testul `parentReport` cere textul. Schimbarea a fost anulată, nu e necesară pentru ton |

## Verificare
- Textele noi există în RO (cod) și RU (`src/lib/translations.ts`). Traducerea rusă e o formulare de lucru: **necesită revizie de un vorbitor nativ** (P64).
- Cele 9 texte apar în `src/useApp.tsx` (rezultat după rundă) și în `src/components/BoardGames.tsx`, `src/components/ChallengeView.tsx`, `src/components/ProgressView.tsx`, `src/components/CourseMath.tsx`.
- Teste: `npx tsc --noEmit` OK; `npx vitest run` 551 teste, 78 fișiere trec (după revenirea la textul porții).
- **Neverificat**: mesajele apar în toate situațiile în browser (nu am jucat fiecare joc până la rezultat).
