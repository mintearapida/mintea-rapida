/**
 * P17 — Stiva comună de straturi (meniuri neblocante + dialoguri modale)
 * și gestionarea focalizării. Fără biblioteci noi.
 *
 * Reguli (Interaction Design, skill-ul „interaction-design"):
 * - „Escape" închide NUMAI stratul superior, și numai dacă permite închiderea.
 *   Cât timp există un strat deschis, evenimentul e consumat — straturile de
 *   dedesubt nu reacționează (un dialog deschis deasupra altui strat nu
 *   permite interacțiunea cu stratul inferior).
 * - Meniurile rămân neblocante: fără focus trap, fără mutarea focalizării la
 *   deschidere (doar la închidere, dacă focalizarea era în interiorul lor).
 * - Dialogurile rămân modale: focalizarea intră în dialog la deschidere,
 *   Tab-ul ciclat în interior (focus trap), iar la închidere focalizarea
 *   revine la declanșatorul corect — dacă acesta mai există și e utilizabil.
 *   Dacă declanșatorul s-a demontat, se folosește un fallback explicit; dacă
 *   un alt dialog rămâne deschis, focalizarea NU e mutată în spatele lui,
 *   ci în interiorul lui.
 * - Nicio înregistrare în stivă și niciun listener global nu rămân active
 *   după demontarea componentelor.
 */
import { useEffect, useRef } from 'react';

export type LayerKind = 'menu' | 'dialog';

export interface OverlayLayer {
  id: number;
  kind: LayerKind;
  /** Acțiunea de închidere curentă (mereu proaspătă) sau null dacă stratul NU se închide la Escape. */
  getEscape: () => (() => void) | null;
  /** Containerul stratului (pentru regulile de focalizare între straturi). */
  container?: () => HTMLElement | null;
  /** Mută focalizarea în strat (când un strat de deasupra se închide). */
  focusFirst?: () => void;
}

let nextLayerId = 1;
const layers: OverlayLayer[] = [];
let escapeListenerAttached = false;

function handleEscapeKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || layers.length === 0) return;
  const top = layers[layers.length - 1];
  // Cât timp există un strat deschis, „Escape" e consumat: numai stratul
  // superior poate reacționa, straturile de dedesubt niciodată.
  e.preventDefault();
  e.stopPropagation();
  const escape = top.getEscape();
  if (escape) escape();
}

function syncEscapeListener(): void {
  const needed = layers.length > 0;
  if (needed && !escapeListenerAttached) {
    document.addEventListener('keydown', handleEscapeKeydown);
    escapeListenerAttached = true;
  } else if (!needed && escapeListenerAttached) {
    document.removeEventListener('keydown', handleEscapeKeydown);
    escapeListenerAttached = false;
  }
}

/** Înregistrează un strat (meniu sau dialog) în stiva comună. */
function pushLayer(layer: OverlayLayer): void {
  layers.push(layer);
  syncEscapeListener();
}

/** Scoate stratul din stivă (la închidere sau demontare). */
function removeLayer(id: number): void {
  const i = layers.findIndex((l) => l.id === id);
  if (i >= 0) layers.splice(i, 1);
  syncEscapeListener();
}

/** Doar pentru teste: stiva curentă și starea listenerului global. */
export function __overlayDebug(): { layers: { id: number; kind: LayerKind }[]; escapeListenerAttached: boolean } {
  return {
    layers: layers.map((l) => ({ id: l.id, kind: l.kind })),
    escapeListenerAttached,
  };
}

/** Elementele focusabile dintr-un container (ordine DOM, doar cele utilizabile). */
export function focusablesIn(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const selector =
    'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]';
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
    if (el.getAttribute('tabindex') === '-1') return false;
    return isUsable(el);
  });
}

/** Un element e „utilizabil” dacă e în document, activ și vizibil. */
export function isUsable(el: HTMLElement | null | undefined): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if ((el as HTMLButtonElement).disabled) return false;
  if (el.hasAttribute('hidden')) return false;
  const style = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  return true;
}

/** Mută focalizarea pe primul element focusabil din container (sau pe container). */
export function focusFirstIn(container: HTMLElement | null): void {
  if (!container) return;
  const first = focusablesIn(container)[0];
  if (first) first.focus();
  else container.focus();
}

/**
 * „Escape" prin stiva comună de straturi: doar stratul superior se închide,
 * și numai dacă `onEscape` nu e null. `focusFirst`/`container` sunt opționale
 * (folosite de dialoguri pentru regulile de focalizare între straturi).
 */
export function useEscapeLayer(
  open: boolean,
  onEscape: (() => void) | null,
  kind: LayerKind = 'dialog',
  container?: () => HTMLElement | null,
  focusFirst?: () => void,
): void {
  const onEscapeRef = useRef(onEscape);
  const containerRef = useRef(container);
  const focusFirstRef = useRef(focusFirst);
  // valorile „cele mai recente” se actualizează în efect (nu în randare)
  useEffect(() => {
    onEscapeRef.current = onEscape;
    containerRef.current = container;
    focusFirstRef.current = focusFirst;
  });

  useEffect(() => {
    if (!open) return;
    const layer: OverlayLayer = {
      id: nextLayerId++,
      kind,
      getEscape: () => onEscapeRef.current,
      container: () => containerRef.current?.() ?? null,
      focusFirst: () => focusFirstRef.current?.(),
    };
    pushLayer(layer);
    return () => removeLayer(layer.id);
  }, [open, kind]);
}

