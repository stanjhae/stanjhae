import { it, expect } from 'vitest';
import { available, catalogue, lately, connections, when } from './catalogue';
import { projectArchive } from './project-archive';
import { getDeployment } from './deployments';
import { getSystem } from './systems';
it('dates Oops N Stuff to its public debut and recommends the musical CV', () => {
  const entry = lately.find((item) => item.id === 'oops')!;
  expect(when(entry)).toBe('2026-12-06');
  expect(connections({ entry }).map((item) => item.id)).toEqual(['send-for-the-cavalry']);
});
it('aligns the platform and employment end dates without marking a product defunct', () => {
  const role = getDeployment({ id: 'oxygean-cto' });
  const platform = getSystem({ id: 'oxygean-platform' });
  expect(platform?.period?.end).toEqual(role?.end);
  expect(platform?.description).not.toContain('I run as CTO');
});
it('keeps earlier contributions and experiments distinct from owned ventures', () => {
  for (const entry of projectArchive) {
    expect(['Contributor', 'Adviser']).toContain(entry.role);
    expect(when(entry)).toBeTruthy();
    expect(connections({ entry }).length).toBeGreaterThan(0);
    expect(catalogue).toContain(entry);
  }
});
it('keeps unpublished projects outside all linked public work', () => {
  for (const entry of catalogue) {
    expect(['fashion-leaderboard', 'playdate']).not.toContain(entry.id);
    for (const id of entry.related ?? []) {
      expect(catalogue.some((candidate) => candidate.id === id)).toBe(true);
    }
    expect(entry.description.trim().length).toBeGreaterThan(0);
    expect(entry.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});
it('opens the series with a direct link and keeps archive notes separate', () => {
  const series = catalogue.find((entry) => entry.id === 'nature')!;
  const first = connections({ entry: series }).find((item) => item.series === series.id);
  expect(first?.title).toBe('Everything Is Conditional on Love');
  expect(first?.links?.[0]?.url).toBe(
    'https://stanjhae.medium.com/everything-is-conditional-on-love-16ea0236e224',
  );
  expect(first?.original).toBeUndefined();
  expect(lately).toContain(first);
});

it('keeps the departure note private and preserves the Hiitown start month', () => {
  expect(available.some((e) => e.id === 'leaving-oxygean')).toBe(false);
  expect(catalogue.find((e) => e.id === 'hiitown')?.activity).toBe('2020-11');
});
