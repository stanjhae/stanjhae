/**
 * Colour conversion.
 *
 * The design tokens are authored in `oklch()`, which three consumers cannot
 * read: Canvas 2D silently ignores an `oklch()` string assigned to `fillStyle`
 * and keeps the previous colour, WebGL uniforms take floats, and Satori — the
 * renderer behind `ImageResponse` — has no CSS Color 4 support at all.
 *
 * In the browser the honest conversion is to let the browser do it (see
 * `components/globe/palette.ts`, which round-trips through a scratch 2D
 * context). Where there is no browser — generating the OG image at build time —
 * the maths has to be done directly, which is what lives here.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** sRGB gamma encode onto the 0–255 range. */
function encodeChannel({ linear }: { linear: number }): number {
  const clamped = Math.min(1, Math.max(0, linear));
  const encoded = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(encoded * 255);
}

/** OKLCH → sRGB, via OKLab and linear sRGB (Björn Ottosson's matrices). */
export function oklchToRgb({ l, c, h }: { l: number; c: number; h: number }): Rgb {
  const hueRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hueRad);
  const b = c * Math.sin(hueRad);

  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return {
    r: encodeChannel({ linear: 4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short }),
    g: encodeChannel({ linear: -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short }),
    b: encodeChannel({ linear: -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short }),
  };
}

/** `#rrggbb`, for renderers that accept nothing richer. */
export function toHex({ color }: { color: Rgb }): string {
  const channel = (value: number) =>
    Math.min(255, Math.max(0, Math.round(value)))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(color.r)}${channel(color.g)}${channel(color.b)}`;
}

/** `rgba(...)` string for a colour at a given alpha. */
export function rgba({ color, alpha }: { color: Rgb; alpha: number }): string {
  const clampedAlpha = Math.min(1, Math.max(0, alpha)).toFixed(3);
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${clampedAlpha})`;
}

/**
 * WCAG relative luminance, 0–1.
 *
 * The canvas renderers use it to ask which theme they are painting into without
 * reading `resolvedTheme` — the palette they were handed is the only authority,
 * so a future third theme needs no new branch.
 */
export function relativeLuminance({ color }: { color: Rgb }): number {
  const channel = (value: number) => {
    const scaled = Math.min(1, Math.max(0, value / 255));
    return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b)
  );
}

/** Channel blend, for deriving intermediate tones without inventing tokens. */
export function mixColors({ from, to, amount }: { from: Rgb; to: Rgb; amount: number }): Rgb {
  const t = Math.min(1, Math.max(0, amount));
  return {
    r: from.r + (to.r - from.r) * t,
    g: from.g + (to.g - from.g) * t,
    b: from.b + (to.b - from.b) * t,
  };
}
