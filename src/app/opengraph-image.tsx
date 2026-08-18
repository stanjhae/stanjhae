import { ImageResponse } from 'next/og';

import { identity } from '@/data';
import { tokenHex, tokenRgba } from '@/lib/build-tokens';

/**
 * THE SOCIAL CARD — the console, as a still.
 *
 * ── Why this file breaks two house rules on purpose ────────────────────────
 *
 * `ImageResponse` renders through Satori, which is not a browser: there is no
 * CSS cascade, no custom properties, no Tailwind and no class attribute. Every
 * value has to be an inline literal, and colours have to be plain sRGB. So this
 * one file uses raw elements and inline styles, and it is the only place that
 * does outside the primitives layer.
 *
 * What it does *not* do is invent colours. `build-tokens` parses the same
 * `globals.css` the site renders from and converts the DARK OPS tokens to hex,
 * so retuning a token retunes this card too.
 *
 * Type is Satori's bundled sans rather than Geist Mono — supplying the real face
 * would mean shipping a font binary or fetching one mid-build. The console
 * character is carried by the geometry and the tracking instead.
 */

export const alt = `${identity.name} — ${identity.discipline}. Mission control console.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/* Generated at build time; nothing here reads a request. */
export const dynamic = 'force-static';

const GRID_STEP = 42;
const DOT_RING_COUNT = 44;

export default async function OpengraphImage() {
  const surface = tokenHex({ name: 'surface' });
  const surfaceRaised = tokenHex({ name: 'surface-raised' });
  const ink = tokenHex({ name: 'ink' });
  const inkMuted = tokenHex({ name: 'ink-muted' });
  const inkFaint = tokenHex({ name: 'ink-faint' });
  const line = tokenHex({ name: 'line' });
  const signal = tokenHex({ name: 'signal' });
  const ok = tokenHex({ name: 'ok' });

  const verticals = Math.ceil(size.width / GRID_STEP);
  const horizontals = Math.ceil(size.height / GRID_STEP);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          backgroundColor: surface,
          color: ink,
          overflow: 'hidden',
        }}
      >
        {/* Console grid, drawn as hairlines so no gradient support is assumed. */}
        {Array.from({ length: verticals }, (_, index) => (
          <div
            key={`v${index}`}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: index * GRID_STEP,
              width: 1,
              backgroundColor: tokenRgba({ name: 'line', alpha: 0.28 }),
            }}
          />
        ))}
        {Array.from({ length: horizontals }, (_, index) => (
          <div
            key={`h${index}`}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: index * GRID_STEP,
              height: 1,
              backgroundColor: tokenRgba({ name: 'line', alpha: 0.28 }),
            }}
          />
        ))}

        {/* Signal bloom, bottom-right, echoing the instrument field. */}
        <div
          style={{
            position: 'absolute',
            right: -180,
            bottom: -260,
            width: 720,
            height: 720,
            borderRadius: 9999,
            background: `radial-gradient(circle, ${tokenRgba({ name: 'signal', alpha: 0.16 })} 0%, ${tokenRgba({ name: 'signal', alpha: 0 })} 68%)`,
          }}
        />

        {/* Dot-matrix limb: a quarter of the globe's silhouette. */}
        {Array.from({ length: DOT_RING_COUNT }, (_, index) => {
          const angle = (Math.PI * 1.5 * index) / (DOT_RING_COUNT - 1) - Math.PI * 0.25;
          const radius = 250;
          return (
            <div
              key={`d${index}`}
              style={{
                position: 'absolute',
                right: 120 - Math.cos(angle) * radius,
                top: 315 - Math.sin(angle) * radius,
                width: 5,
                height: 5,
                backgroundColor: index % 6 === 0 ? signal : inkFaint,
                opacity: index % 6 === 0 ? 0.95 : 0.5,
              }}
            />
          );
        })}

        {/* ── Status bar ─────────────────────────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '26px 48px',
            borderBottom: `1px solid ${line}`,
            backgroundColor: tokenRgba({ name: 'surface', alpha: 0.82 }),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 12,
                height: 12,
                backgroundColor: signal,
                transform: 'rotate(45deg)',
              }}
            />
            <div style={{ display: 'flex', fontSize: 22, letterSpacing: 5, color: signal }}>
              {identity.callSign}
            </div>
            <div style={{ display: 'flex', width: 1, height: 20, backgroundColor: line }} />
            <div style={{ display: 'flex', fontSize: 20, letterSpacing: 3, color: inkFaint }}>
              MISSION CONTROL
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 9, height: 9, borderRadius: 9999, backgroundColor: ok }} />
            <div style={{ display: 'flex', fontSize: 19, letterSpacing: 3, color: inkMuted }}>
              LINK OK
            </div>
          </div>
        </div>

        {/* ── Identity ───────────────────────────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            padding: '52px 48px 0 48px',
          }}
        >
          <div style={{ display: 'flex', fontSize: 21, letterSpacing: 4, color: inkFaint }}>
            CH 00 / OVW
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: -1,
              lineHeight: 1.02,
              marginTop: 22,
              maxWidth: 760,
            }}
          >
            {identity.name.toUpperCase()}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 27,
              letterSpacing: 2,
              color: signal,
              marginTop: 24,
            }}
          >
            {identity.titleParts.join('  ·  ').toUpperCase()}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 24,
              lineHeight: 1.45,
              color: inkMuted,
              marginTop: 22,
              maxWidth: 690,
            }}
          >
            {identity.positioning}
          </div>
        </div>

        {/* ── Headline figures ───────────────────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            borderTop: `1px solid ${line}`,
            backgroundColor: surfaceRaised,
          }}
        >
          {identity.headlineStats.map((stat, index) => (
            <div
              key={stat.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flexGrow: 1,
                gap: 10,
                padding: '22px 28px 24px 28px',
                borderLeft: index === 0 ? 'none' : `1px solid ${line}`,
              }}
            >
              <div style={{ display: 'flex', fontSize: 17, letterSpacing: 3, color: inkFaint }}>
                {stat.label}
              </div>
              <div
                style={{
                  display: 'flex',
                  fontSize: 40,
                  fontWeight: 700,
                  color: index === 0 ? signal : ink,
                }}
              >
                {stat.display}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
