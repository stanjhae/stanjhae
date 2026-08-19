'use client';

import { RouteErrorPanel } from '@/components/feedback/RouteErrorPanel';

export default function CommsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorPanel
      title="COMMS FAULT"
      detail="The comms channel faulted before a receipt could be written. The composer has not transmitted anything. Retry this channel or use a direct uplink."
      digest={error.digest}
      onRetry={reset}
    />
  );
}
