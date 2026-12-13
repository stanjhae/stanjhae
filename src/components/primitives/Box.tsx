import type { ElementType } from 'react';

import { cn } from '@/lib/cn';

import { withButtonType, type PolymorphicAsProps } from './as-props';

/**
 * Semantic elements a layout primitive may render as.
 *
 * Feature code never writes raw elements; it picks the correct semantics here.
 * Keeping this a closed union means a typo produces a type error rather than a
 * silently non-semantic document.
 */
export type BoxElement =
  | 'fieldset'
  | 'div'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'em'
  | 'strong'
  | 'blockquote'
  | 'small'
  | 'i'
  | 'b'
  | 'br'
  | 'section'
  | 'header'
  | 'nav'
  | 'article'
  | 'aside'
  | 'footer'
  | 'main'
  | 'ul'
  | 'ol'
  | 'li'
  // Description lists: the correct markup for the metric and readout strips,
  // where every row is a term and its value.
  | 'dl'
  | 'dt'
  | 'dd'
  | 'span'
  | 'p'
  | 'figure'
  | 'figcaption'
  | 'address'
  // Interactive: feature code still cannot write raw <button> / <a>; it picks these.
  | 'button'
  | 'a'
  | 'details'
  | 'summary';

export type BoxProps = PolymorphicAsProps<BoxElement>;

/**
 * The base layout element.
 *
 * Deliberately variant-free: `Box` is a semantic wrapper with class
 * passthrough. Reach for `HStack` / `VStack` when you want flex layout.
 */
export function Box({ as = 'div', className, children, ref, ...rest }: BoxProps) {
  const Component = as as ElementType;

  return (
    <Component className={cn(className)} ref={ref} {...withButtonType({ as, props: rest })}>
      {children}
    </Component>
  );
}
