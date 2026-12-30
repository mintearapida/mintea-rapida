# P87 — Teste pentru starea aplicației (Vitest)

Fișier nou: `src/screens/__tests__/p87-stare-aplicatie.test.tsx` (4 teste, trec).

| Cerință | Test | Ce dovedește |
|---|---|---|
| Provocarea se schimbă în meniu (miezul nopții) | `la miezul nopții meniul trece la noua provocare` | ceas simulat 23:59:50 → 00:00:20; ziua și setul se schimbă |
| Provocarea se schimbă la revenirea în filă | `revenirea în filă după miezul nopții…` | eveniment `focus` după două zile |
| Runda începută păstrează setul inițial | `setul fixat… nu se schimbă…` | ziua fixată la start rămâne aceeași după trecerea zilei |
| Eliberarea resurselor | `după demontare…` | `focus` listener eliminat, `vi.getTimerCount() === 0` |

Utilizează ceas simulat (`vi.useFakeTimers`, `vi.setSystemTime`). Rularea: `npx vitest run src/screens/__tests__/p87-stare-aplicatie.test.tsx`.

## Limitare
- Testul pentru „runda începută” verifică **contractul** (ziua fixată + funcție pură), nu randarea `ChallengeView`. Un test de componentă complet cere mock-uri pentru întreaga aplicație; nu l-am adăugat. Comportamentul din componentă (`roundDay` fixat la `startDaily`) este verificat prin citirea codului.
- Testul de `useApp` (cerut în prompt) nu a fost extins: logica de miez de noapte din `useApp` este în `useDayKey`, deci acoperită de aceleași teste.
