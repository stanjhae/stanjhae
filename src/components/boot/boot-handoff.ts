/**
 * Shared handoff writes. Kept free of gsap so the hydrator can skip the
 * overlay before the animator chunk arrives.
 */
export function markBootComplete({ storageKey }: { storageKey: string }): void {
  try {
    window.localStorage.setItem(storageKey, '1');
  } catch {
    /* Private mode — the boot simply plays again next visit. */
  }

  document.documentElement.dataset.boot = 'complete';

  const main = document.getElementById('mission-main');
  if (main instanceof HTMLElement) {
    main.focus({ preventScroll: true });
  }
}
