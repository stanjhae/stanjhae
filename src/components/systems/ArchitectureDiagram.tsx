import { Box, Text, VStack } from '@/components/primitives';
import { cn } from '@/lib/cn';

import type { DiagramNode, DiagramNodeKind, SystemArchitecture } from './architecture';

/**
 * The one place in the module tree that writes raw SVG.
 *
 * There is no primitive for vector geometry and no charting library in the
 * stack, so the diagram is laid out by hand here and kept behind this
 * component's props. Colour still comes from tokens — `stroke-line`,
 * `fill-surface-sunken`, `fill-ink-muted` all resolve through the theme
 * variables, so the diagram swaps with everything else.
 */

/**
 * Geometry in viewBox units, not pixels.
 *
 * The diagram scales to whatever width it is given, so these are proportions:
 * a label of 13 against a 480-unit canvas holds up down to a 300 px render,
 * which is what a 390 px phone leaves once the gutters and the panel padding
 * are taken out. An earlier 26rem minimum width traded that for a horizontal
 * scrollbar and a topology clipped mid-word on every phone.
 *
 * When `layerLabels` are present the viewBox grows left by LAYER_LABEL_GUTTER
 * so the row names sit beside the nodes instead of colliding with them.
 */
const VIEW_WIDTH = 480;
const LAYER_LABEL_GUTTER = 58;
const PADDING = 14;
const NODE_HEIGHT = 30;
const LAYER_GAP = 32;
const NODE_GAP = 10;
const LABEL_SIZE = 13;
const LAYER_LABEL_SIZE = 8;

interface PlacedNode extends DiagramNode {
  x: number;
  y: number;
  width: number;
  kind: DiagramNodeKind;
}

function resolveKind({ node }: { node: DiagramNode }): DiagramNodeKind {
  return node.kind ?? (node.layer === 0 ? 'client' : 'service');
}

function placeNodes({
  nodes,
  labelGutter,
}: {
  nodes: DiagramNode[];
  labelGutter: number;
}): {
  placed: PlacedNode[];
  height: number;
  layerCount: number;
} {
  const layerCount = Math.max(...nodes.map((item) => item.layer)) + 1;
  const available = VIEW_WIDTH - PADDING * 2;
  const originX = labelGutter + PADDING;

  const placed = Array.from({ length: layerCount }).flatMap((_, layer) => {
    const inLayer = nodes.filter((item) => item.layer === layer);
    const width = (available - (inLayer.length - 1) * NODE_GAP) / inLayer.length;

    return inLayer.map((item, index) => ({
      ...item,
      kind: resolveKind({ node: item }),
      x: originX + index * (width + NODE_GAP),
      y: PADDING + layer * (NODE_HEIGHT + LAYER_GAP),
      width,
    }));
  });

  return {
    placed,
    layerCount,
    height: PADDING * 2 + layerCount * NODE_HEIGHT + (layerCount - 1) * LAYER_GAP,
  };
}

/** "CLIENTS: MOBILE, WEB feeds API: CORE APIS feeds …" — the diagram as a sentence. */
function describeFlow({
  nodes,
  layerLabels,
}: {
  nodes: DiagramNode[];
  layerLabels?: string[];
}): string {
  const layerCount = Math.max(...nodes.map((item) => item.layer)) + 1;

  return Array.from({ length: layerCount })
    .map((_, layer) => {
      const names = nodes
        .filter((item) => item.layer === layer)
        .map((item) => item.label)
        .join(', ');
      const layerName = layerLabels?.[layer];
      return layerName === undefined ? names : `${layerName}: ${names}`;
    })
    .join(' feeds ');
}

function nodeKindClassName({ kind }: { kind: DiagramNodeKind }): string {
  return cn({
    'fill-surface stroke-line-strong': kind === 'client',
    'fill-surface-sunken stroke-line': kind === 'service',
    'fill-surface-sunken stroke-line-strong': kind === 'data',
    'fill-surface stroke-signal': kind === 'chain',
  });
}

export interface ArchitectureDiagramProps {
  architecture: SystemArchitecture;
  /** System name, used to make the accessible description specific. */
  systemName: string;
}

export function ArchitectureDiagram({ architecture, systemName }: ArchitectureDiagramProps) {
  const labelGutter = architecture.layerLabels === undefined ? 0 : LAYER_LABEL_GUTTER;
  const { placed, height, layerCount } = placeNodes({
    nodes: architecture.nodes,
    labelGutter,
  });
  const byId = new Map(placed.map((item) => [item.id, item]));
  const canvasWidth = VIEW_WIDTH + labelGutter;

  return (
    <VStack gap="sm">
      <Box className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${canvasWidth} ${height}`}
          role="img"
          aria-label={`${systemName} architecture: ${describeFlow({
            nodes: architecture.nodes,
            layerLabels: architecture.layerLabels,
          })}.`}
          className="h-auto w-full max-w-[34rem] min-w-0"
        >
          <g className="stroke-line-strong" fill="none" strokeWidth={1}>
            {architecture.edges.map((connection) => {
              const from = byId.get(connection.from);
              const to = byId.get(connection.to);
              if (from === undefined || to === undefined) return null;

              const startX = from.x + from.width / 2;
              const startY = from.y + NODE_HEIGHT;
              const endX = to.x + to.width / 2;
              const midY = startY + LAYER_GAP / 2;

              return (
                <path
                  key={`${connection.from}-${connection.to}`}
                  d={`M ${startX} ${startY} V ${midY} H ${endX} V ${to.y}`}
                />
              );
            })}
          </g>

          <g className="fill-line-strong stroke-none">
            {architecture.edges.map((connection) => {
              const to = byId.get(connection.to);
              if (to === undefined) return null;
              return (
                <circle
                  key={`${connection.from}-${connection.to}-tip`}
                  cx={to.x + to.width / 2}
                  cy={to.y}
                  r={1.8}
                />
              );
            })}
          </g>

          {architecture.layerLabels === undefined
            ? null
            : Array.from({ length: layerCount }).map((_, layer) => {
                const layerName = architecture.layerLabels?.[layer];
                if (layerName === undefined) return null;
                const y = PADDING + layer * (NODE_HEIGHT + LAYER_GAP) + NODE_HEIGHT / 2;

                return (
                  <text
                    key={`layer-${layer}`}
                    x={labelGutter - 6}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize={LAYER_LABEL_SIZE}
                    className="fill-ink-faint font-mono"
                  >
                    {layerName}
                  </text>
                );
              })}

          {placed.map((item) => (
            <g key={item.id}>
              <rect
                x={item.x}
                y={item.y}
                width={item.width}
                height={NODE_HEIGHT}
                rx={2}
                className={nodeKindClassName({ kind: item.kind })}
                strokeWidth={1}
              />
              <text
                x={item.x + item.width / 2}
                y={item.y + NODE_HEIGHT / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={LABEL_SIZE}
                className="fill-ink-muted font-mono"
              >
                {item.label}
              </text>
            </g>
          ))}
        </svg>
      </Box>

      <Text variant="caption" as="p" tone="faint">
        {architecture.caption}
      </Text>
    </VStack>
  );
}
