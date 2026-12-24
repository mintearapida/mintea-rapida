'use client';
// P20 — Galeria /sistem-vizual: componentele REALE ale aplicației, în starea lor vie.
// Fiecare exemplu folosește importul componentei din aplicație (nu o copie).
import { useState } from 'react';
import { tr } from '../../lib/i18n';
import { GAMES } from '../../lib/constants';
import { ToyButton } from '../ToyButton';
import { ActivityCard } from '../ActivityCard';
import { GameCard } from '../GameCard';
import { StatusMessage, type StatusTone } from '../StatusMessage';
import { Toast } from '../Toast';
import { ModalDialog } from '../ModalDialog';
import { Glyph, Emoji } from '../Glyph';
import { Art } from '../Art';
import { BrainMascot } from '../Mascot';
import { DemoBox, GoodBad, Note, Section } from './galleryUi';

const TONES: { tone: StatusTone; label: string; msg: string }[] = [
  { tone: 'success', label: 'Succes', msg: 'Salvat cu succes.' },
  { tone: 'warning', label: 'Atenție', msg: 'Atenție: acțiunea nu poate fi anulată.' },
  { tone: 'error', label: 'Eroare', msg: 'A apărut o eroare. Încearcă din nou.' },
  { tone: 'info', label: 'Informație', msg: 'Informație utilă despre acest ecran.' },
  { tone: 'empty', label: 'Gol', msg: 'Încă nu există elemente aici.' },
];

export function ButtonSection() {
  return (
    <Section id="butoane" title={tr('Butoane')}>
      <Note>{tr('Variantele reale ale componentei ToyButton, în starea lor vie.')}</Note>
      <DemoBox row={false}>
        {(['primary', 'secondary', 'discrete'] as const).map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-3">
            <span className="w-28 text-xs font-extrabold text-[var(--type)]">
              {variant === 'primary' ? tr('Principală (violet — navigare)') : variant === 'secondary' ? tr('Secundară') : tr('Discretă')}
            </span>
            <ToyButton variant={variant} tone="violet">
              {tr('Am înțeles')}
            </ToyButton>
            {variant === 'primary' && (
              <>
                <ToyButton variant="primary" tone="start">
                  {tr('Pornire rundă (galben — rezervat)')}
                </ToyButton>
                <ToyButton variant="primary" tone="wa">
                  {tr('WhatsApp (verde — rezervat)')}
                </ToyButton>
              </>
            )}
          </div>
        ))}
      </DemoBox>
      <p className="hub-instr mt-4 mb-1 font-extrabold">{tr('Stări forțate prin atributele suportate de familie:')}</p>
      <DemoBox>
        <ToyButton variant="primary" disabled>
          {tr('Indisponibilă')}
        </ToyButton>
        <ToyButton variant="primary" data-state="active">
          {tr('Apăsată')}
        </ToyButton>
        <ToyButton variant="primary" data-state="focus">
          {tr('Focus')}
        </ToyButton>
        <ToyButton variant="primary" loading>
          {tr('În așteptare')}
        </ToyButton>
      </DemoBox>
      <Note>{tr('Galeria completă a butoanelor, cu dovezile de dublu clic, este pagina internă /test-buttons.')}</Note>
    </Section>
  );
}

export function CardSection() {
  return (
    <Section id="carduri" title={tr('Carduri')}>
      <Note>{tr('Cardul de activitate (ActivityCard) — structura comună: ilustrație, titlu, descriere, o singură destinație.')}</Note>
      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        <ActivityCard
          onClick={() => undefined}
          artClassName="activity-card-art"
          art={<Art index={0} />}
          title={tr('Activitate demonstrativă')}
          description={tr('Descriere scurtă a activității, maximum două rânduri.')}
          level={tr('Nivelul 1')}
        />
        <ActivityCard
          onClick={() => undefined}
          artClassName="activity-card-art"
          art={<Art index={1} />}
          title={tr('Activitate demonstrativă')}
          description={tr('Descriere scurtă a activității, maximum două rânduri.')}
        />
      </div>
      <Note>{tr('Cardul de joc (GameCard) — folosit în hub-uri, construit peste ActivityCard.')}</Note>
      <div className="grid gap-3 sm:grid-cols-2">
        <GameCard game={GAMES[0]} best={{}} onClick={() => undefined} />
        <GameCard game={GAMES[1]} best={{}} locked onClick={() => undefined} />
      </div>
    </Section>
  );
}

