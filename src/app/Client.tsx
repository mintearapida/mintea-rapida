"use client";
import dynamic from "next/dynamic";
import ErrorBoundary from "@/components/ErrorBoundary";
const App = dynamic(() => import("@/App"), {
  ssr: false,
  loading: () => (
    <div role="status" className="loading-brand">
      Mintea <em>Rapidă</em>
    </div>
  ),
});
export default function Client() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
