import React from 'react';

/**
 * Renderer sigur pentru text cu markup simplu (<b>, <i>, <em>, <strong>, <u>, <br>).
 * NU folosește dangerouslySetInnerHTML: tagurile nealificate sunt afișate ca text,
 * iar conținutul nu poate injecta HTML/JS.
 */

const ALLOWED = new Set(['b', 'i', 'em', 'strong', 'u', 'br']);

type Frame = { tag: string; children: React.ReactNode[] };

function buildTree(text: string, keyBase: string): React.ReactNode[] {
  const root: Frame = { tag: '', children: [] };
  const stack: Frame[] = [root];
  const re = /<(\/?)([a-zA-Z]+)(?:\s*\/)?>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;

  const pushText = (raw: string) => {
    if (raw) stack[stack.length - 1].children.push(raw);
  };

  while ((m = re.exec(text)) !== null) {
    const [full, closing, tagRaw] = m;
    const tag = tagRaw.toLowerCase();
    if (!ALLOWED.has(tag)) continue; // tag necunoscut: rămâne text literal
    pushText(text.slice(last, m.index));
    last = m.index + full.length;

    if (tag === 'br') {
      stack[stack.length - 1].children.push(<br key={`${keyBase}-br-${n++}`} />);
    } else if (!closing) {
      const frame: Frame = { tag, children: [] };
      stack.push(frame);
    } else {
      if (stack.length > 1) {
        const frame = stack.pop()!;
        stack[stack.length - 1].children.push(
          React.createElement(frame.tag as React.ElementType, { key: `${keyBase}-el-${n++}` }, ...frame.children),
        );
      }
    }
  }
  pushText(text.slice(last));

  while (stack.length > 1) {
    const frame = stack.pop()!;
    stack[stack.length - 1].children.push(
      React.createElement(frame.tag as React.ElementType, { key: `${keyBase}-el-${n++}` }, ...frame.children),
    );
  }
  return root.children;
}

export function RichText({ text, className }: { text: string; className?: string }): React.ReactElement {
  return <span className={className}>{buildTree(text ?? '', 'rt')}</span>;
}

export default RichText;
