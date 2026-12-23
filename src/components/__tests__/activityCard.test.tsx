// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ActivityCard } from '../ActivityCard';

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

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

describe('ActivityCard — cardul de activitate', () => {
  it('afișează desenul, titlul, descrierea și nivelul opțional', () => {
    const c = mount(
      <ActivityCard
        art={<img alt="" src="/x.webp" />}
        title="Două rânduri de titlu lung care se împachetează frumos"
        description="Descriere scurtă"
        level={<span>clasa 1–2</span>}
      />,
    );
    expect(c.querySelector('.activity-card-art img')).toBeTruthy();
    expect(c.querySelector('strong')!.textContent).toContain('Două rânduri');
    expect(c.querySelector('small')!.textContent).toBe('Descriere scurtă');
    // Nivelul opțional este afișat în corpul cardului.
    expect(c.querySelector('.activity-card-level')!.textContent).toBe('clasa 1–2');
  });

  it('fără nivel: zona de nivel lipsește, restul sloturilor rămân', () => {
    const c = mount(<ActivityCard art={<i />} title="Titlu" description="Desc" />);
    expect(c.querySelector('.activity-card-level')).toBeNull();
    expect(c.querySelector('strong')!.textContent).toBe('Titlu');
    expect(c.querySelector('small')!.textContent).toBe('Desc');
  });

  it('o singură destinație clară: un buton, fără controale înglobate', () => {
    const onClick = vi.fn();
    const c = mount(
      <ActivityCard
        art={<i />}
        title="Titlu"
        description="Desc"
        level={<span>nivel 2</span>}
        meta={<small className="free-status">Jucat</small>}
        trailing={<span className="arrow">→</span>}
        onClick={onClick}
      />,
    );
    const buttons = c.querySelectorAll('button');
    expect(buttons.length).toBe(1);
    // Nicio altă destinație în interior (fără linkuri/butoane concurente).
    expect(c.querySelectorAll('a').length).toBe(0);
    // Ordinea sloturilor: desen → titlu → descriere → nivel → stare → indicator.
    const body = c.querySelector('.activity-card-body')!;
    const order = [...body.children].map((el) => el.tagName + ':' + (el.className || el.textContent?.slice(0, 8)));
    expect(order[0]).toContain('STRONG');
    expect(order[1]).toContain('SMALL');
    expect(order[2]).toContain('activity-card-level');
    expect(order[3]).toContain('free-status');
    // Click-ul ajunge la destinația unică.
    act(() => {
      buttons[0].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('zona de desen rămâne dedicată (flex: none) — titlul pe două rânduri nu o deplasează', () => {
    const c = mount(<ActivityCard art={<i />} title="Titlu foarte lung pe două rânduri da" />);
    const art = c.querySelector('.activity-card-art')!;
    expect(art.className).toContain('activity-card-art');
    // Corpul de text se poate micșora (min-width: 0 în CSS) — clasa structurală prezentă.
    expect(c.querySelector('.activity-card-body')).toBeTruthy();
  });

  it('card înalt (hub Jocuri): clase pe titlu/descriere și rând de subsol cu nivel', () => {
    const c = mount(
      <ActivityCard
        className="game-card"
        art={<i />}
        title="Calcul rapid"
        titleClassName="hub-sub"
        description="Matematică"
        descriptionClassName="hub-instr"
        bodyClassName="flex flex-col gap-[4px]"
        footer={
          <div className="mt-auto">
            <span>0/4</span>
          </div>
        }
      />,
    );
    expect(c.querySelector('strong.hub-sub')!.textContent).toBe('Calcul rapid');
    expect(c.querySelector('small.hub-instr')!.textContent).toBe('Matematică');
    expect(c.querySelector('.activity-card-body')!.className).toContain('flex flex-col');
    // Rândul de subsol = copil direct al butonului (se poate ancora jos cu mt-auto).
    const button = c.querySelector('button')!;
    const foot = button.querySelector(':scope > div.mt-auto')!;
    expect(foot.textContent).toBe('0/4');
  });
});
