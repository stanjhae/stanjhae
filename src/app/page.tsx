import type { Metadata } from 'next';

import {
  HeadlineStats,
  IdentityBlock,
  ProfileConsole,
  TrajectoryPanel,
} from '@/components/overview';
import { Divider, VStack } from '@/components/primitives';
import { currentWaypoint, getContactChannel, getModule, identity, trajectoryArcs, waypoints } from '@/data';
import { moduleMetadata } from '@/lib/module-metadata';

const overviewModule = getModule({ id: 'overview' });

export const metadata: Metadata = moduleMetadata({ id: 'overview' });

/**
 * MOD-00 / OVERVIEW.
 *
 * A normal-flow vertical stack, per the content-area contract: the shell owns
 * the scroll container, the chrome offsets and the page gutters, so this file
 * sets no background, no viewport height and no outer padding. Every section is
 * server-rendered; the only client islands are the globe canvas and the
 * odometers, and both are the smallest possible boundary around the thing that
 * genuinely needs one.
 */
export default function OverviewPage() {
  return (
    <VStack gap="3xl" className="min-w-0">
      <IdentityBlock
        identity={identity}
        module={overviewModule}
        channel={getContactChannel({ id: 'email' })}
      />

      <Divider label="TRAJECTORY" labelAs="h2" />

      <TrajectoryPanel waypoints={waypoints} arcs={trajectoryArcs} current={currentWaypoint} />

      <Divider label="HEADLINE FIGURES" labelAs="h2" />

      <HeadlineStats stats={identity.headlineStats} />

      <ProfileConsole profile={identity.profile} />
    </VStack>
  );
}
