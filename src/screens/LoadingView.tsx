import { BrainMascot, FestiveLights } from '../components/Mascot';
import { tr } from '../lib/i18n';

import type { AppApi } from '../useApp';

export function LoadingView(_props: { api: AppApi }) {
  return (
          <div className="flex flex-col items-center justify-center min-h-[65vh] text-center">
            <FestiveLights className="w-full h-5 max-w-[220px] mx-auto mb-7" />
            <BrainMascot size={78} className="anim-float mb-3" />
            <p className="grad-title text-lg font-extrabold text-[var(--h-253358)]">{tr('Mintea Rapidă')}</p>
            <p className="font-body text-sm text-[var(--h-5b6a91)] mt-1">{tr('Se încarcă jocurile… 🎄')}</p>
          </div>
  );
}
