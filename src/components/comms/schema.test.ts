import { describe, expect, it } from 'vitest';

import { composeMailtoHref, stripControlCharacters, transmissionSchema } from './schema';

function subjectFrom({ href }: { href: string }): string {
  const query = href.split('?')[1] ?? '';
  const params = new URLSearchParams(query);
  return params.get('subject') ?? '';
}

describe('transmission schema and mailto', () => {
  it('strips CR/LF and other C0 controls from callsign before compose', () => {
    const dirty = 'Ada\r\nBcc: evil@example.com';
    expect(stripControlCharacters({ value: dirty })).toBe('AdaBcc: evil@example.com');
    expect(stripControlCharacters({ value: dirty })).not.toMatch(/[\r\n]/);

    const parsed = transmissionSchema.safeParse({
      callsign: dirty,
      channel: 'ada@example.com',
      message: 'Building a console that tells the truth about the work.',
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const href = composeMailtoHref({ input: parsed.data });
    const subject = subjectFrom({ href });
    expect(subject).not.toMatch(/[\r\n]/);
    expect(decodeURIComponent(encodeURIComponent(subject))).not.toMatch(/[\r\n]/);
    expect(href.startsWith('mailto:')).toBe(true);
  });

  it('does not let a body with Bcc: and newlines inject into the subject', () => {
    const parsed = transmissionSchema.safeParse({
      callsign: 'Ada Lovelace',
      channel: 'ada@example.com',
      message: 'Hello\r\nBcc: evil@example.com\nPlease read this packet now.',
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const href = composeMailtoHref({ input: parsed.data });
    const subject = subjectFrom({ href });
    expect(subject).toBe('Transmission from Ada Lovelace');
    expect(subject).not.toMatch(/[\r\n]/);
    expect(subject).not.toMatch(/Bcc:/i);
  });

  it('still builds a mailto on the happy path', () => {
    const parsed = transmissionSchema.safeParse({
      callsign: 'Ada Lovelace',
      channel: 'ada@example.com',
      message: 'What are you building, and where does it need to go?',
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    const href = composeMailtoHref({ input: parsed.data });
    expect(href.startsWith('mailto:')).toBe(true);
    expect(href).toContain('subject=');
    expect(href).toContain('body=');
    expect(subjectFrom({ href })).toBe('Transmission from Ada Lovelace');
  });
});
