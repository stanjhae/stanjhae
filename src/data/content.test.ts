import { it, expect } from 'vitest';
import { available, catalogue, lately, connections, when } from './catalogue';
import { writing } from './writing';
import { projectArchive } from './project-archive';
import { getDeployment } from './deployments';
import { getSystem } from './systems';
it('includes the six public Medium stories as dated local notes', () => {
  expect(writing).toHaveLength(6);
  expect(new Set(writing.map((e) => e.original)).size).toBe(6);
  for (const entry of writing) {
    expect(entry.original).toMatch(/^https:\/\/(stanjhae\.)?medium\.com\//);
    expect(entry.published).toMatch(/^20\d\d-\d\d-\d\d$/);
    expect(entry.body?.length).toBeGreaterThan(1);
    expect(lately).toContain(entry);
  }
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

it('withdraws the departure note and keeps the offline experiment readable without a live link', () => {
  expect(available.some((e) => e.id === 'leaving-oxygean')).toBe(false);
  const hour = catalogue.find((e) => e.id === 'hour');
  expect(hour?.stage).toBe('Archived');
  expect(hour?.links).toBeUndefined();
  expect(catalogue.find((e) => e.id === 'hiitown')?.activity).toBe('2020-11');
});
