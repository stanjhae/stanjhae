import { describe, expect, it } from 'vitest';

import { arsenalCategories } from '@/data';

import { getCategoryCoverage, getCitations } from './citations';
import {
  RING_RADIUS,
  SCOPE_CENTER,
  SCOPE_HOTTEST_LIMIT,
  buildCitationField,
  findNearestNode,
  formatCorroboration,
  formatRingLabel,
  markerRadius,
  mostCitedInRing,
  placeFieldNodes,
  stepNodeId,
} from './citation-field';

describe('buildCitationField', () => {
  const field = buildCitationField({ categories: arsenalCategories });

  it('lists every arsenal technology once and no others', () => {
    const expected = arsenalCategories.flatMap((category) =>
      category.items.map((item) => `${category.id}:${item}`),
    );

    expect(field.nodes.map((node) => node.id)).toEqual(expected);
    expect(field.listed).toBe(expected.length);
  });

  it('uses citation counts from the record, never a proficiency score', () => {
    field.nodes.forEach((node) => {
      expect(node.citationCount).toBe(getCitations({ item: node.item }).length);
      expect(node).not.toHaveProperty('proficiency');
      expect(node).not.toHaveProperty('level');
      expect(node).not.toHaveProperty('score');
    });
  });

  it('matches category coverage already used by the matrix', () => {
    field.rings.forEach((ring) => {
      const category = arsenalCategories.find((entry) => entry.id === ring.id);
      expect(category).toBeDefined();
      const coverage = getCategoryCoverage({ items: category!.items });
      expect(ring.listed).toBe(coverage.listed);
      expect(ring.cited).toBe(coverage.cited);
    });

    expect(field.cited).toBe(field.nodes.filter((node) => node.citationCount > 0).length);
  });

  it('opens on the most-named technology and ranks the hot list the same way', () => {
    const primary = field.nodes.find((node) => node.id === field.primaryNodeId);
    expect(primary).toBeDefined();
    expect(primary!.citationCount).toBe(field.maxCitationCount);
    expect(field.hottest.length).toBeLessThanOrEqual(SCOPE_HOTTEST_LIMIT);
    field.hottest.forEach((node) => {
      expect(node.citationCount).toBeGreaterThan(0);
    });

    const hottestCounts = field.hottest.map((node) => node.citationCount);
    expect(hottestCounts).toEqual([...hottestCounts].sort((left, right) => right - left));
  });
});

describe('placeFieldNodes', () => {
  const field = buildCitationField({ categories: arsenalCategories });
  const placed = placeFieldNodes({ field });

  it('parks every node on its category ring', () => {
    expect(placed).toHaveLength(field.nodes.length);

    placed.forEach((node) => {
      const expected = RING_RADIUS[node.categoryId];
      const distance = Math.hypot(node.x - SCOPE_CENTER, node.y - SCOPE_CENTER);
      expect(distance).toBeCloseTo(expected, 1);
      expect(node.x).toBe(Number(node.x.toFixed(2)));
      expect(node.y).toBe(Number(node.y.toFixed(2)));
      expect(node.ringRadius).toBe(expected);
    });
  });

  it('sizes markers by corroboration, with uncited contacts the same size', () => {
    const uncited = placed.filter((node) => node.citationCount === 0);
    const cited = placed.filter((node) => node.citationCount > 0);

    expect(uncited.length).toBeGreaterThan(0);
    uncited.forEach((node) => {
      expect(node.markerRadius).toBe(markerRadius({ citationCount: 0, maxCitationCount: 1 }));
    });

    const byCount = [...cited].sort((left, right) => left.citationCount - right.citationCount);
    byCount.slice(1).forEach((node, index) => {
      expect(node.markerRadius).toBeGreaterThanOrEqual(byCount[index]!.markerRadius);
    });
  });
});

describe('scope navigation', () => {
  const field = buildCitationField({ categories: arsenalCategories });
  const placed = placeFieldNodes({ field });

  it('steps around the rings and wraps', () => {
    const first = placed[0]!.id;
    const last = placed[placed.length - 1]!.id;

    expect(stepNodeId({ placed, currentId: first, delta: -1 })).toBe(last);
    expect(stepNodeId({ placed, currentId: last, delta: 1 })).toBe(first);
    expect(stepNodeId({ placed, currentId: first, delta: 1 })).toBe(placed[1]!.id);
  });

  it('snaps to a nearby contact and ignores far ones', () => {
    const target = placed[0]!;
    const hit = findNearestNode({ placed, x: target.x + 4, y: target.y - 3 });
    const miss = findNearestNode({ placed, x: SCOPE_CENTER, y: SCOPE_CENTER, maxDistance: 20 });

    expect(hit?.id).toBe(target.id);
    expect(miss).toBeNull();
  });

  it('picks the most-named contact on a ring', () => {
    const ring = field.rings[0]!;
    const picked = mostCitedInRing({ ring });
    const max = Math.max(...ring.nodes.map((node) => node.citationCount));

    expect(picked).not.toBeNull();
    expect(picked!.citationCount).toBe(max);
  });
});

describe('formatCorroboration', () => {
  it('speaks in counts, not ratings', () => {
    expect(formatCorroboration({ count: 0 })).toMatch(/not named/i);
    expect(formatCorroboration({ count: 1 })).toMatch(/once/i);
    expect(formatCorroboration({ count: 4 })).toBe('Named in 4 places in the record');
  });
});

describe('formatRingLabel', () => {
  it('title-cases a stored ALL-CAPS ring name', () => {
    expect(formatRingLabel({ label: 'LANGUAGES + CLIENT' })).toBe('Languages + Client');
    expect(formatRingLabel({ label: 'AI + ML' })).toBe('AI + ML');
    expect(formatRingLabel({ label: 'AI + AUTOMATION' })).toBe('AI + Automation');
  });
});
