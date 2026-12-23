// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ToyButton } from '../ToyButton';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLElement | null = null;

function mount(node: React.ReactNode): HTMLElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
  return container;
}

function click(el: Element): void {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

function btn(c: HTMLElement): HTMLButtonElement {
  return c.querySelector('button')!;
}

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

describe('ToyButton — familie și stări', () => {
  it('variantele sunt ușor de diferențiat prin clase (primary/secondary/discrete)', () => {
    const c = mount(
      <>
        <ToyButton variant="primary">A</ToyButton>
        <ToyButton variant="secondary">B</ToyButton>
        <ToyButton variant="discrete">C</ToyButton>
      </>,
    );
    const list = [...c.querySelectorAll('button')];
    expect(list[0].className).toContain('toy-pri');
    expect(list[1].className).toContain('toy-sec');
    expect(list[2].className).toContain('toy-ghost');
    // Nivel distinct: primary = cel mai accentuat, discrete = fără container.
    expect(list[0].className).not.toEqual(list[1].className);
    expect(list[1].className).not.toEqual(list[2].className);
  });

  it('disabled blochează activarea accidentală', () => {
    const onClick = vi.fn();
    const c = mount(
      <ToyButton variant="primary" disabled onClick={onClick}>
        A
      </ToyButton>,
    );
    click(btn(c));
    expect(onClick).not.toHaveBeenCalled();
    expect(btn(c).disabled).toBe(true);
  });

  it('loading blochează reactivarea și marchează aria-busy', () => {
    const onClick = vi.fn();
    const c = mount(
      <ToyButton variant="primary" loading onClick={onClick}>
        A
      </ToyButton>,
    );
    click(btn(c));
    expect(onClick).not.toHaveBeenCalled();
    expect(btn(c).getAttribute('aria-busy')).toBe('true');
    expect(btn(c).disabled).toBe(true);
    // Spinner prezent în stare de așteptare.
    expect(c.querySelector('.toy-spinner')).toBeTruthy();
  });
});

describe('ToyButton — dublu clic / activare repetată', () => {
  it('oneShot: dublul clic nu inițiază două acțiuni', () => {
    const onClick = vi.fn();
    const c = mount(
      <ToyButton variant="primary" tone="start" oneShot onClick={onClick}>
        Pornește
      </ToyButton>,
    );
    click(btn(c));
    click(btn(c)); // dublu clic rapid
    click(btn(c));
    expect(onClick).toHaveBeenCalledTimes(1);
    // Rămâne blocat vizual (indisponibil) după prima activare.
    expect(btn(c).disabled).toBe(true);
    expect(btn(c).getAttribute('aria-busy')).toBe('true');
  });

  it('async: apăsările din timpul acțiunii sunt ignorate, apoi butonul se re-eliberează', async () => {
    let resolveAction!: () => void;
    const gate = new Promise<void>((resolve) => {
      resolveAction = resolve;
    });
    const onClick = vi.fn(() => gate);
    const c = mount(
      <ToyButton variant="primary" onClick={onClick}>
        Rundă
      </ToyButton>,
    );
    click(btn(c));
    click(btn(c)); // în timpul rundei — ignorat
    click(btn(c));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(btn(c).disabled).toBe(true);

    await act(async () => {
      resolveAction();
      await gate;
    });
    // Acțiunea s-a terminat: butonul e din nou activ (fără blocaj inutil).
    expect(btn(c).disabled).toBe(false);
    click(btn(c));
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('un clic simplu rămâne o singură activare (fără oneShot, acțiune sincronă)', () => {
    const onClick = vi.fn();
    const c = mount(
      <ToyButton variant="secondary" onClick={onClick}>
        OK
      </ToyButton>,
    );
    click(btn(c));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(btn(c).disabled).toBe(false);
  });
});
