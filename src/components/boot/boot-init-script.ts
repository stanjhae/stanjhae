import { BOOT_STORAGE_KEY } from '@/data/boot';

/**
 * The blocking head script that decides whether this visitor gets a cold boot.
 *
 * It has to run before first paint, which rules out doing it in React: an
 * effect runs *after* the browser has already painted, so the assembled HUD
 * would flash for a frame and then be buried under the boot overlay — the
 * exact opposite of the intended order of events.
 *
 * So the same trick next-themes uses. One synchronous script writes
 * `data-boot` onto <html>, and `globals.css` keys the overlay off it:
 *
 *   pending  — first visit with motion allowed and a same-origin (or empty)
 *              referrer. The overlay paints immediately, in the server HTML,
 *              and the chrome starts hidden.
 *   seen     — returning visitor, reduced motion, or an external referrer
 *              (LinkedIn, Google, mail). The overlay never paints.
 *   complete — set by `BootSequence` when the handoff finishes.
 *
 * If anything throws, or scripting is off entirely, the attribute is absent or
 * `seen`, and the CSS resolves that to "no overlay". Failing closed matters
 * here: the failure mode of getting it wrong is a crawler indexing a page
 * whose content is covered by a black rectangle.
 */
export const BOOT_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var s=window.localStorage.getItem(${JSON.stringify(
  BOOT_STORAGE_KEY,
)})==='1';var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;var ext=false;try{if(document.referrer){var host=new URL(document.referrer).hostname;ext=host!==''&&host!==window.location.hostname;}}catch(e2){}d.dataset.boot=(s||r||ext)?'seen':'pending';}catch(e){document.documentElement.dataset.boot='seen';}})();`;