/**
 * La închiderea unui strat, focalizarea revine la declanșatorul corect:
 * 1) dacă un alt DIALOG rămâne deschis → nu mutăm focalizarea în spatele lui:
 *    o ducem în interiorul lui (sau pe declanșator dacă acesta e chiar în el);
 * 2) altfel → declanșatorul salvat la deschidere, dacă mai există și e utilizabil;
 * 3) altfel → fallback-ul explicit, dacă există și e utilizabil;
 * 4) altfel → nimic (focalizarea nu e furată aiurea).
 */
export function restoreFocusAfterClose(
  triggerEl: HTMLElement | null,
  closingContainer: HTMLElement | null,
  fallbackEl: HTMLElement | null,
): void {
  // „body”/„documentElement” nu sunt declanșatori valizi (click în jsdom sau
  // atingere pe Safari nu focalizează butonul) — tratăm ca „fără declanșator”.
  const trigger =
    triggerEl && triggerEl !== document.body && triggerEl !== document.documentElement ? triggerEl : null;
  const remainingDialog = [...layers]
    .reverse()
    .find((l) => l.kind === 'dialog' && (l.container?.() ?? null) !== closingContainer);
  if (remainingDialog) {
    const container = remainingDialog.container?.() ?? null;
    if (trigger && isUsable(trigger) && container && container.contains(trigger)) {
      trigger.focus();
    } else {
      remainingDialog.focusFirst?.();
    }
    return;
  }
  if (trigger && isUsable(trigger)) {
    trigger.focus();
    return;
  }
  if (fallbackEl && isUsable(fallbackEl)) {
    fallbackEl.focus();
  }
}

export interface ModalFocusOptions {
  /** Unde intră focalizarea la deschidere (implicit: primul focusabil din dialog). */
  initialFocus?: () => HTMLElement | null;
  /** Unde revine focalizarea dacă declanșatorul s-a demontat. */
  fallbackFocus?: () => HTMLElement | null;
  /** Declanșator explicit (implicit: elementul activ la deschidere). */
  trigger?: () => HTMLElement | null;
}

/**
 * Focalizarea dialogurilor MODALE: intră în dialog la deschidere, Tab-ul
 * ciclat în interior (focus trap) și revine la declanșator la închidere.
 * NU se aplică meniurilor — acelea rămân neblocante.
 */
export function useModalFocus(
  open: boolean,
  dialogRef: { current: HTMLElement | null },
  opts: ModalFocusOptions = {},
): void {
  const optsRef = useRef(opts);
  const triggerElRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    optsRef.current = opts;
  });

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    // 1) salvăm declanșatorul și ducem focalizarea în dialog
    triggerElRef.current = optsRef.current.trigger?.() ?? (document.activeElement as HTMLElement | null);
    const initial = optsRef.current.initialFocus?.() ?? null;
    if (isUsable(initial)) initial.focus();
    else focusFirstIn(dialog);
    // 2) focus trap: Tab / Shift+Tab ciclate în interiorul dialogului
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const items = focusablesIn(container);
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }
      const active = document.activeElement as HTMLElement | null;
      const idx = active ? items.indexOf(active) : -1;
      if (idx === -1) {
        // focalizarea a scăpat în afara dialogului → o aducem înapoi
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
        return;
      }
      if (!e.shiftKey && idx === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      } else if (e.shiftKey && idx === 0) {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    };
    document.addEventListener('keydown', onKeydown, true);
    return () => {
      document.removeEventListener('keydown', onKeydown, true);
      // 3) la închidere/demontare: focalizarea revine corect
      const triggerEl = triggerElRef.current;
      triggerElRef.current = null;
      const fallbackEl = optsRef.current.fallbackFocus?.() ?? null;
      restoreFocusAfterClose(triggerEl, dialogRef.current, fallbackEl);
    };
  }, [open, dialogRef]);
}

/**
 * Meniuri NEBLOCANTE: focalizarea NU se mută la deschidere (rămâne pe
 * declanșator), dar la închidere — dacă ajunsese în interiorul meniului —
 * revine pe declanșatorul lui. Fără focus trap.
 * Atenție: la închiderea unui meniu randat condiționat, containerul e deja
 * scos din DOM când rulează efectul, așa că urmărim focalizarea cât timp
 * meniul e deschis (focusin) și restaurăm doar când închiderea a „pierdut-o”
 * (elementul activ a devenit body) — niciodată când utilizatorul a dat clic
 * în altă parte (nu furăm focalizarea).
 */
export function useMenuFocusReturn(
  open: boolean,
  getContainer: () => HTMLElement | null,
  getTrigger: () => HTMLElement | null,
): void {
  const wasOpenRef = useRef(false);
  const hadFocusInsideRef = useRef(false);
  const containerRef = useRef(getContainer);
  const triggerRef = useRef(getTrigger);
  useEffect(() => {
    containerRef.current = getContainer;
    triggerRef.current = getTrigger;
  });

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      hadFocusInsideRef.current = false;
      const container = containerRef.current();
      if (!container) return;
      const onFocusIn = () => {
        hadFocusInsideRef.current = true;
      };
      container.addEventListener('focusin', onFocusIn);
      if (document.activeElement && container.contains(document.activeElement)) {
        hadFocusInsideRef.current = true;
      }
      return () => container.removeEventListener('focusin', onFocusIn);
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const active = document.activeElement as HTMLElement | null;
    const container = containerRef.current();
    const focusStillInside = Boolean(container && active && container.contains(active));
    const focusLostToBody =
      hadFocusInsideRef.current &&
      (!active || active === document.body || active === document.documentElement);
    hadFocusInsideRef.current = false;
    if (!focusStillInside && !focusLostToBody) return;
    const trigger = triggerRef.current();
    if (isUsable(trigger)) trigger.focus();
  }, [open]);
}
