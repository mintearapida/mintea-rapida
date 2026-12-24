import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// P20: biblioteca vizuală este un instrument intern de documentare — nu se indexează
// în căutare și nu apare în navigarea aplicației (nicio legătură din meniuri/copii).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function SistemVizualLayout({ children }: { children: ReactNode }) {
  return children;
}
