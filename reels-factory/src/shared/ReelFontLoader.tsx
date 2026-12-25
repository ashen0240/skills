import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

let fontsLoadedPromise: Promise<void> | null = null;

function loadSelfHostedFonts(): Promise<void> {
  if (typeof window === 'undefined' || typeof FontFace === 'undefined') {
    return Promise.resolve();
  }
  if (fontsLoadedPromise) return fontsLoadedPromise;

  const specs: Array<{ family: string; file: string; weight: string; style: string }> = [
    { family: 'Geist', file: 'fonts/Geist-Variable.woff2', weight: '100 900', style: 'normal' },
    { family: 'Geist Mono', file: 'fonts/GeistMono-Variable.woff2', weight: '100 900', style: 'normal' },
    { family: 'Instrument Serif', file: 'fonts/InstrumentSerif-Regular.woff2', weight: '400', style: 'normal' },
    { family: 'Instrument Serif', file: 'fonts/InstrumentSerif-Italic.woff2', weight: '400', style: 'italic' },
  ];

  fontsLoadedPromise = Promise.all(
    specs.map(async (spec) => {
      const face = new FontFace(spec.family, `url(${staticFile(spec.file)}) format('woff2')`, {
        weight: spec.weight,
        style: spec.style,
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
    }),
  ).then(() => undefined);

  return fontsLoadedPromise;
}

/**
 * Guarantees Geist, Geist Mono, and Instrument Serif are loaded before Frame 0 renders.
 * Prevents fallback-font flashes in headless Chromium renders.
 */
export const ReelFontLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender('Loading self-hosted ReelFactory v2 fonts'));

  useEffect(() => {
    let cancelled = false;
    loadSelfHostedFonts()
      .then(() => {
        if (!cancelled) continueRender(handle);
      })
      .catch((err) => {
        console.error('Font load error:', err);
        if (!cancelled) continueRender(handle);
      });
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return <>{children}</>;
};
