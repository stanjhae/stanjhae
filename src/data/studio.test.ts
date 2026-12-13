import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { catalogue, connections, lately } from './catalogue';
import { interests } from './interests';
import { figures } from './figures';
import { nativeEssay, readingTime } from './essays';
import { pages } from './navigation';

it('indexes notebook excerpts alongside their sources without losing reverse links', () => {
  const entries = catalogue.filter((entry) => entry.type === 'fragment');
  expect(entries.length).toBeGreaterThan(0);
  for (const entry of entries) {
    expect(lately).toContain(entry);
    const source = connections({ entry })[0];
    expect(connections({ entry: source })).toContain(entry);
  }
});
it('keeps artwork identifiers stable and images available', () => {
  expect(new Set(figures.map((plate) => plate.file)).size).toBe(figures.length);
  expect(new Set(figures.map((plate) => plate.number)).size).toBe(figures.length);
  for (const figure of figures) {
    expect(figure.alt).toBeTruthy();
    expect(existsSync('public/art/' + figure.file + '.webp')).toBe(true);
    expect([...pages.map((page) => page.href), '/rabbit-hole']).toContain(figure.path);
  }
});
it('gives each adjacent pair of interests at least one shared public work', () => {
  expect(interests).toHaveLength(6);
  for (const [i, subject] of interests.entries()) {
    const next = interests[(i + 1) % interests.length];
    expect(
      subject.items.some((item) => next.items.some((neighbor) => neighbor.path === item.path)),
    ).toBe(true);
  }
});
it('distinguishes local essays from the external series opener', () => {
  const essay = nativeEssay({
    essay: {
      id: 'local',
      slug: 'local',
      title: 'Local',
      published: '2026-12-13',
      tags: ['Test'],
      description: 'Test',
      body: ['text '.repeat(220), { quote: 'more' }],
    },
  });
  expect(essay.type).toBe('essay');
  expect(essay.original).toBeUndefined();
  expect(readingTime({ body: essay.body! })).toBe(2);
  expect(catalogue.find((entry) => entry.id === 'love')?.body).toBeUndefined();
});
