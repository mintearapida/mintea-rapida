# P65 — Schimbarea limbii (Internationalization)

## Starea inițială (verificată în cod)
- Comutatorul e pe pagina principală (buton „RO” cu săgeată → „Română” / „Русский”) și în `LangToggle` (ecrane de autentificare, cursuri, șablon).
- `setLang()` (`src/lib/i18n.tsx`) setează `<html lang>`, salvează în `mr_lang` și notifică. Nu atinge progresul, recordurile sau preferințele.
- Layout-ul serverului are `<html lang="ro">` fix; clientul îl corectează la încărcare.

## Verificat în browser (Chromium, 390 px) — `audit-ui/p65-limba/p65.cjs`
- La pornire: `lang="ro"`.
- După „Русский”: `lang="ru"`, `mr_lang="ru"`, titlul de pe pagină în RU.
- Progresul, recordurile și preferințele (`mr_progress`, `mr_best`, `mr_prefs`) sunt identice înainte și după comutare.
- După reîncărcare: limba rămâne `ru` (preferința persistă), progresul e identic.
- Revenire la „Română”: `lang="ro"`.

## Defecte găsite și reparate
1. **Nume de joc în română pe ecranul RU** (`/progres`, „Citire rapidă”): `ProgressView.tsx` afișa `GAME_MAP[...]?.n` fără `tr()`. Reparat.
2. **Același defect în raportul pentru părinte și în alte locuri** (6 apeluri): `ChildReportBody.tsx` (numele jocului în graficele și lista de rezultate, numele nivelului), `PickView.tsx` (nivelul recomandat), `ProgressView.tsx` (sugestie). Toate învelite în `tr()`.
3. **Aria-label în rusă pe ecranul RO**: `LangToggle.tsx` avea „Переключить на русский” când interfața era în română. Un cititor de ecran în română anunța text rusesc. Acum: „Comută în limba rusă” în RO; „Переключить на румынский” în RU.

## Verificare de amestec (`audit-ui/p65-limba/amestec.cjs`)
- În modul RU, pe `/`, `/jocuri`, `/cursuri`, `/teste`, `/progres`, `/cont`: niciun text vizibil cu diacritice românești (după reparații). Înainte: 1 text („Citire rapidă”).
- Cazul de „amestec în aceeași întrebare” nu e acoperit de acest script. Jocul de citire rapidă afișează cuvinte românești și în versiunea RU; e o alegere de conținut (exercițiu de citire în română). De confirmat de produs.

## Neverificat
- Scriptul nu parcurge jocurile până la rezultat în RU (întrebările generate).
- `<html lang="ro">` din layout face ca serverul să trimită „ro” înainte de hidratare; un utilizator care a ales RU vede RO pentru o fracțiune de secundă la încărcare. Nu am schimbat asta.
- Titlul „Provocarea zilei” în RU devine „Задание дня”; terminologia se decide în P69.
- Nu s-a testat pe telefon real și nici cu cititor de ecran.

## Verificare finală (după rebuild, 2026-12-19)
- Serverul de pe :3400 servea un build vechi (înainte de P69): titlul RU apărea „Задание дня”. După `npm run build` și repornire: „Испытание дня”.
- `p65.cjs` pe build-ul curent: `lang` ro → ru → ro; `mr_lang` persistă după reîncărcare; progresul neschimbat.
- `amestec.cjs` pe build-ul curent: 0 rute cu text românesc cu diacritice în RU (`/`, `/jocuri`, `/cursuri`, `/teste`, `/progres`, `/cont`). Constatarea „Citire rapidă” din sesiunea anterioară nu mai apare; fixul e în `d1354bf`.
- Încă deschis: textul cuvintelor din jocul „Citire rapidă” rămâne în română și în RU (alegere de conținut, de confirmat de produs). Script de verificare: `locate.cjs`.

## Actualizare — decizie finală
- **Cuvintele din jocul „Citire rapidă” rămân în română, și în RU.** Jocul antrenează citirea rapidă în limba română. Traducerea cuvintelor ar schimba exercițiul. Interfața (instrucțiuni, butoane, scor) e în RU. Decizia e documentată aici, nu e o eroare ascunsă.
- Build reconstruit și verificat după fiecare schimbare (vezi P70 și P73).
