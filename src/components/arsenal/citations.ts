import { allDeployments, arsenalCategories, systems } from '@/data';

/**
 * Where each technology is corroborated elsewhere in the record.
 *
 * The CV lists the technical arsenal flat, with no ordering, no years and no
 * self-assessment — so any proficiency bar drawn here would be invented. What
 * *is* in the record is corroboration: whether a technology is also named
 * inside a specific role or build. That is a fact, it is checkable, and it says
 * something useful without pretending to a rating the source never gave.
 *
 * An uncited entry means only that: the CV names it in the arsenal and not
 * inside a role. It is not a weaker skill, and the UI must not imply it is.
 */

/** Case- and punctuation-insensitive, but never fuzzy — "React" must not match "React Native". */
function normalise({ value }: { value: string }): string {
  return value.toLowerCase().replace(/[\s._/-]/g, '');
}

export interface Citation {
  /** Where the technology is named, e.g. "v5.0.0 Voizzit IndiaFirst" or "TeachBuddy". */
  label: string;
  kind: 'deployment' | 'system';
}

const citationsByItem = (() => {
  const index = new Map<string, Citation[]>();

  const record = ({ item, citation }: { item: string; citation: Citation }) => {
    const key = normalise({ value: item });
    const existing = index.get(key);
    if (existing === undefined) {
      index.set(key, [citation]);
      return;
    }
    if (existing.some((entry) => entry.label === citation.label)) return;
    existing.push(citation);
  };

  allDeployments.forEach((deployment) => {
    deployment.stack.forEach((item) => {
      record({
        item,
        citation: { label: `${deployment.release} ${deployment.company}`, kind: 'deployment' },
      });
    });
  });

  systems.forEach((system) => {
    system.stack.forEach((item) => {
      record({ item, citation: { label: system.name, kind: 'system' } });
    });
  });

  return index;
})();

export function getCitations({ item }: { item: string }): Citation[] {
  return citationsByItem.get(normalise({ value: item })) ?? [];
}

export interface CategoryCoverage {
  listed: number;
  cited: number;
}

export function getCategoryCoverage({ items }: { items: string[] }): CategoryCoverage {
  return {
    listed: items.length,
    cited: items.filter((item) => getCitations({ item }).length > 0).length,
  };
}

/** Across all four categories — the headline for the matrix panel. */
export const ARSENAL_COVERAGE: CategoryCoverage = arsenalCategories.reduce<CategoryCoverage>(
  (total, category) => {
    const coverage = getCategoryCoverage({ items: category.items });
    return { listed: total.listed + coverage.listed, cited: total.cited + coverage.cited };
  },
  { listed: 0, cited: 0 },
);
