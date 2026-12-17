import { useCallback, useState } from 'react';
import { tr } from '../lib/i18n';
import { Moon, Sun } from 'lucide-react';
import { sfx } from '../lib/sound';

/** Stocarea preferinței de temă (aceeași cheie folosită și de boot-script-ul din index.html). */
import { storage } from '../lib/storage';

export const THEME_KEY = 'mr_theme';

export function isDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export function applyTheme(dark: boolean): void {
  document.documentElement.classList.toggle('dark', dark);
  try {
    storage.setRaw(THEME_KEY, dark ? 'dark' : 'light');
  } catch {
    /* stocare indisponibilă */
  }
}

/** Buton lună/soare pentru comutarea temei întunecate. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState<boolean>(() => isDarkTheme());

  const toggle = useCallback(() => {
    sfx.tap();
    const next = !isDarkTheme();
    applyTheme(next);
    setDark(next);
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      className={`toy-btn toy-icon-btn ${className}`}
      aria-label={tr(dark ? 'Comută pe tema deschisă' : 'Comută pe tema întunecată')}
      title={tr(dark ? 'Temă deschisă' : 'Temă întunecată')}
    >
      {dark ? <Sun className="w-5 h-5 text-gold2" /> : <Moon className="w-5 h-5 text-ink3" />}
    </button>
  );
}
