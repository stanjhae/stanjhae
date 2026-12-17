import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { catalogue, rabbitHoleEntries } from './catalogue';
import { figures } from './figures';
import { nativeEssay, readingTime } from './essays';
import { pages } from './navigation';

it('limits discovery to the published sections and selected projects', () => {
  expect(pages.map((page) => page.href)).toEqual([
    '/',
    '/ventures',
    '/words',
    '/sound',
    '/now',
    '/about',
    '/figures',
    '/timeline',
    '/cv',
  ]);
  expect(
    catalogue
      .filter((entry) => entry.section === 'ventures')
      .map((entry) => entry.id)
      .sort(),
  ).toEqual(['aura-engine', 'hiitown', 'oops']);
  expect(rabbitHoleEntries.map((entry) => entry.id).sort()).toEqual(
    catalogue
      .filter((entry) => entry.type !== 'series')
      .map((entry) => entry.id)
      .sort(),
  );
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
