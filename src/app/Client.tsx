"use client";
import { useSyncExternalStore } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
// P73 — importul static (nu dynamic) face ca modulul aplicației să se descarce împreună cu
// restul paginii, nu într-un al doilea val după primul randare. Aplicația se randează doar
// după montarea pe client; până atunci rămâne ecranul de încărcare din HTML-ul serverului.
import App from "@/App";

const subscribeNothing = () => () => {};

export default function Client() {
  // false pe server și la hidratare, true pe client după hidratare
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  return (
    <ErrorBoundary>
      {mounted ? (
        <App />
      ) : (
        // Lockup de brand în două culori, în RO. Nu depinde de limba din localStorage,
        // ca să nu existe nepotrivire de text la hidratare; App îl înlocuiește după montare.
        <div role="status" className="loading-brand">
          Mintea <em>Rapidă</em>
        </div>
      )}
    </ErrorBoundary>
  );
}
