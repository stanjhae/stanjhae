import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { subscribe } from './subscribe';

const { put, head } = vi.hoisted(() => ({ put: vi.fn(), head: vi.fn() }));
vi.mock('@vercel/blob', () => ({ put, head }));
const reader = { email: '  Reader@Example.com ', website: '' };

beforeEach(() => {
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'test');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it('rejects invalid addresses and bots before touching storage', async () => {
  for (const email of [null, '', 'reader@', 'a'.repeat(260) + '@example.com']) {
    expect(await subscribe({ ...reader, email })).toBe('invalid');
  }
  expect(await subscribe({ ...reader, website: 'spam' })).toBe('invalid');
  expect(put).not.toHaveBeenCalled();
  expect(head).not.toHaveBeenCalled();
});

it('privately stores one normalized address and preserves the first signup', async () => {
  expect(await subscribe(reader)).toBe('saved');
  const [path, body, options] = put.mock.calls[0]!;
  expect(path).toMatch(/^subscribers\/[a-f0-9]{64}\.json$/);
  expect(JSON.parse(body)).toMatchObject({
    email: 'reader@example.com',
    subscribedAt: expect.any(String),
  });
  expect(options).toMatchObject({
    access: 'private',
    allowOverwrite: false,
    addRandomSuffix: false,
  });
  put.mockRejectedValueOnce(new Error('Conflict'));
  head.mockResolvedValueOnce({ pathname: path });
  expect(await subscribe({ ...reader, email: 'reader@example.com' })).toBe('saved');
  expect(head).toHaveBeenCalledWith(path);
});

it('never confirms a missing store or failed write without a record', async () => {
  put.mockRejectedValueOnce(new Error('Write failed'));
  head.mockRejectedValueOnce(new Error('Read failed'));
  expect(await subscribe(reader)).toBe('unavailable');
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', undefined);
  expect(await subscribe(reader)).toBe('unavailable');
  expect(put).toHaveBeenCalledTimes(1);
});
