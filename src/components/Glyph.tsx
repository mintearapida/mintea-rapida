import React from "react";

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
  trophy: S(<><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4.5A2.5 2.5 0 0 0 7 10.5M17 6h2.5A2.5 2.5 0 0 1 17 10.5" /><path d="M12 14v3M8.5 20h7M10 17h4l1 3H9l1-3Z" /></>),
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

export const GameIcon: React.FC<{ id: string; size?: number; className?: string }> = ({
  id,
  size = 24,
  className,
}) => <Glyph name={GAME_GLYPH[id] ?? "spark"} size={size} className={className} />;

/** emoji (caracter) → glifă — pentru textele/conținutul care mai conțin emoji */
const EMOJI_GLYPH: Record<string, string> = {
  "➕": "plus", "⚡": "bolt", "👀": "eyes", "🃏": "cards", "🎨": "palette", "🔢": "digits",
  "🎈": "balloon", "🔍": "search", "🏁": "flag", "⚖️": "scale", "⚖": "scale", "🎵": "notes",
  "🍎": "apple", "❓": "question", "🟢": "dotgreen", "📈": "chart", "🔁": "repeat",
  "✖️": "multiply", "✖": "multiply", "✅": "check", "✓": "check", "✔️": "check",
  "🏔️": "mountain", "🏔": "mountain", "🔤": "letters", "📝": "pen", "🅰️": "vowel",
  "🔠": "alphabet", "📋": "clipboard", "⭕": "circle", "🎲": "dice", "🧐": "puzzle",
  "🔭": "telescope", "🔙": "reverse", "🔀": "shuffle", "🖼️": "frame", "🖼": "frame",
  "🧱": "bricks", "🔡": "countletters", "↩️": "backarrow", "📍": "pin", "🔲": "squares",
  "🔂": "loop", "🕵️": "detective", "🔎": "magnifier2", "🕒": "clock", "📖": "book",
  "🤝": "handshake", "🔷": "diamond", "🛒": "cart", "📅": "calendar", "♟️": "chess",
  "♟": "chess", "🔴": "checker", "⚔️": "swords", "⚽": "ball", "🌐": "globe",
  "🧠": "brain", "🎯": "target", "✨": "sparkle", "⭐": "star", "🌟": "star",
  "🐱": "cat", "🐶": "dog", "🏠": "house", "☀️": "sun", "☀": "sun", "🌳": "tree",
  "🚗": "car", "🌙": "moon", "🐟": "fish", "🌸": "flower", "✈️": "plane", "✈": "plane",
  "🚲": "bike", "🐴": "horse", "🐄": "cow", "🍌": "banana", "🍞": "bread",
  "🔑": "key", "🦋": "butterfly", "🎄": "fir", "🎁": "gift", "❄️": "snowflake",
  "❄": "snowflake", "🔔": "bell", "🔒": "lock", "💡": "bulb", "🚀": "rocket",
  "🤖": "robot", "🐣": "chick", "🦉": "owl", "🏆": "trophy", "❤️": "star", "❤": "star",
  "❗": "spark", "‼️": "spark", "🎉": "sparkle", "💪": "target", "😎": "sparkle",
  "🥇": "trophy", "🥈": "trophy", "🥉": "trophy",
  "➗": "multiply", "📏": "scale", "🍕": "apple", "🧮": "count",
  "🌱": "spark", "💛": "star", "🌤️": "sun", "🌤": "sun", "🧭": "target", "👑": "trophy", "🗺️": "globe", "🗺": "globe", "📚": "book", "🦊": "cat", "🎮": "dice",
};

export const Emoji: React.FC<{ code: string; size?: number; className?: string }> = ({
  code,
  size = 24,
  className,
}) => {
  const name = EMOJI_GLYPH[code.trim()];
  // Necunoscute = conținut de joc (piese, imagini-cuvinte): rămân caracterul,
  // ca să nu se strice mecanica; se înlocuiesc pe măsură ce se adaugă glife.
  if (!name) return <span className={className} style={{ fontSize: size }}>{code}</span>;
  return <Glyph name={name} size={size} className={className} />;
};

export default Glyph;
