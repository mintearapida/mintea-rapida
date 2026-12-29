# P73 — Rețeaua sau procesorul domină LCP-ul? (`orbit-aparitie-doar.cjs`)

Pagina `/`, mobil 390×844, o singură rulare pentru fiecare condiție (laborator, fără medie pe mai multe rulări).

| Condiție | Secțiunea `.orbit` în DOM | LCP |
|---|---|---|
| Fără throttling | 246 ms | 847 ms |
| Doar CPU 4x | 660 ms | 1543 ms |
| Doar rețea (Slow 4G, 1,6 Mbps, RTT 150 ms) | 3676 ms | 4327 ms |
| Slow 4G + CPU 4x (rulare anterioară) | 2845 ms | 3641 ms |

Concluzie: pe profilul lent, rețeaua e cauza principală. Cei ~345 KB de JavaScript inițial se descarcă în ~1,7 s la 1,6 Mbps, plus RTT-urile. Execuția contează, dar mai puțin.
