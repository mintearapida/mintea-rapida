# Glosar bilingv — termeni de bază (P69)

Regula: același concept are aceeași etichetă în navigare, în joc și în rezultat. Cheile de traducere rămân textul românesc (nu se redenumesc cheile persistente); se schimbă doar valoarea rusă, unde era inconsecventă.

| Concept | RO (etichetă) | RU (etichetă) | Notă |
|---|---|---|---|
| Rundă (o partidă dintr-un joc) | rundă / runda N | раунд | „круг” înseamnă doar cerc (joc „Cel mai mare cerc”), nu runda |
| Provocare zilnică | Provocarea zilei | **Испытание дня** (era «Задание дня») | „Испытание” e folosit și la „Пройти испытание”, „Начать испытание!” |
| Provocare cu punctaj dublu | Provocare · ×2 pct | **Испытание · ×2 очка** (era «Вызов») | „Вызов” rămâne doar pentru „provoacă un prieten” (mesaj de share) |
| Duel (joc online, față în față) | Duel / Duelul minții | Дуэль / **Дуэль ума** (era «Битва умов») | „Duelul minții” e numele jocului; „Duel” e forma scurtă |
| Record (cel mai bun scor la un nivel) | record / Record | рекорд | „Recordul tău la acest nivel” → «Твой рекорд на этом уровне» |
| Practică / antrenament (fără efect asupra recordului) | Antrenament / Antrenament rapid | Тренировка / Быстрая тренировка | Antrenamentul nu schimbă recordul (P60) |
| Stea (progres) | stea / stele | звезда / звёзды | „звезды” cu ё (P64) |
| Punct | punct / pct | очко / очки | |

## Unde se aplică
- **Navigare**: „Provocarea zilei” în meniul de sus și pe pagina principală; „Antrenament rapid” pe `/jocuri`.
- **Joc**: „Runda N / 8”, „Duel”, „Provocare · ×2 pct” în jocurile cu punctaj.
- **Rezultat**: „Rundă încheiată”, „Record nou!”, „Rezultatul duelului”, „Antrenament terminat …”.

## Verificare
- Căutare în `src/lib/translations.ts` după valorile RU: „Задание дня”, „Битва умов”, „Вызов · ×2” → 0 rămase.
- Testele din `src` (vezi raportul de final) pentru textele modificate.

## Neverificat
- Ecranele de rezultat pentru duel și provocare nu s-au parcurs în browser în rusă.
- Termenul „Испытание дня” nu a fost revizuit de un vorbitor nativ (P64).
