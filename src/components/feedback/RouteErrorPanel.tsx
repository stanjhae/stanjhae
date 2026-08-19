'use client';

import { mdiRestart } from '@mdi/js';

import { Chip, Panel, Text, VStack } from '@/components/primitives';

export interface RouteErrorPanelProps {
  title: string;
  detail: string;
  digest?: string;
  onRetry: () => void;
}

/** Shared console frame for route-level `error.tsx` boundaries. */
export function RouteErrorPanel({ title, detail, digest, onRetry }: RouteErrorPanelProps) {
  return (
    <VStack gap="lg" as="section" className="py-4">
      <Panel code="ERR-00" title={title} tone="alert" padding="lg" ticks>
        <VStack gap="lg">
          <Text variant="body" as="p" tone="muted">
            {detail}
          </Text>
          {digest === undefined ? null : (
            <Text variant="caption" as="p" tone="faint" numeric>
              {`DIGEST ${digest}`}
            </Text>
          )}
          <Chip
            as="button"
            type="button"
            label="Retry channel"
            tone="signal"
            variant="solid"
            size="md"
            uppercase
            iconPath={mdiRestart}
            onClick={onRetry}
          />
        </VStack>
      </Panel>
    </VStack>
  );
}
