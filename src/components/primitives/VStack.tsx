import type { ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

import type { BoxElement } from './Box';
import { stackVariants, type StackVariantProps } from './stack-variants';

export interface VStackProps extends HTMLAttributes<HTMLElement>, StackVariantProps {
  as?: BoxElement;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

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
      {...rest}
    >
      {children}
    </Component>
  );
}
