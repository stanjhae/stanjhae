'use client';

import {
  mdiAccountCircleOutline,
  mdiAlertOctagonOutline,
  mdiBroom,
  mdiClockOutline,
  mdiDownload,
  mdiFileDocumentOutline,
  mdiHandshakeOutline,
  mdiMapMarkerPath,
  mdiRestart,
  mdiThemeLightDark,
  mdiVolumeHigh,
  mdiVolumeOff,
} from '@mdi/js';
import { Command, defaultFilter } from 'cmdk';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { forgetCommandReturnFocus, restoreCommandReturnFocus } from '@/components/command/return-focus';
import { useHud } from '@/components/hud/hud-context';
import { moduleRoute } from '@/components/hud/module-route';
import { Box, Divider, HStack, Icon, Text, VStack } from '@/components/primitives';
import { UPTIME_ORIGIN, identity } from '@/data/identity';
import { modules } from '@/data/modules';
import type { ModuleHref } from '@/data/types';
import { waypoints } from '@/data/waypoints';
import { cn } from '@/lib/cn';
import { getOppositeTheme, getThemeOption } from '@/lib/theme';
import { computeUptime, formatUptime } from '@/lib/uptime';

/** How much has to be typed before the undocumented commands surface. */
const EGG_REVEAL_LENGTH = 3;

/**
 * Marks an item as undocumented.
 *
 * The reveal is a *filter* rule rather than a render rule, and that distinction
 * is load-bearing. Mounting the hidden group part-way through a word means cmdk
 * scores those items only after the selection has already settled on whatever
 * matched the first two keystrokes — so typing `trace` would leave `uptime`
 * highlighted and Enter would run the wrong command. Registering the items up
 * front and scoring them at zero until the search is long enough keeps the
 * "hidden until you meant it" behaviour without the race.
 */
const EGG_PREFIX = 'egg:';

/**
 * Minimum score that counts as a match.
 *
 * cmdk's fuzzy scorer returns a non-zero score for any subsequence, however
 * incidental — typing `trace` scores `traceroute` at 0.99 and `uptime` at
 * 0.003, because u-p-t-i-m-e happens to contain a `t` followed by letters that
 * appear in its keywords. Those crumbs are not matches, and keeping them does
 * real damage: they pad the list with noise and, because cmdk orders groups by
 * their best score, a stray 0.003 in an earlier group can leave the 0.99 in a
 * later one sitting below it and unselected. Enter then runs the wrong command.
 *
 * Measured across every item here, genuine matches — including keyword-only
 * ones like `dark` for `theme` — score 0.89 or better, and every incidental one
 * scores below 0.16. 0.2 sits in that gap with room on both sides.
 */
const MIN_MATCH_SCORE = 0.2;

function consoleFilter(value: string, search: string, keywords?: string[]): number {
  const undocumented = value.startsWith(EGG_PREFIX);
  if (undocumented && search.trim().length < EGG_REVEAL_LENGTH) return 0;

  const score = defaultFilter(
    undocumented ? value.slice(EGG_PREFIX.length) : value,
    search,
    keywords,
  );

  return score < MIN_MATCH_SCORE ? 0 : score;
}

/** Transcript cap. Old lines scroll off rather than growing the dialog. */
const TRANSCRIPT_LIMIT = 18;

type TranscriptTone = 'command' | 'output' | 'signal' | 'alert';

interface TranscriptLine {
  id: string;
  tone: TranscriptTone;
  text: string;
}

const TRANSCRIPT_TONE: Record<TranscriptTone, 'muted' | 'ink' | 'signal' | 'alert'> = {
  command: 'muted',
  output: 'ink',
  signal: 'signal',
  alert: 'alert',
};

let transcriptSequence = 0;

/**
 * THE COMMAND BAR.
 *
 * Styled as a console rather than a Spotlight clone, and it behaves like one:
 * commands that produce output actually print it, above the prompt, and the
 * bar stays open so you can run another. `whoami` answering with a dropdown
 * closing would be a picker pretending to be a terminal.
 *
 * `cmdk` supplies the combobox semantics (`role="combobox"`, `aria-controls`,
 * `aria-activedescendant`) and its Radix dialog supplies the focus trap and
 * focus restoration, so the whole surface is reachable with a keyboard and
 * hands focus back to whatever opened it.
 *
 * A handful of commands are undocumented and only appear once you have typed
 * enough of them to have meant it. They are jokes, but they are jokes in the
 * conceit — and none of them lie about the data.
 */
