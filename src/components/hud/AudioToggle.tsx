'use client';

import { mdiVolumeHigh, mdiVolumeOff } from '@mdi/js';

import { Text } from '@/components/primitives';
import { cn } from '@/lib/cn';

import { HudButton } from './controls/HudButton';
import { useHud } from './hud-context';

/**
 * Console audio, on by default.
 *
 * The SND/MUTE label stays invisible until the stored preference is read, so
 * a returning muted visitor never flashes "SND".
 *
 * `aria-pressed` rather than a changing name: this is a two-state switch, and
 * the state belongs in the role.
 */
export function AudioToggle() {
  const { audioEnabled, audioHydrated, toggleAudio } = useHud();
  const muted = audioHydrated && !audioEnabled;

  return (
    <HudButton
      label="Console audio"
      iconPath={muted ? mdiVolumeOff : mdiVolumeHigh}
      aria-pressed={audioHydrated ? audioEnabled : undefined}
      aria-busy={!audioHydrated}
      active={audioHydrated && audioEnabled}
      onClick={toggleAudio}
    >
      <Text
        variant="label"
        as="span"
        tone="inherit"
        className={cn('hidden lg:inline', { invisible: !audioHydrated })}
      >
        {muted ? 'MUTE' : 'SND'}
      </Text>
    </HudButton>
  );
}
