/**
 * The data layer contract.
 *
 * Career spine — roles, dates, headline figures — is a faithful transcription
 * of the CV. Stacks and product topology may be completed from an owned source
 * repo that implements the system. Two rules still hold:
 *
 * 1. No display strings. Dates are structured (`MonthStamp`), durations are
 *    derived by `src/lib/format`.
 * 2. No invented metrics. Every number traces to the CV or is a countable
 *    property of the source tree (surfaces, modes). Never a fabricated uptime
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
  /** Civilian field name, e.g. "Email". Shown first wherever a stranger has to act. */
  plainLabel: string;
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
 * (a role title), in which case render `display` statically.
 */
export interface HeadlineStat {
  id: string;
  label: string;
  display: string;
  odometer: { value: number; prefix: string; suffix: string } | null;
  /** Where the number comes from, for the tooltip / caption line. */
  source: string;
}

/** The source CV as a static asset, served from `public/`. */
export interface CvAsset {
  href: string;
  filename: string;
}

export interface Identity {
  name: string;
  shortName: string;
  callSign: string;
  discipline: string;
  title: string;
  titleParts: string[];
  /** Current posting, for the first screen. */
  currentAssignment: string;
  /** Current employer, as printed on the CV. */
  employer: string;
  positioning: string;
  /** One line on how to engage — not a claim about being "open to work" on a board. */
  invitation: string;
  /** Reading copy for the About panel, one paragraph per entry. */
  profile: string[];
  location: OperatorLocation;
  contact: ContactChannel[];
  headlineStats: HeadlineStat[];
  cv: CvAsset;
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

export type ArsenalCategoryId = 'languages' | 'backend' | 'ai' | 'platform';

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
  /** Full console name, e.g. "DEPLOYMENTS". */
  label: string;
  /** Civilian name, e.g. "Career". Used in the rail, headings and metadata. */
  plainLabel: string;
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
