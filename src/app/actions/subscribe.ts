'use server';

import { createHash } from 'node:crypto';
import { head, put } from '@vercel/blob';
import { z } from 'zod';

const address = z.string().trim().max(254).toLowerCase().pipe(z.email());

export async function subscribe({ email, website }: { email: unknown; website: unknown }) {
  const parsed = address.safeParse(email);
  if (website !== '' || !parsed.success) return 'invalid';
  if (!process.env.BLOB_READ_WRITE_TOKEN) return 'unavailable';

  const key = createHash('sha256').update(parsed.data).digest('hex');
  const path = 'subscribers/' + key + '.json';
  try {
    await put(
      path,
      JSON.stringify({
        email: parsed.data,
        subscribedAt: new Date().toISOString(),
        source: 'stanjhae.com/#follow',
      }),
      {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: 'application/json',
      },
    );
    return 'saved';
  } catch {
    // A retry or a concurrent request can find an existing record. Keep its original timestamp.
    const existing = await head(path).catch(() => null);
    return existing?.pathname === path ? 'saved' : 'unavailable';
  }
}
