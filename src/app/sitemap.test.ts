import { describe, it, expect } from 'vitest';
import { catalogue, href, listed, accessible, when, lately } from '@/data/catalogue';
import { pages } from '@/data/navigation';
import { canonicalUrl } from '@/lib/site';
import sitemap from './sitemap';
import { GET } from './rss.xml/route';
describe('publishing', () => {
  it('excludes drafts, archived and private records, keeps unlisted links direct only', () => {
    const sample = catalogue[0];
    for (const status of ['draft', 'archived'] as const)
      expect(accessible({ entry: { ...sample, status } })).toBe(false);
    expect(accessible({ entry: { ...sample, visibility: 'private' } })).toBe(false);
    const entry = { ...sample, visibility: 'unlisted' as const };
    expect(accessible({ entry })).toBe(true);
    expect(listed({ entry })).toBe(false);
  });
  it('keeps canonical paths, ids and relationships consistent', () => {
    const ids = catalogue.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const urls = sitemap().map((e) => e.url);
    expect(new Set(urls).size).toBe(pages.length + catalogue.length);
    for (const entry of catalogue) {
      expect(urls).toContain(canonicalUrl({ path: href(entry) }));
      for (const id of entry.related ?? []) expect(ids).toContain(id);
      if (entry.series) expect(ids).toContain(entry.series);
    }
  });
  it('orders dated records without inventing precision', () => {
    const dates = lately.map(when);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(dates.every(Boolean)).toBe(true);
  });
  it('includes all public items in RSS and only supplies known publication dates', async () => {
    const xml = await GET().text();
    expect(xml.match(/<item>/g)).toHaveLength(catalogue.length);
    expect(xml.match(/<pubDate>/g) ?? []).toHaveLength(catalogue.filter((e) => e.published).length);
    for (const entry of catalogue)
      expect(xml).toContain('<guid>' + canonicalUrl({ path: href(entry) }) + '</guid>');
  });
});
