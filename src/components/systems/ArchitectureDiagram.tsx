import { Box, Text, VStack } from '@/components/primitives';

import type { DiagramNode, SystemArchitecture } from './architecture';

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
 */
const VIEW_WIDTH = 480;
const PADDING = 14;
const NODE_HEIGHT = 30;
const LAYER_GAP = 32;
const NODE_GAP = 10;
const LABEL_SIZE = 13;

interface PlacedNode extends DiagramNode {
  x: number;
  y: number;
  width: number;
}

function placeNodes({ nodes }: { nodes: DiagramNode[] }): {
  placed: PlacedNode[];
  height: number;
  layerCount: number;
} {
  const layerCount = Math.max(...nodes.map((item) => item.layer)) + 1;
  const available = VIEW_WIDTH - PADDING * 2;

  const placed = Array.from({ length: layerCount }).flatMap((_, layer) => {
    const inLayer = nodes.filter((item) => item.layer === layer);
    const width = (available - (inLayer.length - 1) * NODE_GAP) / inLayer.length;

    return inLayer.map((item, index) => ({
      ...item,
      x: PADDING + index * (width + NODE_GAP),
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

/** "MOBILE, WEB then CORE APIS then …" — the diagram as a sentence. */
function describeFlow({ nodes }: { nodes: DiagramNode[] }): string {
  const layerCount = Math.max(...nodes.map((item) => item.layer)) + 1;

  return Array.from({ length: layerCount })
    .map((_, layer) =>
      nodes
        .filter((item) => item.layer === layer)
        .map((item) => item.label)
        .join(', '),
    )
    .join(' feeds ');
}

export interface ArchitectureDiagramProps {
  architecture: SystemArchitecture;
  /** System name, used to make the accessible description specific. */
  systemName: string;
}

export function ArchitectureDiagram({ architecture, systemName }: ArchitectureDiagramProps) {
  const { placed, height } = placeNodes({ nodes: architecture.nodes });
  const byId = new Map(placed.map((item) => [item.id, item]));

  return (
    <VStack gap="sm">
      <Box className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
          role="img"
          aria-label={`${systemName} architecture: ${describeFlow({ nodes: architecture.nodes })}.`}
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

          {placed.map((item) => (
            <g key={item.id}>
              <rect
                x={item.x}
                y={item.y}
                width={item.width}
                height={NODE_HEIGHT}
                rx={2}
                className={
                  item.layer === 0
                    ? 'fill-surface stroke-line-strong'
                    : 'fill-surface-sunken stroke-line'
                }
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
