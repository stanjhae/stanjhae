/**
 * Where to put focus when the command bar closes.
 *
 * Must be snapshotted *before* `setCommandOpen`. cmdk / Radix move focus into
 * the dialog on open; a `useEffect` that reads `document.activeElement` after
 * that commit records the input, restores a disconnected node, and dumps the
 * visitor on `<body>`.
 *
 * Commands that change route clear the snapshot so we do not yank focus back
 * onto chrome the visitor just left.
 */

export interface ReturnFocusMemory {
  current: unknown;
}

export function createReturnFocusMemory(): ReturnFocusMemory {
  return { current: null };
}

export function snapshotReturnFocus({
  memory,
  target,
}: {
  memory: ReturnFocusMemory;
  target: unknown;
}): void {
  memory.current = target;
}

export function clearReturnFocus({ memory }: { memory: ReturnFocusMemory }): void {
  memory.current = null;
}

export function takeReturnFocus({ memory }: { memory: ReturnFocusMemory }): unknown {
  const target = memory.current;
  memory.current = null;
  return target;
}

export function shouldRestoreReturnFocus({ target }: { target: unknown }): boolean {
  return target instanceof HTMLElement && target.isConnected;
}

const commandReturnFocus = createReturnFocusMemory();

export function captureCommandReturnFocus({ target }: { target: EventTarget | null }): void {
  snapshotReturnFocus({ memory: commandReturnFocus, target });
}

export function forgetCommandReturnFocus(): void {
  clearReturnFocus({ memory: commandReturnFocus });
}

export function restoreCommandReturnFocus(): boolean {
  const target = takeReturnFocus({ memory: commandReturnFocus });
  if (!(target instanceof HTMLElement) || !target.isConnected) return false;
  target.focus();
  return true;
}
