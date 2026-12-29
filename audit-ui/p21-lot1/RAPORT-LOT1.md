# Lot 1 — obiecte cu detalii fine (prototipuri, nefolosite în aplicație)

Piese: masina (🚗), autobuz (🚌), avion (✈), creion (✏), carioca (🖍). Originalele rămân în `public/pieces/` și nu au fost modificate.
Prototipuri: `prototip-L1-<nume>.png` (512 px RGBA, fundal eliminat prin mască de culoare, încadrare proporțională, fill 0.80).
Planșă: `planșă-lot1-P21.png` (ORIG și NOU, color și gri, 72 și 56 px, dark la 56 px).

## Verdict per piesă (vizual)
- **masina**: aproape fidelă, contur navy mai gros, culori păstrate. Acceptabilă ca prototip. Nu e încă aprobată.
- **autobuz**: față schimbată (grila nouă, detalii de față diferite). Identitatea nu e păstrată. Respinsă.
- **avion**: orientare și forma aripilor diferite de original. Identitatea nu e păstrată. Respins.
- **creion**: forma generală păstrată, gumă diferită. Parțial. Nu e aprobat.
- **carioca**: pattern-ul de pe corp s-a schimbat. Respinsă.

## Concluzie
Generatorul nu păstrează identitatea pentru 3 din 5 obiecte. Nu se înlocuiește nimic în aplicație. Pentru obiecte cu detalii fine, identitatea trebuie verificată pe fiecare piesă înainte de înlocuire, iar pentru unele s-ar putea să fie nevoie de desenare manuală sau de altă abordare.

## Runda 2 (masina, creion)
- Fișiere: `brut-masina-r2.png`, `prototip-L1-masina-r2.png`; `brut-creion-r2.png`, `prototip-L1-creion-r2.png`. Comparație rapidă: `cmp-r2.png` (ORIG, R1, R2 pentru fiecare).
- **Masina R2**: culorile panourilor, antena și fața sunt mai apropiate de original decât în R1. Orientarea și roata din față diferă ușor. Candidat, nu aprobat. Nu are încă planșă la 72/56 px.
- **Creionul R2**: guma, virola argintie și corpul sunt apropiate de original. Vârful de lemn este mai puțin detaliat. Candidat, nu aprobat. Nu are încă planșă la 72/56 px.
- Nu s-a înlocuit nimic în aplicație.
