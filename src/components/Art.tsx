'use client';
import React, { useEffect, useState } from 'react';
import { artSrc } from '../lib/constants';
import { Glyph } from './Glyph';

/**
 * Ilustrația „toy" a activităților — un singur element partajat (HomeView,
 * huburi, rezultate, insigne). Decorativă pur (aria-hidden): informația
 * importantă rămâne mereu în text.
 *
 * P22 — rezervă explicită: dacă indexul nu are fișier (artSrc → null) sau imaginea
 * nu se încarcă, se afișează un pătrat pastel cu contur navy (direcția P21) și un
 * simbol neutru. Nu se afișează emoji, căi interne sau mesaje tehnice; în dezvoltare
 * se scrie un avertisment în consolă. Layoutul rămâne identic (aspect-ratio: 1).
 */
export const Art: React.FC<{
  index?: number;
  /** P25 — sursă explicită (ex. ilustrația unui test); are prioritate față de index. */
  src?: string;
  size?: number;
  className?: string;
  radius?: number;
}> = ({ index, src: srcOverride, size, className = '', radius = 16 }) => {
  const src = srcOverride ?? (index !== undefined ? artSrc(index) : null);
  // calea care a eșuat la încărcare; o cale nouă (alt index) nu e afectată
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;
    const probe = new Image();
    probe.onerror = () => {
      setFailedSrc(src);
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[Art] Ilustrație lipsă (${index ?? src}); se folosește rezerva.`);
      }
    };
    probe.src = src;
    return () => {
      probe.onerror = null;
    };
  }, [src, index]);

  const sizeStyle = size !== undefined ? { width: size, height: size } : null;
  const missing = !src || failedSrc === src;

  if (missing) {
    const iconSize = Math.max(14, Math.round((size ?? 56) * 0.5));
    return (
      <span
        aria-hidden
        data-art-state="fallback"
        className={`art ${className}`}
        style={{
          backgroundColor: '#dac9fc',
          border: '3px solid #1a2f5f',
          color: '#1a2f5f',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          ...sizeStyle,
          borderRadius: radius,
        }}
      >
        <Glyph name="sparkle" size={iconSize} />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      data-art-state="image"
      className={`art ${className}`}
      style={{
        backgroundImage: `url(${src})`,
        ...sizeStyle,
        borderRadius: radius,
      }}
    />
  );
};

export default Art;
