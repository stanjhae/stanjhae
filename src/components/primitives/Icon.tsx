import type { SVGAttributes } from 'react';

import { cn } from '@/lib/cn';

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'aria-label'> {
  /** An MDI path string imported from `@mdi/js`, e.g. `mdiRadar`. */
  path: string;
  /**
   * Accessible name. Omit for decorative icons — the icon is then `aria-hidden`
   * and contributes nothing to the accessibility tree, which is correct
   * whenever adjacent text already conveys the meaning.
   */
  label?: string;
  /** Continuous rotation. Automatically disabled under `prefers-reduced-motion`. */
  spin?: boolean;
  flip?: 'horizontal' | 'vertical' | 'both';
  rotate?: 0 | 90 | 180 | 270;
  className?: string;
}

/**
 * MDI icon sized by the ambient font size.
 *
 * There is deliberately no `size` prop. The SVG is `1em` square, so a
 * `text-lg` or `text-3xl` on the icon (or inherited from its container)
 * controls how big it is, and icons stay locked to the type scale.
 *
 *   <Icon path={mdiRadar} className="text-2xl text-signal" />
 */
export function Icon({
  path,
  label,
  spin = false,
  flip,
  rotate = 0,
  className,
  ...rest
}: IconProps) {
  const decorative = label === undefined;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      focusable="false"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={label}
      className={cn(
        'inline-block h-[1em] w-[1em] shrink-0 align-[-0.125em]',
        {
          'motion-safe:animate-spin': spin,
          '-scale-x-100': flip === 'horizontal',
          '-scale-y-100': flip === 'vertical',
          '-scale-100': flip === 'both',
          'rotate-90': rotate === 90,
          'rotate-180': rotate === 180,
          '-rotate-90': rotate === 270,
        },
        className,
      )}
      {...rest}
    >
      <path d={path} />
    </svg>
  );
}
