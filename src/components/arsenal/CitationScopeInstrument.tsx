'use client';

import { mdiRadar } from '@mdi/js';
import { useCallback, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { Box, Chip, Gauge, HStack, Icon, Scanline, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import type { Citation } from './citations';
import {
  RING_RADIUS,
  SCOPE_BEZEL,
  SCOPE_CENTER,
  SCOPE_SWEEP_LENGTH,
  SCOPE_VIEW,
  findNearestNode,
  findNodeById,
  formatCorroboration,
  formatRingLabel,
  mostCitedInRing,
  ringLabelPoint,
  roundCoord,
  stepNodeId,
  type CitationField,
  type FieldRing,
  type PlacedNode,
} from './citation-field';

const SWEEP_END_RAD = (18 * Math.PI) / 180;
const SWEEP_END = {
  x: roundCoord({ value: Math.sin(SWEEP_END_RAD) * SCOPE_SWEEP_LENGTH }),
  y: roundCoord({ value: -Math.cos(SWEEP_END_RAD) * SCOPE_SWEEP_LENGTH }),
};
const SWEEP_PATH = `M 0 0 L 0 ${-SCOPE_SWEEP_LENGTH} A ${SCOPE_SWEEP_LENGTH} ${SCOPE_SWEEP_LENGTH} 0 0 1 ${SWEEP_END.x} ${SWEEP_END.y} Z`;

const BEZEL_TICKS = Array.from({ length: 12 }, (_, index) => {
  const degrees = index * 30;
  const major = degrees % 90 === 0;
  const angle = (degrees * Math.PI) / 180;
  const inner = SCOPE_BEZEL - (major ? 11 : 6);
  return {
    id: `tick-${degrees}`,
    major,
    x1: roundCoord({ value: SCOPE_CENTER + Math.cos(angle) * inner }),
    y1: roundCoord({ value: SCOPE_CENTER + Math.sin(angle) * inner }),
    x2: roundCoord({ value: SCOPE_CENTER + Math.cos(angle) * SCOPE_BEZEL }),
    y2: roundCoord({ value: SCOPE_CENTER + Math.sin(angle) * SCOPE_BEZEL }),
  };
});

function pointerToView({
  event,
  svg,
}: {
  event: PointerEvent<SVGSVGElement>;
  svg: SVGSVGElement;
}): { x: number; y: number } {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCOPE_VIEW,
    y: ((event.clientY - rect.top) / rect.height) * SCOPE_VIEW,
  };
}

function nodeFillClass({
  citationCount,
  selected,
}: {
  citationCount: number;
  selected: boolean;
}): string {
  return cn({
    'fill-signal': selected || citationCount >= 6,
    'fill-signal/70': !selected && citationCount >= 3 && citationCount < 6,
    'fill-signal/45': !selected && citationCount >= 1 && citationCount < 3,
    'fill-ink-faint': !selected && citationCount === 0,
  });
}

function selectedLabel({ node }: { node: PlacedNode }): {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
} {
  const outward = node.ringRadius + node.markerRadius + 14;
  const cosine = Math.cos(node.angle);
  return {
    x: roundCoord({ value: SCOPE_CENTER + cosine * outward }),
    y: roundCoord({ value: SCOPE_CENTER + Math.sin(node.angle) * outward }),
    // Grow the label toward the disc so long names stay inside the bezel.
    anchor: cosine < -0.2 ? 'start' : cosine > 0.2 ? 'end' : 'middle',
  };
}

export interface CitationScopeInstrumentProps {
  field: CitationField;
  placed: PlacedNode[];
}

/**
 * The interactive island: a radar-style citation scope and the inspector
 * that names the sources behind the contact under the reticle.
 *
 * The SVG is decorative (`aria-hidden`). Arrow keys on the figure, the
 * category chips and the "most named" strip are the operable controls; the
 * inspector is a live readout of the same selection.
 */
export function CitationScopeInstrument({ field, placed }: CitationScopeInstrumentProps) {
  const reducedMotion = useReducedMotion();
  const [committedId, setCommittedId] = useState<string | null>(field.primaryNodeId);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const committed = useMemo(
    () => findNodeById({ placed, id: committedId }),
    [placed, committedId],
  );
  const selected = useMemo(
    () => findNodeById({ placed, id: previewId ?? committedId }),
    [placed, previewId, committedId],
  );
  const selectedRing = field.rings.find((ring) => ring.id === selected?.categoryId) ?? null;

  const select = useCallback(({ id }: { id: string | null }) => {
    setCommittedId(id);
    setPreviewId(null);
  }, []);

  const preview = useCallback(
    ({ event }: { event: PointerEvent<SVGSVGElement> }) => {
      const svg = event.currentTarget;
      const point = pointerToView({ event, svg });
      const hit = findNearestNode({ placed, x: point.x, y: point.y });
      if (hit !== null) setPreviewId(hit.id);
    },
    [placed],
  );

  const commitPointer = useCallback(
    ({ event }: { event: PointerEvent<SVGSVGElement> }) => {
      const svg = event.currentTarget;
      const point = pointerToView({ event, svg });
      const hit = findNearestNode({ placed, x: point.x, y: point.y });
      if (hit !== null) select({ id: hit.id });
    },
    [placed, select],
  );

  const handleKey = useCallback(
    ({ event }: { event: KeyboardEvent<HTMLElement> }) => {
      const digit = Number.parseInt(event.key, 10);
      if (digit >= 1 && digit <= field.rings.length) {
        event.preventDefault();
        event.stopPropagation();
        const ring = field.rings[digit - 1];
        if (ring === undefined) return;
        select({ id: mostCitedInRing({ ring })?.id ?? null });
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        event.stopPropagation();
        select({ id: field.primaryNodeId });
        return;
      }

      if (event.key === 'End') {
        event.preventDefault();
        event.stopPropagation();
        select({ id: placed[placed.length - 1]?.id ?? null });
        return;
      }

      const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : 0;
      const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
      if (delta === 0 && back === 0) return;

      event.preventDefault();
      event.stopPropagation();
      select({
        id: stepNodeId({ placed, currentId: previewId ?? committedId, delta: delta + back }),
      });
    },
    [committedId, field.primaryNodeId, field.rings, placed, previewId, select],
  );

  return (
    <HStack gap="none" align="stretch" wrap className="min-w-0">
      <VStack gap="none" className="min-w-0 basis-full lg:basis-0 lg:grow">
        <Box
          as="figure"
          tabIndex={0}
          role="group"
          aria-label="Citation scope. Arrow keys cycle technologies. Number keys 1 to 4 jump to a category. Node size is how many times the record names that technology, not a skill rating."
          onKeyDown={(event) => handleKey({ event })}
          className="relative isolate min-w-0 cursor-crosshair bg-surface-sunken outline-offset-[-2px]"
        >
          <Scanline variant="grid" intensity="subtle" />
          <ScopeDisplay
            field={field}
            placed={placed}
            selected={selected}
            reducedMotion={reducedMotion}
            onPointerMove={({ event }) => preview({ event })}
            onPointerDown={({ event }) => commitPointer({ event })}
            onPointerLeave={() => {
              setPreviewId(null);
            }}
          />
        </Box>

        <HStack gap="md" className="border-t border-line px-4 py-2.5" wrap>
          <Text variant="label" as="span" tone="faint">
            ← → cycle
          </Text>
          <Text variant="label" as="span" tone="faint">
            1–4 bands
          </Text>
          <Text variant="label" as="span" tone="faint" numeric>
            {`${field.cited}/${field.listed} cited`}
          </Text>
        </HStack>
      </VStack>

      <ScopeInspector
        field={field}
        selected={selected}
        committed={committed}
        ring={selectedRing}
        onSelect={({ id }) => select({ id })}
      />
    </HStack>
  );
}

function ScopeDisplay({
  field,
  placed,
  selected,
  reducedMotion,
  onPointerMove,
  onPointerDown,
  onPointerLeave,
}: {
  field: CitationField;
  placed: PlacedNode[];
  selected: PlacedNode | null;
  reducedMotion: boolean;
  onPointerMove: ({ event }: { event: PointerEvent<SVGSVGElement> }) => void;
  onPointerDown: ({ event }: { event: PointerEvent<SVGSVGElement> }) => void;
  onPointerLeave: () => void;
}) {
  const label = selected === null ? null : selectedLabel({ node: selected });

  return (
    <svg
      viewBox={`0 0 ${SCOPE_VIEW} ${SCOPE_VIEW}`}
      aria-hidden
      className="relative z-1 h-auto w-full"
      onPointerMove={(event) => onPointerMove({ event })}
      onPointerDown={(event) => onPointerDown({ event })}
      onPointerLeave={onPointerLeave}
    >
      <defs>
        <radialGradient id="arsenal-scope-bloom" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--color-signal)" stopOpacity="0.2" />
          <stop offset="72%" stopColor="var(--color-signal)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={SCOPE_CENTER} cy={SCOPE_CENTER} r={SCOPE_BEZEL} fill="url(#arsenal-scope-bloom)" />

      <circle
        cx={SCOPE_CENTER}
        cy={SCOPE_CENTER}
        r={SCOPE_BEZEL}
        className="fill-none stroke-line-strong"
        strokeWidth={1.25}
      />

      {field.rings.map((ring) => (
        <circle
          key={ring.id}
          cx={SCOPE_CENTER}
          cy={SCOPE_CENTER}
          r={RING_RADIUS[ring.id]}
          className={cn('fill-none', {
            'stroke-signal/55': selected?.categoryId === ring.id,
            'stroke-line': selected?.categoryId !== ring.id,
          })}
          strokeWidth={selected?.categoryId === ring.id ? 1.35 : 1}
        />
      ))}

      <line
        x1={SCOPE_CENTER - SCOPE_BEZEL + 6}
        y1={SCOPE_CENTER}
        x2={SCOPE_CENTER + SCOPE_BEZEL - 6}
        y2={SCOPE_CENTER}
        className="stroke-line/70"
        strokeWidth={1}
      />
      <line
        x1={SCOPE_CENTER}
        y1={SCOPE_CENTER - SCOPE_BEZEL + 6}
        x2={SCOPE_CENTER}
        y2={SCOPE_CENTER + SCOPE_BEZEL - 6}
        className="stroke-line/70"
        strokeWidth={1}
      />

      {BEZEL_TICKS.map((tick) => (
        <line
          key={tick.id}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          className={cn({
            'stroke-line-strong': tick.major,
            'stroke-line': !tick.major,
          })}
          strokeWidth={tick.major ? 1.25 : 1}
        />
      ))}

      <g transform={`translate(${SCOPE_CENTER} ${SCOPE_CENTER})`}>
        <g className={cn({ 'motion-safe:scope-sweep': !reducedMotion })}>
          <path d={SWEEP_PATH} className="fill-signal/12" />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-SCOPE_SWEEP_LENGTH}
            className="stroke-signal/75"
            strokeWidth={1.25}
          />
        </g>
      </g>

      {placed.map((node) => {
        const isSelected = node.id === selected?.id;
        return (
          <g key={node.id}>
            {node.citationCount > 0 ? (
              <circle
                cx={node.x}
                cy={node.y}
                r={node.markerRadius * 2.15}
                className={cn({
                  'fill-signal/20': isSelected,
                  'fill-signal/10': !isSelected,
                })}
              />
            ) : null}
            <circle
              cx={node.x}
              cy={node.y}
              r={node.markerRadius}
              className={nodeFillClass({
                citationCount: node.citationCount,
                selected: isSelected,
              })}
            />
            {isSelected ? (
              <circle
                cx={node.x}
                cy={node.y}
                r={node.markerRadius + 5}
                className="fill-none stroke-signal"
                strokeWidth={1.4}
              />
            ) : null}
          </g>
        );
      })}

      {field.rings.map((ring) => {
        const point = ringLabelPoint({ categoryId: ring.id });
        return (
          <text
            key={`${ring.id}-label`}
            x={point.x}
            y={point.y}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-ink-muted font-mono"
            fontSize={11}
          >
            {formatRingLabel({ label: ring.label })}
          </text>
        );
      })}

      {selected !== null && label !== null ? (
        <text
          key={selected.id}
          x={label.x}
          y={label.y}
          textAnchor={label.anchor}
          dominantBaseline="central"
          className={cn('fill-ink font-mono', { 'motion-safe:scope-label-in': !reducedMotion })}
          fontSize={14}
        >
          {selected.item}
        </text>
      ) : null}

      <circle cx={SCOPE_CENTER} cy={SCOPE_CENTER} r={3} className="fill-signal" />
      <circle
        cx={SCOPE_CENTER}
        cy={SCOPE_CENTER}
        r={7}
        className="fill-none stroke-signal/50"
        strokeWidth={1}
      />
    </svg>
  );
}

