import type { CanvasHTMLAttributes, Ref } from 'react';

import { cn } from '@/lib/cn';

/**
 * LOCAL CONTROL PRIMITIVE.
 *
 * The primitives layer has no canvas, and the backdrop needs one. Purely a
 * typed, always-decorative `<canvas>` with class passthrough — it holds no
 * drawing logic, which stays with whoever owns the context.
 *
 * Deliberately not React Native compatible, which is why it is a leaf: a
 * native build swaps this one element (for `expo-gl` or a static image) and
 * everything composed around it is unaffected.
 */
export interface HudCanvasProps
  extends Omit<CanvasHTMLAttributes<HTMLCanvasElement>, 'children' | 'aria-hidden'> {
  className?: string;
  ref?: Ref<HTMLCanvasElement>;
}

export function HudCanvas({ className, ref, ...rest }: HudCanvasProps) {
  return <canvas aria-hidden className={cn('block', className)} ref={ref} {...rest} />;
}
