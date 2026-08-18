'use client';

import { mdiVolumeHigh, mdiVolumeOff } from '@mdi/js';

import { Text } from '@/components/primitives';

import { HudButton } from './controls/HudButton';
import { useHud } from './hud-context';

/**
 * Console audio, off by default.
 *
 * `aria-pressed` rather than a changing label: this is a two-state switch, and
 * the state belongs in the role, not in the name.
 */
export function AudioToggle() {
  const { audioEnabled, toggleAudio } = useHud();

  return (
    <HudButton
      label="Console audio"
      iconPath={audioEnabled ? mdiVolumeHigh : mdiVolumeOff}
      aria-pressed={audioEnabled}
      active={audioEnabled}
      onClick={toggleAudio}
    >
      <Text variant="label" as="span" tone="inherit" className="hidden lg:inline">
        {audioEnabled ? 'SND' : 'MUTE'}
      </Text>
    </HudButton>
  );
}
