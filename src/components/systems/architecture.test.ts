import { describe, expect, it } from 'vitest';

import { systems } from '@/data';

import { getArchitecture } from './architecture';
import type { SystemArchitecture } from './architecture';

const SYSTEMS_WITHOUT_DIAGRAM = [
  'tales-by-moonfire',
  'quickmed',
  'lifify',
  'drone-delivery',
] as const;

function layerRange({ architecture }: { architecture: SystemArchitecture }): number[] {
  return [...new Set(architecture.nodes.map((item) => item.layer))].sort((left, right) => left - right);
}

function matchesLabel({
  architecture,
  pattern,
}: {
  architecture: SystemArchitecture;
  pattern: RegExp;
}): boolean {
  return architecture.nodes.some(
    (item) => pattern.test(item.id) || pattern.test(item.label),
  );
}

describe('getArchitecture', () => {
  const diagrams = systems
    .map((system) => ({
      systemId: system.id,
      architecture: getArchitecture({ systemId: system.id }),
    }))
    .filter(
      (row): row is { systemId: string; architecture: SystemArchitecture } =>
        row.architecture !== null,
    );

  it('gives every diagram unique node ids, real edges, and contiguous layers', () => {
    expect(diagrams.length).toBeGreaterThan(0);

    for (const { systemId, architecture } of diagrams) {
      const ids = architecture.nodes.map((item) => item.id);
      expect(new Set(ids).size, systemId).toBe(ids.length);

      for (const connection of architecture.edges) {
        expect(ids, `${systemId} missing ${connection.from}`).toContain(connection.from);
        expect(ids, `${systemId} missing ${connection.to}`).toContain(connection.to);
      }

      const layers = layerRange({ architecture });
      expect(layers[0], systemId).toBe(0);
      expect(layers, systemId).toEqual(Array.from({ length: layers.length }, (_, index) => index));

      if (architecture.layerLabels !== undefined) {
        expect(architecture.layerLabels.length, systemId).toBe(layers.length);
      }
    }
  });

  it('returns null for the four systems that have no diagram', () => {
    for (const systemId of SYSTEMS_WITHOUT_DIAGRAM) {
      expect(getArchitecture({ systemId })).toBeNull();
    }
  });

  it('shows OXygean as two APIs, with mobile and admin as separate clients', () => {
    const architecture = getArchitecture({ systemId: 'oxygean-platform' });
    expect(architecture).not.toBeNull();
    if (architecture === null) return;

    expect(matchesLabel({ architecture, pattern: /PLATFORM API/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /FACTORY API/i })).toBe(true);
    expect(architecture.nodes.some((item) => item.label === 'MOBILE')).toBe(true);
    expect(architecture.nodes.some((item) => item.label === 'ADMIN')).toBe(true);
  });

  it('shows Hiitown as Express plus Mongo, and does not label a node HIITOWN EVENTS', () => {
    const architecture = getArchitecture({ systemId: 'hiitown-events' });
    expect(architecture).not.toBeNull();
    if (architecture === null) return;

    expect(matchesLabel({ architecture, pattern: /EXPRESS/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /MONGO/i })).toBe(true);
    expect(architecture.nodes.every((item) => item.label !== 'HIITOWN EVENTS')).toBe(true);
  });

  it('shows logistics as customer and courier through the API and dispatch, not a product funnel', () => {
    const architecture = getArchitecture({ systemId: 'hiitown-logistics' });
    expect(architecture).not.toBeNull();
    if (architecture === null) return;

    expect(matchesLabel({ architecture, pattern: /CUSTOMER/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /COURIER/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /EXPRESS|API/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /CLOUD TASKS|DISPATCH/i })).toBe(true);

    const layerZero = architecture.nodes.filter((item) => item.layer === 0).map((item) => item.label);
    expect(layerZero).not.toEqual(['RIDES', 'PARCELS', 'ERRANDS']);
  });

  it('shows the monorepo as two runtimes, with Hiitown off the Fastify path', () => {
    const architecture = getArchitecture({ systemId: 'hiitown-platform' });
    expect(architecture).not.toBeNull();
    if (architecture === null) return;

    expect(matchesLabel({ architecture, pattern: /EXPRESS/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /FASTIFY/i })).toBe(true);
    expect(architecture.nodes.some((item) => item.label === 'HIITOWN')).toBe(true);
    expect(matchesLabel({ architecture, pattern: /\bAJE\b|CREATOR AJE/i })).toBe(true);
    expect(architecture.nodes.every((item) => !/TURBOREPO|PNPM/i.test(item.label))).toBe(true);

    const hiitown = architecture.nodes.find((item) => item.label === 'HIITOWN');
    const fastify = architecture.nodes.find((item) => /FASTIFY/i.test(item.label));
    expect(hiitown).toBeDefined();
    expect(fastify).toBeDefined();
    if (hiitown === undefined || fastify === undefined) return;

    expect(
      architecture.edges.some(
        (connection) => connection.from === hiitown.id && connection.to === fastify.id,
      ),
    ).toBe(false);
  });

  it('shows Creator Aje as Hiitown-tech, not a fake SEO stack and not Hiitown the product', () => {
    const architecture = getArchitecture({ systemId: 'creator-aje' });
    expect(architecture).not.toBeNull();
    if (architecture === null) return;

    expect(matchesLabel({ architecture, pattern: /DESIGN|PACKAGE|BLOG/i })).toBe(true);
    expect(matchesLabel({ architecture, pattern: /FASTIFY/i })).toBe(true);
    expect(architecture.nodes.every((item) => item.label !== 'SEO LAYER')).toBe(true);
    expect(architecture.nodes.every((item) => item.label !== 'HIITOWN')).toBe(true);
    expect(architecture.caption.toLowerCase()).toContain('not the hiitown');
  });

  it('shows Wealthview as a Fastify tenant', () => {
    const architecture = getArchitecture({ systemId: 'wealthview-web' });
    expect(architecture).not.toBeNull();
    if (architecture === null) return;

    expect(matchesLabel({ architecture, pattern: /FASTIFY/i })).toBe(true);
  });
});
