# Direcția artistică P21 — Sticker kawaii evoluat (reguli v1)

**Stare:** direcție conceptuală aprobată (A, evoluată). **Nu** înlocuiește nicio imagine, **nu** modifică aplicația, **nu** este publicată. Parametrii marcați „de verificat” sunt propuneri, nu valori confirmate pe materialul final.

**Baza:** `RAPORT-P21.md` (audit și cele trei direcții), planșa `audit-ui/p21-direction-artistica/planșă-prototip-v1-P21.png`, prototipul `prototip-v1-sticker-evoluat.png`.

---

## 1. Ce spun măsurătorile seriei existente

Măsurate pe `public/toy0–24.webp` (400 px, metrici proprii, reproductibile):

| Metrică | Valoare măsurată | Ce înseamnă pentru reguli |
|---|---|---|
| Culoarea conturului (mediana pixelilor întunecați) | `#1a2f5f` (interval `#13275b`–`#272f57`) | navy unic, aceeași nuanță în toată seria |
| Arie conturului din cadru | 3.9–9.8%, median ~5.5% | grosimea conturului e o parte constantă din cadru |
| Dimensiunea obiectului (bounding box) | 74–77% din latură | compoziția „~70%” din raportul P21 e confirmată |
| Contrast conturului față de fundal | 9.2–9.8:1 | conturul e clar lizibil, peste pragul de 3:1 |
| Fundal | pastel deschis, ex. `#eae1f9`, `#feeeab`, `#c2f3dc` | fundaluri luminoase, saturație mică |

**Prototipul v1 față de serie:** bounding box identic (77%), contrast identic (8.3:1), dar **conturul are doar 2.1%** din cadru — jumătate din seria actuală. Asta explică pierderea de lizibilitate la 56 px în gri. Regula 3 de mai jos fixează acest lucru.

---

## 2. Cele 10 reguli vizuale

### R1 — Compoziție
- Un singur subiect centrat; silueta (bounding box) ocupă **74–77%** din latura pătratului (măsurat pe seria actuală).
- Maxim 2 obiecte într-o imagine, dintre care unul e principal (ex.: racheta + o stea-accent).
- Fără text, litere sau cifre în imagine.

### R2 — Format
- **Sursă:** 2048 px, PNG, păstrată în `gen/` sau în sursa editabilă (vezi R10).
- **Livrare pentru carduri și huburi („tile”):** WebP 1254 px, **opac**, cu fundal pastel plin — ca `toy*.webp`.
- **Livrare pentru piese, jocuri, insigne („sticker”):** WebP cu alfă, 512 px. **Decizie necesară** (vezi §4): familia sticker există deja, dar nu e unificată cu seria tile.

### R3 — Contur (regula centrală de lizibilitate)
- Culoare: navy `#1a2f5f`. Nu se folosește negru pur.
- Grosime: conturul ocupă **cel puțin ~5% din cadru** (ca seria actuală: 3.9–9.8%, median ~5.5%). Prototipul v1 (2.1%) **nu trece**.
- Un singur contur exterior continuu. Linii interioare doar pentru o singură separare majoră (ex.: marginea hublou-ului).
- Colțuri rotunjite, fără vârfuri ascuțite.

### R4 — Volum și lumină
- **Lumina vine din stânga sus**, aceeași pentru toate imaginile seriei.
- Trei valori per material: **lumină** (o singură pată de highlight, alb-crem), **mediu** (culoarea de bază), **umbră** (aceeași nuanță, cu ~20–30% mai întunecată, cu tentă din fundal — nu negru).
- Umbra de contact: moale, în nuanța fundalului închis, sub obiect. Fără umbră neagră.
- **Fără lucios de plastic** și fără gradient 3D pronunțat: umbrirea rămâne mată (regula din `DESIGN-REVIEW-IDENTITATE.md` §9).

### R5 — Expresivitate și personalitate
- Fețe pe obiectele cu caracter: **1 sau 2 per imagine**, nu mai mult.
- Ochi: puncte mari cu **două highlight-uri albe** (dau viață, fără a deveni „emoji”). Obraji roz mici.
- Gură: trei variante fixe — zâmbet mic, zâmbet deschis, surpriză. Nu alte forme.
- Personalitatea vine din **postură** (înclinare 0–10°, gest, mișcare), nu din detalii suplimentare.

### R6 — Culoare
- Navy pentru contur; pastel deschis pentru fundal (luminozitate ridicată); **accente saturate** pe obiect: mentă, lila, galben soare, coral, piersică — în cele două-trei nuanțe ale seriei.
- Maxim 4 culori dominante pe imagine, plus navy și highlight-ul alb-crem.
- Contrast obiect–fundal: **≥ 3:1** pentru zona obiectului (verificat cu formula WCAG). De verificat pe fiecare imagine nouă.

