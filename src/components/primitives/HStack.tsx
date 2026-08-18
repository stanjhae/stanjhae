import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

import type { BoxElement } from './Box';
import { stackVariants, type StackVariantProps } from './stack-variants';

export interface HStackProps extends HTMLAttributes<HTMLElement>, StackVariantProps {
  as?: BoxElement;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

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
      {...rest}
    >
      {children}
    </Component>
  );
}
