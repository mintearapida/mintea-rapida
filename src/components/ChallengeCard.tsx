// ChallengeCard — cardul-erou „Provocarea zilei” de pe ecranul principal.
// Arată starea de azi, seria de zile și duce la centrul de provocări.

import { ChevronRight, Flame } from 'lucide-react';
import { getChallengeStreak } from '../lib/dailyChallenge';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import type { AppApi } from '../useApp';
import { Emoji, Glyph } from "./Glyph";

export function ChallengeCard({ api }: { api: AppApi }) {
  const { challengeData, setView } = api;
  const streak = getChallengeStreak(challengeData.history);
  const done = streak.playedToday;

  return (
    <button
      type="button"
      onClick={() => {
        sfx.tap();
        setView('challenge');
      }}
      className="toy-btn w-full flex items-center gap-3 text-left rounded-[22px] p-3.5 mb-3.5 border-2 border-[var(--h-f5c542)] shadow-[0_5px_0_var(--h-dd9a3f)]"
      style={{ background: 'linear-gradient(120deg, var(--h-fff3bf), var(--h-ffedd5))' }}
    >
      <span
        className={`w-14 h-14 rounded-2xl flex items-center justify-center text-[30px] leading-none shrink-0 ${
          done ? 'bg-[var(--h-43ac67)] shadow-[0_3px_0_var(--h-b32733)]' : 'bg-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-b32733)]'
        }`}
      >
        {done ? <Glyph name="check" size={18} /> : <Glyph name="bolt" size={18} />}
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-[17px] font-extrabold text-[var(--h-5c4a00)] leading-tight">
          {tr('Provocarea zilei')}
        </b>
        <small className="block font-body text-[12px] text-[var(--h-7a5200)] leading-snug">
          {done
            ? tr('Terminat azi — provoacă un prieten sau joacă în antrenament!')
            : tr('Curiozități de ghicit și provocări · identice pentru toți · seria ta 🔥')}
        </small>
      </span>
      {streak.current > 0 && (
        <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold bg-[var(--h-e23b48)] text-white px-2 py-1 rounded-full shrink-0">
          <Flame className="w-3 h-3" /> {streak.current}
        </span>
      )}
      <ChevronRight className="w-5 h-5 text-[var(--h-7a5200)] shrink-0" />
    </button>
  );
}
