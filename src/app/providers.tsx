'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

import { DEFAULT_THEME } from '@/lib/theme';

export interface ProvidersProps {
  children: ReactNode;
}

/**
 * Client providers for the whole tree.
 *
 * Currently only theming. `enableSystem` is off on purpose: DARK OPS and
 * DAYLIGHT OPS are two deliberate operating modes with a toggle in the HUD, not
 * a reflection of OS preference. Add further providers here rather than
 * converting `layout.tsx` into a client component.
 *
 * HUD state deliberately does *not* live here. `HudProvider` is mounted inside
 * `HudShell` so that the chrome's own state sits as deep in the tree as it can,
 * and the wall clock is not a provider at all — it is a module-level store in
 * `components/hud/clock-store`, so that ticking once a second re-renders the
 * readouts and nothing else.
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
