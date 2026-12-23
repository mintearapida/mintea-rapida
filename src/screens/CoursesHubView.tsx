import LangToggle from '../components/LangToggle';
import { FooterLinks } from '../components/LegalPages';
import ThemeToggle from '../components/ThemeToggle';
import { WaCta } from '../components/WaCta';
import { ScreenHeader } from '../components/ScreenHeader';
import { tr } from '../lib/i18n';

import type { AppApi } from '../useApp';
import { CourseMath } from '../components/lazyScreens';

export function CoursesHubView({ api }: { api: AppApi }) {
  const {
    setView,
  } = api;
  return (
          <div className="anim-fade-up">
            <ScreenHeader
              onBack={() => setView('home')}
              title={tr('🎓 Cursuri')}
              titleClass="hub-title m-0"
              headerClass="flex items-center justify-between gap-2 mb-6"
              right={
                <>
                  <LangToggle />
                  <ThemeToggle />
                </>
              }
            />

            <CourseMath onHome={() => setView('home')} />

            <WaCta className="gap-2 text-base mt-4">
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
