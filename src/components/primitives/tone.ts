/**
 * The shared semantic tone vocabulary.
 *
 * Every primitive that carries colour meaning accepts a value from this union,
 * so `tone="warn"` means the same thing on a Chip, a Panel and a Gauge.
 */
export type Tone = 'neutral' | 'signal' | 'ok' | 'warn' | 'alert';

/** Tones plus the muted/faint text-only options that `Text` additionally allows. */
export type TextTone = Tone | 'muted' | 'faint' | 'inherit';

export const TONES: readonly Tone[] = ['neutral', 'signal', 'ok', 'warn', 'alert'] as const;