export interface CommandBarProps {
  /**
   * Passed down rather than imported: `@/data/boot` pulls in every other data
   * module to derive its counts, and none of that belongs in the client bundle
   * for the sake of one string.
   */
  bootStorageKey: string;
}

export function CommandBar({ bootStorageKey }: CommandBarProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { commandOpen, setCommandOpen, blip, audioEnabled, setAudioEnabled } = useHud();

  const [search, setSearch] = useState('');
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const transcriptRef = useRef<HTMLElement>(null);

  /**
   * Return focus to wherever it came from when the bar closes.
   *
   * cmdk's Radix dialog does not forward `onCloseAutoFocus` to `Dialog.Content`,
   * and a `useEffect` that snapshots `document.activeElement` *after* open
   * records the dialog input — already focused — so restore no-ops
   * (`!target.isConnected`) and focus lands on `<body>`.
   *
   * The snapshot is taken in the ⌘K handler and `CommandTrigger` *before*
   * `setCommandOpen`. This effect only restores, and never overwrites that
   * snapshot. Commands that route elsewhere clear it themselves — see `navigate`.
   */
  useEffect(() => {
    if (commandOpen) return;

    const frame = requestAnimationFrame(() => {
      restoreCommandReturnFocus();
    });
    return () => cancelAnimationFrame(frame);
  }, [commandOpen]);

  const print = useCallback(({ lines }: { lines: [TranscriptTone, string][] }) => {
    setTranscript((previous) => {
      const next = [
        ...previous,
        ...lines.map(([tone, text]) => ({ id: `t${(transcriptSequence += 1)}`, tone, text })),
      ];
      return next.slice(-TRANSCRIPT_LIMIT);
    });
  }, []);

  const echo = useCallback(
    ({ name }: { name: string }) => print({ lines: [['command', `$ ${name}`]] }),
    [print],
  );

  useEffect(() => {
    const element = transcriptRef.current;
    if (element !== null) element.scrollTop = element.scrollHeight;
  }, [transcript]);

  const close = useCallback(() => {
    setCommandOpen({ open: false });
  }, [setCommandOpen]);

  const navigate = useCallback(
    ({ href }: { href: ModuleHref }) => {
      blip({ kind: 'nav' });
      /* Drop the return-focus target before closing. The visitor asked to be
         taken somewhere; putting them back on whichever chrome control they
         happened to be sitting on would undo that. Checking the pathname at
         restore time is not enough — `router.push` has not committed yet. */
      forgetCommandReturnFocus();
      router.push(moduleRoute({ href }));
      close();
    },
    [blip, close, router],
  );

  const themeOption = getThemeOption({ value: resolvedTheme });
  const nextTheme = getThemeOption({ value: getOppositeTheme({ value: resolvedTheme }) });

  // Mounted as soon as anything is typed so the items are registered and
  // scored consistently; `consoleFilter` is what actually withholds them until
  // the search is long enough. With an empty search cmdk skips filtering
  // entirely and would show every item, which is the one case that still has
  // to be handled by not rendering them at all.
  const eggsMounted = search.trim().length > 0;

  return (
    <Command.Dialog
      open={commandOpen}
      onOpenChange={(open) => {
        blip({ kind: open ? 'open' : 'close' });
        setCommandOpen({ open });
        if (!open) setSearch('');
      }}
      label="Console command bar"
      loop
      filter={consoleFilter}
      overlayClassName="fixed inset-0 z-60 bg-overlay backdrop-blur-[3px]"
      contentClassName={cn(
        'fixed inset-x-0 top-[8vh] z-70 mx-auto w-[min(44rem,94vw)]',
        'border border-line-strong bg-surface-raised shadow-2xl',
        'focus:outline-none',
      )}
    >
      {/* ── Title bar ─────────────────────────────────────────────────── */}
      <HStack justify="between" gap="sm" className="border-b border-line px-3 py-2">
        <HStack gap="sm">
          <Box aria-hidden className="h-2 w-2 rotate-45 bg-signal" />
          <Text variant="label" as="span" tone="signal">
            COMMAND CONSOLE
          </Text>
        </HStack>
        <Text variant="label" as="span" tone="faint">
          ESC TO CLOSE
        </Text>
      </HStack>

      {/* ── Transcript ────────────────────────────────────────────────────
          Only present once something has been run, so the bar opens as a
          prompt rather than as an empty terminal. */}
      {transcript.length === 0 ? null : (
        <VStack
          gap="none"
          ref={transcriptRef}
          className="max-h-40 overflow-y-auto border-b border-line bg-surface-sunken px-3 py-2"
        >
          {transcript.map((line) => (
            <Text
              key={line.id}
              variant="caption"
              as="p"
              tone={TRANSCRIPT_TONE[line.tone]}
              className="whitespace-pre-wrap"
            >
              {line.text}
            </Text>
          ))}
        </VStack>
      )}

      {/* ── Prompt ────────────────────────────────────────────────────── */}
      <HStack gap="sm" className="border-b border-line px-3">
        {/* `label` is uppercase by default; a shell prompt is not. */}
        <Text variant="label" as="span" tone="signal" className="shrink-0 py-3 normal-case">
          {identity.callSign.toLowerCase()}@mission-control:~$
        </Text>
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="type a command or a module"
          className={cn(
            'w-full min-w-0 border-0 bg-transparent py-3 font-mono text-sm text-ink',
            'caret-signal outline-none placeholder:text-ink-faint',
          )}
        />
      </HStack>

      {/* ── Results ───────────────────────────────────────────────────── */}
      <Command.List className="max-h-[min(52vh,26rem)] overflow-y-auto overscroll-contain p-2">
        <Command.Empty>
          <Text variant="caption" as="p" tone="faint" className="px-2 py-6 text-center">
            NO MATCHING CHANNEL OR COMMAND
          </Text>
        </Command.Empty>

        <Command.Group heading={<GroupHeading label="MODULES" />}>
          {modules.map((module) => (
            <CommandRow
              key={module.id}
              value={`${module.plainLabel} ${module.label} ${module.code} channel ${module.channel}`}
              keywords={[
                module.id,
                module.code,
                module.channel,
                module.plainLabel,
                ...(module.id === 'comms' ? ['hire', 'contact', 'email', 'recruit'] : []),
                ...(module.id === 'overview' ? ['about', 'who'] : []),
                ...(module.id === 'deployments' ? ['career', 'jobs', 'resume', 'cv'] : []),
                ...(module.id === 'systems' ? ['work', 'products', 'portfolio'] : []),
                ...(module.id === 'arsenal' ? ['skills', 'stack', 'tech'] : []),
              ]}
              iconPath={module.iconPath}
              name={module.plainLabel}
              hint={module.description}
              trailing={`CH ${module.channel} · KEY ${module.index + 1}`}
              onSelect={() => navigate({ href: module.href })}
            />
          ))}
        </Command.Group>

        <Command.Group heading={<GroupHeading label="COMMANDS" />}>
          <CommandRow
            value="whoami"
            keywords={['operator', 'identity', 'about', 'who']}
            iconPath={mdiAccountCircleOutline}
            name="whoami"
            hint="Print the operator record"
            onSelect={() => {
              echo({ name: 'whoami' });
              print({
                lines: [
                  ['signal', identity.name.toUpperCase()],
                  ['output', identity.title],
                  ['output', `${identity.location.display} · ${identity.location.utcOffset}`],
                  ['output', identity.positioning],
                  ['output', identity.invitation],
                ],
              });
              blip({ kind: 'confirm' });
              setSearch('');
            }}
          />

          <CommandRow
            value="uptime"
            keywords={['years', 'experience', 'counter', 'since']}
            iconPath={mdiClockOutline}
            name="uptime"
            hint="Time since the first line of code"
            onSelect={() => {
              const breakdown = computeUptime({ since: UPTIME_ORIGIN, now: new Date() });
              echo({ name: 'uptime' });
              print({
                lines: [
                  ['signal', formatUptime({ breakdown })],
                  ['output', `${breakdown.totalDays.toLocaleString('en-US')} days, no restarts`],
                ],
              });
              blip({ kind: 'confirm' });
              setSearch('');
            }}
          />

          <CommandRow
            value="theme"
            keywords={['dark', 'light', 'daylight', 'ops', 'display', 'contrast']}
            iconPath={mdiThemeLightDark}
            name="theme"
            hint={`Switch to ${nextTheme.label}`}
            trailing={themeOption.code}
            onSelect={() => {
              setTheme(nextTheme.value);
              echo({ name: 'theme' });
              print({ lines: [['signal', `DISPLAY MODE → ${nextTheme.label}`]] });
              blip({ kind: 'confirm' });
              setSearch('');
            }}
          />

          <CommandRow
            value="mute"
            keywords={['audio', 'sound', 'unmute', 'volume', 'blips']}
            iconPath={audioEnabled ? mdiVolumeHigh : mdiVolumeOff}
            name={audioEnabled ? 'mute' : 'unmute'}
            hint="Console audio, off by default"
            trailing={audioEnabled ? 'ON' : 'MUTED'}
            onSelect={() => {
              const enabled = !audioEnabled;
              setAudioEnabled({ enabled });
              echo({ name: enabled ? 'unmute' : 'mute' });
              print({ lines: [['signal', `CONSOLE AUDIO ${enabled ? 'ENABLED' : 'MUTED'}`]] });
              setSearch('');
            }}
          />

          <CommandRow
            value="reboot"
            keywords={['boot', 'restart', 'post', 'power', 'self test']}
            iconPath={mdiRestart}
            name="reboot"
            hint="Replay the power-on self test"
            onSelect={() => {
              try {
                window.localStorage.removeItem(bootStorageKey);
              } catch {
                /* Nothing stored means nothing to clear. */
              }
              blip({ kind: 'confirm' });
              window.location.reload();
            }}
          />

          <CommandRow
            value="clear"
            keywords={['reset', 'wipe', 'transcript']}
            iconPath={mdiBroom}
            name="clear"
            hint="Wipe the transcript"
            onSelect={() => {
              setTranscript([]);
              setSearch('');
            }}
          />
        </Command.Group>

        <Command.Group heading={<GroupHeading label="CHANNELS" />}>
          {identity.contact
            .filter((channel) => channel.primary && channel.href !== null)
            .map((channel) => (
              <CommandRow
                key={channel.id}
                value={`${channel.plainLabel} ${channel.label} ${channel.value}`}
                keywords={[channel.id, channel.plainLabel, 'contact', 'reach', 'hire', 'email']}
                iconPath={channel.iconPath}
                name={channel.plainLabel}
                hint={channel.value}
                onSelect={() => {
                  blip({ kind: 'confirm' });
                  const href = channel.href ?? '';
                  // `mailto:` and `tel:` have to stay in the current context —
                  // opening them in a new tab leaves an empty window behind.
                  if (href.startsWith('http')) {
                    window.open(href, '_blank', 'noopener,noreferrer');
                  } else {
                    window.location.href = href;
                  }
                  close();
                }}
              />
            ))}

          <CommandRow
            value="View CV"
            keywords={['cv', 'resume', 'pdf', 'curriculum', 'vitae', 'view']}
            iconPath={mdiFileDocumentOutline}
            name="View CV"
            hint={identity.cv.filename}
            onSelect={() => {
              blip({ kind: 'confirm' });
              window.open(identity.cv.href, '_blank', 'noopener,noreferrer');
              close();
            }}
          />

          <CommandRow
            value="Download CV"
            keywords={['cv', 'resume', 'pdf', 'curriculum', 'vitae', 'download', 'save']}
            iconPath={mdiDownload}
            name="Download CV"
            hint={identity.cv.filename}
            onSelect={() => {
              blip({ kind: 'confirm' });
              downloadFile({ href: identity.cv.href, filename: identity.cv.filename });
              close();
            }}
          />
        </Command.Group>

        {/* ── Undocumented ───────────────────────────────────────────────
            Hidden until enough of the name has been typed to be deliberate. */}
        {!eggsMounted ? null : (
          <Command.Group heading={<GroupHeading label="UNDOCUMENTED" />}>
            <CommandRow
              value={`${EGG_PREFIX}sudo hire`}
              keywords={['hire', 'sudo', 'recruit', 'offer', 'job']}
              iconPath={mdiHandshakeOutline}
              name="sudo hire"
              hint="Elevate privileges"
              onSelect={() => {
                echo({ name: 'sudo hire' });
                print({
                  lines: [
                    ['signal', 'AUTHORISATION GRANTED — no password required'],
                    ['output', 'OPENING CHANNEL 04 · COMMS'],
                  ],
                });
                blip({ kind: 'confirm' });
                setSearch('');
                navigate({ href: '/comms' });
              }}
            />

            <CommandRow
              value={`${EGG_PREFIX}traceroute`}
              keywords={['trace', 'route', 'path', 'trajectory', 'waypoints', 'lagos', 'dubai']}
              iconPath={mdiMapMarkerPath}
              name="traceroute operator"
              hint="Trace the career path, hop by hop"
              onSelect={() => {
                echo({ name: 'traceroute operator' });
                print({
                  lines: waypoints.map((waypoint, index): [TranscriptTone, string] => [
                    index === waypoints.length - 1 ? 'signal' : 'output',
                    `${index + 1}  ${waypoint.label}, ${waypoint.country}  [${waypoint.years}]  ${waypoint.note}`,
                  ]),
                });
                blip({ kind: 'confirm' });
                setSearch('');
              }}
            />

            <CommandRow
              value={`${EGG_PREFIX}rm -rf /`}
              keywords={['rm', 'delete', 'destroy', 'sudo rm']}
              iconPath={mdiAlertOctagonOutline}
              name="rm -rf /"
              hint="Do not"
              onSelect={() => {
                echo({ name: 'rm -rf /' });
                print({
                  lines: [
                    ['alert', 'PERMISSION DENIED'],
                    ['output', 'operator retains twelve years of backups'],
                  ],
                });
                blip({ kind: 'deny' });
                setSearch('');
              }}
            />

            <CommandRow
              value={`${EGG_PREFIX}xyzzy`}
              keywords={['magic', 'adventure', 'colossal', 'cave']}
              iconPath={mdiAlertOctagonOutline}
              name="xyzzy"
              hint=""
              onSelect={() => {
                echo({ name: 'xyzzy' });
                print({ lines: [['output', 'Nothing happens.']] });
                blip({ kind: 'deny' });
                setSearch('');
              }}
            />
          </Command.Group>
        )}
      </Command.List>

      {/* ── Key legend ────────────────────────────────────────────────── */}
      <HStack gap="md" wrap className="border-t border-line px-3 py-2">
        <KeyHint keys="↑ ↓" action="NAVIGATE" />
        <KeyHint keys="⏎" action="EXECUTE" />
        <KeyHint keys="1–5" action="CHANNELS" />
        <KeyHint keys="ESC" action="CLOSE" />
      </HStack>
    </Command.Dialog>
  );
}

