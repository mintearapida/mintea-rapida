/**
 * P2-3: export PDF al raportului — „Tipărește / Salvează PDF” prin dialogul de
 * tipărire al browserului (fără dependențe noi). Clonează zona raportului
 * într-un container de tipărire și ascunde restul paginii în @media print.
 */
export function printReportArea(el: HTMLElement | null): void {
  if (!el) return;
  const holder = document.createElement('div');
  holder.className = 'mr-print-root';
  holder.appendChild(el.cloneNode(true));
  document.body.appendChild(holder);
  document.body.classList.add('mr-printing');
  const cleanup = () => {
    document.body.classList.remove('mr-printing');
    holder.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  // Curățare de siguranță dacă afterprint nu apare (unele browsere mobile).
  window.setTimeout(cleanup, 2000);
}
