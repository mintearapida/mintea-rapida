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
  '🐶': '/pieces/catel.webp', '🐱': '/pieces/pisica.webp', '🍎': '/pieces/mar.webp',
  '⭐': '/pieces/stea.webp', '🚗': '/pieces/masina.webp', '🌸': '/pieces/flori.webp',
  '🎈': '/pieces/balon.webp', '🐟': '/pieces/peste.webp', '⛄': '/pieces/om-de-zapada.webp',
  '🎄': '/pieces/brad.webp', '🎁': '/pieces/cadou.webp',
  // ——— animale (memorie) ———
  '🦊': '/pieces/vulpe.webp', '🐸': '/pieces/broasca.webp', '🐵': '/pieces/maimuta-fata.webp',
  '🦁': '/pieces/leu.webp', '🐼': '/pieces/panda.webp', '🐙': '/pieces/caracatita.webp',
  '🦄': '/pieces/unicorn.webp', '🐢': '/pieces/broasca-testoasa.webp',
  '🐭': '/pieces/soricel.webp', '🐰': '/pieces/iepure.webp', '🐻': '/pieces/urs.webp',
  '🐯': '/pieces/tigru.webp', '🐺': '/pieces/lup.webp', '🦆': '/pieces/rata.webp',
  '🐔': '/pieces/gaina.webp', '🐖': '/pieces/porc.webp', '🐑': '/pieces/oaie.webp',
  '🐘': '/pieces/elefant.webp', '🐒': '/pieces/maimuta.webp', '🐝': '/pieces/albina.webp',
  '🐴': '/pieces/cal.webp', '🐄': '/pieces/vaca.webp',
  // ——— atenție ———
  '🌟': '/pieces/stea-lucitoare.webp', '🐞': '/pieces/buburuza.webp',
  '🍭': '/pieces/acadea.webp', '🦋': '/pieces/fluture.webp',
  // ——— forme și culori ———
  '🔴': '/pieces/minge-rosie.webp', '🔵': '/pieces/minge-albastra.webp',
  '🟢': '/pieces/minge-verde.webp', '🟡': '/pieces/minge-galbena.webp',
  '🟣': '/pieces/minge-violet.webp', '🟠': '/pieces/minge-portocalie.webp',
  '🔺': '/pieces/triunghi.webp',
  // ——— obiecte (memorie/matching) ———
  '🍦': '/pieces/inghetata.webp', '🍫': '/pieces/ciocolata.webp', '🍪': '/pieces/biscuite.webp',
  '📖': '/pieces/carte-deschisa.webp', '✏': '/pieces/creion.webp', '🧸': '/pieces/ursulet.webp',
  '🥤': '/pieces/pahar-bautura.webp', '⚽': '/pieces/minge-fotbal.webp', '🧢': '/pieces/sapca.webp',
  '🍌': '/pieces/banana.webp', '🧃': '/pieces/suc.webp', '🖍': '/pieces/carioca.webp',
  '🧩': '/pieces/puzzle.webp', '🪁': '/pieces/zmeu.webp', '🎲': '/pieces/zar.webp',
  '🪀': '/pieces/yoyo.webp', '🪆': '/pieces/papusa-ruseasca.webp',
  '🪑': '/pieces/scaun.webp', '🛏': '/pieces/pat.webp', '🚪': '/pieces/usa.webp',
  '💡': '/pieces/bec.webp', '🧹': '/pieces/matura.webp', '🧺': '/pieces/cos.webp',
  '🎸': '/pieces/chitara.webp', '🥁': '/pieces/tobe.webp', '🎹': '/pieces/pian.webp',
  '🎺': '/pieces/trompeta.webp', '🎻': '/pieces/vioara.webp', '🎤': '/pieces/microfon.webp',
  '📱': '/pieces/telefon.webp', '⌚': '/pieces/ceas-de-mana.webp', '☂': '/pieces/umbrela.webp',
  '🎩': '/pieces/palarie.webp', '🧀': '/pieces/branza.webp', '🥛': '/pieces/lapte.webp',
  '🍞': '/pieces/piine.webp', '🔑': '/pieces/cheie.webp',
  // ——— fructe și legume ———
  '🍇': '/pieces/struguri.webp', '🍓': '/pieces/capsuni.webp', '🍒': '/pieces/cirese.webp',
  '🍑': '/pieces/piersica.webp', '🍍': '/pieces/ananas.webp', '🍉': '/pieces/pepene.webp',
  '🍋': '/pieces/lamiie.webp', '🍊': '/pieces/portocala.webp', '🍄': '/pieces/ciuperca.webp',
  '🥕': '/pieces/morcov.webp', '🌽': '/pieces/porumb.webp', '🥦': '/pieces/broccoli.webp',
  '🥒': '/pieces/castravete.webp', '🧅': '/pieces/ceapa.webp', '🥔': '/pieces/cartof.webp',
  // ——— mijloace de transport ———
  '🚌': '/pieces/autobuz.webp', '🚲': '/pieces/bicicleta.webp', '✈': '/pieces/avion.webp',
  '🚂': '/pieces/tren.webp', '🚢': '/pieces/vapor.webp', '🚁': '/pieces/elicopter.webp',
  '🛴': '/pieces/trotineta.webp',
  // ——— mare ———
  '🦀': '/pieces/rac.webp', '🐬': '/pieces/delfin.webp', '🐳': '/pieces/balena.webp',
  '🦈': '/pieces/rechin.webp',
  // ——— sport ———
  '🏀': '/pieces/minge-baschet.webp', '🎾': '/pieces/minge-tenis.webp',
  '🏐': '/pieces/minge-volei.webp', '🏈': '/pieces/minge-fotbal-american.webp',
  '🎱': '/pieces/bila-biliard.webp',
  // ——— iarnă / sărbători ———
  '🎅': '/pieces/mos-craciun.webp', '🔔': '/pieces/clopotei.webp', '❄': '/pieces/fulg-de-zapada.webp',
  // ——— casă / natură (cuvinte-ilustrație) ———
  '🏠': '/pieces/casa.webp', '☀': '/pieces/soare.webp', '🌳': '/pieces/copac.webp',
  '🌙': '/pieces/luna.webp',
};

/** Dimensiunea implicită a piesei afișate (px). */
export const PIECE_SIZE = 48;
