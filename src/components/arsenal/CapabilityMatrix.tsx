import { Box, HStack, Icon, Panel, Text, VStack } from '@/components/primitives';
import type { ArsenalCategory } from '@/data';

import { getCategoryCoverage, getCitations } from './citations';

export interface CapabilityCellProps {
  item: string;
}

/**
 * One technology in the matrix.
 *
 * Carries a corroboration count where the record supplies one and nothing at
 * all where it does not — no bar, no dots, no implied ranking. The `title`
 * names the sources so the count can be checked rather than trusted.
 */
export function CapabilityCell({ item }: CapabilityCellProps) {
  const citations = getCitations({ item });

  return (
    <HStack
      as="li"
      gap="sm"
      justify="between"
      className="bg-surface-raised min-w-0 px-3 py-2.5 sm:[&:nth-child(odd):last-child]:col-span-2"
    >
      <Text variant="body" as="span" tone="ink" truncate className="min-w-0">
        {item}
      </Text>
      {citations.length === 0 ? (
        <Text variant="label" as="span" tone="faint" aria-hidden className="shrink-0">
          ·
        </Text>
      ) : (
        <Text
          variant="label"
          as="span"
          tone="muted"
          numeric
          className="shrink-0"
          title={`Named in ${citations.map((citation) => citation.label).join(', ')}`}
        >
          {`×${citations.length}`}
        </Text>
      )}
    </HStack>
  );
}

export interface CapabilityCategoryProps {
  category: ArsenalCategory;
}

export function CapabilityCategory({ category }: CapabilityCategoryProps) {
  const coverage = getCategoryCoverage({ items: category.items });

  return (
    <Panel
      as="li"
      padding="none"
      code={category.code}
      title={category.label}
      headerAccessory={
        <HStack gap="sm">
          <Text variant="label" as="span" tone="faint" numeric>
            {`${coverage.cited}/${coverage.listed} cited`}
          </Text>
          <Icon path={category.iconPath} className="text-ink-faint text-base" />
        </HStack>
      }
      className="h-full"
    >
      <Box as="ul" className="bg-line grid grid-cols-1 gap-px sm:grid-cols-2">
        {category.items.map((item) => (
          <CapabilityCell key={item} item={item} />
        ))}
      </Box>
    </Panel>
  );
}

export interface CapabilityMatrixProps {
  categories: ArsenalCategory[];
}

export function CapabilityMatrix({ categories }: CapabilityMatrixProps) {
  return (
    <Box as="ul" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {categories.map((category) => (
        <CapabilityCategory key={category.id} category={category} />
      ))}
    </Box>
  );
}

/** The legend that keeps the count honest. Rendered once, next to the matrix. */
export function CapabilityLegend() {
  return (
    <VStack gap="sm">
      <Text variant="caption" as="p" tone="muted">
        <Text as="span" variant="caption" tone="ink">
          ×N
        </Text>{' '}
        counts the roles and builds elsewhere in this record that name the same technology. It is a
        corroboration count, not a proficiency rating — the CV does not rank these, so nothing here
        does either.
      </Text>
      <Text variant="caption" as="p" tone="faint">
        An entry with no count is listed in the arsenal and not named inside a specific engagement.
        That is a property of the source document, not a statement about depth.
      </Text>
    </VStack>
  );
}
