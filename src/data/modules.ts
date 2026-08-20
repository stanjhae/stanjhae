import {
  mdiRadar,
  mdiRocketLaunchOutline,
  mdiSatelliteUplink,
  mdiServerNetwork,
  mdiToolboxOutline,
} from '@mdi/js';

import type { ModuleHref, ModuleId, ModuleRoute } from './types';

/**
 * NAVIGATION MANIFEST — the shared contract for the module rail, the command
 * bar and per-route metadata.
 *
 * Order here is the rail order and the `index` / `channel` values follow it.
 * `code` is the three-character rail abbreviation; `label` is the full name.
 * Adding a module means adding a route file, an entry here, and nothing else.
 */
export const modules: ModuleRoute[] = [
  {
    id: 'overview',
    href: '/',
    label: 'OVERVIEW',
    plainLabel: 'About',
    code: 'OVW',
    channel: '00',
    index: 0,
    iconPath: mdiRadar,
    description:
      'Founding engineer in Dubai. 12+ years. Products at ~400K monthly users and 500K devices.',
  },
  {
    id: 'deployments',
    href: '/deployments',
    label: 'DEPLOYMENTS',
    plainLabel: 'Career',
    code: 'DPL',
    channel: '01',
    index: 1,
    iconPath: mdiRocketLaunchOutline,
    description:
      'Founding engineer, CTO at OXygean. Before that: Voizzit, Cashew, Track24. Hiitown since 2022.',
  },
  {
    id: 'systems',
    href: '/systems',
    label: 'SYSTEMS',
    plainLabel: 'Work',
    code: 'SYS',
    channel: '02',
    index: 2,
    iconPath: mdiServerNetwork,
    description: 'OXygean at ~400K users. TeachBuddy on 500K+ devices. Then everything else I shipped.',
  },
  {
    id: 'arsenal',
    href: '/arsenal',
    label: 'ARSENAL',
    plainLabel: 'Skills',
    code: 'ARS',
    channel: '03',
    index: 3,
    iconPath: mdiToolboxOutline,
    description: 'What the record names — sized by how often it appears, not by a self-score.',
  },
  {
    id: 'comms',
    href: '/comms',
    label: 'COMMS',
    plainLabel: 'Contact',
    code: 'CMS',
    channel: '04',
    index: 4,
    iconPath: mdiSatelliteUplink,
    description: 'Email, LinkedIn, the CV, or a short message. I read everything.',
  },
];

export const moduleById: Record<ModuleId, ModuleRoute> = modules.reduce(
  (accumulator, module) => {
    accumulator[module.id] = module;
    return accumulator;
  },
  {} as Record<ModuleId, ModuleRoute>,
);

export function getModule({ id }: { id: ModuleId }): ModuleRoute {
  return moduleById[id];
}

/**
 * Resolve the active module from a pathname.
 *
 * Matches nested paths (`/systems/atlas` resolves to the systems module) while
 * keeping `/` exact, so the rail highlights correctly on detail routes.
 */
export function findModuleByPathname({ pathname }: { pathname: string }): ModuleRoute | undefined {
  if (pathname === '/') return moduleById.overview;
  return modules.find((module) => module.href !== '/' && pathname.startsWith(module.href));
}

export const MODULE_HREFS: ModuleHref[] = modules.map((module) => module.href);
export const MODULE_COUNT = modules.length;
