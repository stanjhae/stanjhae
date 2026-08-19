import type { Metadata } from 'next';

import {
  ContinueOn,
  HeadlineStats,
  IdentityBlock,
  ProfileConsole,
  TrajectoryPanel,
} from '@/components/overview';
import { Divider, VStack } from '@/components/primitives';
import { currentWaypoint, identity, trajectoryArcs, waypoints } from '@/data';
import { moduleMetadata } from '@/lib/module-metadata';

export const metadata: Metadata = moduleMetadata({ id: 'overview' });

/**
 * MOD-00 / OVERVIEW.
 *
 * Recruiter-first stack: name and role, the four figures, a short profile,
 * then doors to the rest of the console. The shell owns scroll, chrome
 * offsets and gutters; this file sets no background, no viewport height and
 * no outer padding.
 */
export default function OverviewPage() {
  return (
    <VStack gap="3xl" className="min-w-0">
      <IdentityBlock identity={identity} />

      <Divider label="HEADLINE FIGURES" labelAs="h2" />

      <HeadlineStats stats={identity.headlineStats} />

      <ProfileConsole profile={identity.profile} />

      <ContinueOn />

      <Divider label="TRAJECTORY" labelAs="h2" />

      <TrajectoryPanel waypoints={waypoints} arcs={trajectoryArcs} current={currentWaypoint} />
    </VStack>
  );
}
