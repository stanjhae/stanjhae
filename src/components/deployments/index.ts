export { CareerSpine, type CareerSpineProps } from './CareerSpine';
export {
  buildCareerSpine,
  placeSpineNodes,
  type CareerSpine as CareerSpineModel,
  type PlacedSpineNode,
  type SpineNode,
} from './career-spine';
export { buildDeploymentContext, type DeploymentContext } from './chronology';
export {
  DeploymentHistory,
  type DeploymentHistoryProps,
  type DeploymentHistoryEntry,
} from './DeploymentHistory';
export { DeploymentRecord, type DeploymentRecordProps } from './DeploymentRecord';
export {
  DeploymentSummary,
  buildDeploymentSummary,
  formatCount,
  formatYearsFigure,
  type DeploymentSummaryProps,
  type DeploymentSummaryStat,
} from './DeploymentSummary';
export {
  buildDeploymentSpans,
  computeBarGeometry,
  computeTimelineWindow,
  computeYearTicks,
  monthsFor,
  type BarGeometry,
  type DeploymentSpan,
  type TimelineTick,
  type TimelineWindow,
} from './timeline-scale';
export {
  isSequentialItemVisible,
  shouldArmSequentialReveal,
} from './sequential-reveal';
export { useSequentialReveal, type SequentialReveal } from './use-sequential-reveal';
