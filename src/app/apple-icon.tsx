import { ImageResponse } from 'next/og';

import { identity } from '@/data';
import { tokenHex, tokenRgba } from '@/lib/build-tokens';

/**
 * APPLE TOUCH ICON.
 *
 * 180px is enough room for the call sign under the reticle mark, which is how
 * the console identifies itself in the status bar. Same Satori constraints as
 * `icon.tsx`.
 */

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

export default async function AppleIcon() {
  const surface = tokenHex({ name: 'surface' });
  const signal = tokenHex({ name: 'signal' });
  const inkFaint = tokenHex({ name: 'ink-faint' });

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          backgroundColor: surface,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 92,
            height: 92,
            border: `2px solid ${tokenRgba({ name: 'line-strong', alpha: 0.9 })}`,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              backgroundColor: signal,
              transform: 'rotate(45deg)',
            }}
          />
        </div>

        <div style={{ display: 'flex', fontSize: 20, letterSpacing: 5, color: inkFaint }}>
          {identity.callSign}
        </div>
      </div>
    ),
    size,
  );
}
