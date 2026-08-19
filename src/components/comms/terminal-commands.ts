import {
  DEPLOYMENT_COUNT,
  SYSTEM_COUNT,
  UPTIME_ORIGIN,
  identity,
  systemsByTier,
} from '@/data';
import { formatUptime } from '@/lib/uptime';

/**
 * The comms terminal's command set.
 *
 * Pure and side-effect free so the island is a thin shell around it: input in,
 * lines out. Every answer is read from the data layer rather than typed here,
 * so the terminal cannot drift from the rest of the site.
 */

export type TerminalLineKind = 'input' | 'output' | 'note' | 'error';

export interface TerminalLine {
  kind: TerminalLineKind;
  text: string;
}

export interface CommandResult {
  lines: TerminalLine[];
  /** Wipe the scrollback before appending. */
  clear: boolean;
  /** A destination the shell should offer as a real link. */
  href: string | null;
}

interface CommandSpec {
  name: string;
  summary: string;
  run: (args: { now: Date }) => Omit<CommandResult, 'clear'> & { clear?: boolean };
}

function output({ text }: { text: string }): TerminalLine {
  return { kind: 'output', text };
}

function note({ text }: { text: string }): TerminalLine {
  return { kind: 'note', text };
}

const COMMANDS: CommandSpec[] = [
  {
    name: 'help',
    summary: 'List available commands.',
    run: () => ({
      href: null,
      lines: COMMANDS.map((command) =>
        output({ text: `${command.name.padEnd(10, ' ')} ${command.summary}` }),
      ),
    }),
  },
  {
    name: 'whoami',
    summary: 'Identify the operator.',
    run: () => ({
      href: null,
      lines: [
        output({ text: `${identity.callSign} — ${identity.name}` }),
        output({ text: identity.title }),
        note({ text: identity.positioning }),
        note({ text: identity.invitation }),
      ],
    }),
  },
  {
    name: 'uptime',
    summary: 'Time since the first line of code.',
    run: ({ now }) => ({
      href: null,
      lines: [
        output({ text: formatUptime({ since: UPTIME_ORIGIN, now }) }),
        note({ text: 'Counted from the Computer Engineering programme completing, July 2014.' }),
      ],
    }),
  },
  {
    name: 'status',
    summary: 'Current posting and estate size.',
    run: () => ({
      href: null,
      lines: [
        output({ text: `STATION   ${identity.location.display} (${identity.location.utcOffset})` }),
        output({ text: `RELEASES  ${DEPLOYMENT_COUNT}` }),
        output({ text: `SERVICES  ${SYSTEM_COUNT}` }),
        output({ text: `RUNNING   ${systemsByTier.flagship.filter((system) => system.status === 'operational').length}` }),
      ],
    }),
  },
  {
    name: 'channels',
    summary: 'Print every contact channel.',
    run: () => ({
      href: null,
      lines: identity.contact.map((channel) =>
        output({ text: `${channel.plainLabel.padEnd(11, ' ')} ${channel.value}` }),
      ),
    }),
  },
  {
    name: 'clear',
    summary: 'Wipe the scrollback.',
    run: () => ({ href: null, clear: true, lines: [] }),
  },
  {
    name: 'sudo hire',
    summary: 'Escalate privileges.',
    run: () => ({
      href: identity.contact.find((channel) => channel.id === 'email')?.href ?? null,
      lines: [
        output({ text: 'Password: ················' }),
        output({ text: 'PRIVILEGE ESCALATED. Operator is listening.' }),
        note({ text: 'No approval workflow. Use the email below.' }),
      ],
    }),
  },
];

export const COMMAND_NAMES: string[] = COMMANDS.map((command) => command.name);

/** The banner printed before any command is entered. */
export const TERMINAL_BANNER: TerminalLine[] = [
  note({ text: `${identity.callSign} COMMS TERMINAL — type "help" for the command set.` }),
];

export function runCommand({ input, now }: { input: string; now: Date }): CommandResult {
  const normalised = input.trim().replace(/\s+/g, ' ').toLowerCase();

  if (normalised === '') {
    return { lines: [], clear: false, href: null };
  }

  const echo: TerminalLine = { kind: 'input', text: input.trim() };
  const command = COMMANDS.find((entry) => entry.name === normalised);

  if (command === undefined) {
    return {
      clear: false,
      href: null,
      lines: [
        echo,
        { kind: 'error', text: `command not found: ${normalised}` },
        note({ text: 'Try "help".' }),
      ],
    };
  }

  const result = command.run({ now });

  return {
    clear: result.clear ?? false,
    href: result.href,
    lines: result.clear === true ? result.lines : [echo, ...result.lines],
  };
}
