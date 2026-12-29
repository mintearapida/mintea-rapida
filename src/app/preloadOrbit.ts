import { preload } from 'react-dom';

// P73 — racheta (.sky) e LCP-ul paginii de start. Preîncărcăm o singură variantă, cea potrivită ecranului,
// ca descărcarea să pornească la începutul paginii, nu după ce JavaScript-ul a randat secțiunea.
export function preloadRachetaOrbit() {
  preload('/orbit-m.webp', { as: 'image', media: '(max-width: 580px)', fetchPriority: 'high' });
  preload('/orbit-t.webp', { as: 'image', media: '(min-width: 581px) and (max-width: 760px)', fetchPriority: 'high' });
  preload('/orbit-d.webp', { as: 'image', media: '(min-width: 761px)', fetchPriority: 'high' });
}
