/**
 * Architecture topologies for the systems registry.
 *
 * Every node label is a noun the CV already uses for that build, and every edge
 * is a relationship the CV states. Nothing is inferred about infrastructure that
 * is not described — where the CV names three parts, the diagram has three
 * parts. Builds the CV describes in one clause get no diagram at all rather than
 * a padded one.
 */

export interface DiagramNode {
  id: string;
  label: string;
  /** Row in the flow, 0 at the top. */
  layer: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
}

export interface SystemArchitecture {
  /** One line naming what the diagram is showing. */
  caption: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

function node({ id, label, layer }: DiagramNode): DiagramNode {
  return { id, label, layer };
}

function edge({ from, to }: DiagramEdge): DiagramEdge {
  return { from, to };
}

const architectures: Record<string, SystemArchitecture> = {
  'oxygean-platform': {
    caption: 'Clients through core APIs into wallet, treasury and contract surfaces.',
    nodes: [
      node({ id: 'mobile', label: 'MOBILE', layer: 0 }),
      node({ id: 'web', label: 'WEB', layer: 0 }),
      node({ id: 'apis', label: 'CORE APIS', layer: 1 }),
      node({ id: 'wallet', label: 'WALLET FLOWS', layer: 2 }),
      node({ id: 'treasury', label: 'SAFE TREASURY', layer: 2 }),
      node({ id: 'contracts', label: 'SOLIDITY', layer: 2 }),
      node({ id: 'chain', label: 'BLOCKCHAIN', layer: 3 }),
    ],
    edges: [
      edge({ from: 'mobile', to: 'apis' }),
      edge({ from: 'web', to: 'apis' }),
      edge({ from: 'apis', to: 'wallet' }),
      edge({ from: 'apis', to: 'treasury' }),
      edge({ from: 'apis', to: 'contracts' }),
      edge({ from: 'wallet', to: 'chain' }),
      edge({ from: 'treasury', to: 'chain' }),
      edge({ from: 'contracts', to: 'chain' }),
    ],
  },

  teachbuddy: {
    caption: 'A television client that keeps working when the network does not.',
    nodes: [
      node({ id: 'client', label: 'ANDROID TV CLIENT', layer: 0 }),
      node({ id: 'encryption', label: 'LOCAL ENCRYPTION', layer: 1 }),
      node({ id: 'sync', label: 'OFFLINE-FIRST SYNC', layer: 1 }),
      node({ id: 'analytics', label: 'ANALYTICS', layer: 2 }),
    ],
    edges: [
      edge({ from: 'client', to: 'encryption' }),
      edge({ from: 'client', to: 'sync' }),
      edge({ from: 'sync', to: 'analytics' }),
    ],
  },

  indiafirst: {
    caption: 'One monorepo, three surfaces, one broadcast pipeline.',
    nodes: [
      node({ id: 'monorepo', label: 'UNIFIED MONOREPO', layer: 0 }),
      node({ id: 'mobile', label: 'MOBILE', layer: 1 }),
      node({ id: 'tv', label: 'TV', layer: 1 }),
      node({ id: 'web', label: 'WEB', layer: 1 }),
      node({ id: 'hosting', label: 'VIDEO HOSTING', layer: 2 }),
      node({ id: 'live', label: 'LIVE STREAMING', layer: 3 }),
    ],
    edges: [
      edge({ from: 'monorepo', to: 'mobile' }),
      edge({ from: 'monorepo', to: 'tv' }),
      edge({ from: 'monorepo', to: 'web' }),
      edge({ from: 'mobile', to: 'hosting' }),
      edge({ from: 'tv', to: 'hosting' }),
      edge({ from: 'web', to: 'hosting' }),
      edge({ from: 'hosting', to: 'live' }),
    ],
  },

  'cashew-bnpl': {
    caption: 'Two front doors onto the same credit experience.',
    nodes: [
      node({ id: 'customer', label: 'CUSTOMER JOURNEY', layer: 0 }),
      node({ id: 'cms', label: 'MERCHANT CMS', layer: 0 }),
      node({ id: 'bnpl', label: 'BNPL CORE', layer: 1 }),
    ],
    edges: [edge({ from: 'customer', to: 'bnpl' }), edge({ from: 'cms', to: 'bnpl' })],
  },

  atlas: {
    caption: 'Geospatial and dashboard layers built on AtlasNXT, delivered as Atlas V1.',
    nodes: [
      node({ id: 'nxt', label: 'ATLASNXT', layer: 0 }),
      node({ id: 'geo', label: 'MAPBOX GEOSPATIAL', layer: 1 }),
      node({ id: 'charts', label: 'DASHBOARDS', layer: 1 }),
      node({ id: 'ui', label: 'UI COMPONENTS', layer: 1 }),
      node({ id: 'v1', label: 'ATLAS V1', layer: 2 }),
    ],
    edges: [
      edge({ from: 'nxt', to: 'geo' }),
      edge({ from: 'nxt', to: 'charts' }),
      edge({ from: 'nxt', to: 'ui' }),
      edge({ from: 'geo', to: 'v1' }),
      edge({ from: 'charts', to: 'v1' }),
      edge({ from: 'ui', to: 'v1' }),
    ],
  },

  'hiitown-events': {
    caption: 'Native and web clients over a single Supabase backend.',
    nodes: [
      node({ id: 'native', label: 'REACT NATIVE APP', layer: 0 }),
      node({ id: 'web', label: 'NEXT.JS WEB', layer: 0 }),
      node({ id: 'supabase', label: 'SUPABASE', layer: 1 }),
    ],
    edges: [edge({ from: 'native', to: 'supabase' }), edge({ from: 'web', to: 'supabase' })],
  },

  'hiitown-platform': {
    caption: 'Branded partner apps drawing on five shared services.',
    nodes: [
      node({ id: 'apps', label: 'BRANDED PARTNER APPS', layer: 0 }),
      node({ id: 'repo', label: 'PNPM + TURBOREPO', layer: 1 }),
      node({ id: 'ui', label: 'UI', layer: 2 }),
      node({ id: 'auth', label: 'AUTH', layer: 2 }),
      node({ id: 'payments', label: 'PAYMENTS', layer: 2 }),
      node({ id: 'content', label: 'CONTENT', layer: 2 }),
      node({ id: 'backend', label: 'BACKEND', layer: 2 }),
    ],
    edges: [
      edge({ from: 'apps', to: 'repo' }),
      edge({ from: 'repo', to: 'ui' }),
      edge({ from: 'repo', to: 'auth' }),
      edge({ from: 'repo', to: 'payments' }),
      edge({ from: 'repo', to: 'content' }),
      edge({ from: 'repo', to: 'backend' }),
    ],
  },

  trippa: {
    caption: 'Storefront orders aggregated across dispatch and fulfilment providers.',
    nodes: [
      node({ id: 'shopify', label: 'SHOPIFY STOREFRONT', layer: 0 }),
      node({ id: 'orchestration', label: 'DELIVERY ORCHESTRATION', layer: 1 }),
      node({ id: 'dispatch', label: 'DISPATCH', layer: 2 }),
      node({ id: 'fulfilment', label: 'FULFILMENT', layer: 2 }),
    ],
    edges: [
      edge({ from: 'shopify', to: 'orchestration' }),
      edge({ from: 'orchestration', to: 'dispatch' }),
      edge({ from: 'orchestration', to: 'fulfilment' }),
    ],
  },

  'aura-engine': {
    caption: 'Engagement signals scored by model, settled as stake on chain.',
    nodes: [
      node({ id: 'signals', label: 'ENGAGEMENT SIGNALS', layer: 0 }),
      node({ id: 'openai', label: 'OPENAI APIS', layer: 1 }),
      node({ id: 'index', label: 'AURA INDEX', layer: 2 }),
      node({ id: 'algorand', label: 'ALGORAND', layer: 3 }),
    ],
    edges: [
      edge({ from: 'signals', to: 'openai' }),
      edge({ from: 'openai', to: 'index' }),
      edge({ from: 'index', to: 'algorand' }),
    ],
  },

  'creator-aje': {
    caption: 'A microsite carrying its own publishing, media and search layers.',
    nodes: [
      node({ id: 'site', label: 'CREATOR MICROSITE', layer: 0 }),
      node({ id: 'blog', label: 'CUSTOM BLOG', layer: 1 }),
      node({ id: 'media', label: 'INTERACTIVE MEDIA', layer: 1 }),
      node({ id: 'seo', label: 'SEO LAYER', layer: 1 }),
    ],
    edges: [
      edge({ from: 'site', to: 'blog' }),
      edge({ from: 'site', to: 'media' }),
      edge({ from: 'site', to: 'seo' }),
    ],
  },
};

export function getArchitecture({ systemId }: { systemId: string }): SystemArchitecture | null {
  return architectures[systemId] ?? null;
}
