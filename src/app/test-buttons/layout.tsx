import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// P14: pagina de test este un instrument intern — nu se indexează în căutare,
// dar rămâne disponibilă prin URL direct pentru verificări.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function TestButtonsLayout({ children }: { children: ReactNode }) {
  return children;
}