### R7 — Mișcare și strălucire
- O singură „mișcare” per imagine: înclinare, flacără, o scânteie sau o linie de mișcare.
- Strălucirea se limitează la flacără și stele, în paleta imaginii. **Fără halo difuz** pe fundal (prototipul v1 are un halo gălben — nu trece).
- Scânteile: 3–5 maxim, mici, galbene, de forma unei stele cu 4 colțuri.

### R8 — Lizibilitate la dimensiuni mici
- **Test obligatoriu înainte de predare:** imaginea la 72 px (card de telefon) și la 56 px (buton), **colorat și în gri**.
- Criteriul: silueta și subiectul se recunosc în gri la 56 px. Prototipul v1 trece parțial (forma se recunoaște, conturul subțire pierde din claritate).
- Detaliile sub 1/40 din latură se elimină pentru ilustrațiile destinate cardurilor.

### R9 — Interzis
- Aspect de emoji sau pictogramă plată: contur subțire uniform, fără volum, fără umbră.
- Stil 3D lucios, plastic, „clay” sau fotorealist.
- Fundal „pătrat lipit” sau chenar alb din sticker în tile-uri (dar chenarul alb e permis pe sticker, dacă e definit în R2).
- Text sau litere în imagine.
- Personaje fără față când au rol de personaj (obiectele-decor pot fi fără față).
- Ilustrații generice: obiect izolat fără detalii proprii sau fără personalitate.

### R10 — Coerență între colecții
- **Aceleași reguli** R1–R9 pentru toate colecțiile: tile (`toy`), piese, jocuri, insigne, cursuri, misiuni, niveluri.
- Ce poate varia: formatul de livrare (R2), fundalul (tile vs. sticker) și scara obiectului. Nu variază: navy, lumina, nivelul de volum, expresivitatea, paleta de bază.
- Fiecare ilustrație nouă are intrare în registrul de proveniență (`RAPORT-P21.md` §6.3) și sursă editabilă în repo.

---

## 3. Lista de verificare pentru o ilustrație nouă (înainte de predare)

- [ ] Silueta: 74–77% din latură (bounding box).
- [ ] Contur navy `#1a2f5f`, arie ≥ ~5% din cadru, un singur contur exterior.
- [ ] Lumină din stânga sus; trei valori; umbră de contact în nuanța fundalului.
- [ ] 1–2 fețe, ochi cu două highlight-uri, gură din cele 3 variante.
- [ ] ≤ 4 culori dominante + navy + highlight.
- [ ] Contrast obiect–fundal ≥ 3:1.
- [ ] Maxim o mișcare; strălucire doar pe flacără/stele; fără halo.
- [ ] Test 72 px colorat, 56 px colorat, 56 px gri: recunoscut.
- [ ] Fără text, fără emoji-look, fără 3D lucios.
- [ ] Intrare în registrul de proveniență și sursă editabilă.

---

## 4. Decizii care îmi trebuie (nu le-am luat singur)

1. **Format de livrare:** tile opac pentru carduri/huburi și sticker cu alfă pentru piese/jocuri — rămân două familii sau le unificăm?
2. **Grosimea conturului:** aprobi pragul de ~5% din cadru (R3), care e cerința care exclude prototipul v1 așa cum e?
3. **Strălucirea:** aprobi limitarea R7 (fără halo), sau vrei o variantă cu halo mai mic?
4. **Racheta hero (`orbit.jpg`)**: intră în seria nouă sau rămâne separată? (etapă separată, cu aprobare)
5. **Prototipul:** rafinăm v1 după regulile R3 și R7 și generăm o a doua variantă pentru comparație?

---

## 5. Ce urmează (fără implementare)

- Rafinare prototip: v2 după R3 (contur ≥ 5%) și R7 (fără halo) — doar ca fișier în `audit-ui/`.
- Test de lizibilitate: planșă 72/56 px colorat și gri pentru v2 și pentru referința actuală.
- Abia după aprobarea ta a direcției finale: o etapă separată pentru eventuala înlocuire, cu registru și teste.

**Nicio imagine din `public/` nu se modifică în această etapă.**

---

## 6. Decizii aprobate (înregistrate)

1. **Două formate, aceeași identitate:** tile opac pentru carduri; sticker cu transparență pentru piese și elemente de joc. Aceleași reguli R1–R10.
2. **Contur:** navy `#1a2f5f`; ~5% din cadru ca prag orientativ. Prioritatea: lizibilitatea la dimensiuni mici și coerența cu seria. Procentul nu se urmărește mecanic dacă afectează forma.
3. **Fără halo.** Highlight-uri discrete și precise sunt acceptate; volumul se obține prin umbre și diferențe de ton, nu prin efecte lucioase sau strălucire difuză.
4. **`public/orbit.jpg` rămâne separat** ca ilustrație hero; nu se modifică și nu se adaptează în această etapă.
5. **Prototipul v2** aprobat exclusiv pentru comparație vizuală (fișier în `audit-ui/`).

**Stare:** nicio implementare în aplicație, nicio înlocuire de imagini, nicio publicare. Așteaptă aprobare separată.

