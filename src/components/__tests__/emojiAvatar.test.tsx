// @vitest-environment jsdom
// Etapa 4 §9: identitatea aleasă de utilizator se păstrează.
// Avatarurile sunt conținut personalizat: valoarea stocată nu se modifică
// NICIODATĂ; randarea unificată (Glyph) se aplică doar emoji-urilor mapate,
// iar orice alt conținut (emoji nemapate, secvențe compuse, text) rămâne exact
// caracterul ales de utilizator.
import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Emoji } from '../Glyph';

function renderEmoji(code: string): HTMLElement {
  const host = document.createElement('div');
  document.body.appendChild(host);
  let root: Root;
  act(() => {
    root = createRoot(host);
    root.render(<Emoji code={code} size={24} />);
  });
  return host;
}

describe('Emoji — avataruri și conținut de utilizator', () => {
  it('emoji mapat → pictogramă Glyph (unificare vizuală, ca în Progres)', () => {
    const host = renderEmoji('🦊');
    expect(host.querySelector('svg')).not.toBeNull();
  });

  it('emoji nemapat → rămâne caracterul ales (identitate păstrată)', () => {
    const host = renderEmoji('🦄');
    expect(host.textContent).toBe('🦄');
  });

  it('secvențe emoji compuse (familie, tonuri de piele) rămân intacte', () => {
    expect(renderEmoji('👩‍👩‍👧').textContent).toBe('👩‍👩‍👧');
    expect(renderEmoji('👍🏽').textContent).toBe('👍🏽');
  });

  it('text simplu (nume) trece neschimbat — nu e transformat în pictogramă', () => {
    const host = renderEmoji('Maria');
    expect(host.textContent).toBe('Maria');
  });
});