function ScopeInspector({
  field,
  selected,
  committed,
  ring,
  onSelect,
}: {
  field: CitationField;
  selected: PlacedNode | null;
  committed: PlacedNode | null;
  ring: FieldRing | null;
  onSelect: ({ id }: { id: string }) => void;
}) {
  return (
    <VStack
      gap="none"
      className="min-w-0 basis-full border-t border-line lg:basis-80 lg:grow-0 lg:border-t-0 lg:border-l"
    >
      <HStack gap="sm" className="border-b border-line px-4 py-2.5">
        <Icon path={mdiRadar} className="text-signal text-base" />
        <Text variant="label" as="span" tone="muted">
          Skill inspector
        </Text>
      </HStack>

      <VStack gap="lg" className="min-w-0 px-4 py-4">
        <HStack as="ul" gap="xs" wrap className="min-w-0">
          {field.rings.map((entry, index) => (
            <Box as="li" key={entry.id}>
              <Chip
                as="button"
                type="button"
                label={`${index + 1} ${formatRingLabel({ label: entry.label })}`}
                tone={ring?.id === entry.id ? 'signal' : 'neutral'}
                variant={ring?.id === entry.id ? 'solid' : 'outline'}
                uppercase
                className="cursor-pointer"
                aria-pressed={ring?.id === entry.id}
                onClick={() => {
                  const next = mostCitedInRing({ ring: entry });
                  if (next !== null) onSelect({ id: next.id });
                }}
              />
            </Box>
          ))}
        </HStack>

        <Box as="span" aria-live="polite" className="sr-only">
          {committed === null
            ? 'No contact'
            : `${committed.item}. ${formatCorroboration({ count: committed.citationCount })}`}
        </Box>

        <VStack gap="sm" className="min-w-0">
          <Text variant="label" as="span" tone="faint" numeric>
            {selected === null
              ? 'NO CONTACT'
              : `${selected.categoryCode} · ${selected.categoryLabel}`}
          </Text>
          <Text variant="name" as="h3" tone="ink" className="min-w-0">
            {selected?.item ?? '—'}
          </Text>
          <Text variant="body" as="p" tone="muted">
            {selected === null
              ? 'Hover or use the arrows.'
              : formatCorroboration({ count: selected.citationCount })}
          </Text>
        </VStack>

        {ring === null ? null : (
          <Gauge
            label="Band coverage"
            value={ring.cited}
            max={ring.listed}
            displayValue={`${ring.cited}/${ring.listed} cited`}
            size="sm"
            tone="signal"
          />
        )}

        <CitationList citations={selected?.citations ?? []} />

        <VStack gap="sm">
          <Text variant="label" as="span" tone="faint">
            Most named in the record
          </Text>
          <HStack as="ul" gap="xs" wrap className="min-w-0">
            {field.hottest.map((node) => (
              <Box as="li" key={node.id} className="min-w-0">
                <Chip
                  as="button"
                  type="button"
                  label={`${node.item} ×${node.citationCount}`}
                  tone={selected?.id === node.id ? 'signal' : 'neutral'}
                  variant={selected?.id === node.id ? 'solid' : 'outline'}
                  className="cursor-pointer"
                  aria-pressed={selected?.id === node.id}
                  onClick={() => onSelect({ id: node.id })}
                />
              </Box>
            ))}
          </HStack>
        </VStack>
      </VStack>
    </VStack>
  );
}

function CitationList({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) {
    return (
      <Text variant="caption" as="p" tone="faint">
        Listed in the arsenal and not named inside a specific role or build. That is a property of
        the source document, not a statement about depth.
      </Text>
    );
  }

  return (
    <VStack as="ul" gap="xs" className="min-w-0">
      {citations.map((citation) => (
        <HStack as="li" key={`${citation.kind}-${citation.label}`} gap="sm" className="min-w-0">
          <Chip
            label={citation.kind === 'deployment' ? 'ROLE' : 'BUILD'}
            tone="neutral"
            size="sm"
            uppercase
            className="shrink-0"
          />
          <Text variant="caption" as="span" tone="ink" truncate className="min-w-0">
            {citation.label}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
}
