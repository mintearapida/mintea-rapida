import React from 'react';
import { useLang, setLang } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { Glyph } from "./Glyph";

/** Comutator de limbă: RO ↔ RU. Persistă în localStorage (mr_lang). */
const LangToggle: React.FC = () => {
  const lang = useLang();
  return (
    <button
      type="button"
      onClick={() => {
        sfx.tap();
        setLang(lang === 'ro' ? 'ru' : 'ro');
      }}
      className="toy-btn toy-icon-btn"
      aria-label={lang === 'ro' ? 'Comută în limba rusă' : 'Переключить на румынский'}
      title={lang === 'ro' ? 'Русский' : 'Română'}
    >
      <span className="text-[11px] font-extrabold leading-none text-[var(--h-253358)]">
        <Glyph name="globe" size={14} />{lang === "ro" ? "RO" : "RU"}
      </span>
    </button>
  );
};

export default LangToggle;
