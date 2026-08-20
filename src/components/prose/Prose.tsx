import { Box, Text } from '@/components/primitives';
import { cn } from '@/lib/cn';

export interface ProseProps {
  paragraphs: string[];
  className?: string;
  /** First paragraph. Defaults to muted. */
  leadTone?: 'ink' | 'muted';
  tone?: 'ink' | 'muted' | 'faint';
}

/**
 * Reading copy with real paragraphs and a column grid.
 *
 * One paragraph stays a single measure. Two or three fill the panel instead
 * of a thin strip of text on the left of a wide frame.
 */
export function Prose({
  paragraphs,
  className,
  leadTone = 'muted',
  tone = 'muted',
}: ProseProps) {
  if (paragraphs.length === 0) return null;

  return (
    <Box
      className={cn(
        'grid min-w-0 grid-cols-1 gap-6',
        {
          'md:grid-cols-2 md:gap-8': paragraphs.length === 2,
          'lg:grid-cols-3 lg:gap-8': paragraphs.length >= 3,
        },
        className,
      )}
    >
      {paragraphs.map((paragraph, index) => (
        <Text
          key={paragraph}
          variant="body"
          as="p"
          tone={index === 0 ? leadTone : tone}
          className="min-w-0 leading-7"
        >
          {paragraph}
        </Text>
      ))}
    </Box>
  );
}
