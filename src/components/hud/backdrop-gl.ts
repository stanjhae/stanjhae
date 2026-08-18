'use client';

/**
 * THE BACKDROP FIELD — raw WebGL, no engine.
 *
 * three.js is deliberately not installed: this is one full-screen triangle and
 * one fragment shader, and a scene graph would cost more than the effect.
 *
 * What it draws is a slow topographic contour field — bands sliding through
 * drifting value noise, with a faint scan band travelling down it. It reads as
 * an instrument surface rather than a background image, and it is tuned to sit
 * far enough back that it never competes with the content on top of it.
 *
 * ── Theme awareness ───────────────────────────────────────────────────────
 * The shader carries no colours of its own. It samples `--ink-muted` and
 * `--signal` out of the live custom properties and hands them in as uniforms,
 * so DAYLIGHT OPS is a re-resolve rather than a second palette. The tokens are
 * authored in `oklch()`, which WebGL cannot parse, so a 1×1 2D canvas does the
 * conversion — the browser's own colour pipeline, rather than a hand-rolled
 * OKLCH-to-sRGB implementation that would drift from the real thing.
 *
 * Output is premultiplied RGBA over a transparent canvas, so it composites
 * normally and needs no blend-mode tricks that would break inside a stacking
 * context.
 */

const VERTEX_SHADER = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uField;
uniform vec3 uBloom;
uniform float uGain;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float total = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    total += amplitude * valueNoise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = vec2(uv.x * (uResolution.x / uResolution.y), uv.y);

  float drift = uTime * 0.03;
  float field = fbm(p * 2.15 + vec2(drift, -drift * 0.55));

  // Contour bands through the noise: the topographic instrument read.
  float bands = abs(sin(field * 8.0 + uTime * 0.16));
  bands = smoothstep(0.9, 1.0, bands);

  // Broad haze so the bands sit in something rather than floating.
  float haze = smoothstep(0.32, 0.96, field);

  // One slow scan band travelling down the field.
  float sweep = smoothstep(0.988, 1.0, fract(uv.y * 0.5 - uTime * 0.012));

  // Concentrated low and centre, gone by the edges, so the chrome always wins.
  float falloff = 1.0 - smoothstep(0.06, 0.86, distance(uv, vec2(0.5, 0.24)));

  // Weights are deliberately lopsided. The haze is the term that reads as a
  // cloud behind the headline, so it is held down hardest; the bands are the
  // instrument line and keep most of their amplitude. The floor on the falloff
  // is what let the field reach the corners, so it comes down with them.
  float alpha = (bands * 0.42 + haze * 0.06 + sweep * 0.18) * (0.12 + falloff * 0.85) * uGain;
  alpha = clamp(alpha, 0.0, 1.0);

  vec3 color = mix(uField, uBloom, clamp(bands * 0.75 + sweep, 0.0, 1.0));

  gl_FragColor = vec4(color * alpha, alpha);
}
`;

/** Fraction of CSS pixels the field is rendered at. It is soft; nobody can tell. */
const RENDER_SCALE = 0.6;

export interface BackdropRenderer {
  resize: () => void;
  /** Re-read the theme tokens. Call on every theme change. */
  refreshPalette: ({ gain }: { gain: number }) => void;
  render: ({ timeMs }: { timeMs: number }) => void;
  dispose: () => void;
}

type Rgb = [number, number, number];

function compile({
  gl,
  type,
  source,
}: {
  gl: WebGLRenderingContext;
  type: number;
  source: string;
}): WebGLShader | null {
  const shader = gl.createShader(type);
  if (shader === null) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) !== true) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Resolve a CSS custom property to linear 0–1 sRGB.
 *
 * The tokens are `oklch()`, which no WebGL uniform understands. Painting the
 * declared value onto a 1×1 2D canvas and reading the pixel back delegates the
 * conversion to the browser, which is the only implementation guaranteed to
 * agree with what the rest of the page is painting.
 */
function resolveToken({ token, fallback }: { token: string; fallback: Rgb }): Rgb {
  try {
    const declared = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
    if (declared === '') return fallback;

    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    const context = probe.getContext('2d', { willReadFrequently: true });
    if (context === null) return fallback;

    // Seed with a known value: an unparseable assignment leaves fillStyle
    // untouched, so this is what would be read back on failure.
    context.fillStyle = '#000000';
    context.fillStyle = declared;
    context.fillRect(0, 0, 1, 1);

    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    if (r === undefined || g === undefined || b === undefined) return fallback;
    return [r / 255, g / 255, b / 255];
  } catch {
    return fallback;
  }
}

export function createBackdropRenderer({
  canvas,
}: {
  canvas: HTMLCanvasElement;
}): BackdropRenderer | null {
  const attributes: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: false,
  };

  const gl =
    (canvas.getContext('webgl', attributes) as WebGLRenderingContext | null) ??
    (canvas.getContext('experimental-webgl', attributes) as WebGLRenderingContext | null);

  if (gl === null) return null;

  const vertex = compile({ gl, type: gl.VERTEX_SHADER, source: VERTEX_SHADER });
  const fragment = compile({ gl, type: gl.FRAGMENT_SHADER, source: FRAGMENT_SHADER });
  const program = gl.createProgram();

  if (vertex === null || fragment === null || program === null) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);

  // One triangle large enough to cover clip space — cheaper than a quad and
  // avoids the diagonal seam two triangles produce in a noise field.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const positionLocation = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  const uResolution = gl.getUniformLocation(program, 'uResolution');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uField = gl.getUniformLocation(program, 'uField');
  const uBloom = gl.getUniformLocation(program, 'uBloom');
  const uGain = gl.getUniformLocation(program, 'uGain');

  gl.clearColor(0, 0, 0, 0);

  let width = 0;
  let height = 0;

  const resize = () => {
    const next = {
      width: Math.max(1, Math.round(window.innerWidth * RENDER_SCALE)),
      height: Math.max(1, Math.round(window.innerHeight * RENDER_SCALE)),
    };
    if (next.width === width && next.height === height) return;

    width = next.width;
    height = next.height;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uResolution, width, height);
  };

  const refreshPalette = ({ gain }: { gain: number }) => {
    const field = resolveToken({ token: '--ink-muted', fallback: [0.6, 0.6, 0.68] });
    const bloom = resolveToken({ token: '--signal', fallback: [0.72, 0.42, 0.9] });
    gl.uniform3f(uField, field[0], field[1], field[2]);
    gl.uniform3f(uBloom, bloom[0], bloom[1], bloom[2]);
    gl.uniform1f(uGain, gain);
  };

  const render = ({ timeMs }: { timeMs: number }) => {
    gl.uniform1f(uTime, timeMs / 1000);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const dispose = () => {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };

  resize();

  return { resize, refreshPalette, render, dispose };
}
