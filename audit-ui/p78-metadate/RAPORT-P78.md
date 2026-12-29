# P78 — Titluri și previzualizări (Metadata Design)

**Skill-uri:** `write-meta-tags` (instalat). Nu există skill „Metadata Design” cu acest nume.

## Constatare
- `OG_IMAGE` și metadatele declarau 1200 × 630, dar fișierul era `public/orbit.jpg` (1717 × 916, altă proporție). Previzualizarea era decupată la platformă, nu la dimensiunea declarată.
- Titlurile și descrierile publice existau deja (RO și RU din P70). Nicio metadată nu conține scor, cod de părinte sau cod de grup.

## Modificări
1. **`public/og-mintea-1200x630.jpg`** (nou, 61,9 KB): ilustrația originală a racetei (`orbit.jpg`) decupată la 1200 × 630, cu titlul „Mintea Rapidă” și subtitlul „Jocuri educative pentru copii · gratuit”. Generat cu `audit-ui/p78-metadate/genereaza-og.cjs`. Fișierul original `orbit.jpg` nu a fost modificat.
2. **`src/lib/routeData.ts`** (`OG_IMAGE`) și **`src/app/layout.tsx`** (`openGraph` și `twitter`): trimit la noua imagine.

## Dovezi
- `curl` pe `/`, `/calcul-rapid`, `/progres`, `/termeni`, `/parinte/cod`: `og:image` = `https://mintea-rapida.vercel.app/og-mintea-1200x630.jpg`, `og:image:width` = 1200, `og:image:height` = 630.
- `GET /og-mintea-1200x630.jpg`: 200, `image/jpeg`, 61 976 B; dimensiunea reală 1200 × 630 (verificată cu sharp).
- Vizual: racheta este întreagă și vizibilă, textul are contrast bun pe fundal (captură văzută în sesiune).
- Metadatele nu conțin scorul copilului, coduri private, codul de părinte sau codul de grup (verificat: singurele apariții ale cuvântului „cod” în `routeData.ts` sunt căi de rută).
- `npx tsc --noEmit` OK; `npm run build` OK.

## Criterii
- ✅ Previzualizare 1200 × 630: dimensiunile declarate și cele reale coincid; fișierul se servește corect.
- ✅ Fără scor de copil și fără coduri private în metadate.

## Ce nu s-a verificat
- Previzualizarea reală în Facebook, WhatsApp sau Slack (depozitul de cache al platformelor). Verificarea a fost făcută pe fișier și pe etichete, nu pe platforme externe. Recomandare: „Facebook Sharing Debugger” după publicare.
- `/parinte/cod` are titlul „Zona părintelui” și este publică; dacă trebuie ascunsă din index, decizia este în P79.
- Titlurile statice rămân RO în HTML-ul inițial (limitare din P70); descrierea RU apare după hidratare.
