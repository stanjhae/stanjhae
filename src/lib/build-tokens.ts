import { readFileSync } from 'node:fs';
import path from 'node:path';

import { oklchToRgb, toHex, type Rgb } from './color';

/**
 * DARK OPS tokens, read out of `globals.css` at build time.
 *
 * Only the OG image and the generated icons need this. They are rendered by
 * Satori, which understands neither CSS custom properties nor `oklch()`, so
 * they cannot resolve a token the way the rest of the site does. Rather than
 * transcribe hex values — which would be a second source of truth, free to
 * drift the moment a token is retuned — the stylesheet is parsed and converted.
 *
 * The parse is deliberately strict: an unknown token throws during the build
 * instead of quietly rendering the wrong colour into a cached social card.
 */

const TOKEN_DECLARATION = /--([a-z-]+):\s*oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/g;

/** The two theme blocks, named by the selector that opens them. */
const THEME_SELECTOR = { dark: ':root,', light: '.light {' } as const;

export type ThemeName = keyof typeof THEME_SELECTOR;

function readBlock({ theme }: { theme: ThemeName }): string {
  const css = readFileSync(path.join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8');

  const selector = css.indexOf(THEME_SELECTOR[theme]);
  const open = css.indexOf('{', selector);
  const close = css.indexOf('}', open);

  if (selector === -1 || open === -1 || close === -1) {
    throw new Error(
      `build-tokens: could not locate the ${theme} token block in globals.css (looked for "${THEME_SELECTOR[theme]}")`,
    );
  }

  return css.slice(open + 1, close);
}

function readTokens({ theme }: { theme: ThemeName }): Map<string, Rgb> {
  const tokens = new Map<string, Rgb>();

  for (const match of readBlock({ theme }).matchAll(TOKEN_DECLARATION)) {
    const [, name, lightness, chroma, hue] = match;
    tokens.set(
      name,
      oklchToRgb({
        l: Number.parseFloat(lightness),
        c: Number.parseFloat(chroma),
        h: Number.parseFloat(hue),
      }),
    );
  }

  if (tokens.size === 0) {
    throw new Error(`build-tokens: parsed no ${theme} tokens from globals.css`);
  }

  return tokens;
}

const byTheme: Record<ThemeName, Map<string, Rgb>> = {
  dark: readTokens({ theme: 'dark' }),
  light: readTokens({ theme: 'light' }),
};

function lookup({ name, theme }: { name: string; theme: ThemeName }): Rgb {
  const color = byTheme[theme].get(name);
  if (color === undefined) {
    throw new Error(
      `build-tokens: no ${theme} token "${name}" in globals.css (have: ${[...byTheme[theme].keys()].join(', ')})`,
    );
  }
  return color;
}

/** One token as `#rrggbb`. Defaults to DARK OPS. Throws if the token is unknown. */
export function tokenHex({ name, theme = 'dark' }: { name: string; theme?: ThemeName }): string {
  return toHex({ color: lookup({ name, theme }) });
}

/** One token as `rgba(...)`, for the translucent console furniture. */
export function tokenRgba({
  name,
  alpha,
  theme = 'dark',
}: {
  name: string;
  alpha: number;
  theme?: ThemeName;
}): string {
  const color = lookup({ name, theme });
  const clamped = Math.min(1, Math.max(0, alpha)).toFixed(3);
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${clamped})`;
}
