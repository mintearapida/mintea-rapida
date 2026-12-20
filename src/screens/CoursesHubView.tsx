import LangToggle from '../components/LangToggle';
import { FooterLinks } from '../components/LegalPages';
import ThemeToggle from '../components/ThemeToggle';
import { WaCta } from '../components/WaCta';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { ArrowLeft } from 'lucide-react';

import type { AppApi } from '../useApp';
import { CourseMath } from '../components/lazyScreens';

export function CoursesHubView({ api }: { api: AppApi }) {
  const {
    setView,
  } = api;
  return (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-4">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('🎓 Cursuri')}</h1>
              <LangToggle />
                <ThemeToggle />
            </header>

            <CourseMath onHome={() => setView('home')} />

            <WaCta className="gap-2 text-[15px] mt-4">
              {tr('Ai o idee pentru un curs nou? Scrie-mi pe WhatsApp')}
            </WaCta>

            <FooterLinks
              onTerms={() => setView('terms')}
              onPrivacy={() => setView('privacy')}
              onReport={() => setView('report')}
            />
          </div>
  );
}
