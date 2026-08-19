/**
 * The CV as typed data — the single source of truth for every module.
 *
 * Import from here:
 *   import { identity, modules, systems } from '@/data';
 */

export * from './types';

export { identity, cv, getContactChannel, UPTIME_ORIGIN, UPTIME_ORIGIN_ISO } from './identity';
export {
  deployments,
  allDeployments,
  getDeployment,
  sortCareerLedger,
  DEPLOYMENT_COUNT,
} from './deployments';
export { ventures } from './ventures';
export {
  systems,
  systemsByTier,
  getSystem,
  getSystemsByTier,
  SYSTEM_COUNT,
} from './systems';
export {
  arsenalCategories,
  coreStrengths,
  leadershipAndDelivery,
  aiAugmentedEngineering,
  ARSENAL_ITEM_COUNT,
} from './arsenal';
export { education } from './education';
export {
  waypoints,
  trajectoryArcs,
  currentWaypoint,
  getWaypoint,
  WAYPOINT_COUNT,
} from './waypoints';
export {
  modules,
  moduleById,
  getModule,
  findModuleByPathname,
  MODULE_HREFS,
  MODULE_COUNT,
} from './modules';
export {
  bootSequence,
  computeBootTimings,
  BOOT_TARGET_DURATION_MS,
  BOOT_STORAGE_KEY,
  BOOT_LINE_COUNT,
} from './boot';
