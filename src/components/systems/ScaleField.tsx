import { Panel, Text, VStack } from '@/components/primitives';
import type { SystemBuild } from '@/data';

import { ScaleFieldInstrument } from './ScaleFieldInstrument';
import { buildScaleField } from './scale-field';

export interface ScaleFieldProps {
  systems: SystemBuild[];
}

/**
 * The three published audience figures, each named with its own unit.
 *
 * Not a shared axis — devices and monthly users are not the same thing.
 * Built on the server from `systems.ts`. The client island only owns lock-on.
 */
export function ScaleField({ systems }: ScaleFieldProps) {
  const field = buildScaleField({ systems });

  return (
    <Panel code="SR-00" title="Largest audiences" tone="signal" padding="none" ticks>
      <VStack gap="none">
        <Text variant="body" as="p" tone="muted" className="border-b border-line px-5 py-4">
          Three products publish an audience. Each number is its own unit.
        </Text>
        <ScaleFieldInstrument field={field} />
      </VStack>
    </Panel>
  );
}
