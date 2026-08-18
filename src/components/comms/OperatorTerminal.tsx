'use client';

import { mdiChevronRight, mdiEmailFastOutline, mdiConsoleLine } from '@mdi/js';
import { useEffect, useRef, useState } from 'react';

import { Box, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';

import { ConsoleAction, ConsoleForm, ConsoleInput } from './fields';
import {
  COMMAND_NAMES,
  TERMINAL_BANNER,
  runCommand,
  type TerminalLine,
} from './terminal-commands';

const TONE_BY_KIND: Record<TerminalLine['kind'], 'ink' | 'muted' | 'faint' | 'alert' | 'signal'> = {
  input: 'signal',
  output: 'ink',
  note: 'faint',
  error: 'alert',
};

/**
 * The comms terminal.
 *
 * A toy, and it says so — but a toy wired to the same data layer as everything
 * else, so `status` and `uptime` cannot disagree with the HUD. Keyboard-first:
 * the whole panel focuses the prompt on click, ↑/↓ walk the history, and the
 * scrollback is a polite live region rather than a silent one.
 */
export function OperatorTerminal() {
  const [lines, setLines] = useState<TerminalLine[]>(TERMINAL_BANNER);
  const [draft, setDraft] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [escalatedHref, setEscalatedHref] = useState<string | null>(null);

  const scrollbackRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = scrollbackRef.current;
    if (node === null) return;
    node.scrollTop = node.scrollHeight;
  }, [lines]);

  const submit = () => {
    const entry = draft;
    const result = runCommand({ input: entry, now: new Date() });

    if (result.lines.length === 0 && !result.clear) {
      setDraft('');
      return;
    }

    setLines((previous) => (result.clear ? result.lines : [...previous, ...result.lines]));
    if (result.href !== null) setEscalatedHref(result.href);
    if (entry.trim() !== '') setHistory((previous) => [...previous, entry.trim()]);
    setHistoryIndex(null);
    setDraft('');
  };

  const recall = ({ direction }: { direction: -1 | 1 }) => {
    if (history.length === 0) return;

    const nextIndex =
      historyIndex === null
        ? direction === -1
          ? history.length - 1
          : null
        : Math.min(history.length - 1, Math.max(0, historyIndex + direction));

    if (nextIndex === null) return;

    setHistoryIndex(nextIndex);
    setDraft(history[nextIndex]);
  };

  return (
    <Panel
      code="EG-01"
      title="Operator terminal"
      padding="none"
      elevation="sunken"
      scanlines
      headerAccessory={<Icon path={mdiConsoleLine} className="text-ink-faint text-base" />}
    >
      <VStack gap="none">
        <Box
          ref={scrollbackRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          className="h-56 overflow-y-auto px-4 py-3"
        >
          <VStack as="ul" gap="xs">
            {lines.map((line, index) => (
              <HStack
                as="li"
                key={`${index}-${line.text}`}
                gap="sm"
                align="start"
                className="min-w-0"
              >
                {line.kind === 'input' ? (
                  <Text as="span" variant="caption" tone="signal" aria-hidden className="shrink-0">
                    $
                  </Text>
                ) : null}
                <Text
                  as="span"
                  variant="caption"
                  tone={TONE_BY_KIND[line.kind]}
                  className="min-w-0 break-words whitespace-pre-wrap"
                >
                  {line.text}
                </Text>
              </HStack>
            ))}
          </VStack>
        </Box>

        <Box className="border-line border-t px-4 py-3">
          <ConsoleForm
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <HStack gap="sm">
              <Icon path={mdiChevronRight} className="text-signal text-base" />
              <Text as="label" variant="label" htmlFor="terminal-input" className="sr-only">
                Terminal command
              </Text>
              <ConsoleInput
                id="terminal-input"
                value={draft}
                autoComplete="off"
                spellCheck={false}
                placeholder="help"
                aria-describedby="terminal-commands"
                className={cn('border-transparent bg-transparent px-0 py-0')}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    recall({ direction: -1 });
                  }
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    recall({ direction: 1 });
                  }
                }}
              />
            </HStack>
          </ConsoleForm>
        </Box>

        <HStack
          gap="md"
          wrap
          justify="between"
          className="border-line border-t px-4 py-3"
          id="terminal-commands"
        >
          <Text variant="caption" as="p" tone="faint">
            {COMMAND_NAMES.join(' · ')}
          </Text>
          {escalatedHref === null ? null : (
            <ConsoleAction
              label="Open uplink"
              href={escalatedHref}
              tone="signal"
              iconPath={mdiEmailFastOutline}
            />
          )}
        </HStack>
      </VStack>
    </Panel>
  );
}
