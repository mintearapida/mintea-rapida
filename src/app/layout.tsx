import type { Metadata } from "next";
import { preload } from "react-dom";
import type { ReactNode } from "react";
import "@fontsource-variable/nunito";
import "./globals.css";
import "./dashboard.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mintea-rapida.vercel.app"),
  title: {
    // Un singur proprietar al sufixului: titlurile complete vin din
    // metaFor (routeData) — template identitate, altfel brandul se dubla în <title>.
    default: "Mintea Rapidă — jocuri logice pentru minte iute",
    template: "%s",
  },
  description:
    "Șah, dame, duel în doi, exerciții de matematică și lectură, provocări logice — jocuri educative pentru copii, părinți și profesori. Fără reclame, fără chat.",
  applicationName: "Mintea Rapidă",
  keywords: ["jocuri educative", "șah", "dame", "matematică pentru copii", "logică", "educație"],
  openGraph: {
    type: "website",
    locale: "ro_RO",
    url: "https://mintea-rapida.vercel.app",
    siteName: "Mintea Rapidă",
    title: "Mintea Rapidă — jocuri logice pentru minte iute",
    description:
      "Șah, dame, duel în doi, exerciții de matematică și lectură, provocări logice — jocuri educative pentru copii, părinți și profesori.",
    images: [{ url: "/orbit.jpg", width: 1200, height: 630, alt: "Mintea Rapidă — universul jocurilor logice" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mintea Rapidă — jocuri logice pentru minte iute",
    description: "Jocuri educative pentru copii: șah, dame, matematică, lectură, logică.",
    images: ["/orbit.jpg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.png" },
};

// P73 — racheta (.sky) e LCP-ul paginii de start. Preîncărcăm o singură variantă, cea potrivită ecranului,
// ca descărcarea să pornească la începutul paginii, nu după ce JavaScript-ul a randat secțiunea.
function preloadRachetaOrbit() {
  preload('/orbit-m.webp', { as: 'image', media: '(max-width: 580px)', fetchPriority: 'high' });
  preload('/orbit-t.webp', { as: 'image', media: '(min-width: 581px) and (max-width: 760px)', fetchPriority: 'high' });
  preload('/orbit-d.webp', { as: 'image', media: '(min-width: 761px)', fetchPriority: 'high' });
}

export default function Layout({ children }: { children: ReactNode }) {
  preloadRachetaOrbit();
  return (
    <html lang="ro" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.mr_theme==='dark') document.documentElement.classList.add('dark')}catch{}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
