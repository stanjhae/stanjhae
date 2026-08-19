'use client';

/**
 * CONSOLE AUDIO.
 *
 * Short synthesised blips, never samples — a few oscillator envelopes cost
 * nothing to ship and stay in tune with the aesthetic. On by default and
 * remembered per visitor; the toggle lives in the status bar and the `mute`
 * command in the command bar drives the same switch.
 *
 * The `AudioContext` is created lazily. Autoplay policy still applies: a
 * first-visit blip before any gesture lands on a suspended context and is
 * silent. `unlockAudio` runs on the first pointer or key so later blips play.
 */

export const AUDIO_STORAGE_KEY = 'stanjhae:audio';

export type BlipKind =
  /** Rail movement, command-bar item change. */
  | 'nav'
  /** Command bar opening. */
  | 'open'
  /** Command bar closing, standby entering. */
  | 'close'
  /** A command ran and did something. */
  | 'confirm'
  /** A command refused. */
  | 'deny'
  /** Boot log line landing. */
  | 'tick';

interface BlipSpec {
  /** Hertz at the start and end of the sweep. */
  from: number;
  to: number;
  durationMs: number;
  type: OscillatorType;
  /** Peak gain. Everything here is deliberately quiet. */
  gain: number;
}

const BLIPS: Record<BlipKind, BlipSpec> = {
  nav: { from: 880, to: 880, durationMs: 34, type: 'square', gain: 0.016 },
  open: { from: 420, to: 960, durationMs: 110, type: 'triangle', gain: 0.03 },
  close: { from: 820, to: 340, durationMs: 100, type: 'triangle', gain: 0.026 },
  confirm: { from: 620, to: 1240, durationMs: 130, type: 'sine', gain: 0.038 },
  deny: { from: 300, to: 148, durationMs: 190, type: 'sawtooth', gain: 0.03 },
  tick: { from: 1560, to: 1560, durationMs: 18, type: 'square', gain: 0.01 },
};

type AudioContextConstructor = new () => AudioContext;

let context: AudioContext | null = null;
let master: GainNode | null = null;

function resolveContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const candidate =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  return candidate ?? null;
}

function ensureContext(): AudioContext | null {
  if (context !== null) return context;

  const Constructor = resolveContextConstructor();
  if (Constructor === null) return null;

  try {
    context = new Constructor();
    master = context.createGain();
    // A ceiling on the whole console, so no single blip can ever be startling.
    master.gain.value = 0.7;
    master.connect(context.destination);
    return context;
  } catch {
    context = null;
    master = null;
    return null;
  }
}

/**
 * Resume the context after a user gesture. Safe to call often; a no-op when
 * audio is unavailable or already running.
 */
export function unlockAudio(): void {
  const audio = ensureContext();
  if (audio === null) return;
  if (audio.state === 'suspended') void audio.resume();
}

/** Oscillators scheduled while `suspended` all fire at once on resume. */
export function canScheduleBlip({
  state,
}: {
  state: AudioContext['state'];
}): boolean {
  return state === 'running';
}

/**
 * Fire one blip. Silent and free when audio is off — callers pass their own
 * enabled flag rather than this module reading state it does not own.
 *
 * A suspended context is asked to resume and this blip is dropped. Scheduling
 * against a frozen `currentTime` is how a chord of boot ticks used to play
 * on the first click.
 */
export function playBlip({ kind, enabled }: { kind: BlipKind; enabled: boolean }): void {
  if (!enabled) return;

  const audio = ensureContext();
  if (audio === null || master === null) return;

  if (!canScheduleBlip({ state: audio.state })) {
    void audio.resume();
    return;
  }

  const spec = BLIPS[kind];
  const now = audio.currentTime;
  const seconds = spec.durationMs / 1000;

  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();

  oscillator.type = spec.type;
  oscillator.frequency.setValueAtTime(spec.from, now);
  if (spec.to !== spec.from) {
    oscillator.frequency.exponentialRampToValueAtTime(spec.to, now + seconds);
  }

  // Fast attack, exponential decay: a click, not a note.
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(spec.gain, now + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + seconds);

  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(now);
  oscillator.stop(now + seconds + 0.02);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
}

/* ── The mute switch, as an external store ────────────────────────────────
   Not React state, for three reasons: the server cannot read `localStorage`;
   `blip` is called from effects and event handlers all over the chrome and
   wants a stable identity that never goes stale; and modelling it as a store
   gets cross-tab sync for free.

   The snapshot starts `true` — matching the server and the first-visit
   default — and is replaced with the stored preference on the first
   subscription, which happens after hydration. */

let enabled = true;
let loaded = false;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

/**
 * Only an explicit `off` is mute. Missing, `on`, or anything unrecognised
 * is the first-visit default: on.
 */
export function resolveAudioPreference({ stored }: { stored: string | null }): boolean {
  if (stored === 'off') return false;
  return true;
}

function readAudioPreference(): boolean {
  try {
    return resolveAudioPreference({ stored: window.localStorage.getItem(AUDIO_STORAGE_KEY) });
  } catch {
    return true;
  }
}

function writeAudioPreference({ enabled: value }: { enabled: boolean }): void {
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, value ? 'on' : 'off');
  } catch {
    /* Private mode or storage disabled — the preference is simply not sticky. */
  }
}

function onStorage(event: StorageEvent): void {
  if (event.key !== AUDIO_STORAGE_KEY) return;
  enabled = resolveAudioPreference({ stored: event.newValue });
  emit();
}

export function subscribeAudio(onChange: () => void): () => void {
  listeners.add(onChange);

  if (!loaded) {
    loaded = true;
    enabled = readAudioPreference();
  }

  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

export function getAudioEnabled(): boolean {
  return enabled;
}

export function getAudioHydrated(): boolean {
  return loaded;
}

/** The server is unmuted, matching the first-visit default. */
export function getServerAudioEnabled(): boolean {
  return true;
}

/** Preference is unknown until `localStorage` is read after hydration. */
export function getServerAudioHydrated(): boolean {
  return false;
}

export function setAudioEnabled({ enabled: next }: { enabled: boolean }): void {
  if (next === enabled) return;

  enabled = next;
  writeAudioPreference({ enabled: next });

  // Confirm audibly the moment it is switched on. The click that got here is
  // the user gesture that unlocks the AudioContext.
  if (next) playBlip({ kind: 'confirm', enabled: true });

  emit();
}

export function toggleAudio(): void {
  setAudioEnabled({ enabled: !enabled });
}
