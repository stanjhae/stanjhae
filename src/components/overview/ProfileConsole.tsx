import { Panel, Text } from '@/components/primitives';
import { cn } from '@/lib/cn';

export interface ProfileConsoleProps {
  /** Profile paragraph: current role first, then the CV summary. */
  profile: string;
  className?: string;
}

/**
 * The profile as a short prose block.
 *
 * Hex offsets and stream chrome used to sit around the same sentence the
 * hero already said. A stranger should be able to read this without
 * decoding a transcript.
 */
export function ProfileConsole({ profile, className }: ProfileConsoleProps) {
  return (
    <Panel code="MOD-00.2" title="About" padding="lg" className={cn('min-w-0', className)}>
      <Text variant="body" as="p" tone="muted" className="max-w-[62ch]">
        {profile}
      </Text>
    </Panel>
  );
}
