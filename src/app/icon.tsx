import { ImageResponse } from 'next/og';

import { tokenHex } from '@/lib/build-tokens';

/**
 * FAVICON — the reticle mark.
 *
 * A signal diamond inside a hairline frame: the same shape the status bar and
 * the cursor reticle use, which is the only mark the console actually has. At
 * 32px anything with more detail turns to mush.
 *
 * Raw elements and inline styles for the same reason as the OG image — Satori
 * has no classes and no custom properties. Colours still come from `globals.css`
 * through `build-tokens`.
 */

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

export default async function Icon() {
  const surface = tokenHex({ name: 'surface' });
  const signal = tokenHex({ name: 'signal' });
  const line = tokenHex({ name: 'line-strong' });

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: surface,
          border: `2px solid ${line}`,
        }}
      >
        <div
          style={{
            width: 13,
            height: 13,
            backgroundColor: signal,
            transform: 'rotate(45deg)',
          }}
        />
      </div>
    ),
    size,
  );
}
