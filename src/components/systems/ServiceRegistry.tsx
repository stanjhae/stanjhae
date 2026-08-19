import { Box, Panel, VStack } from '@/components/primitives';
import type { SystemBuild, SystemTier } from '@/data';

import { ServiceGlance } from './ServiceGlance';
import { ServiceLine, ServiceLineDrawer, ServiceLineTrigger } from './ServiceRack';
import { ServiceTelemetry } from './ServiceTelemetry';
import { TIER_ORDER, resolveOriginLabel } from './service';
import { TierHeading } from './TierHeading';

export interface ServiceRegistryProps {
  systems: SystemBuild[];
}

function groupByTier({ systems }: { systems: SystemBuild[] }): Record<SystemTier, SystemBuild[]> {
  return TIER_ORDER.reduce(
    (groups, tier) => {
      groups[tier] = systems.filter((system) => system.tier === tier);
      return groups;
    },
    { flagship: [], selected: [], earlier: [] } as Record<SystemTier, SystemBuild[]>,
  );
}

/**
 * The estate as rooms: one glance card per build, grouped by tier.
 *
 * Locking a line unfolds its telemetry in place. The rack that owns lock-on
 * wraps this registry from the page so the scale field can share the same
 * `?svc=` scope.
 */
export function ServiceRegistry({ systems }: ServiceRegistryProps) {
  const grouped = groupByTier({ systems });

  return (
    <Panel code="SR-01" title="Products" padding="none" ticks>
      <VStack gap="xl" className="px-3 py-5 md:px-4 md:py-6">
        {TIER_ORDER.map((tier) => {
          const entries = grouped[tier];
          if (entries.length === 0) return null;

          return (
            <VStack
              key={tier}
              gap="none"
              className="border-line overflow-hidden rounded-panel border"
            >
              <Box className="border-line bg-surface-sunken border-b px-5 py-5 md:px-6">
                <TierHeading tier={tier} count={entries.length} />
              </Box>

              <VStack as="ul" gap="md" className="bg-surface-sunken px-3 py-3 md:px-4 md:py-4">
                {entries.map((system) => {
                  const originLabel = resolveOriginLabel({ originId: system.originId });

                  return (
                    <ServiceLine key={system.id} id={system.id} status={system.status}>
                      <ServiceLineTrigger>
                        <ServiceGlance system={system} />
                      </ServiceLineTrigger>
                      <ServiceLineDrawer>
                        <ServiceTelemetry system={system} originLabel={originLabel} />
                      </ServiceLineDrawer>
                    </ServiceLine>
                  );
                })}
              </VStack>
            </VStack>
          );
        })}
      </VStack>
    </Panel>
  );
}