---

## 7. Lecții din testul de transferabilitate (T1–T3)

Testul a aplicat direcția v5-B pe trei colecții: caracatița (T1, personaj cu anexe), bicicleta (T2, obiect cu detalii fine) și zarurile (T3, element geometric de joc). Toate trei sunt stickere transparente în aplicație (`pieces/`, `games/`), deci formatul tile nu a fost testat.

### 7.1 Reguli comune (toate categoriile)
- Contur navy `#1a2f5f`, grosime uniformă, îngroșat până la lizibilitate la 56 px. Toate versiunile finale au conturul navy vizibil.
- Volum prin umbrire mată: lumina din stânga sus, ton mai închis pe partea dreaptă. Fără gloss, reflexii sau halo.
- Fundal de test `#dac9fc` pentru planșe. Stickerele exportate au alfa 0 pe fundal.
- Scalare proporțională, fără înălțime fixă: fiecare obiect are margini de cel puțin 0.10 pe laterale și 0.15 sus și jos.
- Fără text, fără aspect de emoji, fără 3D lucios.
- Expresie: orice personaj sau obiect cu față păstrează fața din referință. Dacă fața nu se citește la 56 px, se mărește moderat, fără să se schimbe proporțiile obiectului.
- Culorile originalului se păstrează. Schimbările de culoare cer justificare și aprobare separată.

### 7.2 Personaje cu anexe (specific)
- Anexele (tentacule, membre) trebuie îngroșate cât să rămână distincte la 56 px.
- Numărul de anexe rămâne cel original (ex.: opt tentacule la caracatiță).
- Fața rămâne lizibilă, cu ochi cu două highlight-uri.

### 7.3 Obiecte cu detalii fine (specific)
- Fața, dacă există, se mărește moderat pentru a fi percepută la 56 px. Nu se schimbă proporțiile obiectului.
- Spițele, cablurile și detaliile subțiri se simplifică doar cât să rămână lizibile.
- Florile, accesoriile și paleta originală se păstrează.

### 7.4 Elemente geometrice de joc (specific)
- Punctele, cifrele și simbolurile trebuie să rămână numărabile la 56 px, inclusiv în gri.
- Numărul și poziția logică a punctelor nu se modifică. Mărirea lor se face fără să se atingă numărul.
- Contururile se îngroașă pentru coerență cu v5-B.

### 7.5 Ce nu este regulă generală
- Lipsa unei fețe la obiecte nu este permisă ca regulă generală. Pentru obiecte fără personaj, personalitatea vine din forme rotunjite.
- Regulile 7.2–7.4 sunt excepții pe categorie. Nu se extind la alte categorii fără test.

### 7.6 Ce nu s-a verificat
- Numărul exact de puncte pe zaruri nu s-a confirmat mecanic. Verificarea trebuie făcută manual la mărime completă.
- Formatul tile nu a fost testat.
- Testul nu a acoperit ilustrații cu text sau cu elemente foarte mici.

---

## 8. Stare P21 (actualizată)

### 8.1 Decizii
- **T1 (caracatiță):** acceptat ca prototip. Neregenerat, nemodificat.
- **T2r2 (bicicletă):** acceptat ca direcție artistică. Limitare documentată: fața de pe coș este clară la dimensiuni mari și mai puțin vizibilă la 56 px. Proporțiile nu se modifică pentru a mări fața.
- **T3r2 (zaruri):** în așteptarea verificării punctelor. Nu este acceptat.
- **Format tile:** netestat.
- **Ilustrații cu text și detalii foarte mici:** netestate.

**P21 nu este declarat complet.** Rămâne deschis până la verificarea zarurilor și la decizia pentru soluțiile de lizibilitate.

### 8.2 Verificarea punctelor (T3r2 față de referință)
Verificare vizuală pe crop-uri la rezoluție completă (referința 256 px, prototipul 1024 px). Nu s-a folosit detecție automată, fiindcă reflexele și marginile albe se unesc cu punctele și dau rezultate nesigure.

| Zar | Față | Referință | T3r2 | Poziție și orientare | Stare |
|---|---|---|---|---|---|
| Mov | Sus | 5 | 5 | Cvincunx, identic | Verificat |
| Mov | Stânga | 3 | 3 | Diagonală, identică | Verificat |
| Mov | Față cu ochi | 0 | 0 | — | Verificat |
| Mov | Dreapta, spate sau jos | nu se vede | nu se vede | — | **Neverificat** |
| Galben | Sus | 5 | 5 | Cvincunx, identic | Verificat |
| Galben | Dreapta | 5 | 5 | Cvincunx, identic | Verificat |
| Galben | Față cu ochi | 0 | 0 | — | Verificat |
| Galben | Stânga sau jos | nu se vede | nu se vede | — | **Neverificat** |

Concluzie pentru fețele vizibile: numărul și poziția punctelor sunt identice cu referința. Fețele nevizibile în referință și în prototip nu pot fi confirmate.

