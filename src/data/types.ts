/**
 * The data layer contract.
 *
 * Everything in `src/data` is a faithful transcription of the CV. Two rules
 * hold throughout and downstream code can rely on them:
 *
 * 1. No display strings. Dates are structured (`MonthStamp`), durations are
 *    derived by `src/lib/format`. Anything that reads like prose is quoted
 *    from the CV rather than composed here.
 * 2. No invented metrics. Every number traces to a line in the source
 *    document. Where a module wants a "health" readout and the CV supplies no
 *    figure, the field is qualitative or absent — never a fabricated uptime
 *    percentage implying monitoring that does not exist.
 */

export type { MonthStamp } from '@/lib/format';

import type { MonthStamp } from '@/lib/format';

/* ── Identity ───────────────────────────────────────────────────────────── */

export interface OperatorLocation {
  city: string;
  country: string;
  display: string;
  /** IANA zone, for the HUD's live local clock. */
  timeZone: string;
  utcOffset: string;
  lat: number;
  lon: number;
}

export type ContactChannelId = 'email' | 'phone' | 'linkedin' | 'github' | 'location';

export interface ContactChannel {
  id: ContactChannelId;
  /** Console-facing field name, e.g. "UPLINK". */
  label: string;
  /** The literal value as it should be displayed. */
  value: string;
  /** `mailto:` / `tel:` / `https:` target, or null for non-actionable fields. */
  href: string | null;
  iconPath: string;
  /** Safe to surface in the command bar and comms module as a primary action. */
  primary: boolean;
}

/**
 * A headline figure.
 *
 * `odometer` is null when the figure is not a quantity that can count up
 * (the "0→1" stat), in which case render `display` statically.
 */
export interface HeadlineStat {
  id: string;
  label: string;
  display: string;
  odometer: { value: number; prefix: string; suffix: string } | null;
  /** Where the number comes from, for the tooltip / caption line. */
  source: string;
}

export interface Identity {
  name: string;
  shortName: string;
  callSign: string;
  discipline: string;
  title: string;
  titleParts: string[];
  positioning: string;
  profile: string;
  location: OperatorLocation;
  contact: ContactChannel[];
  headlineStats: HeadlineStat[];
}

/* ── Deployments (career) ───────────────────────────────────────────────── */

/**
 * `primary` is salaried experience from the CV's PRIMARY EXPERIENCE section;
 * `venture` and `advisory` come from LEADERSHIP, VENTURES & ADVISORY and run
 * concurrently with primary roles.
 */
export type DeploymentKind = 'primary' | 'venture' | 'advisory';

/** `active` = still running (no end date). `shipped` = concluded. */
export type DeploymentStatus = 'active' | 'shipped';

export interface Deployment {
  id: string;
  kind: DeploymentKind;
  /**
   * Release-tag identifier. Primary roles take the major line in chronological
   * order (v1.0.0 = earliest). Concurrent ventures and advisory work branch off
   * the primary release they overlap with, e.g. `v3.1.0-venture`.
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
  /** Only technologies the CV names within this role. */
  stack: string[];
  /** Ids in `systems.ts` that were built during this engagement. */
  systemIds: string[];
}

/* ── Systems (builds) ───────────────────────────────────────────────────── */

/**
 * `flagship` — production platforms delivered inside a role, carrying the real
 *   scale numbers (TeachBuddy, Atlas, Hiitown Events).
 * `selected` — the CV's SELECTED BUILDS block.
 * `earlier`  — the CV's EARLIER BUILDS block.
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

export type ArsenalCategoryId = 'product' | 'backend' | 'platform' | 'emerging';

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

/* ── Waypoints (globe) ──────────────────────────────────────────────────── */

export interface Waypoint {
  id: string;
  label: string;
  country: string;
  lat: number;
  lon: number;
  /** Display range, e.g. "2016 — 2021". */
  years: string;
  /** First year present, for chronological ordering. */
  fromYear: number;
  /** What happened here, one line. */
  note: string;
}

export interface WaypointArc {
  id: string;
  from: string;
  to: string;
  /** Draw order along the trajectory, ascending. */
  order: number;
}

/* ── Navigation manifest ────────────────────────────────────────────────── */

export type ModuleId = 'overview' | 'deployments' | 'systems' | 'arsenal' | 'comms';

export type ModuleHref = '/' | '/deployments' | '/systems' | '/arsenal' | '/comms';

export interface ModuleRoute {
  id: ModuleId;
  href: ModuleHref;
  /** Full name, e.g. "DEPLOYMENTS". */
  label: string;
  /** Three-character rail abbreviation, e.g. "DPL". */
  code: string;
  /** Zero-padded channel number, e.g. "01". */
  channel: string;
  /** Position in the rail, 0-indexed. */
  index: number;
  iconPath: string;
  /** One line, used for <meta name="description"> and the command bar. */
  description: string;
}

/* ── Boot sequence ──────────────────────────────────────────────────────── */

export type BootStatus = 'ok' | 'warn' | 'info' | 'signal';

export interface BootLine {
  id: string;
  /** Left column, e.g. "MOUNT /experience". */
  label: string;
  /** Right column result, e.g. "8 RELEASES". */
  value: string;
  status: BootStatus;
  /**
   * Relative time cost, 1–4. The boot agent normalises these across the target
   * duration rather than hardcoding per-line delays.
   */
  weight: number;
}

export interface BootTiming {
  line: BootLine;
  startMs: number;
  durationMs: number;
}
