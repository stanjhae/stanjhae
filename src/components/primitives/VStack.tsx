import type { ElementType } from 'react';

import { cn } from '@/lib/cn';

import { withButtonType, type PolymorphicAsProps } from './as-props';
import type { BoxElement } from './Box';
import { stackVariants, type StackVariantProps } from './stack-variants';

export type VStackProps = PolymorphicAsProps<BoxElement, StackVariantProps>;

/** Vertical flex column. Defaults to stretched children, which is what panel bodies want. */
export function VStack({
  as = 'div',
  gap,
  align = 'stretch',
  justify,
  wrap,
  inline,
  full,
  className,
  children,
  ref,
  ...rest
}: VStackProps) {
  const Component = as as ElementType;

  return (
    <Component
      className={cn(
        stackVariants({ direction: 'column', gap, align, justify, wrap, inline, full }),
        className,
      )}
      ref={ref}
      {...withButtonType({ as, props: rest })}
    >
      {children}
    </Component>
  );
}
