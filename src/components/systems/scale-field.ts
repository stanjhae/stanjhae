import type { SystemBuild, SystemMetric, SystemStatus, SystemTier } from '@/data';

import { TIER_ORDER } from './service';

/**
 * Published scale figures only.
 *
 * Monthly users, users, devices and tickets are different units. This module
 * lists the products that have one — it does not put them on a shared axis.
 */

export const SCALE_METRIC_IDS: ReadonlySet<string> = new Set(['mau', 'users', 'devices', 'tickets']);

const UNIT_LABEL: Record<string, string> = {
  mau: 'Monthly users',
  devices: 'Active devices',
  users: 'Users',
  tickets: 'Tickets',
};

export interface ScaleContact {
  id: string;
  name: string;
  tier: SystemTier;
  status: SystemStatus;
  metric: SystemMetric | null;
  magnitude: number | null;
}

export interface ScaleField {
  contacts: ScaleContact[];
  scaled: ScaleContact[];
  headline: ScaleContact[];
  primaryId: string | null;
}

/** Published scale figure only — never partnerships, surfaces, modes or crash rate. */
export function isScaleMetric({ metric }: { metric: SystemMetric }): boolean {
  return metric.numeric !== null && SCALE_METRIC_IDS.has(metric.id);
}

export function getScaleMetric({ system }: { system: SystemBuild }): SystemMetric | null {
  return system.metrics.find((metric) => isScaleMetric({ metric })) ?? null;
}

export function formatAudienceUnit({ metric }: { metric: SystemMetric }): string {
  return UNIT_LABEL[metric.id] ?? metric.label;
}

export function formatScaleReadout({ contact }: { contact: ScaleContact }): string {
  if (contact.metric === null) return 'No figure';
  return `${contact.metric.value} ${formatAudienceUnit({ metric: contact.metric }).toLowerCase()}`;
}

export function buildScaleField({ systems }: { systems: SystemBuild[] }): ScaleField {
  const contacts = TIER_ORDER.flatMap((tier) =>
    systems
      .filter((system) => system.tier === tier)
      .map((system) => {
        const metric = getScaleMetric({ system });
        return {
          id: system.id,
          name: system.name,
          tier: system.tier,
          status: system.status,
          metric,
          magnitude: metric?.numeric ?? null,
        };
      }),
  );

  const scaled = contacts.filter((contact) => contact.magnitude !== null);
  const headline = [...scaled].sort((left, right) => compareMagnitude({ left, right }));

  return {
    contacts,
    scaled,
    headline,
    primaryId: headline[0]?.id ?? null,
  };
}

function compareMagnitude({
  left,
  right,
}: {
  left: ScaleContact;
  right: ScaleContact;
}): number {
  const leftValue = left.magnitude ?? 0;
  const rightValue = right.magnitude ?? 0;
  if (rightValue !== leftValue) return rightValue - leftValue;
  return left.name.localeCompare(right.name);
}