### 8.3 Lizibilitate la 56 px (fundalul real al cardului)
- Fundal light: `--card` `#fdfeff`.
- Fundal dark: `--card` `#1e2130` (în `html.dark`).
- Planșă: `audit-ui/p21-transfer/planșă-lizibilitate-zaruri-P21.png`.

Rezultat: la 56 px, colorat, zarurile se recunosc. Punctele nu pot fi numărate fiabil, nici pe light, nici pe dark. În gri, lizibilitatea scade și mai mult. La 72 px, forma se recunoaște, iar numărarea rămâne dificilă.

### 8.4 Soluții propuse (nu sunt implementate, doar pentru comparație)
1. **Puncte mai mari, cu același număr și aceeași poziție.** Mărire cu ~25% a punctelor albe, fără să se atingă fețele sau conturul. Riscul: punctele se apropie de contur.
2. **Inel navy subțire în jurul fiecărui punct.** Contrastul punctului față de fața colorată crește. Riscul: la 56 px, inelul poate face punctele să pară mai mici sau să se unească.

Aceste soluții nu au fost generate. Dacă le aprobați, se fac ca variante de comparație, cu verificarea punctelor după aceleași reguli.

### 8.5 Ce rămâne deschis
- Verificarea fețelor nevizibile (dreapta, spate, jos) ale ambelor zaruri.
- Alegerea uneia dintre soluțiile 8.4, sau acceptarea limitării la 56 px.
- Formatul tile și ilustrațiile cu text sau detalii foarte mici, netestate.

---

## 9. Test controlat S1 (zaruri, puncte mărite)

**Stare:** test efectuat, nicio decizie de acceptare. T3r2 și S1 nu sunt acceptate. Decizia rămâne la utilizator.

### 9.1 Fișiere
- S1 (sticker, alfa): `audit-ui/p21-transfer/prototip-S1-zaruri-puncte-marite.png`
- S1 brut: `prototip-S1-zaruri-puncte-marite-brut.png`
- Planșă: `planșă-S1-zaruri-P21.png` (72 px și 56 px, light, gri, dark)
- T1, T2r2 și T3r2 nu au fost modificate.

### 9.2 Rezultate
- **Mărirea punctelor:** NU s-a atins ținta de ~25%. Măsurare: suprafața pixelilor albi a crescut cu 0.3% față de T3r2, adică diametrul ~+0.1%. Generatorul nu a mărit punctele în mod măsurabil.
- **Numărul și poziția punctelor:** confirmate vizual pe fiecare față vizibilă. Zar mov: sus 5, stânga 3, față cu ochi 0. Zar galben: sus 5, dreapta 5, față cu ochi 0. Fețele neapărut în referință (dreapta/spate/jos ale mov-ului, stânga/jos ale galbenului) rămân neverificate.
- **Contur:** punctele nu ating conturul zarului, nu se unesc între ele. Contur navy păstrat, fără inele adăugate.
- **Lizibilitate la 56 px:** practic identică cu T3r2. Punctele nu se numără fiabil nici pe light, nici pe dark, nici în gri.
- **Transparență și canvas:** colțurile sunt transparente, canvasul 512 px, margini 0.10 pe laterale, 0.15 sus și jos.

### 9.3 Concluzie
S1 nu îndeplinește criteriul de acceptare, pentru că nu e mai mare și nu e mai lizibilă la 56 px. Pentru ca testul să fie valid, mărirea trebuie făcută controlat (de exemplu, programatic pe pixelii punctelor, cu verificare pe fiecare pată), nu prin regenerare. Soluția 2 (inel navy) nu a fost testată.

---

## 10. Test S1.1 (zaruri, miez alb mărit programatic)

**Stare:** test efectuat, nicio decizie de acceptare. T3r2, S1 și S1.1 nu sunt acceptate. Decizia rămâne la utilizator.

### 10.1 Metoda
- Pornire de la T3r2, nu de la S1. Nicio regenerare.
- Izolare a fiecărui punct prin componentă conexă albă (≥215 pe toate canalele, arie ≥1000 px). Au fost găsite exact 18 puncte, cu fill ~1.00, adică elipse pure. Cele patru componente mici (~150 px) sunt reflexele ochilor și au fost excluse.
- Miezul alb al fiecărui punct a fost mărit în jurul centrului geometric, cu factorul F.
- Conturul navy al punctului are ~6.3 px, măsurat pe profil. Conturul exterior al punctului a rămas fix.

### 10.2 De ce nu s-a ajuns la ~25%
- Distanța dintre conturul exterior al fiecărui punct și cel mai apropiat element străin (muchia sau conturul zarului, alt punct, reflex) este de ~1.0 px la toate cele 18 puncte.
- Dacă miezul crește 25% și conturul exterior se mărește odată cu el, punctele ating muchiile zarului. Regula de nu atinge conturul a fost încălcată. Această variantă a fost respinsă automat.
- Pe axa majoră, limita de creștere a miezului cu inelul de cel puțin 3 px este F ≈ 1.12. Factorul ales este F = 1.116, cu inelul de ≥3 px.