export function StatusSection() {
  return (
    <Section id="mesaje" title={tr('Mesaje de stare')}>
      <Note>
        {tr('Componenta StatusMessage — cinci tonuri. Sensul îl poartă textul; simbolul și chenarul sunt suplimentare.')}
      </Note>
      <div className="flex flex-col gap-3 mb-4">
        {TONES.map((t) => (
          <StatusMessage key={t.tone} tone={t.tone} message={tr(t.msg)} />
        ))}
        <StatusMessage tone="info" title={tr('Titlul mesajului')} message={tr('Informație utilă despre acest ecran.')} />
      </div>
    </Section>
  );
}

export function ToastSection() {
  const [show, setShow] = useState(false);
  return (
    <Section id="toast" title={tr('Toast (confirmare temporară)')}>
      <Note>{tr('Componenta Toast — durată limitată, închidere manuală, anunț politicos.')}</Note>
      <DemoBox>
        <ToyButton variant="secondary" tone="violet" onClick={() => setShow(true)}>
          {tr('Arată un toast')}
        </ToyButton>
      </DemoBox>
      {show && <Toast msg={tr('Aceasta este o confirmare temporară.')} onClose={() => setShow(false)} />}
    </Section>
  );
}

export function DialogSection() {
  const [open, setOpen] = useState(false);
  return (
    <Section id="dialoguri" title={tr('Dialoguri și meniuri')}>
      <Note>
        {tr('Dialogul comun (ModalDialog) — Escape închide doar stratul superior; focalizarea revine la declanșator.')}
      </Note>
      <DemoBox>
        <ToyButton variant="secondary" tone="violet" onClick={() => setOpen(true)}>
          {tr('Deschide dialogul demonstrativ')}
        </ToyButton>
      </DemoBox>
      {open && (
        <ModalDialog label={tr('Dialog demonstrativ')} onEscape={() => setOpen(false)}>
          <div className="rounded-3xl bg-[var(--card)] p-5 max-w-sm">
            <p className="hub-sub m-0 mb-2">{tr('Dialog demonstrativ')}</p>
            <p className="hub-instr m-0 mb-4">
              {tr('Acesta este dialogul real al aplicației, deschis din galerie. Închide cu Escape sau cu butonul de mai jos.')}
            </p>
            <ToyButton variant="primary" tone="violet" onClick={() => setOpen(false)}>
              {tr('Am înțeles')}
            </ToyButton>
          </div>
        </ModalDialog>
      )}
    </Section>
  );
}

export function FormSection() {
  return (
    <Section id="formulare" title={tr('Formulare')}>
      <Note>
        {tr('Câmpurile de formular folosite în aplicație: chenar de 2px, fundal de control, mesaj de eroare sub câmp, legat prin aria-describedby.')}
      </Note>
      <DemoBox row={false}>
        <label htmlFor="gal-field" className="block text-base font-extrabold text-[var(--type)] mb-2">
          {tr('Etichetă de câmp')}
        </label>
        <input
          id="gal-field"
          type="text"
          aria-describedby="gal-field-help"
          className="w-full max-w-xs rounded-2xl border-2 border-[var(--control-border)] bg-[var(--control-bg)] px-3 py-2 font-body text-base text-[var(--type)] outline-none"
        />
        <p id="gal-field-help" className="hub-instr mt-2 mb-0">
          {tr('Text de ajutor sub câmp.')}
        </p>
        <p className="font-body text-sm font-bold text-[var(--bad-ink)] mt-2 mb-0">
          {tr('Mesajul de eroare apare aici, sub câmp.')}
        </p>
      </DemoBox>
    </Section>
  );
}

