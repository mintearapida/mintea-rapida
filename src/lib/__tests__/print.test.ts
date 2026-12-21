// @vitest-environment jsdom
// P2-3: export PDF — clonarea zonei de raport pentru tipărire + curățare.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { printReportArea } from '../print';

describe('printReportArea (P2-3)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.body.className = '';
  });

  it('clonează raportul într-un container de tipărire și îl curăță după', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    const el = document.createElement('div');
    el.textContent = 'Raportul copilului';
    document.body.appendChild(el);
    printReportArea(el);
    expect(document.querySelectorAll('.mr-print-root')).toHaveLength(1);
    expect(document.body.classList.contains('mr-printing')).toBe(true);
    expect(printSpy).toHaveBeenCalledOnce();
    window.dispatchEvent(new Event('afterprint'));
    expect(document.querySelectorAll('.mr-print-root')).toHaveLength(0);
    expect(document.body.classList.contains('mr-printing')).toBe(false);
    printSpy.mockRestore();
  });

  it('fără element nu face nimic', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    printReportArea(null);
    expect(printSpy).not.toHaveBeenCalled();
    printSpy.mockRestore();
  });
});