### 10.3 Măsurători (18 puncte)

| Măsură | Înainte | După |
|---|---|---|
| Diametru minor al miezului | ~26 px | ~29 px (+11.6% geometric; +9% prin prag ≥215) |
| Diametru major al miezului | ~57 px | ~63 px (+11.6% geometric; +9% prin prag ≥215) |
| Arie a miezului | — | +19% (prag ≥215) |
| Centrul fiecărui punct | — | Δ ≤0.12 px |
| Număr de puncte | 18 | 18 |
| Conturul exterior al punctului | ~1.0 px față de elemente străine | neschimbat |
| Grosimea inelului navy | ~6.3 px | ~3–5 px |
| Alfa (silueta) | — | identică cu T3r2 |

**Ținta de ~25% nu a fost atinsă.** Mărirea reală este de ~9–12% pe diametru.

### 10.4 Verificare vizuală
- Numărul și poziția punctelor sunt identice cu T3r2 pe fiecare față vizibilă: zarul mov (sus 5, stânga 3, fața cu ochi 0), zarul galben (sus 5, dreapta 5, fața cu ochi 0).
- Fețele nevizibile rămân neverificate.
- Vizual, miezul alb este ușor mai mare. Lizibilitatea la 56 px este practic identică cu T3r2. Punctele nu se numără fiabil pe light, dark sau gri.
- Reflexele, ochii și conturul zarurilor sunt neschimbate.

### 10.5 Fișiere
- Sticker S1.1: `audit-ui/p21-transfer/prototip-S1.1-zaruri.png` (512 px, alfa)
- S1.1 brut: `prototip-S1.1-zaruri-brut.png`
- Planșă: `planșă-S1.1-zaruri-P21.png` (original, T3r2, S1.1; 320 px, 72 px, 56 px light, 56 px gri, 56 px dark)
- T1, T2r2, T3r2 și S1 nu au fost modificate.

### 10.6 Concluzie
S1.1 realizează o mărire măsurabilă a punctelor, cu poziții și număr păstrate și fără atingerea muchiilor. Mărirea este însă sub ținta de 25%. Pentru o mărire mai mare, trebuie fie să se permită atingerea muchiilor (respinsă), fie să se schimbe proporțiile zarului (nepermis). Soluția 2 (inel navy) nu a fost testată.

---

## 11. Test S2 (inel navy în jurul punctelor zarurilor)

**Stare:** test efectuat, nicio variantă acceptată. T3r2, S1.1, S2-A și S2-B așteaptă decizia utilizatorului.

### 11.1 Ce s-a modificat
- Doar grosimea inelului navy al punctelor și miezul alb din interior. Conturul exterior al fiecărui punct a rămas fix, deci silueta zarurilor este identică cu T3r2.
- Variante: **S2-A** (inel subțire) și **S2-B** (inel mai pronunțat, miez alb mai mare).
- Nu s-au modificat zarurile, reflexele, ochii, culorile, perspectiva sau canvasul.

### 11.2 Fișiere
- S2-A sticker: `audit-ui/p21-transfer/prototip-S2-A-zaruri.png` (brut: `prototip-S2-A-zaruri-brut.png`)
- S2-B sticker: `audit-ui/p21-transfer/prototip-S2-B-zaruri.png` (brut: `prototip-S2-B-zaruri-brut.png`)
- Planșă: `planșă-S2-zaruri-P21.png` (original, T3r2, S2-A, S2-B; 140 px, 72 px, 56 px light, 56 px gri, 56 px dark)
- Detaliu la rezoluție completă: vezi comparația T3r2 / S2-A / S2-B pe zarul mov.

### 11.3 Măsurători
- Puncte: 18 înainte, 18 după, în ambele variante.
- Deplasarea centrelor: ≤0.11 px.
- Alfa sticker: identică cu T3r2.
- Miez alb (medie, prag ≥215):
  - T3r2: 25.6 px minor
  - S2-A: 32.6 px minor (+27%); arie +42%
  - S2-B: 29.7 px minor (+16%); arie +23%
- Inel navy măsurat pe profilul orizontal al primului punct (pixeli întunecați, stânga/dreapta):
  - T3r2: ~9 px
  - S2-A: ~5 px
  - S2-B: ~7 px

**Abatere față de proiect:** am proiectat inelul S2-A la 2.5 px și S2-B la 4 px. Măsurarea arată 5 px și 7 px. Diferența vine din estimarea grosimii inelului original (6.3 px), care era sub valoarea reală de pe acest profil. Prin urmare S2-A **nu este la fel de subțire** cum ați cerut. Este jumătate din inelul original, nu un inel foarte subțire.

