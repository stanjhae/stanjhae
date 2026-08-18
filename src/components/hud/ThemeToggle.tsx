'use client';

import { useTheme } from 'next-themes';

import { Text } from '@/components/primitives';
import { getOppositeTheme, getThemeOption } from '@/lib/theme';

import { HudButton } from './controls/HudButton';
import { useHud } from './hud-context';
import { useHydrated } from './use-hydrated';

/**
 * DARK OPS / DAYLIGHT OPS.
 *
 * Shows the mode the console is *currently* in, and switches to the other one
 * on activation — an instrument tells you its state, it does not tell you what
 * a button would do. The accessible name carries the action so the control is
 * still unambiguous without sight of the icon.
 *
 * `useHydrated` gates the read of `resolvedTheme`: next-themes only knows the
 * real value after the client script has run, and rendering it early is the
 * classic theme-toggle hydration mismatch.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { blip } = useHud();
  const hydrated = useHydrated();

  // Both readouts have to come off the *same* gated value. Gating only
  // `current` still leaks the real theme into the accessible name, which is a
  // genuine hydration mismatch even though nothing visible moves: next-themes
  // applies the stored theme before React hydrates, so the server says
  // "Switch to DAYLIGHT OPS" while the client already knows it is on light.
  const settled = hydrated ? resolvedTheme : undefined;
  const current = getThemeOption({ value: settled });
  const next = getThemeOption({ value: getOppositeTheme({ value: settled }) });

  return (
    <HudButton
      label={`Switch to ${next.label}`}
      iconPath={current.iconPath}
      aria-label={`Switch to ${next.label}`}
      onClick={() => {
        blip({ kind: 'nav' });
        setTheme(next.value);
      }}
    >
      <Text variant="label" as="span" tone="inherit" className="hidden lg:inline">
        {current.code}
      </Text>
    </HudButton>
  );
}
