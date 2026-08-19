'use client';

import { mdiSourceCommit } from '@mdi/js';
import { useCallback, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { Box, Chip, HStack, Icon, Scanline, StatusPill, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/use-reduced-motion';

import {
  SPINE_PAD_Y,
  SPINE_SATELLITE_X,
  SPINE_TRUNK_X,
  SPINE_VIEW,
  findNearestNode,
  findNodeById,
  stepNodeId,
  type CareerSpine,
  type PlacedSpineNode,
} from './career-spine';
import { STATUS_TONE } from './release';

function pointerToView({
  event,
  svg,
}: {
  event: PointerEvent<SVGSVGElement>;
  svg: SVGSVGElement;
}): { x: number; y: number } {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SPINE_VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * SPINE_VIEW.height,
  };
}

function nodeFillClass({
  node,
  selected,
}: {
  node: PlacedSpineNode;
  selected: boolean;
}): string {
  return cn({
    'fill-signal': selected || node.status === 'active',
    'fill-ink-faint': !selected && node.status === 'shipped' && !node.concurrent,
    'fill-ink-faint/35': !selected && node.status === 'shipped' && node.concurrent,
  });
}

export interface CareerSpineInstrumentProps {
  spine: CareerSpine;
  placed: PlacedSpineNode[];
}

/**
 * The interactive island: a career trunk with venture satellites, and the
 * inspector that names the locked engagement.
 *
 * The SVG is decorative (`aria-hidden`). Arrow keys on the figure and the
 * inspector chips are the operable controls. First paint locks the active
 * salaried role so a recruiter can read the current job before touching anything.
 */
export function CareerSpineInstrument({ spine, placed }: CareerSpineInstrumentProps) {
  const reducedMotion = useReducedMotion();
  const [committedId, setCommittedId] = useState<string | null>(spine.primaryNodeId);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const committed = useMemo(
    () => findNodeById({ placed, id: committedId }),
    [placed, committedId],
  );
  const selected = useMemo(
    () => findNodeById({ placed, id: previewId ?? committedId }),
    [placed, previewId, committedId],
  );

  const select = useCallback(({ id }: { id: string | null }) => {
    setCommittedId(id);
    setPreviewId(null);
  }, []);

  const preview = useCallback(
    ({ event }: { event: PointerEvent<SVGSVGElement> }) => {
      const hit = findNearestNode({
        placed,
        ...pointerToView({ event, svg: event.currentTarget }),
      });
      if (hit !== null) setPreviewId(hit.id);
    },
    [placed],
  );

  const commitPointer = useCallback(
    ({ event }: { event: PointerEvent<SVGSVGElement> }) => {
      const hit = findNearestNode({
        placed,
        ...pointerToView({ event, svg: event.currentTarget }),
      });
      if (hit !== null) select({ id: hit.id });
    },
    [placed, select],
  );

  const handleKey = useCallback(
    ({ event }: { event: KeyboardEvent<HTMLElement> }) => {
      if (event.key === 'Home') {
        event.preventDefault();
        event.stopPropagation();
        select({ id: spine.primaryNodeId });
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
    [committedId, placed, previewId, select, spine.primaryNodeId],
  );

  return (
    <HStack gap="none" align="stretch" wrap className="min-w-0">
      <VStack gap="none" className="min-w-0 basis-full lg:basis-0 lg:grow">
        <Box
          as="figure"
          tabIndex={0}
          role="group"
          aria-label="Career. Jobs on the left, other work on the right. Bigger means longer. Arrow keys cycle. Home returns to the current job."
          onKeyDown={(event) => handleKey({ event })}
          className="relative isolate min-w-0 cursor-crosshair bg-surface-sunken outline-offset-[-2px]"
        >
          <Scanline variant="grid" intensity="subtle" />
          <SpineDisplay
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
            ↑ ↓ cycle
          </Text>
          <Text variant="label" as="span" tone="faint">
            Home · current job
          </Text>
          <Text variant="label" as="span" tone="faint" numeric>
            {`${spine.activeCount} active · size is duration`}
          </Text>
        </HStack>
      </VStack>

      <SpineInspector
        placed={placed}
        selected={selected}
        committed={committed}
        onSelect={({ id }) => select({ id })}
      />
    </HStack>
  );
}

function SpineDisplay({
  placed,
  selected,
  reducedMotion,
  onPointerMove,
  onPointerDown,
  onPointerLeave,
}: {
  placed: PlacedSpineNode[];
  selected: PlacedSpineNode | null;
  reducedMotion: boolean;
  onPointerMove: ({ event }: { event: PointerEvent<SVGSVGElement> }) => void;
  onPointerDown: ({ event }: { event: PointerEvent<SVGSVGElement> }) => void;
  onPointerLeave: () => void;
}) {
  const trunk = placed.filter((node) => !node.concurrent);
  const satellites = placed.filter((node) => node.concurrent);
  const trunkTop = trunk[0]?.y ?? SPINE_PAD_Y;
  const trunkBottom = trunk[trunk.length - 1]?.y ?? SPINE_PAD_Y;

  return (
    <svg
      viewBox={`0 0 ${SPINE_VIEW.width} ${SPINE_VIEW.height}`}
      aria-hidden
      className="relative z-1 h-auto w-full"
      onPointerMove={(event) => onPointerMove({ event })}
      onPointerDown={(event) => onPointerDown({ event })}
      onPointerLeave={onPointerLeave}
    >
      <text
        x={SPINE_TRUNK_X}
        y={24}
        textAnchor="middle"
        className="fill-ink-faint font-mono"
        fontSize={12}
      >
        Jobs
      </text>
      <text
        x={SPINE_SATELLITE_X}
        y={24}
        textAnchor="middle"
        className="fill-ink-faint font-mono"
        fontSize={12}
      >
        Also
      </text>

      <line
        x1={SPINE_TRUNK_X}
        y1={trunkTop}
        x2={SPINE_TRUNK_X}
        y2={trunkBottom}
        className="stroke-line-strong"
        strokeWidth={1.5}
      />

      {satellites.map((node) => {
        const host = placed.find((entry) => entry.id === node.hostId);
        if (host === undefined) return null;
        return (
          <line
            key={`branch-${node.id}`}
            x1={host.x}
            y1={host.y}
            x2={node.x}
            y2={node.y}
            className="stroke-line-strong"
            strokeWidth={1.15}
            strokeDasharray="4 3"
          />
        );
      })}

      {placed.map((node) => {
        const isSelected = node.id === selected?.id;
        const labelX = node.concurrent ? node.x + node.markerRadius + 12 : node.x - node.markerRadius - 14;
        return (
          <g key={node.id}>
            {node.status === 'active' ? (
              <circle
                cx={node.x}
                cy={node.y}
                r={node.markerRadius * 2.1}
                className={cn('fill-signal/15', {
                  'motion-safe:animate-pulse': !reducedMotion,
                })}
              />
            ) : null}

            <circle
              cx={node.x}
              cy={node.y}
              r={node.markerRadius}
              className={cn(nodeFillClass({ node, selected: isSelected }), {
                'stroke-signal': node.concurrent && node.status === 'active',
                'stroke-line-strong': node.concurrent && node.status === 'shipped',
              })}
              strokeWidth={node.concurrent ? 1.4 : 0}
              strokeDasharray={node.concurrent ? '3 2' : undefined}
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

            {node.concurrent ? null : (
              <text
                x={48}
                y={node.y}
                textAnchor="start"
                dominantBaseline="central"
                className="fill-ink-faint font-mono"
                fontSize={12}
              >
                {node.startYear}
              </text>
            )}

            <text
              x={labelX}
              y={node.y}
              textAnchor={node.concurrent ? 'start' : 'end'}
              dominantBaseline="central"
              className={cn('font-mono', {
                'fill-signal': isSelected || node.status === 'active',
                'fill-ink': !isSelected && node.status === 'shipped',
              })}
              fontSize={15}
            >
              {node.company}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SpineInspector({
  placed,
  selected,
  committed,
  onSelect,
}: {
  placed: PlacedSpineNode[];
  selected: PlacedSpineNode | null;
  committed: PlacedSpineNode | null;
  onSelect: ({ id }: { id: string }) => void;
}) {
  const active = placed.filter((node) => node.status === 'active');
  return (
    <VStack
      gap="none"
      className="min-w-0 basis-full border-t border-line lg:basis-80 lg:grow-0 lg:border-t-0 lg:border-l"
    >
      <HStack gap="sm" className="border-b border-line px-4 py-2.5">
        <Icon path={mdiSourceCommit} className="text-signal text-base" />
        <Text variant="label" as="span" tone="muted">
          Role
        </Text>
      </HStack>

      <VStack gap="lg" className="min-w-0 px-4 py-4">
        <Box as="span" aria-live="polite" className="sr-only">
          {committed === null
            ? 'No role selected'
            : `${committed.company}. ${committed.role}. ${committed.rangeLabel}. ${committed.durationLabel}.`}
        </Box>

        <VStack gap="sm" className="min-w-0">
          <Text variant="label" as="span" tone="faint" numeric>
            {selected === null ? 'Idle' : selected.release}
          </Text>
          <Text variant="name" as="h3" tone="ink" className="min-w-0">
            {selected?.company ?? 'Select a role'}
          </Text>
          <Text variant="body" as="p" tone="muted">
            {selected === null
              ? 'Hover or use the arrows. Bigger ran longer.'
              : selected.role}
          </Text>
        </VStack>

        {selected === null ? null : (
          <VStack gap="sm">
            <Text variant="meta" as="p" tone="muted" numeric>
              {`${selected.rangeLabel} · ${selected.durationLabel}`}
            </Text>
            <StatusPill
              label={selected.statusLabel}
              tone={STATUS_TONE[selected.status]}
              pulse={selected.status === 'active'}
            />
            {selected.hostCompany === null ? null : (
              <Text variant="caption" as="p" tone="faint">
                {`During ${selected.hostCompany}.`}
              </Text>
            )}
          </VStack>
        )}

        {selected === null ? null : (
          <Chip
            as="a"
            href={`#${selected.id}`}
            label="Open"
            tone="signal"
            variant="outline"
            className="no-underline"
          />
        )}

        <VStack gap="sm">
          <Text variant="label" as="span" tone="faint">
            Active now
          </Text>
          <HStack as="ul" gap="xs" wrap className="min-w-0">
            {active.map((node) => (
              <Box as="li" key={node.id} className="min-w-0">
                <Chip
                  as="button"
                  type="button"
                  label={node.company}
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
