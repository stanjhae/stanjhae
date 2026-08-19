'use client';

import { RouteErrorPanel } from '@/components/feedback/RouteErrorPanel';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorPanel
      title="CHANNEL FAULT"
      detail="This channel failed to render. Nothing was sent or stored. Retry the channel or switch modules from the rail."
      digest={error.digest}
      onRetry={reset}
    />
  );
}
