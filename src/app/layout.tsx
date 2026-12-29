import type { Metadata } from "next";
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
    images: [{ url: "/og-mintea-1200x630.jpg", width: 1200, height: 630, alt: "Mintea Rapidă — universul jocurilor logice" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mintea Rapidă — jocuri logice pentru minte iute",
    description: "Jocuri educative pentru copii: șah, dame, matematică, lectură, logică.",
    images: ["/og-mintea-1200x630.jpg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.png" },
};

export default function Layout({ children }: { children: ReactNode }) {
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
