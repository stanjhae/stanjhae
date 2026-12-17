import type { MonthStamp } from '@/lib/format';
export type DeploymentKind = 'primary' | 'venture' | 'advisory';

/** `active` = still running (no end date). `shipped` = concluded. */
export type DeploymentStatus = 'active' | 'shipped';

export interface Deployment {
  id: string;
  kind: DeploymentKind;
  /**
   * Release-tag identifier. Primary roles take the major line in chronological
   * order (v1.0.0 = earliest). Concurrent ventures and advisory work branch off
   * the primary release they overlap with, e.g. `v2.1.0-venture`.
   */
  release: string;
  company: string;
  role: string;
  /** Present only where the CV states it. */
  employmentType: string | null;
  location: string;
  start: MonthStamp;
  /** null means ongoing. */
  end: MonthStamp | null;
  status: DeploymentStatus;
  /** Lead paragraph, where the CV gives the role one. */
  summary: string | null;
  /** The CV bullets, in order. */
  highlights: string[];
  /** Technologies named in the CV or in an owned repo for this engagement. */
  stack: string[];
  /** Ids in `systems.ts` that were built during this engagement. */
  systemIds: string[];
}

/* ── Systems (builds) ───────────────────────────────────────────────────── */

/**
 * `flagship` — production platforms delivered inside a role, carrying the real
 *   scale numbers (TeachBuddy, Atlas, Hiitown, OXygean).
 * `selected` — independent and venture builds, dated where the record or repo
 *   gives a date.
 * `earlier`  — prototypes and early production work.
 */
export type SystemTier = 'flagship' | 'selected' | 'earlier';

export type SystemStatus = 'operational' | 'shipped' | 'prototype';

/** A fact worth putting on a readout. Values are strings because several are qualitative. */
export interface SystemMetric {
  id: string;
  label: string;
  value: string;
  /** Optional numeric backing for odometers and gauges. */
  numeric: number | null;
}

export interface SystemBuild {
  id: string;
  name: string;
  /** The CV's own category line, e.g. "AI + WEB3". */
  category: string;
  tier: SystemTier;
  status: SystemStatus;
  /** Point date from the CV's build blocks. Null for role-derived platforms. */
  date: MonthStamp | null;
  /** Delivery window, for platforms whose dates come from the parent role. */
  period: { start: MonthStamp; end: MonthStamp | null } | null;
  description: string;
  stack: string[];
  metrics: SystemMetric[];
  /** Id in `deployments.ts` / `ventures.ts` this was built under, if any. */
  originId: string | null;
}

/* ── Arsenal ────────────────────────────────────────────────────────────── */

export type ArsenalCategoryId =
  'languages' | 'frontend' | 'backend' | 'data' | 'ai' | 'platform' | 'blockchain';

export interface ArsenalCategory {
  id: ArsenalCategoryId;
  label: string;
  /** Two-character rail designator. */
  code: string;
  iconPath: string;
  items: string[];
}

export interface CoreStrength {
  id: string;
  label: string;
  description: string;
  iconPath: string;
}

export interface CapabilityBlock {
  id: string;
  label: string;
  items: string[];
}

export interface AiAugmentationBlock {
  id: string;
  label: string;
  summary: string;
  tools: string[];
  /** The verifiable distinction from the CV. */
  distinction: string;
}

/* ── Education ──────────────────────────────────────────────────────────── */

export interface EducationEntry {
  id: string;
  institution: string;
  credential: string;
  location: string;
  start: MonthStamp;
  end: MonthStamp;
}
export type { MonthStamp } from '@/lib/format';
