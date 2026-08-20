/**
 * Whether the command-bar chunk has mounted at least once this session.
 *
 * ⌘K toggles `commandOpen` immediately, but the dialog is loaded lazily.
 * Closing before that chunk arrives would look like the shortcut did nothing.
 * The key handler reads this at press time so the first open cannot be
 * toggled shut until the bar is actually on screen.
 */

let ready = false;

export function isCommandBarReady(): boolean {
  return ready;
}

export function markCommandBarReady(): void {
  ready = true;
}

export function resetCommandBarReadyForTests(): void {
  ready = false;
}
