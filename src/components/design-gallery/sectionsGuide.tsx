'use client';
// P20 — Galeria /sistem-vizual: limbi, ghidul „Cum adaugi un ecran nou",
// discrepanțele documentate (neremediate) și regulile de întreținere.
import { tr } from '../../lib/i18n';
import { ToyButton } from '../ToyButton';
import { DemoBox, Note, Section } from './galleryUi';

const CHECKLIST = [
  'Structură: antetul comun ScreenHeader și un container lat cât ecranele existente.',
  'Culori: numai tokeni existenți (--rol-* sau familiile existente). Niciun hex nou, niciun rgb nou.',
  'Spațiere: numai multipli de 8px; excepția de 4px doar optic, documentată.',
  'Text: fiecare șir nou prin tr(), cu cheie și traducere rusă în dicționarul din translations.ts.',
  'Stări: mesaje prin StatusMessage, confirmări prin Toast, dialoguri prin ModalDialog — nu componente noi ad-hoc.',
  'Teme: verifică ecranul în light și dark; niciun fundal fix care nu urmărește tema.',
  'Limbi: verifică ecranul în română și rusă; textele rusești sunt mai lungi.',
  'Responsive: verifică la 360px și 1280px; fără depășiri orizontale.',
  'Accesibilitate: focus vizibil pe fiecare control, etichete clare, anunțuri live doar unde apar mesaje în urma unei acțiuni.',
  'Verificare finală: suita de teste, TypeScript, ESLint și build-ul trebuie să treacă.',
];

const DISCREPANCIES = [
  '„Baloo 2” este declarat în font-family, dar fontul nu este încărcat nicăieri — aplicația cade pe Nunito.',
  'Rapoartele vechi pomenesc „Fredoka”, care nu există în codul actual.',
  'Clasa toy-primary este folosită în câteva locuri, dar nu are reguli CSS; clasele reale sunt toy-pri, toy-start, toy-sec.',
  'Stratul --h-<hex> (sute de culori generate) este legacy și încă activ în componente; nu se extinde.',
];

const RULES = [
  'Galeria reflectă doar variantele aprobate. Orice schimbare de identitate se aprobă explicit și se documentează aici, în același commit cu schimbarea.',
  'Galeria nu este legată din navigarea aplicației și nu este indexată în căutare.',
];

export function LanguageSection() {
  return (
    <Section id="limbi" title={tr('Română și rusă')}>
      <Note>{tr('Orice text vizibil trece prin tr() și are pereche în dicționarul RU. Cheia este textul românesc, literal.')}</Note>
      <Note>
        {tr('Interfața nu afișează emoji: orice text tradus trece printr-un filtru care le elimină. Ilustrațiile se fac cu Glyph și Art.')}
      </Note>
      <DemoBox>
        <p className="m-0 font-extrabold text-[var(--type)]">{tr('Exemplu de traducere')}:</p>
        <ToyButton variant="primary" tone="violet">
          {tr('Am înțeles')}
        </ToyButton>
      </DemoBox>
      <Note>{tr('Același buton, aceeași componentă — textul se schimbă odată cu limba galeriei.')}</Note>
      <Note>
        {tr('Notă: textele în rusă sunt de regulă mai lunghe — verifică încadrarea butoanelor și a titlurilor în ambele limbi.')}
      </Note>
    </Section>
  );
}

export function GuideSection() {
  return (
    <Section id="ecran-nou" title={tr('Cum adaugi un ecran nou')}>
      <Note>{tr('Nu inventa valori. Regulile de mai jos sunt verificabile înainte de a preda ecranul.')}</Note>
      <ol className="m-0 mb-4 pl-5 flex flex-col gap-1.5 font-body text-sm text-[var(--type)]">
        {CHECKLIST.map((c) => (
          <li key={c}>{tr(c)}</li>
        ))}
      </ol>
      <p className="m-0 mb-1 text-sm font-extrabold text-[var(--type)]">{tr('Schemă de pornire (structura minimă)')}</p>
      <pre className="m-0 overflow-x-auto rounded-2xl border-2 border-[var(--input-border)] bg-[var(--card)] p-3 text-xs text-[var(--type)]">
{`<ScreenHeader onBack={…} title={titluTradus} />
<section className="hub-sub">…</section>
<ActivityCard … />        // carduri de activitate
<StatusMessage tone="info" message={mesajTradus} />
<ToyButton variant="primary" tone="violet">{etichetaTradusa}</ToyButton>`}
      </pre>
    </Section>
  );
}

export function DecisionsSection() {
  return (
    <Section id="decizii" title={tr('Decizii și discrepanțe documentate')}>
      <Note>
        {tr('Acestea sunt fapte verificate în codul actual. Remedierea lor cere o etapă separată, cu aprobare.')}
      </Note>
      <p className="m-0 mb-1 text-sm font-extrabold text-[var(--type)]">{tr('Decizii și discrepanțe documentate (neremediate)')}</p>
      <ul className="m-0 mb-4 pl-5 flex flex-col gap-1.5 font-body text-sm text-[var(--type)]">
        {DISCREPANCIES.map((d) => (
          <li key={d}>{tr(d)}</li>
        ))}
        <li>
          {tr('ParentGate.tsx conține o culoare scrisă direct în clasa de focus a câmpului de răspuns:')}{' '}
          <code className="text-xs">focus:border-[#9fe49f]</code>
          <br />
          {tr('Discrepanță identificată, neremediată în P20. ParentGate.tsx nu se modifică; remedierea cere o etapă separată, cu aprobare.')}
        </li>
      </ul>
      <ul className="m-0 pl-5 flex flex-col gap-1.5 font-body text-sm text-[var(--type)]">
        {RULES.map((r) => (
          <li key={r}>{tr(r)}</li>
        ))}
      </ul>
    </Section>
  );
}
