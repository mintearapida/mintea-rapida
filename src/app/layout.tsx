import type { ReactNode } from "react";
import "@fontsource-variable/nunito";
import "./globals.css";
import "./dashboard.css";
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
