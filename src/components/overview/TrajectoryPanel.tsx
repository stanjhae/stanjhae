import { mdiBroadcast, mdiMapMarkerPath } from '@mdi/js';

import { GlobeMount } from '@/components/globe';
import { resolveTrajectoryLegs, trajectoryLengthKm } from '@/components/globe/geo';
import { Box, Chip, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import type { Waypoint, WaypointArc } from '@/data/types';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export interface TrajectoryPanelProps {
  waypoints: Waypoint[];
  arcs: WaypointArc[];
  current: Waypoint;
  className?: string;
}

/**
 * The trajectory module: globe on one side, waypoint manifest on the other.
 *
 * The manifest is not a caption for the canvas — it is the accessible
 * representation of the same data, which is why the canvas is `aria-hidden`
 * outright. Anything a sighted visitor reads off the arcs is legible here as
 * text, in order, with the live station marked.
 *
 * The split is expressed as a wrapping row with basis widths rather than a CSS
 * grid: layout in feature code has to survive the React Native constraint, and
 * `grid-template-columns` does not.
 *
 * The displacement figure is the one number on the site that is computed rather
 * than quoted — great-circle distances between coordinates already in
 * `waypoints.ts`.
 */
export function TrajectoryPanel({ waypoints, arcs, current, className }: TrajectoryPanelProps) {
  const legs = resolveTrajectoryLegs({ waypoints, arcs });
  const displacementKm = trajectoryLengthKm({ waypoints, arcs });

  return (
    <Panel
      code="MOD-00.1"
      title="Career trajectory"
      tone="signal"
      headerAccessory={
        <Text variant="label" as="span" tone="faint" numeric>
          {waypoints.length} WPT / {legs.length} ARC
        </Text>
      }
      padding="none"
      ticks
      className={cn('min-w-0', className)}
    >
      <HStack gap="none" align="stretch" wrap className="min-w-0">
        <GlobeMount
          waypoints={waypoints}
          arcs={arcs}
          currentWaypointId={current.id}
          className="h-80 min-w-0 basis-full sm:h-[26rem] lg:h-[34rem] lg:basis-0 lg:grow"
        />

        <VStack
          gap="none"
          className="min-w-0 basis-full border-t border-line lg:basis-76 lg:grow-0 lg:border-t-0 lg:border-l"
        >
          <HStack gap="sm" className="border-b border-line px-4 py-2.5">
            <Icon path={mdiMapMarkerPath} className="text-signal text-base" />
            <Text variant="label" as="span" tone="muted">
              Waypoint manifest
            </Text>
          </HStack>

          <Box as="ol" className="min-w-0 divide-y divide-line/60">
            {waypoints.map((waypoint, index) => {
              const live = waypoint.id === current.id;

              return (
                <VStack
                  as="li"
                  key={waypoint.id}
                  gap="xs"
                  className={cn('min-w-0 px-4 py-3', { 'bg-signal/8': live })}
                >
                  <HStack gap="sm" justify="between" className="min-w-0">
                    <HStack gap="sm" className="min-w-0">
                      <Text
                        variant="label"
                        as="span"
                        tone={live ? 'signal' : 'faint'}
                        numeric
                        className="shrink-0"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </Text>
                      <Text
                        variant="heading"
                        as="h3"
                        tone={live ? 'signal' : 'ink'}
                        truncate
                        className="min-w-0"
                      >
                        {waypoint.label}
                      </Text>
                    </HStack>
                    {live ? (
                      <Icon
                        path={mdiBroadcast}
                        label="Current station"
                        className="text-signal shrink-0 text-base motion-safe:animate-pulse"
                      />
                    ) : null}
                  </HStack>

                  <HStack gap="sm" wrap>
                    <Text variant="caption" as="span" tone="muted" numeric>
                      {waypoint.years}
                    </Text>
                    <Text variant="caption" as="span" tone="faint">
                      {waypoint.country}
                    </Text>
                  </HStack>

                  <Text variant="caption" tone="faint" className="min-w-0">
                    {waypoint.note}
                  </Text>
                </VStack>
              );
            })}
          </Box>

          <VStack gap="md" className="mt-auto border-t border-line px-4 py-3">
            <HStack gap="sm" justify="between">
              <Text variant="label" as="span" tone="faint">
                Displacement
              </Text>
              <Text variant="label" as="span" tone="signal" numeric>
                {formatNumber({ value: Math.round(displacementKm) })} KM
              </Text>
            </HStack>
            <HStack gap="sm" wrap>
              <Chip label="Orthographic" uppercase />
              <Chip label="110m atlas" uppercase />
              <Chip label="Great circle" tone="signal" uppercase />
            </HStack>
          </VStack>
        </VStack>
      </HStack>
    </Panel>
  );
}
