import { Panel } from '@/components/primitives';
import { Prose } from '@/components/prose/Prose';
import { cn } from '@/lib/cn';

export interface ProfileConsoleProps {
  /** Profile paragraphs: who, craft, current work. */
  profile: string[];
  className?: string;
}

/**
 * The profile as reading copy.
 *
 * Three short paragraphs on a column grid so a stranger can scan the About
 * panel instead of decoding a single block on the left of an empty frame.
 */
export function ProfileConsole({ profile, className }: ProfileConsoleProps) {
  return (
    <Panel code="MOD-00.2" title="About" padding="lg" className={cn('min-w-0', className)}>
      <Prose paragraphs={profile} leadTone="ink" />
    </Panel>
  );
}
