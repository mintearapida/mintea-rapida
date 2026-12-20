"use client";
import dynamic from "next/dynamic";
import ErrorBoundary from "@/components/ErrorBoundary";
import { tr } from "@/lib/i18n";
const App = dynamic(() => import("@/App"), {
  ssr: false,
  loading: () => {
    // Lockup de brand în două culori, localizat (ca în LoadingView)
    const name = tr('Mintea Rapidă');
    const i = name.lastIndexOf(' ');
    return (
      <div role="status" className="loading-brand">
        {i > 0 ? (
          <>
            {name.slice(0, i)} <em>{name.slice(i + 1)}</em>
          </>
        ) : (
          name
        )}
      </div>
    );
  },
});
export default function Client() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