export function IllustrationSection() {
  return (
    <Section id="ilustratii" title={tr('Ilustrații și simboluri')}>
      <Note>
        {tr('Ilustrațiile Toybox (Art) și simbolurile SVG (Glyph) — singurele surse vizuale aprobate.')}
      </Note>
      <DemoBox>
        {[0, 1, 2, 3].map((i) => (
          <Art key={i} index={i} size={56} />
        ))}
        <BrainMascot size={72} />
        <Emoji code="🍎" size={48} />
      </DemoBox>
      <p className="hub-instr mt-4 mb-1 font-extrabold">{tr('Simboluri Glyph uzuale')}</p>
      <DemoBox>
        {['star', 'sparkle', 'globe', 'gear', 'check'].map((n) => (
          <span key={n} className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--type)]">
            <Glyph name={n} size={24} /> {n}
          </span>
        ))}
      </DemoBox>
    </Section>
  );
}

export function WrongUsageSection() {
  return (
    <Section id="greseli" title={tr('Așa nu — utilizări greșite frecvente')}>
      <Note>
        {tr('Fiecare exemplu este izolat în această galerie; componentele reale ale aplicației nu sunt modificate.')}
      </Note>
      <GoodBad
        wrong={
          <ToyButton variant="primary" tone="start">
            {tr('Acțiune oarecare')}
          </ToyButton>
        }
        right={
          <ToyButton variant="primary" tone="violet">
            {tr('Acțiune oarecare')}
          </ToyButton>
        }
        why={tr('Galbenul este rezervat exclusiv pornirii rundei. Pentru acțiuni obișnuite se folosește violetul.')}
      />
      <GoodBad
        wrong={<p style={{ color: '#c0392b' }} className="m-0 font-extrabold">{tr('Text colorat direct')}</p>}
        right={<p className="m-0 font-extrabold text-[var(--bad-ink)]">{tr('Text colorat prin token')}</p>}
        why={tr('Valorile scrise direct nu urmăresc tema întunecată. Se folosesc tokenii existenți, de exemplu rol-pericol.')}
      />
      <GoodBad
        wrong={<button type="button" className="toy-btn toy-primary">{tr('Buton cu clasă inexistentă')}</button>}
        right={<ToyButton variant="primary" tone="violet">{tr('Buton cu clasă inexistentă')}</ToyButton>}
        why={tr('Clasa toy-primary nu are reguli CSS — butonul pierde accentul. Clasele reale sunt toy-pri, toy-start, toy-sec.')}
      />
      <GoodBad
        wrong={
          <code className="block font-body text-xs text-[var(--type)] break-all">
            {'<div role="alert">…</div>'}
          </code>
        }
        right={<StatusMessage tone="info" message={tr('Informație utilă despre acest ecran.')} />}
        why={tr('Un mesaj randat odată cu pagina nu trebuie anunțat cititoarelor de ecran. Anunțurile se folosesc doar când mesajul apare în urma unei acțiuni.')}
      />
      <GoodBad
        wrong={<div style={{ padding: '10px' }} className="font-body text-sm text-[var(--type)]">{tr('Spațiere arbitrară')}</div>}
        right={<div className="p-4 font-body text-sm text-[var(--type)]">{tr('Spațiere arbitrară')}</div>}
        why={tr('Valorile ca 10px sau 14px rup ritmul. Se folosesc doar multiplii de 8px din scală.')}
      />
      <GoodBad
        wrong={<p className="m-0 font-body text-sm text-[var(--type)]">Acest text nu e tradus</p>}
        right={<p className="m-0 font-body text-sm text-[var(--type)]">{tr('Text curent de corp')}</p>}
        why={tr('Orice text nou primește cheie în dicționar, cu traducere rusă. Altfel, interfața rămâne pe română în modul RU.')}
      />
      <GoodBad
        wrong={<p className="m-0 font-body text-sm text-[var(--type)]">⭐ {tr('Subtitlu de secțiune')}</p>}
        right={
          <p className="m-0 font-body text-sm text-[var(--type)] inline-flex items-center gap-1">
            <Glyph name="star" size={16} /> {tr('Subtitlu de secțiune')}
          </p>
        }
        why={tr('Interfața nu afișează emoji: orice text tradus trece printr-un filtru care le elimină. Ilustrațiile se fac cu Glyph și Art.')}
      />
    </Section>
  );
}
