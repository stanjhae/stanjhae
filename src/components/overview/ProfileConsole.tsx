import { Box, HStack, Panel, Text } from '@/components/primitives';
import { cn } from '@/lib/cn';

export interface ProfileConsoleProps {
  /** The CV's profile paragraph, verbatim. */
  profile: string;
  className?: string;
}

/**
 * Split the paragraph into sentences.
 *
 * Deliberately conservative: it breaks on a full stop followed by a space and a
 * capital, which leaves "0→1", the em dashes and the comma-separated sector
 * lists intact. If a future edit defeats the split the fallback is the whole
 * paragraph as one line — degraded layout, never dropped text.
 */
function toLines({ profile }: { profile: string }): string[] {
  const lines = profile
    .split(/(?<=\.)\s+(?=[A-Z])/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines.length === 0 ? [profile] : lines;
}

/**
 * The profile paragraph as console output.
 *
 * Same words as the CV, presented as a numbered transcript rather than an
 * "about me" block: an offset column on the left, one sentence per row, a
 * terminating end-of-stream marker. It reads as something the machine printed,
 * which is the whole conceit of the site.
 */
export function ProfileConsole({ profile, className }: ProfileConsoleProps) {
  const lines = toLines({ profile });

  return (
    <Panel
      code="MOD-00.2"
      title="Operator profile"
      status={{ label: 'STDOUT', tone: 'neutral', dot: false }}
      padding="none"
      scanlines
      className={cn('min-w-0', className)}
    >
      <Box as="ol" className="min-w-0 divide-y divide-line/60">
        {lines.map((line, index) => (
          <HStack
            as="li"
            key={line.slice(0, 24)}
            gap="lg"
            align="start"
            className="min-w-0 px-4 py-3"
          >
            <Text variant="label" as="span" tone="faint" numeric className="shrink-0 pt-1">
              {`0x${(index * 16).toString(16).toUpperCase().padStart(2, '0')}`}
            </Text>
            <Text variant="body" tone="muted" className="min-w-0">
              {line}
            </Text>
          </HStack>
        ))}
      </Box>

      <HStack gap="sm" align="center" className="border-t border-line px-4 py-2.5">
        <Box aria-hidden className="h-3 w-1.5 bg-signal motion-safe:animate-pulse" />
        <Text variant="label" as="span" tone="faint">
          END OF STREAM / {lines.length} LINES
        </Text>
      </HStack>
    </Panel>
  );
}
