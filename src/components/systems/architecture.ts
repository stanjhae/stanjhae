/**
 * Architecture topologies for the systems registry.
 *
 * Node labels and edges come from the CV or from an owned source repo that
 * implements the build. Builds described in one clause with no topology get no
 * diagram rather than a padded one.
 */

export type DiagramNodeKind = 'client' | 'service' | 'data' | 'chain';

export interface DiagramNode {
  id: string;
  label: string;
  /** Row in the flow, 0 at the top. */
  layer: number;
  /** Visual treatment. Defaults from layer === 0 → client, else service. */
  kind?: DiagramNodeKind;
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
  /** Optional name for each row, rendered to the left of that layer. */
  layerLabels?: string[];
}

function node({ id, label, layer, kind }: DiagramNode): DiagramNode {
  if (kind === undefined) {
    return { id, label, layer };
  }

  return { id, label, layer, kind };
}

function edge({ from, to }: DiagramEdge): DiagramEdge {
  return { from, to };
}

const architectures: Record<string, SystemArchitecture> = {
  'oxygean-platform': {
    caption: 'Two planes — earn app vs token factory; the marketing site bridges both.',
    layerLabels: ['CLIENTS', 'APIS', 'DATA', 'CONTRACTS', 'CHAIN'],
    nodes: [
      node({ id: 'mobile', label: 'MOBILE', layer: 0, kind: 'client' }),
      node({ id: 'admin', label: 'ADMIN', layer: 0, kind: 'client' }),
      node({ id: 'site', label: 'SITE', layer: 0, kind: 'client' }),
      node({ id: 'buy', label: 'BUY', layer: 0, kind: 'client' }),
      node({ id: 'platform-api', label: 'PLATFORM API', layer: 1, kind: 'service' }),
      node({ id: 'factory-api', label: 'FACTORY API', layer: 1, kind: 'service' }),
      node({ id: 'worker', label: 'BULL WORKER', layer: 2, kind: 'service' }),
      node({ id: 'platform-data', label: 'MONGO + REDIS', layer: 2, kind: 'data' }),
      node({ id: 'factory-mongo', label: 'FACTORY MONGO', layer: 2, kind: 'data' }),
      node({ id: 'oxme', label: 'OXME V2', layer: 3, kind: 'chain' }),
      node({ id: 'base', label: 'BASE', layer: 4, kind: 'chain' }),
    ],
    edges: [
      edge({ from: 'mobile', to: 'platform-api' }),
      edge({ from: 'admin', to: 'platform-api' }),
      edge({ from: 'site', to: 'platform-api' }),
      edge({ from: 'site', to: 'factory-api' }),
      edge({ from: 'buy', to: 'factory-api' }),
      edge({ from: 'platform-api', to: 'worker' }),
      edge({ from: 'platform-api', to: 'platform-data' }),
      edge({ from: 'worker', to: 'platform-data' }),
      edge({ from: 'factory-api', to: 'factory-mongo' }),
      edge({ from: 'factory-api', to: 'oxme' }),
      edge({ from: 'oxme', to: 'base' }),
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
    caption:
      'Hiitown marketplace in the monorepo — mobile, web and ops through the Express API into Mongo, checkout, tickets and Cloudflare.',
    layerLabels: ['CLIENTS', 'API', 'DATA', 'SERVICES'],
    nodes: [
      node({ id: 'mobile', label: 'MOBILE', layer: 0, kind: 'client' }),
      node({ id: 'web', label: 'WEB', layer: 0, kind: 'client' }),
      node({ id: 'ops', label: 'OPS', layer: 0, kind: 'client' }),
      node({ id: 'supabase', label: 'SUPABASE AUTH', layer: 1, kind: 'service' }),
      node({ id: 'api', label: 'EXPRESS API', layer: 1, kind: 'service' }),
      node({ id: 'mongo', label: 'MONGODB', layer: 2, kind: 'data' }),
      node({ id: 'payments', label: 'PAYMENTS', layer: 3, kind: 'service' }),
      node({ id: 'tickets', label: 'TICKETS', layer: 3, kind: 'service' }),
      node({ id: 'cloudflare', label: 'CLOUDFLARE', layer: 3, kind: 'service' }),
    ],
    edges: [
      edge({ from: 'mobile', to: 'supabase' }),
      edge({ from: 'web', to: 'supabase' }),
      edge({ from: 'ops', to: 'supabase' }),
      edge({ from: 'mobile', to: 'api' }),
      edge({ from: 'web', to: 'api' }),
      edge({ from: 'ops', to: 'api' }),
      edge({ from: 'api', to: 'mongo' }),
      edge({ from: 'api', to: 'payments' }),
      edge({ from: 'api', to: 'tickets' }),
      edge({ from: 'api', to: 'cloudflare' }),
    ],
  },

  'hiitown-logistics': {
    caption:
      'Same Express marketplace API in the monorepo — customer and courier through Cloud Tasks dispatch and payouts.',
    layerLabels: ['CLIENTS', 'API', 'DISPATCH', 'PAYOUTS'],
    nodes: [
      node({ id: 'customer', label: 'CUSTOMER', layer: 0, kind: 'client' }),
      node({ id: 'courier', label: 'COURIER', layer: 0, kind: 'client' }),
      node({ id: 'api', label: 'EXPRESS API', layer: 1, kind: 'service' }),
      node({ id: 'dispatch', label: 'CLOUD TASKS', layer: 2, kind: 'service' }),
      node({ id: 'payouts', label: 'PAYOUTS', layer: 3, kind: 'service' }),
    ],
    edges: [
      edge({ from: 'customer', to: 'api' }),
      edge({ from: 'courier', to: 'api' }),
      edge({ from: 'api', to: 'dispatch' }),
      edge({ from: 'api', to: 'payouts' }),
    ],
  },

  'hiitown-platform': {
    caption:
      'One monorepo kernel and two runtimes: Hiitown on Express, Wealthview / Creator Aje / partner brands on Fastify tenants.',
    layerLabels: ['SURFACES', 'KERNEL', 'RUNTIMES', 'DATA'],
    nodes: [
      node({ id: 'hiitown', label: 'HIITOWN', layer: 0, kind: 'client' }),
      node({ id: 'wealthview', label: 'WEALTHVIEW', layer: 0, kind: 'client' }),
      node({ id: 'aje', label: 'AJE', layer: 0, kind: 'client' }),
      node({ id: 'partners', label: 'PARTNERS', layer: 0, kind: 'client' }),
      node({ id: 'design', label: 'DESIGN SYS', layer: 1, kind: 'service' }),
      node({ id: 'domain', label: 'API + DOMAIN', layer: 1, kind: 'service' }),
      node({ id: 'express', label: 'EXPRESS', layer: 2, kind: 'service' }),
      node({ id: 'fastify', label: 'FASTIFY', layer: 2, kind: 'service' }),
      node({ id: 'mkt-mongo', label: 'MKT MONGO', layer: 3, kind: 'data' }),
      node({ id: 'tenant-mongo', label: 'TENANT MONGO', layer: 3, kind: 'data' }),
      node({ id: 'media', label: 'MEDIA', layer: 3, kind: 'service' }),
    ],
    edges: [
      edge({ from: 'hiitown', to: 'design' }),
      edge({ from: 'hiitown', to: 'domain' }),
      edge({ from: 'wealthview', to: 'design' }),
      edge({ from: 'wealthview', to: 'domain' }),
      edge({ from: 'aje', to: 'design' }),
      edge({ from: 'aje', to: 'domain' }),
      edge({ from: 'partners', to: 'design' }),
      edge({ from: 'partners', to: 'domain' }),
      edge({ from: 'hiitown', to: 'express' }),
      edge({ from: 'wealthview', to: 'fastify' }),
      edge({ from: 'aje', to: 'fastify' }),
      edge({ from: 'partners', to: 'fastify' }),
      edge({ from: 'express', to: 'mkt-mongo' }),
      edge({ from: 'express', to: 'media' }),
      edge({ from: 'fastify', to: 'tenant-mongo' }),
      edge({ from: 'fastify', to: 'media' }),
    ],
  },

  trippa: {
    caption: 'Shopify and WooCommerce storefronts into one dispatch layer.',
    nodes: [
      node({ id: 'shopify', label: 'SHOPIFY REMIX', layer: 0 }),
      node({ id: 'woo', label: 'WOOCOMMERCE', layer: 0 }),
      node({ id: 'orchestration', label: 'DELIVERY ORCHESTRATION', layer: 1 }),
      node({ id: 'dispatch', label: 'DISPATCH', layer: 2 }),
      node({ id: 'fulfilment', label: 'FULFILMENT', layer: 2 }),
    ],
    edges: [
      edge({ from: 'shopify', to: 'orchestration' }),
      edge({ from: 'woo', to: 'orchestration' }),
      edge({ from: 'orchestration', to: 'dispatch' }),
      edge({ from: 'orchestration', to: 'fulfilment' }),
    ],
  },

  ohms: {
    caption: 'Three clients through tRPC into Supabase, chat and checkout.',
    nodes: [
      node({ id: 'mobile', label: 'EXPO', layer: 0 }),
      node({ id: 'web', label: 'NEXT.JS WEB', layer: 0 }),
      node({ id: 'admin', label: 'ADMIN', layer: 0 }),
      node({ id: 'api', label: 'FASTIFY + TRPC', layer: 1 }),
      node({ id: 'db', label: 'SUPABASE + DRIZZLE', layer: 2 }),
      node({ id: 'chat', label: 'STREAM CHAT', layer: 2 }),
      node({ id: 'pay', label: 'STRIPE', layer: 2 }),
    ],
    edges: [
      edge({ from: 'mobile', to: 'api' }),
      edge({ from: 'web', to: 'api' }),
      edge({ from: 'admin', to: 'api' }),
      edge({ from: 'api', to: 'db' }),
      edge({ from: 'api', to: 'chat' }),
      edge({ from: 'api', to: 'pay' }),
    ],
  },

  'wealthview-web': {
    caption: 'A Fastify tenant in the Hiitown monorepo — listings on dedicated Mongo, media on Cloudinary.',
    layerLabels: ['SURFACE', 'RUNTIME', 'DATA'],
    nodes: [
      node({ id: 'web', label: 'WEALTHVIEW', layer: 0, kind: 'client' }),
      node({ id: 'fastify', label: 'FASTIFY', layer: 1, kind: 'service' }),
      node({ id: 'mongo', label: 'TENANT MONGO', layer: 2, kind: 'data' }),
      node({ id: 'media', label: 'CLOUDINARY', layer: 2, kind: 'service' }),
    ],
    edges: [
      edge({ from: 'web', to: 'fastify' }),
      edge({ from: 'fastify', to: 'mongo' }),
      edge({ from: 'fastify', to: 'media' }),
    ],
  },

  'oxygen-local-brain': {
    caption:
      'On-device DistilBERT with three heads — not on the production OXygean API.',
    nodes: [
      node({ id: 'train', label: 'PYTORCH + HF', layer: 0 }),
      node({ id: 'model', label: 'DISTILBERT', layer: 1 }),
      node({ id: 'sentiment', label: 'SENTIMENT', layer: 2 }),
      node({ id: 'intent', label: 'INTENT', layer: 2 }),
      node({ id: 'templates', label: 'TEMPLATES', layer: 2 }),
    ],
    edges: [
      edge({ from: 'train', to: 'model' }),
      edge({ from: 'model', to: 'sentiment' }),
      edge({ from: 'model', to: 'intent' }),
      edge({ from: 'model', to: 'templates' }),
    ],
  },

  'aura-engine': {
    caption: 'Tweets scored by model into an off-chain ledger, with an Algorand stake surface.',
    nodes: [
      node({ id: 'x', label: 'TWITTER / X', layer: 0 }),
      node({ id: 'openai', label: 'OPENAI APIS', layer: 1 }),
      node({ id: 'ledger', label: 'SAURA LEDGER', layer: 2 }),
      node({ id: 'algorand', label: 'ALGORAND', layer: 3 }),
    ],
    edges: [
      edge({ from: 'x', to: 'openai' }),
      edge({ from: 'openai', to: 'ledger' }),
      edge({ from: 'ledger', to: 'algorand' }),
    ],
  },

  'creator-aje': {
    caption:
      'A separate Fastify tenant on Hiitown design, blog and API packages — not the Hiitown marketplace.',
    layerLabels: ['SURFACE', 'KERNEL', 'RUNTIME', 'DATA'],
    nodes: [
      node({ id: 'aje', label: 'CREATOR AJE', layer: 0, kind: 'client' }),
      node({ id: 'design', label: 'DESIGN SYS', layer: 1, kind: 'service' }),
      node({ id: 'packages', label: 'API + BLOG', layer: 1, kind: 'service' }),
      node({ id: 'fastify', label: 'FASTIFY', layer: 2, kind: 'service' }),
      node({ id: 'mongo', label: 'TENANT MONGO', layer: 3, kind: 'data' }),
      node({ id: 'media', label: 'MEDIA', layer: 3, kind: 'service' }),
    ],
    edges: [
      edge({ from: 'aje', to: 'design' }),
      edge({ from: 'aje', to: 'packages' }),
      edge({ from: 'packages', to: 'fastify' }),
      edge({ from: 'fastify', to: 'mongo' }),
      edge({ from: 'fastify', to: 'media' }),
    ],
  },
};

export function getArchitecture({ systemId }: { systemId: string }): SystemArchitecture | null {
  return architectures[systemId] ?? null;
}
