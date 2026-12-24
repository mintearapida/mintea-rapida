'use client';
// P20 — Galeria /sistem-vizual: secțiunile de bază ale identității.
// Tokenii afișați sunt cei REALI din globals.css / dashboard.css (stratul P11).
import { tr } from '../../lib/i18n';
import { DemoBox, Note, Section, TokenRow } from './galleryUi';

// Perechi rol → token-sursă, verificate în globals.css (blocul „P11 — Roluri semantice").
const ROLE_TOKENS: { name: string; source: string }[] = [
  { name: '--rol-hartie', source: '--paper' },
  { name: '--rol-suprafata', source: '--surface' },
  { name: '--rol-suprafata-card', source: '--card' },
  { name: '--rol-suprafata-input', source: '--input-bg' },
  { name: '--rol-text', source: '--type' },
  { name: '--rol-text-secundar', source: '--sub' },
  { name: '--rol-contur', source: '--edge' },
  { name: '--rol-contur-fin', source: '--bd' },
  { name: '--rol-navigare', source: '--pri-1' },
  { name: '--rol-pornire-runda', source: '--start-2' },
  { name: '--rol-focus', source: '--focus-ring' },
  { name: '--rol-pericol', source: '--accent' },
  { name: '--rol-stimul-corect', source: '--ok' },
  { name: '--rol-stimul-gresit', source: '--bad' },
  { name: '--rol-stimul-auriu', source: '--gold' },
  { name: '--rol-stimul-flacara', source: '--flame' },
  { name: '--rol-stimul-info', source: '--blue-ink' },
  { name: '--rol-decorativ-roz', source: '--panel-pink' },
  { name: '--rol-decorativ-albastru', source: '--panel-blue' },
  { name: '--rol-decorativ-aur', source: '--panel-gold' },
  { name: '--rol-decorativ-menta', source: '--panel-mint' },
];

const PRINCIPLES = [
  'Stilul „Tactile Toybox”: colțuri rotunjite, muchii groase („lip”) și umbre scurte, senzație de jucărie.',
  'Violetul este culoarea navigării; galbenul este rezervat exclusiv pornirii rundei; verdele WhatsApp doar butoanelor WhatsApp.',
  'Familiile de culori pentru răspunsuri (corect/greșit) sunt înghețate — nu se recolorează.',
  'Iconițele sunt desene SVG din biblioteca Glyph; emoji-urile nu se folosesc ca ilustrații în interfață.',
  'Orice text din interfață trece prin traducere și nu conține emoji afișate.',
];

const SPACING_ROWS: { token: string; label: string; px: number }[] = [
  { token: 'stack', label: 'Distanță între elemente stivuite (stack)', px: 16 },
  { token: 'gutter', label: 'Spațiul grilelor de carduri (gutter)', px: 16 },
  { token: 'inset', label: 'Padding-ul interior al cardurilor (inset)', px: 16 },
  { token: 'section', label: 'Distanța grup → titlu de secțiune (section)', px: 24 },
];

export function FoundationSections() {
  return (
    <>
      <Section id="principii" title={tr('Principii de identitate')}>
        <ul className="m-0 pl-5 flex flex-col gap-1.5 font-body text-sm text-[var(--type)]">
          {PRINCIPLES.map((p) => (
            <li key={p}>{tr(p)}</li>
          ))}
        </ul>
      </Section>

      <Section id="tokeni" title={tr('Tokeni de culoare')}>
        <Note>{tr('Fiecare rol semantic are un token-sursă. Valorile se schimbă între teme; numele rămân.')}</Note>
        <p className="m-0 mb-1 text-sm font-extrabold text-[var(--type)]">{tr('Tokeni de rol (stratul P11)')}</p>
        <DemoBox row={false}>
          {ROLE_TOKENS.map((t) => (
            <TokenRow key={t.name} name={t.name} source={t.source} />
          ))}
        </DemoBox>
        <Note>
          {tr('Tokenii --h-<cod> sunt un strat de compatibilitate: codul din nume e valoarea din tema luminoasă, iar valoarea efectivă se schimbă între teme. Nu se adaugă valori noi în acest strat.')}
        </Note>
      </Section>

      <Section id="tipografie" title={tr('Tipografie')}>
        <Note>{tr('Fontul încărcat al aplicației este Nunito (variabil, găzduit local).')}</Note>
        <DemoBox row={false}>
          <p className="hub-title m-0">{tr('Titlu de hub')}</p>
          <p className="hub-sub m-0">{tr('Subtitlu de secțiune')}</p>
          <p className="hub-instr m-0">{tr('Text de instrucțiune')}</p>
          <p className="font-body text-sm m-0 text-[var(--type)]">{tr('Text curent de corp')}</p>
        </DemoBox>
      </Section>

      <Section id="spatiere" title={tr('Spațiere')}>
        <Note>
          {tr('Scala de spațiere: multipli de 8px (0, 8, 16, 24, 32, 40, 48, 64). 4px este semi-pasul permis doar pentru excepții optice.')}
        </Note>
        <Note>
          {tr('Rolurile stack, gutter, inset și section sunt documentate în RAPORT-P13-spatii.md; nu sunt variabile CSS separate.')}
        </Note>
        <DemoBox row={false}>
          {[8, 16, 24, 32, 48, 64].map((px) => (
            <div key={px} className="flex items-center gap-3 py-1">
              <span className="w-14 text-xs font-extrabold text-[var(--type)]">{px}px</span>
              <span aria-hidden="true" className="block h-3 rounded-sm bg-[var(--rol-navigare)]" style={{ width: px * 2 }} />
            </div>
          ))}
          {SPACING_ROWS.map((r) => (
            <div key={r.token} className="flex items-center gap-3 py-1">
              <span className="w-14 text-xs font-extrabold text-[var(--type)]">{r.token}</span>
              <span className="font-body text-xs text-[var(--rol-text-secundar)]">
                {tr(r.label)} — {r.px}px · {tr('Rol de spațiere (documentat)')}
              </span>
            </div>
          ))}
        </DemoBox>
      </Section>
    </>
  );
}