### 11.4 Verificare vizuală
- Numărul și poziția punctelor sunt identice cu T3r2 pe fiecare față vizibilă: zarul mov (sus 5, stânga 3, fața cu ochi 0), zarul galben (sus 5, dreapta 5, fața cu ochi 0).
- Fețele nevizibile rămân neverificate.
- Inelul navy al punctelor are aceeași culoare cu muchiile zarului, iar distanța până la acestea rămâne ~1 px, ca în T3r2 (conturul exterior este fix). Riscul de confuzie între inel și muchie nu este eliminat.
- La 56 px, în colorat, în gri și pe dark, punctele nu pot fi numărate fiabil în niciuna dintre variante.

### 11.5 Concluzie
S2 a produs puncte mai mari și inele mai subțiri, fără să modifice numărul, poziția sau silueta. S2-A este cea mai apropiată de cererea de inel foarte subțire, dar nu la nivelul cerut. Pentru inel mai subțire, trebuie o nouă iterație pe baza măsurătorilor de mai sus. Confuzia cu muchiile și lizibilitatea la 56 px nu sunt rezolvate.

---

## 12. Reproiectare conceptuală a zarurilor (D1, D2)

**Stare:** două concepte generate, niciunul acceptat. T3r2 rămâne referința actuală. S2-A și S2-B nu sunt acceptate. Oprite: variațiile locale ale punctelor și inelelor.

### 12.1 Fișiere
- D1 (păstrează perspectiva T3r2): `audit-ui/p21-transfer/concept-D1-zaruri.png` (brut: `concept-D1-zaruri-brut.png`)
- D2 (perspectivă mai frontală): `audit-ui/p21-transfer/concept-D2-zaruri.png` (brut: `concept-D2-zaruri-brut.png`)
- Planșă: `planșă-concepte-zaruri-D1-D2-P21.png` (original, T3r2, D1, D2; dimensiune completă, 72 px, 56 px light, 56 px gri, 56 px dark)

### 12.2 Rezultate
- **D1: respins.** Generatorul a adăugat puncte pe fața cu expresia galbenului, unde referința nu are niciunul. Valorile vizibile (mov 5 și 3, galben 5 și 5) par păstrate, dar fața cu expresia nu mai este curată. Contravine regulii 0 puncte pe fața cu expresie.
- **D2: în evaluare.** Vizual, valorile vizibile par identice cu referința: mov sus 5 și stânga 3; galben sus 5 și dreapta 5. Fața cu expresia nu are puncte. Perspectiva este mai frontală, iar zarurile rămân volumetrice. Nu am confirmat numărul la nivel de pixel.
- Fundal: nu s-a verificat pixel cu pixel că fundalul este uniform `#dac9fc` și că marginile sunt identice cu T3r2. Generatorul a păstrat aspectul, dar nu este dovedit.
- Lizibilitate la 56 px: punctele nu pot fi numărate fiabil, nici în colorat, nici în gri, nici pe dark, nici în D2. Problema nu este rezolvată.

### 12.3 Ce nu este rezolvat
- Confirmarea valorilor D2 pe fiecare față vizibilă, la rezoluție completă.
- Lizibilitatea la 56 px. Nicio propunercea nu o rezolvă la nivel demonstrabil.
- Fețele nevizibile în referință rămân neverificate în ambele concepte.

### 12.4 Verificare tehnică D2 față de T3r2 (rezultate măsurate)

**Verdict: candidat care necesită o nouă intervenție. Nu este acceptat.**

**Corecție:** în 12.2 am descris D2 ca având o perspectivă mai frontală. Măsurătorile arată că geometria este practic identică cu T3r2. Pozițiile punctelor coincid la ≤0.5 px, iar siluetele sunt la fel. D2 nu schimbă compoziția, deci nu rezolvă problema lizibilității.

**Verificarea fiecărei fețe** (numerotare pe fiecare punct, 18 candidați, arie ≥600 px, fill ≥0.9):

| Zar | Față | Valoare din referință | Puncte în D2 (numerotare) | Stare |
|---|---|---|---|---|
| Mov | Sus | 5 | 5 (1–5) | confirmat vizual |
| Mov | Stânga | 3 | 3 (6, 7, 11) | confirmat vizual |
| Mov | Fața cu expresie | 0 | 0 | confirmat vizual |
| Mov | Dreapta, spate, jos | nevăzut în referință | — | neverificat |
| Galben | Sus | 5 | 5 (8, 9, 10, 12, 13) | confirmat vizual |
| Galben | Dreapta | 5 | 5 (14–18) | confirmat vizual |
| Galben | Fața cu expresie | 0 | 0 | confirmat vizual |
| Galben | Stânga, jos | nevăzut în referință | — | neverificat |

**Puncte suplimentare, eliminate sau deformate:** niciunul. Exact 18 candidați, aceiași cu T3r2. Reflexele ochilor (arie <300 px) nu sunt confundate cu punctele.

**Măsurători tehnice:**

