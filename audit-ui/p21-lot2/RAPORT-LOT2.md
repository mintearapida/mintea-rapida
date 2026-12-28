# Lot 2 — piese cu animale, obiecte și elemente de sezon (prototipuri)

Stare: 20 din 112 generate. Nu sunt integrate în aplicație. Originalele rămân în `public/pieces/`.
Fișiere: `prototip-L2-<nume>.png` (512 px RGBA, fundal eliminat prin mască), referințe `ref-<nume>.webp`.
Planșă: `planșă-lot2-b1-P21.png` (ORIG 56, NOU 56, NOU 72, NOU 56 gri, NOU 56 dark), 20 de piese.
Lista completă: `lista.txt`.

## Observații din planșă (candidați, nu aprobați)
- Identitatea de bază (figură, expresie, culori principale) pare păstrată pentru majoritatea.
- Abateri vizibile, de verificat:
  - **balon**: mai mic, fără panglica originală completă.
  - **flori**: mai puține flori.
  - **vulpe**: portocaliu mai saturat.
  - **urs**: alb-albastru în loc de alb.
  - **pisica**, **unicorn**, **broasca-testoasa**: pattern și nuanțe ușor diferite.
- Gri și dark: lizibile.

## Lotul 2, partea b2 (10 piese, prototipuri)
- Generate: tigru, lup, rata, gaina, porc, oaie, elefant, maimuta, albina, cal. Planșă: `planșă-lot2-b2-P21.png`.
- Stare: 30 din 112 generate în total. Vaca nu a fost generată (limita de tură). Rămân 82 de piese (includ vaca).
- Observații (candidați, nu aprobați):
  - **rata** și **maimuta**: poziția s-a schimbat (maimuța fluturând, rața în alt unghi).
  - **albina**: forma aripilor și capul diferă ușor.
  - **tigru, lup, gaina, porc, oaie, elefant, cal**: identitatea pare păstrată.
  - Gri și dark: lizibile.

## Lotul 2, partea b3 (10 piese, prototipuri, generate; neverificate vizual)
- vaca, stea-lucitoare, buburuza, acadea, fluture, minge-rosie, minge-albastra, minge-verde, minge-galbena, minge-violet.
- Stare: 40 din 112 generate. Rămân 72 de piese (minge-portocalie și restul).
- Prototipurile sunt în `prototip-L2-<nume>.png`. Planșa de verificare pentru acest lot nu este făcută încă.

## Lotul 2, partea b4 (10 piese) și planșa b3+b4
- b4 generate: minge-portocalie, triunghi, inghetata, ciocolata, biscuite, carte-deschisa, ursulet, pahar-bautura, minge-fotbal, sapca.
- Planșă de verificare pentru b3 și b4: `planșă-lot2-b3-b4-P21.png` (20 piese: ORIG 56, NOU 56, NOU 72, NOU 56 gri, NOU 56 dark).
- Observații (candidați, nu aprobați): acadea are altă formă a spiralei; pahar-bautura are altă paletă; stea-lucitoare e mai deschisă; restul păstrează identitatea de bază.
- Stare: 50 din 112 generate. Lista rămasă: `ramase.txt` (62 de piese).

## Lotul 2, partea b5 (10 piese, prototipuri, neverificate vizual)
- banana, suc, puzzle, zmeu, zar, yoyo, papusa-ruseasca, scaun, pat, usa.
- Stare: 60 din 112 generate. Lista rămasă: `ramase.txt`. Planșa de verificare pentru b5 nu este făcută încă.

## Lotul 2, partea b6 (10 piese, prototipuri, neverificate vizual)
- bec, matura, cos, chitara, tobe, pian, trompeta, vioara, microfon, telefon.
- Stare: 70 din 112 generate. Lista rămasă: `ramase.txt`. Planșa de verificare pentru b5 și b6 nu este făcută încă.

## Lotul 2, partea b7 (10 piese, prototipuri, neverificate vizual)
- ceas-de-mana, umbrela, palarie, branza, lapte, piine, cheie, struguri, capsuni, cirese.
- Stare: 80 din 112 generate. Lista rămasă: `ramase.txt`. Planșele de verificare pentru b5–b7 nu sunt făcute încă.

## Lotul 2, partea b8 (10 piese, prototipuri, neverificate vizual)
- piersica, ananas, pepene, lamiie, portocala, ciuperca, morcov, porumb, broccoli, castravete.
- Notă: prima încercare pentru lamiie a eșuat din cauza numelui de referință (typo în lista de piese); a fost refăcută cu referința corectă.
- Stare: 90 din 112 generate. Lista rămasă: `ramase.txt`. Planșele de verificare pentru b5–b8 nu sunt făcute încă.

## Lotul 2, partea b9 (10 piese, prototipuri, neverificate vizual)
- ceapa, cartof, tren, vapor, elicopter, trotineta, rac, delfin, balena, rechin.
- Stare: 100 din 112 generate. Lista rămasă: `ramase.txt` (12 piese: minge-baschet... luna). Planșele de verificare pentru b5–b9 nu sunt făcute încă.

## Lotul 2, partea b10 (10 piese, prototipuri, neverificate vizual)
- minge-baschet, minge-tenis, minge-volei, minge-fotbal-american, bila-biliard, mos-craciun, clopotei, fulg-de-zapada, casa, soare.
- Stare: 110 din 112 generate. Rămân: copac, luna (`ramase.txt`).

## Stare finală a lotului 2 (generare)
- Toate cele 112 piese au prototip: `prototip-L2-<nume>.png` (512 px RGBA). Verificare automată: fiecare fișier există.
- Planșe de verificare ORIG/NOU, 20 de piese pe pagină: `planșă-lot2-pagina-1.png` … `planșă-lot2-pagina-6.png`.
- Revizuit vizual: pagina 1 (catel…urs). Restul paginilor (2–6) nu au fost revizuite individual până la capăt. Trebuie revizuite înainte de orice integrare.
- Nimic nu este integrat în `src/` sau `public/p21/`. Nimic nu este aprobat.
