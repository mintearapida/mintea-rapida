/**
 * P12 — ilustrații colorate pentru piesele de joc (stil toy*.webp: kawaii,
 * contur navy gros, pastel viu, umbrire mată, fără text în imagine).
 * Fișiere: public/pieces/<slug>.webp (256px, <25KB).
 * Componenta <Emoji> folosește harta de mai jos: dacă există imagine → <img>
 * colorat; altfel cade elegant pe glifa existentă (nicio mecanică nu se
 * schimbă; doar înfățișarea pieselor).
 */
export const PIECE_ART: Record<string, string> = {
  // ——— setul mixt (Perechi, memorie, atenție) ———
  '🐶': '/p21/pieces/catel.webp', '🐱': '/p21/pieces/pisica.webp', '🍎': '/p21/pieces/mar.webp',
  '⭐': '/p21/pieces/stea.webp', '🚗': '/p21/pieces/masina.webp', '🌸': '/p21/pieces/flori.webp',
  '🎈': '/p21/pieces/balon.webp', '🐟': '/p21/pieces/peste.webp', '⛄': '/p21/pieces/om-de-zapada.webp',
  '🎄': '/p21/pieces/brad.webp', '🎁': '/p21/pieces/cadou.webp',
  // ——— animale (memorie) ———
  '🦊': '/p21/pieces/vulpe.webp', '🐸': '/p21/pieces/broasca.webp', '🐵': '/p21/pieces/maimuta-fata.webp',
  '🦁': '/p21/pieces/leu.webp', '🐼': '/p21/pieces/panda.webp', '🐙': '/p21/pieces/caracatita.webp',
  '🦄': '/p21/pieces/unicorn.webp', '🐢': '/p21/pieces/broasca-testoasa.webp',
  '🐭': '/p21/pieces/soricel.webp', '🐰': '/p21/pieces/iepure.webp', '🐻': '/p21/pieces/urs.webp',
  '🐯': '/p21/pieces/tigru.webp', '🐺': '/p21/pieces/lup.webp', '🦆': '/p21/pieces/rata.webp',
  '🐔': '/p21/pieces/gaina.webp', '🐖': '/p21/pieces/porc.webp', '🐑': '/p21/pieces/oaie.webp',
  '🐘': '/p21/pieces/elefant.webp', '🐒': '/p21/pieces/maimuta.webp', '🐝': '/p21/pieces/albina.webp',
  '🐴': '/p21/pieces/cal.webp', '🐄': '/p21/pieces/vaca.webp',
  // ——— atenție ———
  '🌟': '/p21/pieces/stea-lucitoare.webp', '🐞': '/p21/pieces/buburuza.webp',
  '🍭': '/p21/pieces/acadea.webp', '🦋': '/p21/pieces/fluture.webp',
  // ——— forme și culori ———
  '🔴': '/p21/pieces/minge-rosie.webp', '🔵': '/p21/pieces/minge-albastra.webp',
  '🟢': '/p21/pieces/minge-verde.webp', '🟡': '/p21/pieces/minge-galbena.webp',
  '🟣': '/p21/pieces/minge-violet.webp', '🟠': '/p21/pieces/minge-portocalie.webp',
  '🔺': '/p21/pieces/triunghi.webp',
  // ——— obiecte (memorie/matching) ———
  '🍦': '/p21/pieces/inghetata.webp', '🍫': '/p21/pieces/ciocolata.webp', '🍪': '/p21/pieces/biscuite.webp',
  '📖': '/p21/pieces/carte-deschisa.webp', '✏': '/p21/pieces/creion.webp', '🧸': '/p21/pieces/ursulet.webp',
  '🥤': '/p21/pieces/pahar-bautura.webp', '⚽': '/p21/pieces/minge-fotbal.webp', '🧢': '/p21/pieces/sapca.webp',
  '🍌': '/p21/pieces/banana.webp', '🧃': '/p21/pieces/suc.webp', '🖍': '/p21/pieces/carioca.webp',
  '🧩': '/p21/pieces/puzzle.webp', '🪁': '/p21/pieces/zmeu.webp', '🎲': '/p21/pieces/zar.webp',
  '🪀': '/p21/pieces/yoyo.webp', '🪆': '/p21/pieces/papusa-ruseasca.webp',
  '🪑': '/p21/pieces/scaun.webp', '🛏': '/p21/pieces/pat.webp', '🚪': '/p21/pieces/usa.webp',
  '💡': '/p21/pieces/bec.webp', '🧹': '/p21/pieces/matura.webp', '🧺': '/p21/pieces/cos.webp',
  '🎸': '/p21/pieces/chitara.webp', '🥁': '/p21/pieces/tobe.webp', '🎹': '/p21/pieces/pian.webp',
  '🎺': '/p21/pieces/trompeta.webp', '🎻': '/p21/pieces/vioara.webp', '🎤': '/p21/pieces/microfon.webp',
  '📱': '/p21/pieces/telefon.webp', '⌚': '/p21/pieces/ceas-de-mana.webp', '☂': '/p21/pieces/umbrela.webp',
  '🎩': '/p21/pieces/palarie.webp', '🧀': '/p21/pieces/branza.webp', '🥛': '/p21/pieces/lapte.webp',
  '🍞': '/p21/pieces/piine.webp', '🔑': '/p21/pieces/cheie.webp',
  // ——— fructe și legume ———
  '🍇': '/p21/pieces/struguri.webp', '🍓': '/p21/pieces/capsuni.webp', '🍒': '/p21/pieces/cirese.webp',
  '🍑': '/p21/pieces/piersica.webp', '🍍': '/p21/pieces/ananas.webp', '🍉': '/p21/pieces/pepene.webp',
  '🍋': '/p21/pieces/lamiie.webp', '🍊': '/p21/pieces/portocala.webp', '🍄': '/p21/pieces/ciuperca.webp',
  '🥕': '/p21/pieces/morcov.webp', '🌽': '/p21/pieces/porumb.webp', '🥦': '/p21/pieces/broccoli.webp',
  '🥒': '/p21/pieces/castravete.webp', '🧅': '/p21/pieces/ceapa.webp', '🥔': '/p21/pieces/cartof.webp',
  // ——— mijloace de transport ———
  '🚌': '/p21/pieces/autobuz.webp', '🚲': '/p21/pieces/bicicleta.webp', '✈': '/p21/pieces/avion.webp',
  '🚂': '/p21/pieces/tren.webp', '🚢': '/p21/pieces/vapor.webp', '🚁': '/p21/pieces/elicopter.webp',
  '🛴': '/p21/pieces/trotineta.webp',
  // ——— mare ———
  '🦀': '/p21/pieces/rac.webp', '🐬': '/p21/pieces/delfin.webp', '🐳': '/p21/pieces/balena.webp',
  '🦈': '/p21/pieces/rechin.webp',
  // ——— sport ———
  '🏀': '/p21/pieces/minge-baschet.webp', '🎾': '/p21/pieces/minge-tenis.webp',
  '🏐': '/p21/pieces/minge-volei.webp', '🏈': '/p21/pieces/minge-fotbal-american.webp',
  '🎱': '/p21/pieces/bila-biliard.webp',
  // ——— iarnă / sărbători ———
  '🎅': '/p21/pieces/mos-craciun.webp', '🔔': '/p21/pieces/clopotei.webp', '❄': '/p21/pieces/fulg-de-zapada.webp',
  // ——— casă / natură (cuvinte-ilustrație) ———
  '🏠': '/p21/pieces/casa.webp', '☀': '/p21/pieces/soare.webp', '🌳': '/p21/pieces/copac.webp',
  '🌙': '/p21/pieces/luna.webp',
};

/** Dimensiunea implicită a piesei afișate (px). */
export const PIECE_SIZE = 48;