| Măsură | T3r2 | D2 |
|---|---|---|
| Canvas brut | 1024×1024 RGB | 1024×1024 RGB |
| Canvas sticker | 512×512 RGBA | 512×512 RGBA |
| Alfa colț | 0 | 0 |
| Pixeli semi-transparenți | 2.77% | 2.49% |
| Lățime subiect (sticker) | 0.8008 | 0.8008 |
| Înălțime subiect (sticker) | 0.7012 | 0.7012 |
| Margini sticker st/dr/sus/jos | 51/51/76/77 px | 51/51/76/77 px |
| Abatere medie a fundalului de la #dac9fc (margini) | 6.12 | 6.51 |
| Pixeli de fundal exact #dac9fc | 0% | 0% |

**Fundalul de test nu este uniform #dac9fc în niciuna dintre imagini.** Abaterea medie este ~6, deci cerința de fundal uniform nu e îndeplinită în brut. Stickerul final este decupat după alfa, deci fundalul nu apare în aplicație, dar planșele cu fundal de test trebuie refăcute.

**Eșantion de culoare** (mediană 9×9 px, pe zone fără puncte):
- Mov, sus: T3r2 #b794ce, D2 #b890cc
- Mov, stânga: T3r2 #d5b1e1, D2 #d3adde
- Galben, față: T3r2 #f7d772, D2 #f6d56e

Paleta este coerentă cu v5-B, cu diferențe de ordinul a 1–5 unități pe canale. Conturul navy nu a fost măsurat separat în D2.

**Lizibilitatea la 56 px. Răspuns explicit: NU, punctele nu pot fi numărate individual la 56 px.** Motivul este măsurabil. Punctele au ~26 px pe axa minoră în brut. La sticker (scala 0.4566) devin ~12 px, iar la 56 px ~1.3 px. Este sub pragul la care două puncte apropiate pot fi deosebite. Același rezultat este valabil în colorat, în gri și pe dark.

**Probleme rămase:**
- Lizibilitatea la 56 px nu este rezolvată de D2, deoarece geometria punctelor e identică cu T3r2.
- Fundalul de test nu este uniform #dac9fc în niciun fișier.
- Fețele nevizibile (dreapta, spate, jos ale mov-ului; stânga, jos ale galbenului) rămân neverificate.
- Conturul navy al lui D2 nu a fost măsurat separat.

**Ce ar trebui să facă o nouă intervenție:** să schimbe compoziția (punctele mai mari relativ la fața zarului, sau fețe mai mari), nu doar stilul. Nu am generat asta, conform cererii.
- Planșă comparativă D2/T3r2: `audit-ui/p21-transfer/planșă-D2-vs-T3r2-P21.png`.

## 13. Concluzia P21 (etapa transferabilitate)

**Stare:** documentare. Nu este implementare nouă. Starea de la zi:
- Caracatița (T1) este integrată în `public/p21/pieces/` și în aplicație (Etapa 1). Originalul rămâne în Git.
- Bicicleta (T2r2) este acceptată ca direcție. Limitarea la 56 px a feței de pe coș rămâne documentată.
- Zarurile nu sunt acceptate. T3r2 are punctele nenumărabile la 56 px. Decizia pentru S1, S1.1, S2 sau altă variantă rămâne a utilizatorului.
- Ordinea pentru etapa următoare (categorie cu categorie, începând cu piesele din HomeView) este aprobată. Lista de piese și aprobarea fiecărei categorii rămân de confirmat înainte de înlocuire.
- Captura de test (`audit-ui/p21-implementare/captura-stickere-360.png`) este standalone, nu în aplicație.

### 13.1 Reguli comune (toate categoriile)
Acestea sunt din 7.1 și sunt valabile pentru orice ilustrație P21 din această direcție:
- Contur navy `#1a2f5f`, grosime uniformă, dimensionat pentru lizibilitate la 56 px.
- Volum mat, fără gloss, halo sau 3D lucios.
- Scalare proporțională, margini minime, fără înălțime fixă comună.
- Culorile originalului se păstrează. Schimbarea cere justificare și aprobare separată.
- Verificare obligatorie la 72 px și 56 px, color și gri, pe fundal light și dark.

### 13.2 Specific: personaje cu anexe
- Anexele se îngroașă cât să rămână distincte la 56 px. Numărul lor rămâne cel original.
- Fața se păstrează și se verifică la 56 px.

### 13.3 Specific: obiecte cu detalii fine
- Fața, dacă există, se mărește moderat. Proporțiile obiectului nu se schimbă.
- Detaliile subțiri (spițe, cabluri) se simplifică doar cât să rămână lizibile.
- Florile, accesoriile și paleta originală se păstrează.

### 13.4 Specific: elemente geometrice de joc
- Punctele trebuie numărabile la 56 px, inclusiv în gri. Numărul și poziția logică rămân neschimbate.
- Când mărirea punctelor sau a inelelor nu funcționează fără atingerea muchiilor, nu se forțează. Se schimbă compoziția sau dimensiunea feței, cu aprobare.

