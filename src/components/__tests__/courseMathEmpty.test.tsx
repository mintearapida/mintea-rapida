// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    const { fill: _fill, priority: _priority, quality: _quality, ...rest } = props;
    return <img alt="" {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />;
  },
}));

vi.mock('../../lib/sound', () => ({
  sfx: new Proxy({}, { get: () => () => {} }),
}));

// Capitol „fără lecții": toate listele goale — înainte de garduri, meniul
// ar fi arătat „0 × lecții" și ecranele ar fi crăpat pe theory[0]/solved[0].
vi.mock('../../lib/courseMath', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/courseMath')>();
  const lt = (ro: string, ru: string) => ({ ro, ru });
  const emptyChapter = {
    id: 'gol',
    icon: '📘',
    color: '#eee',
    lip: '#ccc',
    grade: lt('clasa 1', '1 класс'),
    title: lt('Capitol de test', 'Тестовая глава'),
    intro: lt('Intro test', 'Интро'),
    img: '/courses/ch1.webp',
    fact: lt('Fapt', 'Факт'),
    theory: [] as unknown[],
    solved: [] as unknown[],
    practice: [] as unknown[],
  };
  return {
    ...actual,
    MATH_COURSE: {
      ...actual.MATH_COURSE,
      chapters: [emptyChapter, ...actual.MATH_COURSE.chapters],
    },
  };
});

import { CourseMath } from '../CourseMath';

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

function buttonByText(c: HTMLElement, text: string): HTMLButtonElement | undefined {
  return [...c.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes(text));
}

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = null;
  container = null;
});

describe('CourseMath — capitole fără lecții', () => {
  it('meniul unui capitol cu liste goale arată „în pregătire", fără crash', () => {
    const c = mount(<CourseMath />);
    const chapterBtn = buttonByText(c, 'Capitol de test');
    expect(chapterBtn).toBeTruthy();
    click(chapterBtn!);

    const soon = [...c.querySelectorAll('*')].filter(
      (el) => el.children.length === 0 && (el.textContent ?? '').trim() === 'în pregătire',
    );
    expect(soon.length).toBe(3);

    // Cardurile de lecții goale sunt dezactivate (nu navighează nicăieri).
    const teorie = buttonByText(c, 'Teorie');
    const rezolvate = buttonByText(c, 'Exerciții rezolvate');
    expect(teorie?.disabled).toBe(true);
    expect(rezolvate?.disabled).toBe(true);
  });

  it('un capitol cu conținut rămâne neschimbat: carduri active, număr de lecții', () => {
    const c = mount(<CourseMath />);
    const chapterBtn = buttonByText(c, 'Numerele și numărarea');
    expect(chapterBtn).toBeTruthy();
    click(chapterBtn!);

    const teorie = buttonByText(c, 'Teorie');
    expect(teorie?.disabled).toBe(false);
    expect((teorie?.textContent ?? '')).toContain('lecții scurte');
    // Nimic marcat „în pregătire" într-un capitol complet.
    const soon = [...c.querySelectorAll('*')].filter(
      (el) => el.children.length === 0 && (el.textContent ?? '').trim() === 'în pregătire',
    );
    expect(soon.length).toBe(0);
  });
});
