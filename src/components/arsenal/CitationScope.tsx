import { Panel } from '@/components/primitives';
import type { ArsenalCategory } from '@/data';

import { CitationScopeInstrument } from './CitationScopeInstrument';
import { buildCitationField, placeFieldNodes } from './citation-field';

export interface CitationScopeProps {
  categories: ArsenalCategory[];
}

/**
 * Citation scope — the arsenal's instrument.
 *
 * A PPI-style field: one ring per CV category, one contact per technology,
 * marker size equal to how many roles and builds name it. The canvas is the
 * picture; the inspector beside it is the same data as text.
 *
 * Built on the server from `citations.ts`. The client island owns only
 * selection — hover, focus, arrow keys.
 */
export function CitationScope({ categories }: CitationScopeProps) {
  const field = buildCitationField({ categories });
  const placed = placeFieldNodes({ field });

  return (
    <Panel code="MOD-03.1" title="How this is counted" tone="signal" padding="none" ticks>
      <CitationScopeInstrument field={field} placed={placed} />
    </Panel>
  );
}