function downloadFile({ href, filename }: { href: string; filename: string }) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/* ── Pieces ───────────────────────────────────────────────────────────── */

function GroupHeading({ label }: { label: string }) {
  return (
    <HStack gap="sm" className="px-2 pt-3 pb-1.5">
      <Text variant="label" as="span" tone="faint">
        {label}
      </Text>
      <Divider tone="line" className="flex-1" />
    </HStack>
  );
}

interface CommandRowProps {
  value: string;
  keywords?: string[];
  iconPath: string;
  name: string;
  hint: string;
  trailing?: string;
  onSelect: () => void;
}

function CommandRow({
  value,
  keywords,
  iconPath,
  name,
  hint,
  trailing,
  onSelect,
}: CommandRowProps) {
  return (
    <Command.Item
      value={value}
      keywords={keywords}
      onSelect={onSelect}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-panel px-2 py-2',
        'border border-transparent text-ink-muted',
        'data-[selected=true]:border-signal/40 data-[selected=true]:bg-signal/10',
        'data-[selected=true]:text-signal',
      )}
    >
      <Icon path={iconPath} className="shrink-0 text-base" />

      <VStack gap="none" className="min-w-0 flex-1 gap-0.5">
        <Text variant="label" as="span" tone="inherit" truncate>
          {name}
        </Text>
        {hint === '' ? null : (
          <Text variant="caption" as="span" tone="faint" truncate className="normal-case">
            {hint}
          </Text>
        )}
      </VStack>

      {trailing === undefined ? null : (
        <Text variant="label" as="span" tone="faint" numeric className="shrink-0">
          {trailing}
        </Text>
      )}
    </Command.Item>
  );
}

function KeyHint({ keys, action }: { keys: string; action: string }) {
  return (
    <HStack gap="xs">
      <Text
        variant="label"
        as="span"
        tone="muted"
        className="rounded-panel border border-line px-1.5 py-1 text-[0.5625rem]"
      >
        {keys}
      </Text>
      <Text variant="label" as="span" tone="faint" className="text-[0.5625rem]">
        {action}
      </Text>
    </HStack>
  );
}
