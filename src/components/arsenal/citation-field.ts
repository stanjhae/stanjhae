import type { ArsenalCategory, ArsenalCategoryId } from '@/data';

import { getCategoryCoverage, getCitations, type Citation } from './citations';

/**
 * The citation scope's data contract.
 *
 * Every number here is a count of names already in the record — how many
 * arsenal entries a category lists, how many of those also appear inside a
 * role or a build, and how many distinct engagements name a given technology.
 * There is no proficiency, no rank, and no invented percentage.
 */

export const SCOPE_VIEW = 520;
export const SCOPE_CENTER = SCOPE_VIEW / 2;
export const SCOPE_BEZEL = 228;
export const SCOPE_SWEEP_LENGTH = 220;
export const SCOPE_HOTTEST_LIMIT = 6;
export const SCOPE_SNAP_DISTANCE = 28;

/** Inner → outer, matching the CV's category order. */
export const RING_RADIUS: Record<ArsenalCategoryId, number> = {
  languages: 78,
  backend: 124,
  ai: 170,
  platform: 216,
};

/** Compass bearings for the ring codes, so the labels do not sit on the nodes. */
export const RING_LABEL_ANGLE: Record<ArsenalCategoryId, number> = {
  languages: 180,
  backend: -90,
  ai: 0,
  platform: 90,
};

const RING_ORDER: ArsenalCategoryId[] = ['languages', 'backend', 'ai', 'platform'];

const UNCITED_MARKER = 2.75;
const CITED_MARKER_MIN = 4;
const CITED_MARKER_SPAN = 9;

export interface FieldNode {
  id: string;
  item: string;
  categoryId: ArsenalCategoryId;
  categoryLabel: string;
  categoryCode: string;
  citationCount: number;
  citations: Citation[];
}

export interface FieldRing {
  id: ArsenalCategoryId;
  label: string;
  code: string;
  listed: number;
  cited: number;
  corroborationTotal: number;
  nodes: FieldNode[];
}

export interface CitationField {
  rings: FieldRing[];
  nodes: FieldNode[];
  listed: number;
  cited: number;
  corroborationTotal: number;
  maxCitationCount: number;
  primaryNodeId: string | null;
  hottest: FieldNode[];
}

export interface PlacedNode extends FieldNode {
  x: number;
  y: number;
  angle: number;
  ringRadius: number;
  markerRadius: number;
}

export function nodeId({
  categoryId,
  item,
}: {
  categoryId: ArsenalCategoryId;
  item: string;
}): string {
  return `${categoryId}:${item}`;
}

export function markerRadius({
  citationCount,
  maxCitationCount,
}: {
  citationCount: number;
  maxCitationCount: number;
}): number {
  if (citationCount <= 0) return UNCITED_MARKER;
  if (maxCitationCount <= 0) return CITED_MARKER_MIN;
  const t = citationCount / maxCitationCount;
  return CITED_MARKER_MIN + t * CITED_MARKER_SPAN;
}

function compareHottest({ left, right }: { left: FieldNode; right: FieldNode }): number {
  if (right.citationCount !== left.citationCount) {
    return right.citationCount - left.citationCount;
  }
  return left.item.localeCompare(right.item);
}

function pickPrimaryNodeId({ nodes }: { nodes: FieldNode[] }): string | null {
  const cited = nodes.filter((node) => node.citationCount > 0);
  if (cited.length === 0) return nodes[0]?.id ?? null;
  return [...cited].sort((left, right) => compareHottest({ left, right }))[0]?.id ?? null;
}

export function buildCitationField({
  categories,
}: {
  categories: ArsenalCategory[];
}): CitationField {
  const byId = new Map(categories.map((category) => [category.id, category]));

  const rings: FieldRing[] = RING_ORDER.flatMap((id) => {
    const category = byId.get(id);
    if (category === undefined) return [];

    const nodes: FieldNode[] = category.items.map((item) => {
      const citations = getCitations({ item });
      return {
        id: nodeId({ categoryId: category.id, item }),
        item,
        categoryId: category.id,
        categoryLabel: category.label,
        categoryCode: category.code,
        citationCount: citations.length,
        citations,
      };
    });

    const coverage = getCategoryCoverage({ items: category.items });
    const corroborationTotal = nodes.reduce((total, node) => total + node.citationCount, 0);

    return [
      {
        id: category.id,
        label: category.label,
        code: category.code,
        listed: coverage.listed,
        cited: coverage.cited,
        corroborationTotal,
        nodes,
      },
    ];
  });

  const nodes = rings.flatMap((ring) => ring.nodes);
  const listed = rings.reduce((total, ring) => total + ring.listed, 0);
  const cited = rings.reduce((total, ring) => total + ring.cited, 0);
  const corroborationTotal = rings.reduce((total, ring) => total + ring.corroborationTotal, 0);
  const maxCitationCount = nodes.reduce((max, node) => Math.max(max, node.citationCount), 0);
  const hottest = nodes
    .filter((node) => node.citationCount > 0)
    .sort((left, right) => compareHottest({ left, right }))
    .slice(0, SCOPE_HOTTEST_LIMIT);

  return {
    rings,
    nodes,
    listed,
    cited,
    corroborationTotal,
    maxCitationCount,
    primaryNodeId: pickPrimaryNodeId({ nodes }),
    hottest,
  };
}

