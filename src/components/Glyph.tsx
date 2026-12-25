import React, { useState } from "react";
import { PIECE_ART } from "../lib/pieceArt";

/**
 * Biblioteca de glife SVG — înlocuiește TOATE emoji-urile din interfață.
 * Stil unitar: grilă 24×24, linii groase rotunjite (currentColor), dark-mode safe.
 * Desenele sunt statice (memo) — randare ieftină.
 */

const S = (children: React.ReactNode): React.ReactNode => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

const G: Record<string, React.ReactNode> = {
  // ─── jocuri ───────────────────────────────────────────────
  plus: S(<><path d="M12 5v14M5 12h14" /><rect x="3" y="3" width="18" height="18" rx="5" opacity=".25" /></>),
  bolt: S(<path d="M13 3 5 14h5l-1 7 8-11h-5l1-7Z" />),
  eyes: S(<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.6" /></>),
  cards: S(<><rect x="4" y="6" width="11" height="14" rx="2.5" transform="rotate(-8 9.5 13)" /><rect x="9" y="4" width="11" height="14" rx="2.5" transform="rotate(6 14.5 11)" /><path d="M14.5 9.5l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3 1-2Z" /></>),
  palette: S(<><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-1.5-1.4-1.9-1.4-3 0-.9.8-1.7 1.8-1.7H16a5 5 0 0 0 5-5c0-4-4-6.5-9-6.5Z" /><circle cx="7.5" cy="11" r="1.1" fill="currentColor" stroke="none" /><circle cx="10" cy="7.5" r="1.1" fill="currentColor" stroke="none" /><circle cx="14.5" cy="7.5" r="1.1" fill="currentColor" stroke="none" /></>),
  digits: S(<><rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" /><path d="M6.8 5.2v3.2M5 7h2.2M17.2 8.6V5.4h1.6M16.4 15.6h2.8v1.4l-1.6 1.8h1.2M6.2 15.4l1.6 3.6M5 17.2h3.6" strokeWidth="1.4" /></>),
  balloon: S(<><path d="M12 3a5.5 5.5 0 0 1 5.5 5.5C17.5 12.5 12 15 12 15s-5.5-2.5-5.5-6.5A5.5 5.5 0 0 1 12 3Z" /><path d="M11 15h2l-.6 2h-.8L11 15ZM11.4 17.5c0 1.2-1 1.6-1.6 2.5M12.6 17.5c0 1.2 1 1.6 1.6 2.5" /></>),
  search: S(<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>),
  flag: S(<><path d="M6 21V4" /><path d="M6 4.5c3-2 7 2 10 0v8c-3 2-7-2-10 0" /><path d="M6 4.5c-1.2 1-2.5 1-2.5 1" /></>),
  scale: S(<><path d="M12 4v16M7 20h10M12 6 5 10m7-4 7 4" /><path d="M2 13a3 3 0 0 0 6 0l-3-4-3 4ZM16 13a3 3 0 0 0 6 0l-3-4-3 4Z" /></>),
  notes: S(<><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></>),
  apple: S(<><path d="M12 7c-1-2-3-3-5-2.5C4 5 3 8 4 11.5 5 15 8 19 10.5 19c1 0 1.2-.5 1.5-.5s.5.5 1.5.5c2.5 0 5.5-4 6.5-7.5 1-3.5 0-6.5-3-7-2-.5-4 .5-5 2.5Z" /><path d="M12 7V4m0 0c1-1.5 2.5-2 4-2" /></>),
  question: S(<><circle cx="12" cy="12" r="9" /><path d="M9.2 9a3 3 0 1 1 4 2.8c-.8.3-1.2 1-1.2 1.7v.5" /><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" /></>),
  dotgreen: S(<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" /></>),
  chart: S(<><path d="M4 20V4M4 20h16" /><path d="m7 16 4-5 3 3 5-7" /><circle cx="7" cy="16" r="1.4" fill="currentColor" stroke="none" /><circle cx="11" cy="11" r="1.4" fill="currentColor" stroke="none" /><circle cx="14" cy="14" r="1.4" fill="currentColor" stroke="none" /><circle cx="19" cy="7" r="1.4" fill="currentColor" stroke="none" /></>),
  repeat: S(<><path d="M4 9a5 5 0 0 1 5-5h8m0 0-2.5-2.5M17 4l-2.5 2.5" /><path d="M20 15a5 5 0 0 1-5 5H7m0 0 2.5 2.5M7 20l2.5-2.5" /></>),
  multiply: S(<><rect x="3" y="3" width="18" height="18" rx="5" /><path d="m8 8 8 8M16 8l-8 8" /></>),
  check: S(<><rect x="3" y="3" width="18" height="18" rx="5" /><path d="m7.5 12.5 3 3 6-7" /></>),
  mountain: S(<><path d="m3 19 6-11 4 7 2-3 6 7H3Z" /><path d="m8.5 9.5 1.5 1.2 1.2-1" /><circle cx="16" cy="6" r="1.6" /></>),
  letters: S(<><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M8 9.5 10.5 16 13 9.5M8.7 13h4M15.5 16V9.5h1.5a2 2 0 0 1 0 4H15.5" strokeWidth="1.7" /></>),
  pen: S(<><path d="m14.5 5 4.5 4.5L9 19.5 3.5 21l1.5-5.5L14.5 5Z" /><path d="m12.5 7 4.5 4.5" /></>),
  vowel: S(<><path d="M5 17 9 7l4 10M6.2 14h5.6" /><circle cx="17.5" cy="13" r="3.5" /><path d="M17.5 11.2V13l1.2 1" strokeWidth="1.5" /></>),
  alphabet: S(<><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="1.7" fill="currentColor" stroke="none" /><circle cx="14" cy="12" r="1.7" fill="currentColor" stroke="none" /><circle cx="10" cy="18" r="1.7" fill="currentColor" stroke="none" /></>),
  clipboard: S(<><rect x="5" y="4" width="14" height="17" rx="3" /><path d="M9 4a3 3 0 0 1 6 0" /><path d="M9 13.5 11 16l4-5" /></>),
  circle: S(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" opacity=".4" /></>),
  dice: S(<><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" /><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" /><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" /><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" /></>),
  puzzle: S(<><path d="M9 4h6v2.5a2 2 0 1 0 0 4V13h-2.5a2 2 0 1 1-4 0H5V6a2 2 0 0 1 2-2h2Z" transform="rotate(45 12 12)" opacity=".9" /><path d="M12 8.5a2 2 0 1 1 0 4" /></>),
  telescope: S(<><path d="m4 14 12-7 3 5-12 7-3-5Z" /><path d="m13 15 2 5M9 16l-2 4M14.5 12.5l3-1.5" /><circle cx="18" cy="6" r="1.5" /></>),
  reverse: S(<><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" transform="translate(0 -4)" /></>),
  shuffle: S(<><path d="M4 6h3.5c5 0 5 12 10 12H20m0 0-3-3m3 3-3 3" /><path d="M4 18h3.5c2 0 3.2-1.8 4.2-3.8M20 6h-2.5c-1.8 0-3 1.6-4 3.4" /><path d="m17 3 3 3-3 3" /></>),
  frame: S(<><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="m6 17 4.5-5.5 3 3.5L16 12l2 2.5" /><circle cx="15.5" cy="8" r="1.5" /></>),
  bricks: S(<><rect x="3" y="5" width="18" height="5.5" rx="1.5" /><rect x="3" y="13" width="18" height="5.5" rx="1.5" /><path d="M9 5v5.5M15 5v5.5M6 13v5.5M12 13v5.5M18 13v5.5" /></>),
  countletters: S(<><path d="M5 6h6M5 12h6M5 18h6" /><circle cx="16.5" cy="15.5" r="4" /><path d="M19.5 18.5 22 21" /></>),
  backarrow: S(<><path d="M9 5 4 10l5 5" /><path d="M4 10h9a7 7 0 0 1 7 7v2" /></>),
  pin: S(<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.5" /></>),
  squares: S(<><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>),
  loop: S(<><path d="M7 7h8a4 4 0 0 1 0 8H9" /><path d="m11 12-2.5 3L11 18" /><circle cx="7" cy="7" r="1.6" fill="currentColor" stroke="none" /></>),
  detective: S(<><circle cx="11" cy="8" r="4" /><path d="M5 20c1-4 3.5-5.5 6-5.5 1 0 2 .2 2.8.6" /><path d="M14 14.5h6l-1 3h-4l-1-3Z" /></>),
  magnifier2: S(<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /><path d="M8 10.5h5" /></>),
  clock: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2.5" /></>),
  book: S(<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5v-13Z" /></>),
  handshake: S(<><path d="m3 12 4-4 3 1 4-1 4 1 3 3-5 6a2 2 0 0 1-3 0l-1-1a1.5 1.5 0 0 0-2 0l-1 1a2 2 0 0 1-3 0l-3-3 2-1 2 2" /></>),
  diamond: S(<><path d="M12 3 3 9l9 12 9-12-9-6Z" /><path d="M3 9h18M12 3 8.5 9 12 21M12 3l3.5 6" /></>),
  cart: S(<><path d="M4 5h2.5l2 10h9l2-7H8" /><circle cx="10" cy="19" r="1.8" /><circle cx="17" cy="19" r="1.8" /><path d="M14 8V5.5A1.5 1.5 0 0 1 15.5 4h0A1.5 1.5 0 0 1 17 5.5V8" /></>),
  calendar: S(<><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /><circle cx="9" cy="14.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="13" cy="14.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none" /></>),
  chess: S(<><path d="M9 20h6l-1-4h-4l-1 4Z" /><path d="M10 16c-2-1.5-2.5-4-1-6.5L8 8 9.5 4h5L16 8l-1 1.5c1.5 2.5 1 5-1 6.5" /><circle cx="12" cy="5.5" r="0" /></>),
  checker: S(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" strokeWidth="1.5" /></>),
  swords: S(<><path d="M4 4h4l10 12 2 4-4-2L4 8V4Z" /><path d="M20 4h-4L6 16l-2 4 4-2 12-12V4Z" /></>),
  ball: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5c2.5 2 4 5 4 8.5s-1.5 6.5-4 8.5c-2.5-2-4-5-4-8.5s1.5-6.5 4-8.5Z" /><path d="M3.5 12h17" /></>),
  globe: S(<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c-5 5-5 12 0 17M12 3.5c5 5 5 12 0 17" /></>),
  brain: S(<><path d="M12 4c-1.5-1-4-.5-5 1-2-.2-3.5 1.2-3.5 3-1 .8-1 2.5 0 3.5-.5 1.5.2 3 1.5 3.5 0 2 1.8 3.5 3.8 3 1 .8 2.4.8 3.2-.2V4Z" /><path d="M12 4c1.5-1 4-.5 5 1 2-.2 3.5 1.2 3.5 3 1 .8 1 2.5 0 3.5.5 1.5-.2 3-1.5 3.5 0 2-1.8 3.5-3.8 3-1 .8-2.4.8-3.2-.2" /><path d="M9 9.5a2 2 0 0 0-2 2M15 9.5a2 2 0 0 1 2 2" strokeWidth="1.5" /></>),
  target: S(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" /></>),
  spark: S(<><path d="M12 3c.8 4.5 2.5 6.2 7 7-4.5.8-6.2 2.5-7 7-.8-4.5-2.5-6.2-7-7 4.5-.8 6.2-2.5 7-7Z" /></>),
  sparkle: S(<><path d="M12 3c.8 4.5 2.5 6.2 7 7-4.5.8-6.2 2.5-7 7-.8-4.5-2.5-6.2-7-7 4.5-.8 6.2-2.5 7-7Z" /><path d="M19 15c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8Z" /></>),

  // ─── imagini-cuvinte (jocurile de citire) ─────────────────
  cat: S(<><path d="M5 10 4 4l4 2.5a8 8 0 0 1 8 0L20 4l-1 6v4a7 7 0 0 1-14 0v-4Z" /><path d="M9.5 12h.01M14.5 12h.01" strokeWidth="2.5" /><path d="M12 14v1.5M12 15.5c-.8 1-2 .8-2.5.3M12 15.5c.8 1 2 .8 2.5.3" /></>),
  dog: S(<><path d="M6 8 4.5 3.5 8.5 6a8 8 0 0 1 7 0l4-2.5L18 8v5a7 7 0 0 1-12 0V8Z" /><path d="M9.5 12h.01M14.5 12h.01" strokeWidth="2.5" /><path d="M12 14v1.5a2 2 0 0 1-2 .8M12 14v1.5a2 2 0 0 0 2 .8" /></>),
  house: S(<><path d="m3 11 9-7 9 7" /><path d="M5.5 9.5V20h13V9.5" /><rect x="10" y="13.5" width="4" height="6.5" rx="1" /></>),
  sun: S(<><circle cx="12" cy="12" r="4.5" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" /></>),
  tree: S(<><path d="M12 3 6 11h3l-4 6h14l-4-6h3L12 3Z" /><path d="M12 17v4" /></>),
  car: S(<><path d="M4 13 5.5 8A2.5 2.5 0 0 1 8 6h8a2.5 2.5 0 0 1 2.5 2L20 13v5h-3v-2H7v2H4v-5Z" /><circle cx="8" cy="14" r="1.3" /><circle cx="16" cy="14" r="1.3" /></>),
  moon: S(<path d="M20 14A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20 14Z" />),
  fish: S(<><path d="M3 12c3-5 8-6 12-4 2 1 3.5 2.5 4.5 4-1 1.5-2.5 3-4.5 4-4 2-9 1-12-4Z" /><path d="M3 12c1.5-1 3-1.5 4.5-1.2M20 12l-1.5-3M20 12l-1.5 3" /><circle cx="14" cy="11" r="1" fill="currentColor" stroke="none" /></>),
  flower: S(<><circle cx="12" cy="9" r="2.5" /><path d="M12 6.5a2.5 2.5 0 1 1 0-3 2.5 2.5 0 0 1 0 3Zm0 8a2.5 2.5 0 1 0 0 3 2.5 2.5 0 0 0 0-3Zm3.5-2.5a2.5 2.5 0 1 0 3 0 2.5 2.5 0 0 0-3 0Zm-8 0a2.5 2.5 0 1 1-3 0 2.5 2.5 0 0 1 3 0Z" /><path d="M12 16v5M12 19c1-1 2-1.5 3-1.5" /></>),
  plane: S(<><path d="M21 5 3 11l4 2 2 5 3-3 3 3 1-4 5-9Z" /><path d="M7 13 21 5" /></>),
  bike: S(<><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="m6 16 4-7h5l3 7M10 9 8.5 6H6M13 9l2 3" /></>),
  horse: S(<><path d="M5 20V12c0-4 3-7 7-8l1-2 1 2 2 1 3 1-1 3c1 1 1.5 2.5 1.5 4 0 3-2 5-4.5 5H12l-1 5" /><path d="M14 7.5h.01" strokeWidth="2.5" /></>),
  cow: S(<><path d="M6 8a2.5 2.5 0 1 1-2-3 3 3 0 0 1 4 1M18 8a2.5 2.5 0 1 0 2-3 3 3 0 0 0-4 1" /><path d="M6 8c0 6 2 11 6 11s6-5 6-11c-2-1.5-4-2-6-2s-4 .5-6 2Z" /><path d="M9.5 12h.01M14.5 12h.01" strokeWidth="2.5" /><path d="M10 16a2.5 2 0 0 0 4 0" /></>),
  banana: S(<path d="M5 6c0 8 5 13 13 13 1 0 2-.2 2-.5-6-1-9-4-10-8-.8-3-2-4.5-3-4.5-.8 0-2 .3-2 0Z" />),
  bread: S(<><path d="M4 10a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2a8 8 0 0 1-16 0v-2Z" /><path d="M8 8.5c.5-1 1.2-1.5 2-1.5M12 8.5c.5-1 1.2-1.5 2-1.5" strokeWidth="1.5" /></>),
  star: S(<path d="m12 3 2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.4l6-.8L12 3Z" />),
  key: S(<><circle cx="8" cy="15" r="4" /><path d="m11 12 8-8m-3 3 2 2m-5 1 2 2" /></>),
  butterfly: S(<><path d="M12 5v14M12 8c-2-4-8-5-9-1-1 3 1 6 4 6 2 0 3.5-1 5-2.5M12 8c2-4 8-5 9-1 1 3-1 6-4 6-2 0-3.5-1-5-2.5" /><path d="M9 6 7 3.5M15 6l2-2.5" /></>),
  fir: S(<><path d="M12 3 8 9h2.5L7 14h3l-3 5h10l-3-5h3l-3.5-5H16L12 3Z" /><path d="M12 19v2" /></>),
  gift: S(<><rect x="4" y="9" width="16" height="12" rx="2" /><path d="M4 13h16M12 9v12" /><path d="M12 9C9 9 7 8 7 6a2 2 0 0 1 5 3ZM12 9c3 0 5-1 5-3a2 2 0 0 0-5 3Z" /></>),
  snowflake: S(<><path d="M12 2v20M4 6l16 12M20 6 4 18" /><path d="m9 4 3 2 3-2M9 20l3-2 3 2M4.5 9.5 7.7 9 8.2 5.8M19.5 14.5 16.3 15l-.5 3.2M4.5 14.5 7.7 15l.5 3.2M19.5 9.5 16.3 10l-.5-3.2" strokeWidth="1.4" /></>),
  bell: S(<><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2.5H4.5L6 16Z" /><path d="M10 19.5a2 2 0 0 0 4 0" /></>),
  lock: S(<><rect x="5.5" y="10.5" width="13" height="10" rx="3" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /><circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none" /></>),
  bulb: S(<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.4 1.5 2.6h4c0-1.2.7-2 1.5-2.6A6 6 0 0 0 12 3Z" /></>),
  rocket: S(<><path d="M12 3c3 1.5 5 5 5 9l-2.5 2.5h-5L7 12c0-4 2-7.5 5-9Z" /><circle cx="12" cy="10" r="1.8" /><path d="M9.5 14.5 7 17v3l3-2M14.5 14.5 17 17v3l-3-2M12 17v4" /></>),
  robot: S(<><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 8V5M12 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" /><path d="M9 13h.01M15 13h.01" strokeWidth="2.5" /><path d="M9.5 16h5M2.5 12h2.5M19 12h2.5" /></>),
  chick: S(<><circle cx="12" cy="11" r="6" /><path d="m12 5-1-2h2l-1 2ZM8 20c1-1.5 2.3-2 4-2s3 .5 4 2" /><path d="M10 10.5h.01M14 10.5h.01" strokeWidth="2.5" /><path d="m12 12-1.2 1.5h2.4L12 12Z" /></>),
  owl: S(<><path d="M12 3 7 6a7 7 0 0 0-2 5c0 5 3.5 9 7 9s7-4 7-9a7 7 0 0 0-2-5l-5-3Z" /><circle cx="9" cy="11" r="2.2" /><circle cx="15" cy="11" r="2.2" /><path d="m12 13-1 2h2l-1-2ZM8 17c1 .8 2.5 1.2 4 1.2s3-.4 4-1.2" /></>),
  // ── P19: simboluri pentru mesajele de stare (StatusMessage) ──
  // Forme distincte și în tonuri de gri: pătrat+bifă (succes), triunghi+! (atenționare),
  // octogon+X (eroare), cerc+i (informare).
  'st-warn': S(<><path d="M10.3 4.6 3.2 17a2 2 0 0 0 1.7 3h14.2a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z" /><path d="M12 9.5v4.2" /><circle cx="12" cy="16.9" r="1.05" fill="currentColor" stroke="none" /></>),
  'st-error': S(<><path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2L8.2 3Z" /><path d="m9 9 6 6M15 9l-6 6" /></>),
  'st-info': S(<><circle cx="12" cy="12" r="9" /><path d="M12 11.2v4.8" /><circle cx="12" cy="7.9" r="1.1" fill="currentColor" stroke="none" /></>),
  trophy: S(<><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4.5A2.5 2.5 0 0 0 7 10.5M17 6h2.5A2.5 2.5 0 0 1 17 10.5" /><path d="M12 14v3M8.5 20h7M10 17h4l1 3H9l1-3Z" /></>),
  // ── fețe, mâini, forme (piese de joc) ──
  grin: S(<><circle cx="12" cy="12" r="9" /><path d="M8.5 14c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2" /><circle cx="9" cy="10" r="0.6" fill="currentColor" /><circle cx="15" cy="10" r="0.6" fill="currentColor" /></>),
  beam: S(<><circle cx="12" cy="12" r="9" /><path d="M8 13.5c1 2 2.4 3 4 3s3-1 4-3M8.5 10h1M14.5 10h1" /></>),
  smile: S(<><circle cx="12" cy="12" r="9" /><path d="M9 14c.8 1 1.8 1.5 3 1.5s2.2-.5 3-1.5M9 10h.01M15 10h.01" /></>),
  frown: S(<><circle cx="12" cy="12" r="9" /><path d="M9 15.5c.8-1 1.8-1.5 3-1.5s2.2.5 3 1.5M9 10h.01M15 10h.01" /></>),
  cool: S(<><circle cx="12" cy="12" r="9" /><path d="M6.5 10h11M8 13.5c.9 1.2 2.2 1.8 4 1.8s3.1-.6 4-1.8" /><rect x="5.5" y="8" width="5" height="3.5" rx="1.5" /><rect x="13.5" y="8" width="5" height="3.5" rx="1.5" /></>),
  thumb: S(<><path d="M7 10v9H4v-9h3zm0 0 4-6a2 2 0 0 1 2 2v3h4.5a1.8 1.8 0 0 1 1.7 2.3l-1.4 5A2 2 0 0 1 16 18H7" /></>),
  okhand: S(<><circle cx="12" cy="13" r="4.5" /><path d="M8.2 9.2 6 7M15.8 9.2 18 7M12 8.5V5M9.2 9.6 7.5 8.3M14.8 9.6l1.7-1.3" /></>),
  prints: S(<><ellipse cx="8" cy="14" rx="2.5" ry="4" /><circle cx="6" cy="8.5" r="1" /><circle cx="8.5" cy="8" r="1" /><circle cx="11" cy="9" r="1" /><ellipse cx="17" cy="16" rx="2" ry="3.2" /><circle cx="15.5" cy="11.5" r="0.8" /><circle cx="17.5" cy="11" r="0.8" /></>),
  triangle: <><path d="M12 4 21 19H3z" fill="#ff8f6b" stroke="#253358" strokeWidth="2" strokeLinejoin="round" /></>,
  dotred: <><circle cx="12" cy="12" r="8" fill="#e23b48" stroke="#253358" strokeWidth="2" /></>,
  dotorange: <><circle cx="12" cy="12" r="8" fill="#ff9f43" stroke="#253358" strokeWidth="2" /></>,
  dotyellow: <><circle cx="12" cy="12" r="8" fill="#ffe470" stroke="#253358" strokeWidth="2" /></>,
  dotblue: <><circle cx="12" cy="12" r="8" fill="#6bb6ff" stroke="#253358" strokeWidth="2" /></>,
  dotpurple: <><circle cx="12" cy="12" r="8" fill="#a78bfa" stroke="#253358" strokeWidth="2" /></>,
  // ── animale ──
  sheep: S(<><circle cx="12" cy="11" r="6.5" /><circle cx="7" cy="8.5" r="2.4" /><circle cx="17" cy="8.5" r="2.4" /><circle cx="7.5" cy="13.5" r="2.2" /><circle cx="16.5" cy="13.5" r="2.2" /><ellipse cx="12" cy="13" rx="3" ry="3.4" /><circle cx="10.8" cy="12.5" r="0.5" fill="currentColor" /><circle cx="13.2" cy="12.5" r="0.5" fill="currentColor" /></>),
  monkey: S(<><circle cx="12" cy="12" r="6" /><circle cx="5.5" cy="11" r="2.2" /><circle cx="18.5" cy="11" r="2.2" /><ellipse cx="12" cy="14" rx="3" ry="2.4" /><circle cx="10" cy="11" r="0.6" fill="currentColor" /><circle cx="14" cy="11" r="0.6" fill="currentColor" /></>),
  chicken: S(<><path d="M8 18c-1.5-2-2-4.5-1-7 1-2.4 3-3.6 5-3.6 2.2 0 4 1.4 4.7 3.4.6 1.8.2 4-1.2 5.7" /><path d="M16.7 10.8 19 11.5l-2 1.2M12 7.4V5.2M12 5.2c1.2 0 1.8.8 1.8 1.6M8.8 17.6 8 20M13.2 17.9l.9 2.1" /></>),
  pig: S(<><ellipse cx="12" cy="13" rx="7.5" ry="6" /><path d="M6.5 8.5 5 5.5l3 1.4M17.5 8.5 19 5.5l-3 1.4" /><ellipse cx="12" cy="13.5" rx="2.6" ry="2" /><circle cx="11.2" cy="13.3" r="0.5" fill="currentColor" /><circle cx="12.8" cy="13.3" r="0.5" fill="currentColor" /><circle cx="9" cy="11" r="0.6" fill="currentColor" /><circle cx="15" cy="11" r="0.6" fill="currentColor" /></>),
  elephant: S(<><circle cx="11" cy="11" r="6" /><path d="M15.5 12c2 .5 3.5 2 3.5 4.2 0 1.6-1 2.6-2 2.6M7 6.5 5 4.5M15 6.5 17 4.5M6.2 13.5c-1.5.4-2.4 1.6-2.4 3" /><circle cx="9" cy="10" r="0.6" fill="currentColor" /></>),
  octopus: S(<><circle cx="12" cy="10" r="5.5" /><path d="M7 14c-.6 1.8-1.5 2.6-2.8 3M9 16c-.3 2-.8 3-1.7 3.8M12 16.5v3.5M15 16c.3 2 .8 3 1.7 3.8M17 14c.6 1.8 1.5 2.6 2.8 3" /><circle cx="10" cy="9.5" r="0.6" fill="currentColor" /><circle cx="14" cy="9.5" r="0.6" fill="currentColor" /></>),
  bee: S(<><ellipse cx="12" cy="13" rx="4.5" ry="4" /><path d="M10 10.5v5M13.5 11v4M12 9c0-1.8 1-3.2 2.4-3.6M8.5 8 6.5 5.5c2-.4 3.4.4 4 1.8M7.5 11 4.5 9.5c.6-1.6 1.8-2.4 3.2-2.3" /></>),
  ladybug: S(<><circle cx="12" cy="13" r="6" /><path d="M12 7v12" /><circle cx="12" cy="7" r="2.2" /><circle cx="9" cy="11" r="1" fill="currentColor" /><circle cx="15" cy="11" r="1" fill="currentColor" /><circle cx="9.5" cy="15.5" r="1" fill="currentColor" /><circle cx="14.5" cy="15.5" r="1" fill="currentColor" /></>),
  turtle: S(<><path d="M5 13a7 5 0 0 1 14 0" /><path d="M4.5 13h15M8 13c0-2.5 1.6-4 4-4s4 1.5 4 4M19 12.5c1.2-.2 2-.8 2.2-1.6M5 12.5c-1.2-.2-2-.8-2.2-1.6M8 16.5 7 19M16 16.5l1 2.5" /></>),
  bird: S(<><path d="M12 6c-3 0-5.5 2.2-5.5 5 0 3.4 2.6 5.8 5.5 6.8 2.9-1 5.5-3.4 5.5-6.8 0-1.6-.7-3-1.9-4" /><path d="M16.6 7 20 7.6l-3 1.6M12 17.8V21M12 21l-2 0M12 21l2 0M10 11h.01M13.5 11h.01" /></>),
  dolphin: S(<><path d="M3 14c3-1 5-3 6.5-6 2.3.5 4 1.8 5 3.5 1.2-.6 2.3-.8 3.5-.6-.5 1.2-1.4 2-2.5 2.4.5 1.7.3 3.3-.7 4.8-1.3-.7-2.3-1.7-3-2.9-2.7 1.4-5.8 1.2-8.8-.2z" /><path d="M11 8c-.4-1-.4-2 0-3" /></>),
  mouse: S(<><circle cx="12" cy="13" r="5.5" /><circle cx="7.5" cy="8" r="2.5" /><circle cx="16.5" cy="8" r="2.5" /><path d="M12 18.5c1 .5 2.2.5 3.2 0M17.5 16c1.8.6 2.8 1.8 3 3.4" /><circle cx="10.2" cy="12.5" r="0.6" fill="currentColor" /><circle cx="13.8" cy="12.5" r="0.6" fill="currentColor" /></>),
  tiger: S(<><circle cx="12" cy="12" r="6.5" /><path d="M7 7.5 5.5 4l3 1.4M17 7.5 18.5 4l-3 1.4M9.5 12h.01M14.5 12h.01M10 15c.7.7 1.3 1 2 1s1.3-.3 2-1M8.5 10.5 7 9.5M15.5 10.5 17 9.5M10.5 13.5h3" /></>),
  rabbit: S(<><circle cx="12" cy="15" r="5" /><path d="M9.5 10.5C8.5 7.5 8.2 4.5 9.2 3c1-1 2.2 1 2.8 4M14.5 10.5c1-3 1.3-6 .3-7.5-1-1-2.2 1-2.8 4" /><circle cx="10.3" cy="14.5" r="0.6" fill="currentColor" /><circle cx="13.7" cy="14.5" r="0.6" fill="currentColor" /><path d="M12 16.5v.8" /></>),
  frog: S(<><path d="M4.5 13a7.5 5.5 0 0 1 15 0c0 3-2.5 5.5-7.5 5.5S4.5 16 4.5 13z" /><circle cx="8.5" cy="7.5" r="2.4" /><circle cx="15.5" cy="7.5" r="2.4" /><circle cx="8.5" cy="7.5" r="0.6" fill="currentColor" /><circle cx="15.5" cy="7.5" r="0.6" fill="currentColor" /><path d="M10 14c.7.7 1.3 1 2 1s1.3-.3 2-1" /></>),
  wolf: S(<><path d="M12 4 7 7.5 5 13c-.6 2 .8 4.5 3 5.5 1.2.6 2.6.9 4 .9s2.8-.3 4-.9c2.2-1 3.6-3.5 3-5.5l-2-5.5z" /><path d="M9 9.5 7.5 8.5M15 9.5 16.5 8.5M10 13h.01M14 13h.01M12 15v1" /></>),
  bear: S(<><circle cx="12" cy="13" r="6" /><circle cx="6.5" cy="7.5" r="2.4" /><circle cx="17.5" cy="7.5" r="2.4" /><ellipse cx="12" cy="14.5" rx="2.6" ry="2" /><circle cx="10" cy="11.5" r="0.6" fill="currentColor" /><circle cx="14" cy="11.5" r="0.6" fill="currentColor" /><path d="M12 13.2v.6" /></>),
  panda: S(<><circle cx="12" cy="12" r="6.5" /><circle cx="6.5" cy="7" r="2.4" /><circle cx="17.5" cy="7" r="2.4" /><ellipse cx="9.2" cy="11.5" rx="1.6" ry="2" fill="currentColor" /><ellipse cx="14.8" cy="11.5" rx="1.6" ry="2" fill="currentColor" /><path d="M10.5 16c.5.6 1 .9 1.5.9s1-.3 1.5-.9" /></>),
  lion: S(<><circle cx="12" cy="12" r="5.5" /><path d="M12 3.5c-2 0-3.4.8-4.3 2M12 3.5c2 0 3.4.8 4.3 2M20.5 12c0-2-.8-3.4-2-4.3M20.5 12c0 2-.8 3.4-2 4.3M12 20.5c-2 0-3.4-.8-4.3-2M12 20.5c2 0 3.4-.8 4.3-2M3.5 12c0-2 .8-3.4 2-4.3M3.5 12c0 2 .8 3.4 2 4.3" /><circle cx="10.2" cy="11.5" r="0.6" fill="currentColor" /><circle cx="13.8" cy="11.5" r="0.6" fill="currentColor" /><path d="M12 13v.8M10.4 15.2c.5.5 1 .8 1.6.8s1.1-.3 1.6-.8" /></>),
  duck: S(<><path d="M13 7a4 4 0 0 1 4 4c0 1-.2 1.8-.6 2.5 2 .8 3.2 2.3 3.6 4.5-2.3 1.2-4.8 1.8-7.5 1.8-4 0-7-1.6-8.5-4.3 1-.8 1.7-1.6 2-2.6.5-1.6 1.7-2.8 3.3-3.3" /><path d="M17 10.2 20.5 11 17 12.2M12.2 10h.01" /></>),
  shark: S(<><path d="M3 13c2.5-.6 4.5-2 6-4.2.8 1 1.7 1.6 2.8 1.9C12.6 8.6 13.5 7 15 5.8c1 2 1.4 3.7 1.2 5.2 2 .8 3.3 2.3 3.8 4.5-2 1.7-4.3 2.7-7 3-3.4.4-6.3-.2-9-1.3z" /><path d="M12 15.5c.4.5 1.2.5 1.6 0M9 13h.01" /></>),
  dino: S(<><path d="M5 17c-1-2-1-4.5 0-7 1-2.4 3-4 5.5-4 1.2 0 2.2.3 3.1.8L17 4l.6 3c.9.8 1.4 2 1.4 3.4 0 1.6-.7 2.9-2 3.8.2.8.2 1.6 0 2.4M8 17v3M13 17.2V20" /><circle cx="15" cy="8.8" r="0.6" fill="currentColor" /></>),
  crab: S(<><ellipse cx="12" cy="13" rx="5.5" ry="4" /><path d="M6.8 10 4.5 7.5M17.2 10l2.3-2.5M4.5 7.5 2.5 8M4.5 7.5 5 5.3M19.5 7.5 21.5 8M19.5 7.5 19 5.3M7.2 16 5.5 18.5M16.8 16l1.7 2.5M9.5 9.3 8.5 6.5M14.5 9.3l1-2.8" /><circle cx="10" cy="12" r="0.6" fill="currentColor" /><circle cx="14" cy="12" r="0.6" fill="currentColor" /></>),

  // ── mâncare ──
  corn: S(<><path d="M12 3c-2.2 2.4-3.4 5-3.4 8 0 3.4 1.3 6.4 3.4 9 2.1-2.6 3.4-5.6 3.4-9 0-3-1.2-5.6-3.4-8z" /><path d="M10 7.5h4M9.5 10.5h5M9.5 13.5h5M10 16.5h4M12 4v15.5" /></>),
  mushroom: S(<><path d="M4.5 12a7.5 5.5 0 0 1 15 0z" /><path d="M9.5 12v4.5a2.5 2.5 0 0 0 5 0V12" /><circle cx="9" cy="8.5" r="1.1" /><circle cx="14.5" cy="7.5" r="1.4" /><circle cx="16.5" cy="10.5" r="1" /></>),
  tomato: S(<><circle cx="12" cy="13.5" r="6.5" /><path d="M12 7c-1 0-1.6-.6-1.8-1.6 1-.4 2-.5 3 0-.4.9-.8 1.6-1.2 1.6zM8.6 8.4l1.8 1M15.4 8.4l-1.8 1M12 7.5v2" /></>),
  grapes: S(<><circle cx="12" cy="7" r="2" /><circle cx="9" cy="10" r="2" /><circle cx="15" cy="10" r="2" /><circle cx="12" cy="12.2" r="2" /><circle cx="7.5" cy="14" r="2" /><circle cx="16.5" cy="14" r="2" /><circle cx="10.3" cy="16.5" r="2" /><circle cx="13.7" cy="16.5" r="2" /><path d="M12 5c0-1.4 1-2.6 2.4-3" /></>),
  melon: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17M5.5 8c2 1.2 4.2 1.8 6.5 1.8S16.5 9.2 18.5 8M5.5 16c2-1.2 4.2-1.8 6.5-1.8s4.5.6 6.5 1.8" /></>),
  orange: S(<><circle cx="12" cy="13" r="7" /><path d="M12 6c0-1.4 1-2.6 2.6-3M12 6c-.6-1.4-1.8-2.2-3.2-2.2M12 6v2" /></>),
  lemon: S(<><ellipse cx="12" cy="12.5" rx="7.5" ry="6" /><path d="M4.8 11c.6-.4 1.2-.2 1.6.2M19.2 11c-.6-.4-1.2-.2-1.6.2" /></>),
  pineapple: S(<><ellipse cx="12" cy="15" rx="5" ry="6" /><path d="M8.5 10.5 7 5.5c1.8 0 3 .8 3.6 2.2M12 9.5 12 3.5c1 1 1.5 2.3 1.4 3.7M15.5 10.5 17 5.5c-1.8 0-3 .8-3.6 2.2M8 13l8 4M8 16l8-4M8 10.5l8 0" /></>),
  peach: S(<><circle cx="12" cy="13.5" r="6.5" /><path d="M12 7c-.7-1.6-.4-3 .8-4.2M9 8.5c-1-.7-2.2-1-3.4-.8M15 8.5c1-.7 2.2-1 3.4-.8M12 7.5c-1.4 1.4-2.1 3.2-2.1 5.2" /></>),
  cherry: S(<><circle cx="7.5" cy="16" r="3.2" /><circle cx="16" cy="16.5" r="3.2" /><path d="M7.5 12.8C8.5 8.5 11 5.8 14.5 4.3M16 13.3C15.5 9.5 14 6.8 11.5 5" /></>),
  strawberry: S(<><path d="M12 20c-3.5-1.6-5.8-4.3-5.8-7.6 0-2.2 1.3-3.9 3.3-4.6.9-.3 1.7-.4 2.5-.4s1.6.1 2.5.4c2 .7 3.3 2.4 3.3 4.6 0 3.3-2.3 6-5.8 7.6z" /><path d="M12 7.4c-.5-1.4-1.5-2.4-3-3 0 1.6.5 2.8 1.5 3.6M12 7.4c.5-1.4 1.5-2.4 3-3 0 1.6-.5 2.8-1.5 3.6M9.5 11.5h.01M12 13h.01M14.5 11.5h.01M10.8 15.5h.01M13.2 15.5h.01" /></>),
  icecream: S(<><path d="M8 11h8l-3.2 8.2a1.2 1.2 0 0 1-1.6 0z" /><circle cx="10" cy="8" r="2.4" /><circle cx="14" cy="8" r="2.4" /><circle cx="12" cy="5.6" r="2.2" /></>),
  cookie: S(<><circle cx="12" cy="12" r="8.5" /><circle cx="9.5" cy="9.5" r="1" fill="currentColor" /><circle cx="14.5" cy="10.5" r="1.1" fill="currentColor" /><circle cx="10.5" cy="14.5" r="1.1" fill="currentColor" /><circle cx="15" cy="15" r="1" fill="currentColor" /><circle cx="12.2" cy="12.2" r="0.9" fill="currentColor" /></>),
  chocolate: S(<><rect x="4.5" y="6.5" width="15" height="11" rx="2" /><path d="M4.5 10.2h15M4.5 13.8h15M9.7 6.5v11M14.3 6.5v11" /></>),
  candy: S(<><circle cx="12" cy="12" r="4.5" /><path d="M7.8 10.2 4 7.5v9l3.8-2.7M16.2 10.2 20 7.5v9l-3.8-2.7M10 10.5c1-.7 2.4-.7 3.5 0M10 13.5c1 .7 2.4.7 3.5 0" /></>),
  honey: S(<><path d="M9 8h6l1.2 10.2a1.8 1.8 0 0 1-1.8 2H9.6a1.8 1.8 0 0 1-1.8-2z" /><path d="M8 8V6.5A1.5 1.5 0 0 1 9.5 5h5A1.5 1.5 0 0 1 16 6.5V8M10.2 12.5c1.2 1 2.4 1 3.6 0M12 12v3.5" /></>),
  milk: S(<><path d="M8 9h8v9.5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 18.5z" /><path d="M8 9l1.5-4h5L16 9M9.5 5h5" /></>),
  broccoli: S(<><path d="M8.5 20v-5.5M15.5 20v-5.5M8.5 14.5c-2 0-3.5-1.3-3.5-3 0-1.5 1-2.6 2.4-2.9.1-1.9 1.5-3.4 3.3-3.7 1.2-.2 2.3.1 3.1.8.8-.7 1.9-1 3-.8 1.9.4 3.2 2 3.2 4 0 1.6-1.3 2.9-3 3.2" /></>),
  carrot: S(<><path d="M12 20c-2-2.8-4.2-6.2-5.2-9.2 2.4-1.3 5-1.3 7.4 0-.2 1.5-.1 3 .2 4.4M12 20c1.6-1.3 3-3 4-5-1.6-1.3-3.4-1.9-5.3-1.8" /><path d="M12.5 9.5c.3-1.9 1.4-3.4 3.2-4.5.2 1.9-.2 3.4-1.2 4.6M11 8.5C10.3 6.9 8.9 5.7 7 5c-.2 1.9.2 3.4 1.3 4.6" /></>),
  potato: S(<><ellipse cx="12" cy="12" rx="8" ry="6" transform="rotate(-12 12 12)" /><circle cx="9" cy="11" r="0.7" fill="currentColor" /><circle cx="13" cy="9.5" r="0.7" fill="currentColor" /><circle cx="14.5" cy="13.5" r="0.7" fill="currentColor" /></>),
  pepper: S(<><path d="M12 7c-2.8 0-5 2.2-5 5.2 0 3.6 2.4 6.8 5 7.8 2.6-1 5-4.2 5-7.8C17 9.2 14.8 7 12 7z" /><path d="M12 7V4.5M12 4.5c1 0 1.8-.5 2.2-1.4" /></>),
  cheese: S(<><path d="M4 16.5 12.5 5H20v11.5z" /><circle cx="9.5" cy="13" r="1.2" /><circle cx="14.5" cy="12.5" r="0.9" /><circle cx="16.5" cy="15" r="1.1" /></>),
  // ── obiecte ──
  hat: S(<><path d="M6 16h12M12 15.5c-2.6 0-4.2-1.4-4.2-3.4 0-1 .3-1.8.8-2.4.7-.9 1.8-1.5 3.4-1.5s2.7.6 3.4 1.5c.5.6.8 1.4.8 2.4 0 2-1.6 3.4-4.2 3.4z" /><path d="M8.4 12.8h7.2M12 8.2V12" /></>),
  mic8ball: S(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="11" r="3.4" /><path d="M9 9.6c1-1.2 2-1.8 3-1.8s2 .6 3 1.8" /></>),
  guitar: S(<><path d="M15.5 4.5 19 8M17.2 6.3 14 9.5M13.7 10.2c1 1 1.4 2.2 1 3.2l-1.7 1.7 1.2 1.2-1.7 1.7c-1 .7-2.2.8-3.3.3-1.5-.7-2-2.3-1.3-3.8-.5-1.1-.4-2.3.3-3.3 1-1.4 2.8-1.8 4.2-1.1" /><circle cx="10.2" cy="13.5" r="1.6" /></>),
  piano: S(<><rect x="3.5" y="6.5" width="17" height="11" rx="1.6" /><path d="M8.2 6.5v7M12 6.5v7M15.8 6.5v7M3.5 13.5h17" /><rect x="6.7" y="6.5" width="2.6" height="4.5" fill="currentColor" /><rect x="10.5" y="6.5" width="2.6" height="4.5" fill="currentColor" /><rect x="14.3" y="6.5" width="2.6" height="4.5" fill="currentColor" /></>),
  trumpet: S(<><path d="M4 11h6l4-3v8l-4-3M10 11h7.5M17.5 8.5c2 0 3.5 1.6 3.5 3.5s-1.5 3.5-3.5 3.5" /><path d="M6 11v2.5M8.2 11v2.5" /></>),
  violin: S(<><path d="M12 21c-2.2 0-3.6-1.4-3.6-3.2 0-1 .4-1.9 1.1-2.5-.7-.6-1.1-1.5-1.1-2.5 0-1.8 1.4-3.2 3.6-3.2s3.6 1.4 3.6 3.2c0 1-.4 1.9-1.1 2.5.7.6 1.1 1.5 1.1 2.5 0 1.8-1.4 3.2-3.6 3.2z" /><path d="M12 9.6V4M12 4l2.2-1.2M10 12h4" /></>),
  tennis: S(<><circle cx="12" cy="12" r="8.5" /><path d="M4.5 9c2.8 1.2 5 3.4 6.2 6.2M13.3 6.2c-2.8 1.2-5 3.4-6.2 6.2M19.5 9c-2.8 1.2-5 3.4-6.2 6.2M13.3 6.2c2.8 1.2 5 3.4 6.2 6.2" /></>),
  basketball: S(<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5v17M6 6c1.8 1.8 2.8 4 2.8 6s-1 4.2-2.8 6M18 6c-1.8 1.8-2.8 4-2.8 6s1 4.2 2.8 6" /></>),
  football: S(<><ellipse cx="12" cy="12" rx="8.5" ry="6.2" /><path d="M12 9.2v5.6M9.5 10.8h5M9.5 13.2h5M4.2 10.8c1.6.5 2.8 1.4 3.6 2.6M19.8 10.8c-1.6.5-2.8 1.4-3.6 2.6" /></>),
  volleyball: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5c2 3.2 2.8 6.6 2.2 10.2M20.2 9.5c-3.2.4-6.3-.4-9.1-2.4M8 20c-.6-3.4-.2-6.6 1.3-9.4M20 15c-3-1.4-5-3.6-6-6.4M5.2 8.2c2.4 2.2 4 4.8 4.6 7.8" /></>),
  school: S(<><path d="M4 20V10l8-5.5L20 10v10z" /><path d="M4 20h16M9.5 20v-5.5h5V20M9 11.5h1.5M13.5 11.5H15M12 4.5V2.8" /></>),
  castle: S(<><path d="M4 20V7.5h3V5h3v2.5h4V5h3v2.5h3V20zM4 20h16M10 20v-5.5a2 2 0 0 1 4 0V20M7.5 11h2M14.5 11h2" /></>),
  phone: S(<><rect x="7" y="3.5" width="10" height="17" rx="2" /><path d="M10.5 6h3M11 17.8h2" /></>),
  drop: S(<><path d="M12 3.5c-3 3.8-5 6.6-5 9.4 0 3.2 2.2 5.6 5 5.6s5-2.4 5-5.6c0-2.8-2-5.6-5-9.4z" /></>),
  bed: S(<><path d="M3 18V9M3 13.5h18V18M3 13.5c2.2 0 3.3-2 3-3.8C5.6 8 4.4 7 3 7v6.5zM21 11.5c0-1.7-1.3-3-3-3h-7.5v5" /><path d="M8.2 11.5V8.5" /></>),
  scooter: S(<><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="18" r="2.2" /><path d="M8.2 18h7.6M18 15.8V9.5a1.5 1.5 0 0 0-1.5-1.5H11M11 8 8 18M11 5.5v2.5" /></>),
  broom: S(<><path d="M14 3.5 9 12M7 12h8l1.5 6.5c-3 1.5-5 1.5-8 0z" /><path d="M9 14.5l-.7 4M11.2 14.8l-.3 4.2M13.4 14.8l.3 4.2M15.5 14.5l.7 4" /></>),
  teddy: S(<><circle cx="12" cy="10.5" r="4.2" /><circle cx="8" cy="6.5" r="2.1" /><circle cx="16" cy="6.5" r="2.1" /><circle cx="6.5" cy="15.5" r="2" /><circle cx="17.5" cy="15.5" r="2" /><path d="M12 14.7v3.6M9.5 20c.6-1.2 1.5-1.8 2.5-1.8s1.9.6 2.5 1.8" /><circle cx="10.4" cy="10" r="0.5" fill="currentColor" /><circle cx="13.6" cy="10" r="0.5" fill="currentColor" /></>),
  doll: S(<><circle cx="12" cy="8" r="3.2" /><path d="M8.5 5c-1.2-1.2-1.2-2.6-.2-3.2 1-.5 2.2.3 3.7 1.8 1.5-1.5 2.7-2.3 3.7-1.8 1 .6 1 2-.2 3.2M7.5 20c0-3.6 1.6-6 4.5-7.5 2.9 1.5 4.5 3.9 4.5 7.5z" /><circle cx="10.8" cy="8" r="0.5" fill="currentColor" /><circle cx="13.2" cy="8" r="0.5" fill="currentColor" /></>),
  yoyo: S(<><circle cx="12" cy="15.5" r="5" /><circle cx="12" cy="15.5" r="1.8" /><path d="M12 10.5C12 7 10 4.5 7 3.5M7 3.5c-1.2 1-1.6 2.4-1 3.6" /></>),
  drum: S(<><ellipse cx="12" cy="8.5" rx="7.5" ry="3" /><path d="M4.5 8.5v7c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-7M7.5 11.2 5.5 17.5M16.5 11.2 18.5 17.5M8.2 10.5l2 5.2M15.8 10.5l-2 5.2" /></>),
  // ── natură, transport, diverse ──
  rainbow: S(<><path d="M3.5 17.5a8.5 8.5 0 0 1 17 0M6.5 17.5a5.5 5.5 0 0 1 11 0M9.5 17.5a2.5 2.5 0 0 1 5 0" /></>),
  wave: S(<><path d="M3 10c2-2.4 4-2.4 6 0s4 2.4 6 0 4-2.4 6 0M3 15c2-2.4 4-2.4 6 0s4 2.4 6 0 4-2.4 6 0" /></>),
  moonA: S(<><path d="M14.5 3.5A8.5 8.5 0 1 0 20.5 13c-2.6.6-5.2-.4-6.8-2.5A8 8 0 0 1 14.5 3.5z" /></>),
  moonB: S(<><path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5c-2.4-.2-4.6.4-6.3 1.6a7.6 7.6 0 0 1-2.2-10.1z" /></>),
  sunface: S(<><circle cx="12" cy="12" r="5" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" /><path d="M10 13c.6.7 1.2 1 2 1s1.4-.3 2-1M10 10.5h.01M14 10.5h.01" /></>),
  moonface: S(<><circle cx="12" cy="12" r="8.5" /><path d="M9 13.5c.8 1 1.8 1.5 3 1.5s2.2-.5 3-1.5" /><circle cx="9" cy="10.5" r="0.7" fill="currentColor" /><circle cx="15" cy="10.5" r="0.7" fill="currentColor" /><path d="M17.5 6.5c-1 .3-1.8 1-2.2 2M18 12.5c-1-.2-2-.7-2.6-1.5" /></>),
  tornado: S(<><path d="M4 6h16M6 9.5h12M8 13h8M10 16.5h4M11 20h2" /></>),
  helicopter: S(<><path d="M7 11h7.5c2.2 0 4 1.4 4.5 3.5.3 1.2-.3 2.5-1.5 2.5H8c-1.7 0-3-1.3-3-3 0-1.3.8-2.4 2-2.8" /><path d="M12.5 11V8.5H7.5M4.5 8.5h11M8 17v2.5M16 17v2.5M18.5 14.5h2.5" /></>),
  train: S(<><rect x="6" y="4.5" width="12" height="12" rx="2.5" /><path d="M6 10h12M8.5 13.2h.01M15.5 13.2h.01M8 16.5l-2 3.5M16 16.5l2 3.5M9 4.5V2.8h6v1.7" /></>),
  bus: S(<><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M4 10.5h16M7.5 13.2h.01M16.5 13.2h.01M7 16v2M17 16v2M8 5v5.5M12 5v5.5M16 5v5.5" /></>),
  ship: S(<><path d="M5 14l1.5-4.5h11L19 14M4 14c1.2 1.4 2.6 2.1 4.2 2.1h7.6c1.6 0 3-.7 4.2-2.1M12 9.5V4M8.5 6h7" /></>),
  snowman: S(<><circle cx="12" cy="16" r="4.5" /><circle cx="12" cy="9" r="3.2" /><path d="M12 5.8V3.5M12 3.5l2.2 1M9.5 11.5h5M6.5 16h-2M19.5 16h-2" /><circle cx="11" cy="8.6" r="0.5" fill="currentColor" /><circle cx="13" cy="8.6" r="0.5" fill="currentColor" /></>),
  umbrella: S(<><path d="M3.5 12a8.5 8.5 0 0 1 17 0c-1.5-1-3-1-4.2 0-1.2-1-2.7-1-4.3 0-1.6-1-3.1-1-4.3 0-1.2-1-2.7-1-4.2 0z" /><path d="M12 12v6.5a2 2 0 0 1-4 0" /></>),
  pawn: S(<><circle cx="12" cy="6.5" r="2.5" /><path d="M9.8 10.5c-.7 1-1 2.2-1 3.5 0 1.3.3 2.5 1 3.5M14.2 10.5c.7 1 1 2.2 1 3.5 0 1.3-.3 2.5-1 3.5M8 20h8M9.6 17.5h4.8" /></>),
  king: S(<><path d="M12 3v2.5M10.5 4.2h3M8 20h8M9.5 20c0-3-.7-5-1.5-6.5h8c-.8 1.5-1.5 3.5-1.5 6.5M8 13.5h8" /><circle cx="12" cy="10" r="1.8" /></>),
  queen: S(<><path d="M6.5 8.5 8 17h8l1.5-8.5-3.5 3-2-5-2 5z" /><circle cx="6" cy="7" r="1.2" /><circle cx="12" cy="5.2" r="1.2" /><circle cx="18" cy="7" r="1.2" /><path d="M8 17h8l.5 3H7.5z" /></>),
  rook: S(<><path d="M6.5 20h11M8 20V9.5h8V20M8 9.5V5.5h2.2V7h1.8V5.5h1.8V7H15.5V5.5h2.5V9.5z" /></>),
  bishop: S(<><circle cx="12" cy="5.5" r="1.8" /><path d="M12 8c-2 1.2-3.2 3-3.2 5 0 1.6 1 2.8 2.2 3.6h2c1.2-.8 2.2-2 2.2-3.6 0-2-1.2-3.8-3.2-5zM9 16.6h6l.6 3.4H8.4z" /></>),

  mic: S(<><rect x="9.2" y="3.5" width="5.6" height="10" rx="2.8" /><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6" /></>),
  cup: S(<><path d="M7 8h9l-1 10.2a1.8 1.8 0 0 1-1.8 1.8h-3.4A1.8 1.8 0 0 1 8 18.2z" /><path d="M16 10h1.8a2 2 0 0 1 0 4H15.6M12.5 5.5 14 2.5" /></>),
  onion: S(<><path d="M12 20c-3.2 0-5.5-2.4-5.5-5.6 0-3.4 2.4-6 4.2-7.6.8-.7 1.2-1.6 1.3-2.8.1 1.2.5 2.1 1.3 2.8 1.8 1.6 4.2 4.2 4.2 7.6 0 3.2-2.3 5.6-5.5 5.6z" /><path d="M9.5 12.5c1.5 1 3.5 1 5 0M10 15.8c1.2.7 2.8.7 4 0" /></>),
  sock: S(<><path d="M9 4h5v8c0 0 4 .8 4 4.5S15.5 21 12 21c-2.2 0-3.7-1.2-3.7-2.8 0-1.2.7-2 2-2.5" /><path d="M9 7.5h5" /></>),
  cucumber: S(<><ellipse cx="12" cy="12" rx="4.2" ry="8.5" transform="rotate(38 12 12)" /><path d="M8.8 15.2h.01M11 12.8h.01M13.4 10.4h.01M15.2 8.2h.01" /></>),
  clockA: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 6.5V12l3.5 2.5" /></>),
  clockB: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 6.5V12h4" /></>),
  basket: S(<><path d="M4.5 10h15l-1.8 8.6a1.8 1.8 0 0 1-1.8 1.4H8.1a1.8 1.8 0 0 1-1.8-1.4z" /><path d="M8 10c0-3.3 1.6-5.5 4-5.5s4 2.2 4 5.5M8.8 13.5l.6 4M15.2 13.5l-.6 4M12 13.5v4.5" /></>),
  kite: S(<><path d="M12 2.5 18.5 10 12 17.5 5.5 10z" /><path d="M12 2.5v15M5.5 10h13M12 17.5c.5 1.5.2 2.8-1 4M11 21.5c1 0 1.6-.5 1.8-1.5" /></>),
  planet: S(<><circle cx="12" cy="12" r="5.5" /><path d="M4 15.5c-1.3-.8-2-1.8-1.8-2.6.3-1.2 2.3-1.8 5.3-1.4M20 8.5c1.3.8 2 1.8 1.8 2.6-.3 1.2-2.3 1.8-5.3 1.4" /><ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-18 12 12)" /></>),
  chair: S(<><path d="M7 4h10v7H7zM7 11h10M8 11v9M16 11v9M8 15h8" /></>),
  printer: S(<><path d="M7 8V4h10v4" /><rect x="3.5" y="8" width="17" height="8" rx="2.5" /><path d="M7 13h10v7H7z" /><circle cx="17" cy="11" r="1" fill="currentColor" stroke="none" /></>),
  user: S(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.2-3.5 3.9-5 7-5s5.8 1.5 7 5" /></>),
  gear: S(<><circle cx="12" cy="12" r="3.2" /><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" /></>),

};

export type GlyphName = keyof typeof G;

export const Glyph: React.FC<{ name: string; size?: number; className?: string }> = ({
  name,
  size = 24,
  className,
}) => (
  <span className={className} style={{ display: "inline-flex", width: size, height: size, flex: "none" }}>
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {G[name] ?? G.spark}
    </svg>
  </span>
);

/** joc (id) → glifă */
const GAME_GLYPH: Record<string, string> = {
  calc: "plus", flash: "bolt", read: "eyes", pairs: "cards", color: "palette",
  digits: "digits", react: "balloon", odd: "search", order: "flag", cmp: "scale",
  simon: "notes", count: "apple", blank: "question", green: "dotgreen", seq: "chart",
  even: "repeat", tbl: "multiply", tf: "check", mx: "mountain", miss: "letters",
  typo: "pen", vow: "vowel", abc: "alphabet", recall: "clipboard", size: "circle",
  dice: "dice", logic: "puzzle", est: "telescope", rev: "reverse", anag: "shuffle",
  pic: "frame", syl: "bricks", lcount: "countletters", back: "backarrow", where: "pin",
  pat: "squares", nback: "loop", gone: "detective", hunt: "magnifier2", clock: "clock",
  sent: "book", syn: "handshake", pattern: "diamond", money: "cart", cal: "calendar",
  chess: "chess", dame: "checker", duel: "swords", redball: "ball", online: "globe",
  num: "digits", let: "letters", mem: "brain", att: "target", spec: "sparkle",
};

const GAME_ART: Record<string, string> = {
  calc: "/games/calc.webp",
  flash: "/games/flash.webp",
  read: "/games/read.webp",
  pairs: "/games/pairs.webp",
  color: "/games/color.webp",
  digits: "/games/digits.webp",
  react: "/games/react.webp",
  odd: "/games/odd.webp",
  order: "/games/order.webp",
  cmp: "/games/cmp.webp",
  simon: "/games/simon.webp",
  count: "/games/count.webp",
  blank: "/games/blank.webp",
  green: "/games/green.webp",
  seq: "/games/seq.webp",
  even: "/games/even.webp",
  tbl: "/games/tbl.webp",
  tf: "/games/tf.webp",
  mx: "/games/mx.webp",
  miss: "/games/miss.webp",
  typo: "/games/typo.webp",
  vow: "/games/vow.webp",
  abc: "/games/abc.webp",
  recall: "/games/recall.webp",
  size: "/games/size.webp",
  dice: "/p21/games/dice-s2b.webp",
  logic: "/games/logic.webp",
  est: "/games/est.webp",
  rev: "/games/rev.webp",
  anag: "/games/anag.webp",
  pic: "/games/pic.webp",
  syl: "/games/syl.webp",
  lcount: "/games/lcount.webp",
  back: "/ui/back.webp",
  where: "/games/where.webp",
  pat: "/games/pat.webp",
  nback: "/games/nback.webp",
  gone: "/games/gone.webp",
  hunt: "/games/hunt.webp",
  clock: "/games/clock.webp",
  sent: "/games/sent.webp",
  syn: "/games/syn.webp",
  pattern: "/games/pattern.webp",
  money: "/games/money.webp",
  cal: "/games/cal.webp",
  chess: "/games/chess.webp",
  dame: "/games/dame.webp",
  duel: "/games/duel.webp",
  redball: "/games/redball.webp",
  online: "/games/online.webp",
  num: "/games/num.webp",
  let: "/games/let.webp",
  mem: "/games/mem.webp",
  att: "/games/att.webp",
  spec: "/games/spec.webp",
};

/** P12: fiecare joc are propria ilustrație colorată (stilul toy); la eroare de
 * încărcare se cade înapoi la glifa contur (Pictogramele negre rămân de siguranță). */
export const GameIcon: React.FC<{ id: string; size?: number; className?: string; fillPercent?: number }> = ({
  id,
  size = 24,
  className,
  fillPercent,
}) => {
  const [failed, setFailed] = useState(false);
  const art = GAME_ART[id];
  if (art && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- P12: ilustrație cu fallback onError + lazy loading
      <img
        src={art}
        alt={""}
        aria-hidden={"true"}
        width={size}
        height={size}
        loading={"lazy"}
        decoding={"async"}
        onError={() => setFailed(true)}
        className={className}
        style={
          fillPercent !== undefined
            ? { width: `${fillPercent}%`, height: "auto", aspectRatio: "1 / 1", objectFit: "contain" }
            : { width: size, height: size, objectFit: "contain" }
        }
      />
    );
  }
  return <Glyph name={GAME_GLYPH[id] ?? "spark"} size={size} className={className} />;
};

/** Comenzi (înapoi/pauză/reluare/închide/ajutor/favorit) — simboluri simple, groase,
 * violet închis (SVG inline, fără fețe și fără imagini raster). */
export const UiIcon: React.FC<{
  name: "back" | "pause" | "play" | "close" | "help" | "favorite";
  size?: number;
  className?: string;
  filled?: boolean;
}> = ({ name, size = 20, className, filled }) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "var(--h-253358)",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  if (name === "back") {
    return (
      <svg {...common} strokeWidth={3.4}>
        <path d="M20 12H5" />
        <path d="M11 6l-6 6 6 6" />
      </svg>
    );
  }
  if (name === "pause") {
    return (
      <svg {...common} strokeWidth={3.4}>
        <path d="M9 5v14" />
        <path d="M15 5v14" />
      </svg>
    );
  }
  if (name === "play") {
    return (
      <svg {...common} strokeWidth={3.4} fill="var(--h-253358)">
        <path d="M8 5.5v13l11-6.5z" />
      </svg>
    );
  }
  if (name === "close") {
    return (
      <svg {...common} strokeWidth={3.4}>
        <path d="M6 6l12 12" />
        <path d="M18 6L6 18" />
      </svg>
    );
  }
  if (name === "help") {
    return (
      <svg {...common} strokeWidth={3}>
        <path d="M8.6 8.6a3.5 3.5 0 1 1 5.1 3.2c-1.1.5-1.7 1.2-1.7 2.4" />
        <circle cx="12" cy="18.2" r="0.6" fill="var(--h-253358)" stroke="none" />
      </svg>
    );
  }
  // favorite = inimă (plină când e activă)
  return (
    <svg {...common} strokeWidth={3.2} fill={filled ? "var(--h-253358)" : "none"}>
      <path d="M12 20.2s-7.2-4.4-7.2-9.4a3.9 3.9 0 0 1 7.2-2.1 3.9 3.9 0 0 1 7.2 2.1c0 5-7.2 9.4-7.2 9.4z" />
    </svg>
  );
};

/** emoji (caracter) → glifă — pentru textele/conținutul care mai conțin emoji */
const EMOJI_GLYPH: Record<string, string> = {
  "➕": "plus",
  "⚡": "bolt",
  "👀": "eyes",
  "🃏": "cards",
  "🎨": "palette",
  "🔢": "digits",
  "🎈": "balloon",
  "🔍": "search",
  "🏁": "flag",
  "⚖️": "scale",
  "⚖": "scale",
  "🎵": "notes",
  "🍎": "apple",
  "❓": "question",
  "🟢": "dotgreen",
  "📈": "chart",
  "🔁": "repeat",
  "✖️": "multiply",
  "✖": "multiply",
  "✅": "check",
  "✓": "check",
  "✔️": "check",
  "🏔️": "mountain",
  "🏔": "mountain",
  "🔤": "letters",
  "📝": "pen",
  "🅰️": "vowel",
  "🔠": "alphabet",
  "📋": "clipboard",
  "⭕": "circle",
  "🎲": "dice",
  "🧐": "puzzle",
  "🔭": "telescope",
  "🔙": "reverse",
  "🔀": "shuffle",
  "🖼️": "frame",
  "🖼": "frame",
  "🧱": "bricks",
  "🔡": "countletters",
  "↩️": "backarrow",
  "📍": "pin",
  "🔲": "squares",
  "🔂": "loop",
  "🕵️": "detective",
  "🔎": "magnifier2",
  "🕒": "clock",
  "📖": "book",
  "🤝": "handshake",
  "🔷": "diamond",
  "🛒": "cart",
  "📅": "calendar",
  "♟️": "chess",
  "♟": "chess",
  "🔴": "checker",
  "⚔️": "swords",
  "⚽": "ball",
  "🌐": "globe",
  "🧠": "brain",
  "🎯": "target",
  "✨": "sparkle",
  "⭐": "star",
  "🌟": "star",
  "🐱": "cat",
  "🐶": "dog",
  "🏠": "house",
  "☀️": "sun",
  "☀": "sun",
  "🌳": "tree",
  "🚗": "car",
  "🌙": "moon",
  "🐟": "fish",
  "🌸": "flower",
  "✈️": "plane",
  "✈": "plane",
  "🚲": "bike",
  "🐴": "horse",
  "🐄": "cow",
  "🍌": "banana",
  "🍞": "bread",
  "🔑": "key",
  "🦋": "butterfly",
  "🎄": "fir",
  "🎁": "gift",
  "❄️": "snowflake",
  "❄": "snowflake",
  "🔔": "bell",
  "🔒": "lock",
  "💡": "bulb",
  "🚀": "rocket",
  "🤖": "robot",
  "🐣": "chick",
  "🦉": "owl",
  "🏆": "trophy",
  "❤️": "star",
  "❤": "star",
  "❗": "spark",
  "‼️": "spark",
  "🎉": "sparkle",
  "💪": "target",
  "😎": "sparkle",
  "🥇": "trophy",
  "🥈": "trophy",
  "🥉": "trophy",
  "➗": "multiply",
  "📏": "scale",
  "🍕": "apple",
  "🧮": "count",
  "🌱": "spark",
  "💛": "star",
  "🌤️": "sun",
  "🌤": "sun",
  "🧭": "target",
  "👑": "trophy",
  "🗺️": "globe",
  "🗺": "globe",
  "📚": "book",
  "🦊": "cat",
  "🎮": "dice",
  "⌚": "clock",
  "⏱": "clock",
  "☂": "umbrella",
  "⛄": "snowman",
  "✏": "pen",
  "❌": "multiply",
  "🅰": "letters",
  "🌈": "rainbow",
  "🌊": "wave",
  "🌗": "moonA",
  "🌘": "moonB",
  "🌝": "moonface",
  "🌞": "sunface",
  "🌪": "tornado",
  "🌲": "fir",
  "🌽": "corn",
  "🍄": "mushroom",
  "🍅": "tomato",
  "🍇": "grapes",
  "🍉": "melon",
  "🍊": "orange",
  "🍋": "lemon",
  "🍍": "pineapple",
  "🍑": "peach",
  "🍒": "cherry",
  "🍓": "strawberry",
  "🍠": "potato",
  "🍦": "icecream",
  "🍪": "cookie",
  "🍫": "chocolate",
  "🍭": "candy",
  "🍯": "honey",
  "🎅": "hat",
  "🎤": "mic",
  "🎩": "hat",
  "🎱": "mic8ball",
  "🎸": "guitar",
  "🎹": "piano",
  "🎺": "trumpet",
  "🎻": "violin",
  "🎾": "tennis",
  "🏀": "basketball",
  "🏈": "football",
  "🏐": "volleyball",
  "🏫": "school",
  "🏰": "castle",
  "🐑": "sheep",
  "🐒": "monkey",
  "🐔": "chicken",
  "🐕": "dog",
  "🐈": "cat",
  "🐖": "pig",
  "🐘": "elephant",
  "🐙": "octopus",
  "🐝": "bee",
  "🐞": "ladybug",
  "🐢": "turtle",
  "🐦": "bird",
  "🐬": "dolphin",
  "🐭": "mouse",
  "🐁": "mouse",
  "🐯": "tiger",
  "🐰": "rabbit",
  "🐇": "rabbit",
  "🐸": "frog",
  "🐺": "wolf",
  "🐻": "bear",
  "🐼": "panda",
  "🦁": "lion",
  "🦆": "duck",
  "🦈": "shark",
  "🦕": "dino",
  "🦖": "dino",
  "🦀": "crab",
  "👌": "okhand",
  "👍": "thumb",
  "👣": "prints",
  "💧": "drop",
  "💻": "computer",
  "📕": "book",
  "📗": "book",
  "📘": "book",
  "📙": "book",
  "📱": "phone",
  "🔵": "dotblue",
  "🔺": "triangle",
  "🟠": "dotorange",
  "🟡": "dotyellow",
  "🟣": "dotpurple",
  "🕐": "clockA",
  "🕑": "clockB",
  "🕵": "detective",
  "🖍": "pen",
  "🗓": "calendar",
  "😀": "grin",
  "😁": "beam",
  "🙂": "smile",
  "🙃": "frown",
  "🚁": "helicopter",
  "🚂": "train",
  "🚌": "bus",
  "🚙": "car",
  "🚢": "ship",
  "🛏": "bed",
  "🛴": "scooter",
  "🥁": "drum",
  "🥒": "cucumber",
  "🥔": "potato",
  "🥕": "carrot",
  "🥛": "milk",
  "🥤": "cup",
  "🥦": "broccoli",
  "🧀": "cheese",
  "🧃": "milk",
  "🧅": "onion",
  "🧢": "hat",
  "🧤": "okhand",
  "🧦": "sock",
  "🧩": "puzzle",
  "🧸": "teddy",
  "🧹": "broom",
  "🧺": "basket",
  "🪀": "yoyo",
  "🪁": "kite",
  "🪆": "doll",
  "🪐": "planet",
  "🪑": "chair",
  "🫑": "pepper",
  "🌶": "pepper",
  "♔": "king",
  "♚": "king",
  "♕": "queen",
  "♛": "queen",
  "♖": "rook",
  "♜": "rook",
  "♗": "bishop",
  "♝": "bishop",
  "♘": "chess",
  "♞": "chess",
  "♙": "pawn",
  "🕶": "cool",

};

export const Emoji: React.FC<{ code: string; size?: number; className?: string; fillPercent?: number }> = ({
  code,
  size = 24,
  className,
  fillPercent,
}) => {
  const key = code.trim();
  // P12: piesele de joc (animale, fructe, obiecte, forme) au ilustrații
  // colorate în stilul toy — contur navy gros, pastel, mat. Lazy loading.
  const art = PIECE_ART[key];
  const [artFailed, setArtFailed] = useState(false);
  if (art && !artFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- P12: ilustrație cu fallback onError + lazy loading
      <img
        src={art}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className={className}
        style={
          fillPercent !== undefined
            ? { width: `${fillPercent}%`, height: 'auto', aspectRatio: '1 / 1', objectFit: 'contain', display: 'inline-block' }
            : { width: size, height: size, objectFit: 'contain', display: 'inline-block' }
        }
        onError={() => setArtFailed(true)}
      />
    );
  }
  const name = EMOJI_GLYPH[key];
  // Text simplu (litere, cifre, culori-nume) trece neschimbat — nu e emoji.
  if (!name && !/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{FE0F}]/u.test(key)) return <>{code}</>;
  // Necunoscute = conținut de joc (piese, imagini-cuvinte): rămân caracterul,
  // ca să nu se strice mecanica; se înlocuiesc pe măsură ce se adaugă glife.
  if (!name) return <span className={className} style={{ fontSize: size }}>{code}</span>;
  return <Glyph name={name} size={size} className={className} />;
};

export default Glyph;
