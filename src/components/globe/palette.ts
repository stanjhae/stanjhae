/**
 * Canvas colours resolved from the theme's CSS custom properties.
 *
 * The globe is a canvas, so it cannot use a Tailwind utility and cannot inherit a
 * token. Rather than hardcode anything, it reads the same custom properties the
 * utilities resolve through, and re-reads them whenever the theme changes — which
 * is what keeps DARK OPS and DAYLIGHT OPS correct through one code path.
 *
 * Getting from a token to canvas channels is less obvious than it looks. The
 * tokens are authored in `oklch()`, but a computed custom property is not handed
 * back in the syntax it was written in: Chrome serialises these as `lab(...)`.
 * Anything that pattern-matches on `oklch(` alone silently degrades to grey.
 *
 * So the conversion is delegated to a scratch 2D context. Assigning to
 * `fillStyle` makes the browser parse the colour with its full CSS Color 4
 * support and serialise it back as hex or `rgba()`, whatever the input syntax
 * was. A sentinel assignment first tells us whether the parse actually took. The
 * hand-written OKLCH path is kept only as a fallback for environments where no
 * context is available.
 *
 * Channels rather than colour strings, because per-dot alpha compositing needs
 * them: `globalAlpha` cannot express two different alphas within one path, and
 * the dot matrix needs a different alpha per depth bucket.
 */

import { oklchToRgb, type Rgb } from '@/lib/color';

/* Re-exported so the scene keeps importing its colour helpers from one place. */
export { mixColors, rgba, oklchToRgb, relativeLuminance, type Rgb } from '@/lib/color';

export interface GlobePalette {
  ink: Rgb;
  inkMuted: Rgb;
  inkFaint: Rgb;
  line: Rgb;
  lineStrong: Rgb;
  signal: Rgb;
  signalMuted: Rgb;
  surface: Rgb;
  surfaceRaised: Rgb;
  surfaceSunken: Rgb;
  ok: Rgb;
}

const FALLBACK: Rgb = { r: 128, g: 128, b: 128 };

/** Deliberately not black or white, so "unchanged" is distinguishable from a parse. */
const SENTINEL = '#010203';

const HEX_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_PATTERN = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i;
const OKLCH_PATTERN =
  /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?\s*(?:\/\s*[\d.]+%?\s*)?\)$/i;

/* ── Parsing ────────────────────────────────────────────────────────────── */

function parseComponent({ raw, scale }: { raw: string; scale: number }): number {
  return raw.endsWith('%') ? (Number.parseFloat(raw) / 100) * scale : Number.parseFloat(raw);
}

/** Parse the syntaxes a 2D context serialises to, plus OKLCH as authored. */
export function parseColor({ value }: { value: string }): Rgb | null {
  const trimmed = value.trim();

  const hex = HEX_PATTERN.exec(trimmed);
  if (hex !== null) {
    const digits = hex[1];
    const expanded =
      digits.length === 3
        ? digits
            .split('')
            .map((digit) => digit + digit)
            .join('')
        : digits.slice(0, 6);
    return {
      r: Number.parseInt(expanded.slice(0, 2), 16),
      g: Number.parseInt(expanded.slice(2, 4), 16),
      b: Number.parseInt(expanded.slice(4, 6), 16),
    };
  }

  const rgb = RGB_PATTERN.exec(trimmed);
  if (rgb !== null) {
    return { r: Number.parseFloat(rgb[1]), g: Number.parseFloat(rgb[2]), b: Number.parseFloat(rgb[3]) };
  }

  const oklch = OKLCH_PATTERN.exec(trimmed);
  if (oklch !== null) {
    return oklchToRgb({
      l: parseComponent({ raw: oklch[1], scale: 1 }),
      c: parseComponent({ raw: oklch[2], scale: 0.4 }),
      h: Number.parseFloat(oklch[3]),
    });
  }

  return null;
}

/* ── Resolution ─────────────────────────────────────────────────────────── */

let scratch: CanvasRenderingContext2D | null | undefined;

/** A 1×1 context kept solely to borrow the browser's CSS colour parser. */
function scratchContext(): CanvasRenderingContext2D | null {
  if (scratch !== undefined) return scratch;
  if (typeof document === 'undefined') {
    scratch = null;
    return scratch;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  scratch = canvas.getContext('2d', { willReadFrequently: true });
  return scratch;
}

/**
 * Normalise any CSS colour to sRGB channels.
 *
 * The colour is painted onto the scratch pixel and read straight back, which
 * covers `lab()`, `lch()`, `oklab()`, `oklch()`, `color()`, named colours and hex
 * alike — it is the browser's own parser plus its own gamut mapping into the sRGB
 * canvas the globe draws in. Reading `fillStyle` back as a string would not do:
 * a context hands `lab()` back as `lab()`, so string matching is exactly the trap
 * this function exists to avoid.
 *
 * An invalid value leaves `fillStyle` at the sentinel, so a sentinel-coloured
 * pixel means "did not parse" and the direct parser gets a turn.
 */
export function resolveColor({ value }: { value: string }): Rgb | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;

  const context = scratchContext();
  if (context !== null) {
    context.fillStyle = SENTINEL;
    context.fillStyle = trimmed;
    context.clearRect(0, 0, 1, 1);
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;

    const rejected = r === 1 && g === 2 && b === 3;
    if (!rejected && a > 0) return { r, g, b };
  }

  return parseColor({ value: trimmed });
}

/**
 * Read one token.
 *
 * Tries the Tailwind-facing `--color-*` name first and falls back to the raw
 * `--*` declaration, so the globe survives whichever of the two the theme layer
 * keeps.
 */
function readToken({ styles, token }: { styles: CSSStyleDeclaration; token: string }): Rgb {
  for (const name of [`--color-${token}`, `--${token}`]) {
    const resolved = resolveColor({ value: styles.getPropertyValue(name) });
    if (resolved !== null) return resolved;
  }
  return FALLBACK;
}

/** Snapshot the current theme's tokens for the canvas. */
export function readGlobePalette({ element }: { element: Element }): GlobePalette {
  const styles = getComputedStyle(element);
  const read = (token: string) => readToken({ styles, token });

  return {
    ink: read('ink'),
    inkMuted: read('ink-muted'),
    inkFaint: read('ink-faint'),
    line: read('line'),
    lineStrong: read('line-strong'),
    signal: read('signal'),
    signalMuted: read('signal-muted'),
    surface: read('surface'),
    surfaceRaised: read('surface-raised'),
    surfaceSunken: read('surface-sunken'),
    ok: read('ok'),
  };
}
