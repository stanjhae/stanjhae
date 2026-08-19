import { mdiDownload, mdiFileDocumentOutline } from '@mdi/js';

import { Chip, HStack } from '@/components/primitives';
import type { CvAsset } from '@/data';

export interface CvActionsProps {
  cv: CvAsset;
  className?: string;
}

/**
 * View and download the source CV.
 *
 * Both chips read href and filename from `identity.cv`. View opens a new tab;
 * Download uses the anchor `download` attribute so the filename stays the one
 * on the record.
 */
export function CvActions({ cv, className }: CvActionsProps) {
  return (
    <HStack gap="sm" align="center" wrap aria-label="Curriculum vitae" className={className}>
      <Chip
        as="a"
        href={cv.href}
        target="_blank"
        rel="noreferrer noopener"
        tone="signal"
        variant="outline"
        size="md"
        iconPath={mdiFileDocumentOutline}
        label="View CV"
        className="focus-visible:outline-signal focus-visible:outline-2 focus-visible:outline-offset-2"
      />
      <Chip
        as="a"
        href={cv.href}
        download={cv.filename}
        tone="signal"
        variant="outline"
        size="md"
        iconPath={mdiDownload}
        label="Download CV"
        className="focus-visible:outline-signal focus-visible:outline-2 focus-visible:outline-offset-2"
      />
    </HStack>
  );
}
