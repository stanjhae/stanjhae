import type { ElementType } from 'react';

import { cn } from '@/lib/cn';

import { withButtonType, type PolymorphicAsProps } from './as-props';
import type { BoxElement } from './Box';
import { stackVariants, type StackVariantProps } from './stack-variants';

export type HStackProps = PolymorphicAsProps<BoxElement, StackVariantProps>;

/** Horizontal flex row. Defaults to vertically centred, which is what console chrome wants. */
export function HStack({
  as = 'div',
  gap,
  align = 'center',
  justify,
  wrap,
  inline,
  full,
  className,
  children,
  ref,
  ...rest
}: HStackProps) {
  const Component = as as ElementType;

  return (
    <Component
      className={cn(
        stackVariants({ direction: 'row', gap, align, justify, wrap, inline, full }),
        className,
      )}
      ref={ref}
      {...withButtonType({ as, props: rest })}
    >
      {children}
    </Component>
  );
}