function toRadians({ degrees }: { degrees: number }): number {
  return (degrees * Math.PI) / 180;
}

/** Two decimals — enough for a 520-unit disc, stable across SSR and hydrate. */
export function roundCoord({ value }: { value: number }): number {
  return Math.round(value * 100) / 100;
}

/**
 * Park each technology on its category ring.
 *
 * Order on the ring is the CV listing order — not citation count — so the
 * bright nodes do not cluster into a "strong" sector. Each ring starts at a
 * different bearing so the contacts do not form spokes.
 */
export function placeFieldNodes({ field }: { field: CitationField }): PlacedNode[] {
  return field.rings.flatMap((ring, ringIndex) => {
    const ringRadius = RING_RADIUS[ring.id];
    const count = ring.nodes.length;
    if (count === 0) return [];

    const startAngle = toRadians({ degrees: -90 + ringIndex * 22 });

    return ring.nodes.map((node, index) => {
      const angle = startAngle + (index / count) * Math.PI * 2;
      return {
        ...node,
        x: roundCoord({ value: SCOPE_CENTER + Math.cos(angle) * ringRadius }),
        y: roundCoord({ value: SCOPE_CENTER + Math.sin(angle) * ringRadius }),
        angle,
        ringRadius,
        markerRadius: roundCoord({
          value: markerRadius({
            citationCount: node.citationCount,
            maxCitationCount: field.maxCitationCount,
          }),
        }),
      };
    });
  });
}

export function findNodeById({
  placed,
  id,
}: {
  placed: PlacedNode[];
  id: string | null;
}): PlacedNode | null {
  if (id === null) return null;
  return placed.find((node) => node.id === id) ?? null;
}

export function findNearestNode({
  placed,
  x,
  y,
  maxDistance = SCOPE_SNAP_DISTANCE,
}: {
  placed: PlacedNode[];
  x: number;
  y: number;
  maxDistance?: number;
}): PlacedNode | null {
  let nearest: PlacedNode | null = null;
  let best = maxDistance;

  placed.forEach((node) => {
    const distance = Math.hypot(node.x - x, node.y - y);
    if (distance <= best) {
      best = distance;
      nearest = node;
    }
  });

  return nearest;
}

export function stepNodeId({
  placed,
  currentId,
  delta,
}: {
  placed: PlacedNode[];
  currentId: string | null;
  delta: number;
}): string | null {
  if (placed.length === 0) return null;
  const currentIndex = placed.findIndex((node) => node.id === currentId);
  const from = currentIndex === -1 ? 0 : currentIndex;
  const next = (from + delta + placed.length * 8) % placed.length;
  return placed[next]?.id ?? null;
}

export function mostCitedInRing({
  ring,
}: {
  ring: FieldRing;
}): FieldNode | null {
  const cited = ring.nodes.filter((node) => node.citationCount > 0);
  const pool = cited.length > 0 ? cited : ring.nodes;
  if (pool.length === 0) return null;
  return [...pool].sort((left, right) => compareHottest({ left, right }))[0] ?? null;
}

export function formatCorroboration({ count }: { count: number }): string {
  if (count <= 0) return 'Not named inside a specific engagement';
  if (count === 1) return 'Named once in the record';
  return `Named in ${count} places in the record`;
}

/** "AI + ML" stays "AI + ML"; "LANGUAGES + CLIENT" → "Languages + Client". */
export function formatRingLabel({ label }: { label: string }): string {
  return label.replace(/[A-Za-z0-9]+/g, (word) => {
    if (word.length <= 2) return word.toUpperCase();
    return `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`;
  });
}

export function ringLabelPoint({
  categoryId,
}: {
  categoryId: ArsenalCategoryId;
}): { x: number; y: number } {
  const radius = RING_RADIUS[categoryId];
  const angle = toRadians({ degrees: RING_LABEL_ANGLE[categoryId] });
  return {
    x: roundCoord({ value: SCOPE_CENTER + Math.cos(angle) * radius }),
    y: roundCoord({ value: SCOPE_CENTER + Math.sin(angle) * radius }),
  };
}
