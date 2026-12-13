import { it, expect, vi, afterEach } from 'vitest';
import { POST } from './route';
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
it('records only enabled, allowlisted section names and respects privacy signals', () => {
  const log = vi.spyOn(console, 'info').mockImplementation(() => {});
  function record({ headers = {} }: { headers?: Record<string, string> } = {}) {
    return POST(
      new Request('https://example.com/views', {
        method: 'POST',
        headers: { 'sec-fetch-site': 'same-origin', 'x-section': '/words', ...headers },
      }),
    );
  }
  vi.stubEnv('COUNT_SECTIONS', '0');
  record();
  vi.stubEnv('COUNT_SECTIONS', '1');
  record({ headers: { 'x-section': '/words/hidden' } });
  record({ headers: { 'sec-fetch-site': 'cross-site' } });
  record({ headers: { 'sec-gpc': '1' } });
  record({ headers: { dnt: '1' } });
  expect(log).not.toHaveBeenCalled();
  expect(record().status).toBe(204);
  expect(log).toHaveBeenCalledWith(JSON.stringify({ event: 'section-view', section: '/words' }));
});
