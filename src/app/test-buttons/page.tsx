'use client';
// ─────────────────────────────────────────────────────────────────
// P14 — Pagina de test a familiei de butoane (mediu izolat de componente).
// Afișează variantele principale/secundare/discrete, toate cele 6 stări
// (cele forțate sunt marcate), plus dovezile pentru dublu clic / apăsare
// repetată. Nu face parte din fluxurile aplicației — este un instrument QA.
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react';
import Link from 'next/link';
import { ToyButton } from '../../components/ToyButton';
import LangToggle from '../../components/LangToggle';
import { useLang } from '../../lib/i18n';

const STATES = [
  { key: 'normal', ro: 'Normală', ru: 'Обычное', forced: false },
  { key: 'hover', ro: 'Hover', ru: 'Наведение', forced: true },
  { key: 'focus', ro: 'Focus', ru: 'Фокус', forced: true },
  { key: 'active', ro: 'Apăsată', ru: 'Нажатое', forced: true },
  { key: 'loading', ro: 'În așteptare', ru: 'Ожидание', forced: true },
  { key: 'disabled', ro: 'Indisponibilă', ru: 'Недоступное', forced: true },
] as const;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function TestButtonsPage() {
  const lang = useLang();
  const text = (ro: string, ru: string) => (lang === 'ru' ? ru : ro);
  const [runs, setRuns] = useState(0);
  const [shots, setShots] = useState(0);

  return (
    <main className="anim-fade-up max-w-[880px] mx-auto p-3 pb-16">
      <header className="flex items-center gap-2 mb-6 mt-2">
        <Link href="/" className="toy-btn toy-icon-btn" aria-label={text('Înapoi', 'Назад')}>
          <span aria-hidden="true">←</span>
        </Link>
        <h1 className="hub-title m-0 flex-1">
          {text('Familia de butoane — pagină de test', 'Семейство кнопок — тестовая страница')}
        </h1>
        <LangToggle />
      </header>

      <p className="hub-instr">
        {text(
          'Toate variantele și stările într-un mediu izolat. Rândurile marcate „stare forțată" simulează starea prin atributul data-state; restul sunt butoane vii — treci cu mouse-ul, apasă și navighează cu Tab.',
          'Все варианты и состояния в изолированной среде. Ряды с пометкой «состояние принудительное» имитируют состояние через атрибут data-state; остальные — живые кнопки: наведи курсор, нажми и переходи с Tab.',
        )}
      </p>

      {/* ─────────── 1. Variante ─────────── */}
      <section aria-label={text('Variante', 'Варианты')} className="mt-8">
        <h2 className="hub-sub mt-6 mb-4">{text('Variante', 'Варианты')}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <ToyButton variant="primary" tone="violet">
            {text('Principală (violet)', 'Основная (фиолетовая)')}
          </ToyButton>
          <ToyButton variant="primary" tone="start">
            {text('Pornire rundă (galben)', 'Старт раунда (жёлтая)')}
          </ToyButton>
          <ToyButton variant="secondary" tone="violet">
            {text('Secundară', 'Вторичная')}
          </ToyButton>
          <ToyButton variant="discrete" tone="violet">
            {text('Discretă', 'Дискретная')}
          </ToyButton>
        </div>
        <p className="text-xs font-bold text-[var(--h-5b6a91)] mt-2 mb-0">
          {text(
            'Linkurile rămân linkuri: butonul verde WhatsApp este <a class="toy-wa">, nu <button>.',
            'Ссылки остаются ссылками: зелёная кнопка WhatsApp — это <a class="toy-wa">, а не <button>.',
          )}
        </p>
      </section>

      {/* ─────────── 2. Stările ─────────── */}
      <section aria-label={text('Stările', 'Состояния')} className="mt-8">
        <h2 className="hub-sub mt-6 mb-4">{text('Stările fiecărei variante', 'Состояния каждого варианта')}</h2>
        {(
          [
            { label: text('Principală', 'Основная'), variant: 'primary', tone: 'start' },
            { label: text('Secundară', 'Вторичная'), variant: 'secondary', tone: 'violet' },
            { label: text('Discretă', 'Дискретная'), variant: 'discrete', tone: 'violet' },
          ] as const
        ).map((row) => (
          <div key={row.label} className="mb-6">
            <p className="text-xs font-extrabold text-[var(--h-4a5a82)] uppercase tracking-wide mb-2">
              {row.label}
            </p>
            <div className="flex flex-wrap items-end gap-4">
              {STATES.map((st) => (
                <div key={st.key} className="flex flex-col items-center gap-1.5 w-[120px]">
                  {st.key === 'normal' && (
                    <ToyButton variant={row.variant} tone={row.tone} className="w-full justify-center">
                      {text('Acțiune', 'Действие')}
                    </ToyButton>
                  )}
                  {st.key === 'loading' && (
                    <ToyButton variant={row.variant} tone={row.tone} loading className="w-full justify-center">
                      {text('Acțiune', 'Действие')}
                    </ToyButton>
                  )}
                  {st.key === 'disabled' && (
                    <ToyButton variant={row.variant} tone={row.tone} disabled className="w-full justify-center">
                      {text('Acțiune', 'Действие')}
                    </ToyButton>
                  )}
                  {st.key === 'hover' && (
                    <ToyButton variant={row.variant} tone={row.tone} data-state="hover" className="w-full justify-center">
                      {text('Acțiune', 'Действие')}
                    </ToyButton>
                  )}
                  {st.key === 'focus' && (
                    <ToyButton variant={row.variant} tone={row.tone} data-state="focus" className="w-full justify-center">
                      {text('Acțiune', 'Действие')}
                    </ToyButton>
                  )}
                  {st.key === 'active' && (
                    <ToyButton variant={row.variant} tone={row.tone} data-state="active" className="w-full justify-center">
                      {text('Acțiune', 'Действие')}
                    </ToyButton>
                  )}
                  <span className="text-[11px] font-bold text-[var(--h-5b6a91)] text-center leading-tight">
                    {text(st.ro, st.ru)}
                    {st.forced ? ` (${text('forțat', 'принудительно')})` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="text-xs font-bold text-[var(--h-5b6a91)] mt-0 mb-0">
          {text(
            'Indicatorul de focus real (violet, --focus-ring) apare la navigarea cu tastatura — apasă Tab în pagina aceasta.',
            'Реальный индикатор фокуса (фиолетовый, --focus-ring) появляется при навигации с клавиатуры — нажми Tab на этой странице.',
          )}
        </p>
      </section>

      {/* ─────────── 3. Interactiv ─────────── */}
      <section aria-label={text('Interactiv', 'Интерактивно')} className="mt-8">
        <h2 className="hub-sub mt-6 mb-4">{text('Interactiv', 'Интерактивно')}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <ToyButton
            variant="primary"
            tone="violet"
            icon={<span aria-hidden="true">▶</span>}
            onClick={async () => {
              setRuns((n) => n + 1);
              await sleep(1200);
            }}
          >
            {text('Pornește o rundă demo (1,2 s)', 'Запустить демо-раунд (1,2 с)')}
          </ToyButton>
          <p className="font-body text-base text-[var(--h-4a5a82)] m-0" aria-live="polite">
            {text('Runde pornite', 'Раундов запущено')}: <b>{runs}</b>
          </p>
        </div>
      </section>

      {/* ─────────── 4. Dublu clic ─────────── */}
      <section aria-label={text('Dublu clic', 'Двойной клик')} className="mt-8">
        <h2 className="hub-sub mt-6 mb-4">
          {text('Dublu clic / apăsare repetată', 'Двойной клик / повторное нажатие')}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <ToyButton
            variant="primary"
            tone="start"
            oneShot
            onClick={() => {
              setShots((n) => n + 1);
            }}
          >
            {text('Pornește o rundă (oneShot)', 'Запустить раунд (oneShot)')}
          </ToyButton>
          <p className="font-body text-base text-[var(--h-4a5a82)] m-0" aria-live="polite">
            {text('Porniri', 'Запусков')}: <b>{shots}</b>
          </p>
        </div>
        <p className="text-xs font-bold text-[var(--h-5b6a91)] mt-2 mb-0">
          {text(
            'Apasă rapid de mai multe ori: numărătoarea rămâne 1. Butonul se blochează după prima activare — un dublu clic nu inițiază două runde.',
            'Нажми быстро несколько раз: счётчик остаётся 1. Кнопка блокируется после первого нажатия — двойной клик не запускает два раунда.',
          )}
        </p>
      </section>
    </main>
  );
}
