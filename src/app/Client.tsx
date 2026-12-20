"use client";
import dynamic from "next/dynamic";
import ErrorBoundary from "@/components/ErrorBoundary";
import { BrandName } from "@/components/BrandName";
const App = dynamic(() => import("@/App"), {
  ssr: false,
  loading: () => (
    // Lockup de brand în două culori, localizat (ca în LoadingView)
    <div role="status" className="loading-brand">
      <BrandName />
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
