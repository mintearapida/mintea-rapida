# P92–P96 — Previzualizare, testare cu familii, corecții, monitorizare, revenire

## P92 — Mediul de previzualizare (Vercel Deployment)
**Stare: BLOCAT, nu s-a creat preview.**
- Preview-urile Vercel folosesc **aceleași variabile** ca producția (`target: production, preview, development` pentru `NEXT_PUBLIC_SUPABASE_*`, verificat în `get_project`). Un preview scrie în **baza de producție**. Criteriul „Confirmă că nu scrie în producție” nu poate fi îndeplinit.
- Nu am creat un deployment de preview: ar fi o publicare cu acces la date reale.
- Ce trebuie: un proiect Supabase de test (sau variabile separate pentru preview) și decizie de proprietar. Vezi `audit-ui/p84-config/CONFIGURARE-MEDII.md`.
- Criteriul „Deschide URL-ul într-o sesiune nouă”: nerealizat.

## P93 — Testare cu familii (Usability Testing)
**Stare: PREGĂTIT, în așteptare de sesiuni reale.** Nu am sesiuni cu copii sau părinți.
Protocol (pentru sesiuni moderate cu acordul adulților responsabili):
- Consimțământ scris al părintelui; copilul participă cu acordul lui; se poate opri oricând.
- **Fără înregistrare implicită.** Notele sunt anonime (fără nume, fără fotografie).
- Sarcini neutre, fără a sugera traseul: „Alege un joc pe care vrei să-l încerci.” „Joacă o rundă.” „Spune-mi ce a apărut la final.”
- Se notează separat **ce s-a observat** (rezultatul real) de **ce prevede protocolul** (sarcina).
- Durată: până la 20 de minute. Se notează timpul până la prima rundă.

## P94 — Corecții după pilot (Issue Management)
**Stare: VALIDARE ÎN AȘTEPTARE** (fără sesiuni de pilot, conform criteriului).
Candidați pentru pilot, observați în propriile teste (nu în sesiuni cu utilizatori):
1. Overlay-ul „Cum se joacă” acoperă butonul de start până la „Am înțeles” (`calcul-rapid`, observat în P88 și în verificările anterioare).
2. Pe `/calcul-rapid` fără cont, meniul afișează „Record: 0” pentru toate nivelurile.
Nicio corecție nu a fost făcută fără dovadă de la pilot.

## P95 — Monitorizarea erorilor (Observability)
**Stare: PROIECTARE, nu s-a implementat un serviciu de alertare.**
- Nu există un serviciu de monitorizare configurat (nu există SDK de erori în `src/`).
- Semnale tehnice existente: `/api/health` (500 dacă lipsesc variabilele, 200 altfel); `ErrorBoundary` loghează în consola browserului (fără date personale); coada offline `mr_offline_queue` (stare locală).
- Propunere: alertă pe `/api/health` ≠ 200 (indisponibilitate); contor agregat pentru `ErrorBoundary` și pentru salvări eșuate (`sendOrQueue` cu eșec) fără răspunsuri ale copiilor.
- **Nu s-a simulat un incident în preview** (P92 blocat). Criteriul de alertă primită: nerealizat.

## P96 — Planul de revenire (Reliability Engineering)
**Stare: DOCUMENTAT, neexecutat.**
- Versiunea stabilă de producție: deployment `dpl_DNJgaNyphLL9owM1pmuG2x55m1uz` (commit `ec5e8d3`, `main`), promovat.
- **Compatibilitate cu baza:** analiză din cod: clientul vechi (`ec5e8d3`) citește doar profilul propriu (`profiles`), folosește RPC pentru clasamente și nu citește `scores` direct (verificat prin căutare în `src/`). Deci rămâne compatibil cu migrarea P82. Pentru P83: clientul vechi ar afișa numele „#3” ca text; nu se rupe, dar nu este frumos.
- Pași de revenire: promovarea deployment-ului stabil din Vercel (fără rebuild). Nu s-a repetat în mediu izolat (nu există, vezi P92).
- **Timp de recuperare: nemăsurat** (nu s-a executat procedura).
- **Progres sintetic păstrat: nu s-a demonstrat** (nu există mediu izolat). Analiza de mai sus este teoretică.
