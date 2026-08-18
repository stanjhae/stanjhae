import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

/**
 * Semantic elements a layout primitive may render as.
 *
 * Feature code never writes raw elements; it picks the correct semantics here.
 * Keeping this a closed union means a typo produces a type error rather than a
 * silently non-semantic document.
 */
export type BoxElement =
  | 'div'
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
  | 'address';

export interface BoxProps extends HTMLAttributes<HTMLElement> {
  /** Semantic element to render. Defaults to `div` — pass the real one. */
  as?: BoxElement;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * The base layout element.
 *
 * Deliberately variant-free: `Box` is a semantic wrapper with class
 * passthrough. Reach for `HStack` / `VStack` when you want flex layout.
 */
export function Box({ as = 'div', className, children, ref, ...rest }: BoxProps) {
  const Component = as as ElementType;

  return (
    <Component className={cn(className)} ref={ref} {...rest}>
      {children}
    </Component>
  );
}
