'use client';

import { mdiConsoleLine } from '@mdi/js';

import { captureCommandReturnFocus } from '@/components/command/return-focus';
import { Text } from '@/components/primitives';

import { HudButton } from './controls/HudButton';
import { useHud } from './hud-context';
import { useIsAppleKeyboard } from './use-platform';

/**
 * The `⌘K` affordance.
 *
 * A real button rather than a decorative hint, because the shortcut is
 * invisible to anyone who has never met one — and because on touch there is no
 * keyboard to press.
 */
export function CommandTrigger() {
  const { setCommandOpen, blip } = useHud();
  const isApple = useIsAppleKeyboard();

  return (
    <HudButton
      label="Open command bar"
      variant="outline"
      iconPath={mdiConsoleLine}
      aria-keyshortcuts={isApple ? 'Meta+K' : 'Control+K'}
      onClick={() => {
        captureCommandReturnFocus({ target: document.activeElement });
        blip({ kind: 'open' });
        setCommandOpen({ open: true });
      }}
    >
      <Text variant="label" as="span" tone="inherit" className="hidden sm:inline">
        {isApple ? '\u2318K' : 'CTRL K'}
      </Text>
    </HudButton>
  );
}
