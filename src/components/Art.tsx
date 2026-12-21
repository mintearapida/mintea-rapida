import React from 'react';

/**
 * Ilustrația „toy" a activităților — un singur element partajat (HomeView,
 * huburi, rezultate, insigne). Decorativă pur (aria-hidden): informația
 * importantă rămâne mereu în text. Dacă imaginea nu se încarcă, rămâne
 * pastila de fundal — fără goluri de layout (aspect-ratio: 1 în .art).
 */
export const Art: React.FC<{
  index: number;
  size?: number;
  className?: string;
  radius?: number;
}> = ({ index, size, className = '', radius = 16 }) => (
  <span
    aria-hidden
    className={`art ${className}`}
    style={{
      backgroundImage: `url(/toy${index}.webp)`,
      ...(size !== undefined
        ? { width: size, height: size }
        : null),
      borderRadius: radius,
    }}
  />
);

export default Art;
