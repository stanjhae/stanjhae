import { Divider, HStack, Text } from '@/components/primitives';

export interface SectionRuleProps {
  label: string;
}

/**
 * Labelled section rule, heading first.
 *
 * `Divider label` centres its caption between two rules. This is the other
 * arrangement — a real `h2` on the left with the rule running out from it — and
 * it exists for the document outline as much as the look, so the module's
 * sections are navigable by heading.
 */
export function SectionRule({ label }: SectionRuleProps) {
  return (
    <HStack gap="md" full>
      <Text variant="label" as="h2" tone="faint" className="shrink-0">
        {label}
      </Text>
      <Divider className="w-auto shrink grow" />
    </HStack>
  );
}
