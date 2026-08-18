import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Shared cva definition behind HStack and VStack.
 *
 * The gap scale is semantic rather than numeric so spacing stays consistent
 * across modules built by different hands. Mapping to Tailwind:
 * none 0 · xs 0.25rem · sm 0.5rem · md 0.75rem · lg 1rem · xl 1.5rem ·
 * 2xl 2rem · 3xl 3rem.
 */
export const stackVariants = cva('flex min-w-0', {
  variants: {
    direction: {
      row: 'flex-row',
      column: 'flex-col',
    },
    gap: {
      none: 'gap-0',
      xs: 'gap-1',
      sm: 'gap-2',
      md: 'gap-3',
      lg: 'gap-4',
      xl: 'gap-6',
      '2xl': 'gap-8',
      '3xl': 'gap-12',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
      baseline: 'items-baseline',
    },
    justify: {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
      around: 'justify-around',
      evenly: 'justify-evenly',
    },
    wrap: {
      true: 'flex-wrap',
      false: 'flex-nowrap',
    },
    inline: {
      true: 'inline-flex',
      false: '',
    },
    full: {
      true: 'w-full',
      false: '',
    },
  },
  defaultVariants: {
    gap: 'md',
    justify: 'start',
    wrap: false,
    inline: false,
    full: false,
  },
});

export type StackVariantProps = Omit<VariantProps<typeof stackVariants>, 'direction'>;
