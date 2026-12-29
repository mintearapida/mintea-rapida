# P64 — Adaptarea textelor în rusă (Russian Localization)

**Stare: revizuire tehnică făcută. Nu este aprobare de vorbitor nativ.** Textele rămân marcate pentru un revizor nativ (lista de mai jos).

## Consecvența terminologiei (numărări în `src/lib/translations.ts`, valori RU)
| Concept | Termen RU | Apariții | Observație |
|---|---|---|---|
| rundă | раунд | 39 | consecvent |
| cerc (formă) | круг | 14 | corect: „круг” = cerc; nu se confundă cu runda |
| record | рекорд | 28 | consecvent |
| stea | звезда / звёзды | 17 | corectat: 3 forme „звезды” fără ё → „звёзды” |
| punct (scor) | очки | 27 | consecvent |
| antrenament | тренировка | 7 + 11 „тренир…” | consecvent |
| duel | дуэль | 16 | consecvent |

Forma „созвездие” (constelație) rămâne, este alt cuvânt.

## Modificări
- `src/lib/translations.ts`: „звезды” → „звёзды” în trei texte (ex. «Получи 3 звёзды без единой ошибки»).
- Nicio cheie nu a fost redenumită; traducerea RO rămâne cheia.

## De revizuit de un vorbitor nativ
1. `Тренировка окончена. Счёт не попадает в таблицу и не меняет рекорд.` — text nou (P60). Verificați „таблица” (tabel de clasament) și „Счёт” (scor).
2. `Раунд был сложнее. Можно попробовать снова в любое время.` — text nou (P61).
3. `Партия окончена. Реванш?` / `😔 Партия окончена` — text nou (P61).
4. `Ничего страшного. Попробуй снова, когда будешь готов.` — text nou (P61), ton prietenos.
5. `30 секунд — внимание решает всё!` — formularea „внимание решает всё” poate suna a presiune de viteză; de înlocuit cu o variantă mai blândă, dacă revizorul e de acord.
6. `Расчёт: T округляется до 2 знаков (минуты); K = правильные ответы ÷ 10.` — formula din explicația jocului „Calcul”; verificați claritatea pentru un copil.
7. `Стиль «Tactile Toybox»…` — text din galeria internă (`/sistem-vizual`), nu pentru copii; de trecut sau ignorat.

## Ce nu s-a verificat
- Contextul în care apar textele (instrucțiuni, indicii) nu a fost parcurs pe ecran în rusă. Verificarea e pe dicționar și pe terminologie.
- Nu există un glosar aprobat în rusă: P69 îl va crea.
- Formulările de politici (Termeni, Confidențialitate) n-au fost revizuite în rusă; sunt textele legale în română, cu traducere parțială.