### 13.5 Ce nu devine regulă generală
- Regulile 13.2–13.4 sunt excepții pe categorie. Nu se extind la alte categorii fără test.
- Lipsa unei fețe la obiecte nu este regulă. Personalitatea vine din forme rotunjite.
- Un rezultat de generator (D1, D2) nu este dovadă de lizibilitate. Verificarea se face pe pixeli, nu vizual.

### 13.6 Limite cunoscute
- Testul nu a acoperit formatul tile (carduri opace).
- Fețele nevizibile ale zarurilor nu au fost verificate.
- Proveniența ilustrațiilor existente nu este documentată. Nu se atribuie licență fără dovezi.
- Lizibilitatea la 56 px a punctelor zarului nu este rezolvată.

### 13.7 Ce urmează (necesită aprobare)
1. Decizie pentru zaruri: S1, S1.1, S2 sau altă abordare de compoziție.
2. Lista pieselor din HomeView și aprobare categorie cu categorie.
3. Captură în aplicație pentru cele trei stickere, la 360 px, light și dark.

### 13.8 Decizia pentru zaruri (luată de agent, din delegarea utilizatorului)
- **Alegere: S2-B** (inel navy 4.0 px în jurul punctelor) ca variantă preferată pentru zaruri.
- **Motive:** la 56 px colorat, gri și dark, S2-B are punctele cele mai separate dintre variantele testate (T3r2, S2-A, S2-B, S1). Numărul și poziția punctelor sunt păstrate (18 puncte, Δcentru ≤0.11 px). Culorile originale sunt păstrate.
- **Limită:** punctele nu sunt numărabile complet la 56 px. Verificarea vizuală este făcută pe planșa `audit-ui/p21-implementare/lizibilidad-zaruri.png`, nu pe ecran real.
- **Aplicat (confirmat de utilizator):** `GAME_ART.dice` în `src/components/Glyph.tsx` indică acum `/p21/games/dice-s2b.webp` (S2-B, 512 px RGBA). Fișierul T3r2 `public/p21/games/dice.webp` și originalul `public/games/dice.webp` nu au fost șterse. tsc OK, vitest 407/407.
- **Neverificat în aplicație:** captura la 360 px în aplicație nu e făcută.
- **Respins de la început:** D1. Dacă S2-B nu convinge la 360 px în aplicație, rămâne T3r2 și punctele se documentează ca limită.

### 13.9 Lot 1 — stadiul final
- **Integrate în aplicație** (R2, verificate în planșă la 72/56 px color și gri, dark 56): mașina (🚗) → `public/p21/pieces/masina.webp`; creionul (✏) → `public/p21/pieces/creion.webp`. Mapările din `src/lib/pieceArt.ts` indică acum fișierele P21. Originalele din `public/pieces/` nu au fost șterse.
- **Rămân originale**: autobuz (🚌), avion (✈), carioca (🖍). Prototipurile nu păstrează identitatea și nu sunt folosite.
- Verificări: tsc OK, vitest 407/407, build OK.
- **Neacoperit**: captura în aplicație la 360 px nu este făcută. Nu s-a făcut commit, push, PR, merge sau deploy.

### 13.10 Lot 1 — final (runda 2 pentru autobuz, avion, carioca)
- **Integrate în aplicație** (R2, verificate în planșa `audit-ui/p21-lot1/planșă-lot1-r2b-P21.png`): autobuz (🚌), avion (✈), carioca (🖍). Mapările indică acum `/p21/pieces/…`. Originalele din `public/pieces/` nu au fost șterse.
- **Abatere cunoscută**: pattern-ul corpului cariocăi este mai simplu decât originalul. Identitatea de culoare și formă este păstrată. Marcată ca limită.
- **Lot 1 complet**: mașină, creion, autobuz, avion, carioca. Toate sunt în aplicație ca versiuni P21.
- Verificări: tsc OK, eslint OK, vitest 407/407, build OK.
- **Nu s-a făcut**: captura în aplicație la 360 px, commit, push, PR, merge sau deploy.

### 13.11 Lot 2 — înlocuire completă (aprobată de utilizator)
- Toate cele 112 piese din `pieceArt.ts` indică acum `/p21/pieces/<nume>.webp` (512 px RGBA). Cu caracatița, bicicleta, mașina, creionul, autobuzul, avionul și carioca, totalul este 119 piese P21.
- Originalele din `public/pieces/` nu au fost șterse și rămân în Git.
- Test actualizat: `emojiAvatar.test.tsx` așteaptă acum `/p21/pieces/vulpe.webp`.
- Verificări: tsc OK, eslint OK, vitest 407/407, build OK. Toate cele 119 căi referite există.
- **Neverificat**: paginile 2–6 ale planșelor nu au fost revizuite individual. Captura în aplicație la 360 px nu este făcută.
- Nu s-a făcut commit, push, PR, merge sau deploy.
