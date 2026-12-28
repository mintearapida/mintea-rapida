# P30 — Control final al ilustrațiilor (toy0–toy24, fără toy20)

Verificare manuală, fără skill de QA 2D (nu s-a găsit). Nicio modificare în `public/`.

## Măsurători automate (25 de fișiere)
- Dimensiune: toate 1254×1254 px, RGB, fără canal alpha (fundal pastel opac).
- Tăieri: 0% din pixelii de margine conțin subiect; marginile libere sunt între 5% și 32%.
- Fișiere: cel mai mare `toy6.webp` (70,6 KB); total ≈ 1,0 MB pentru 24 de fișiere.
- Ilustrații lipsă: `toy20` absent intenționat; test în `art-rezerva.test.tsx` garantează că nu e referit.

## Verificare vizuală
- Planșe: `plansa-1x-light.png`, `plansa-1x-dark.png` (100 px), `plansa-2x-light.png`, `plansa-2x-dark.png` (200 px), cu colțuri rotunjite ca în aplicație.
- Stil: consecvent (contur gros, umbre plate, pastel). Nu s-au găsit stiluri străine.
- Halouri: nu s-au observat margini deschise sau halouri la 1x și 2x. Verificarea e vizuală, nu la nivel de pixel.
- Teme: fundalul fiecărei ilustrații este opac, deci tema întunecată nu schimbă imaginea.

## Constatări
1. **Supradimensionare**: 1254 px pentru afișaje de 56–100 px (200 px la 2x). Se poate face o variantă de 512 px, dar P21 interzice înlocuirea `public/toy*.webp`. Nu am modificat nimic; necesită acord explicit.
2. **Surse editabile**: nu există PSD, AI sau SVG în `public/` ori `src/`. Sursele PNG sunt doar în `audit-ui/`, în afara pachetului client.

## Ce nu s-a putut verifica
- Halouri sub nivelul unui pixel și randarea pe ecrane reale (2x de telefon).
- Contrastul pe tema întunecată pentru fiecare ecran în parte.
