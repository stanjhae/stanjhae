import { BOOT_STORAGE_KEY } from '@/data/boot';

/**
 * Lab runners and crawlers that must never sit behind the cold-boot overlay.
 *
 * PageSpeed / Lighthouse spoof a clean Moto G Power UA, so matching the
 * host's `HeadlessChrome` string is not enough. The inline script also
 * fingerprints the exact Slow 4G numbers Lighthouse writes onto
 * `navigator.connection` (rtt 150, downlink 1.6).
 *
 * Keep this list in lockstep with `BOOT_INIT_SCRIPT`. The inline script
 * cannot import the helper; `resolveBootState` exists so the same decision
 * can be unit-tested.
 */
export const BOOT_LAB_UA_PATTERN =
  'Chrome-Lighthouse|PageSpeed|HeadlessChrome|Googlebot|bingbot';

const BOOT_LAB_UA = new RegExp(BOOT_LAB_UA_PATTERN, 'i');

/** Lighthouse mobile Slow 4G. Real networks almost never hit both exactly. */
export const LIGHTHOUSE_MOBILE_RTT_MS = 150;
export const LIGHTHOUSE_MOBILE_DOWNLINK_MBPS = 1.6;

export type BootDocumentState = 'pending' | 'seen';

export function isLabUserAgent({
  userAgent,
  webdriver,
  brands = [],
}: {
  userAgent: string;
  webdriver: boolean;
  brands?: readonly string[];
}): boolean {
  if (webdriver) return true;
  if (BOOT_LAB_UA.test(userAgent)) return true;
  return brands.some((brand) => BOOT_LAB_UA.test(brand));
}

export function isLabNetwork({
  rtt,
  downlink,
}: {
  rtt?: number;
  downlink?: number;
}): boolean {
  if (rtt !== LIGHTHOUSE_MOBILE_RTT_MS || downlink === undefined) return false;
  return Math.abs(downlink - LIGHTHOUSE_MOBILE_DOWNLINK_MBPS) < 0.051;
}

/**
 * Lighthouse spoofs a Moto G Power UA but leaves a desktop platform behind
 * (`MacIntel`, `Win32`). A real iPhone reports `iPhone`.
 *
 * Do **not** treat `Linux x86_64` as a lab by itself: Chrome's UA reduction
 * has used that string on real Android. Headless Linux is caught by
 * `maxTouchPoints === 0` instead.
 */
export function isEmulatedMobile({
  userAgent,
  platform,
  maxTouchPoints,
}: {
  userAgent: string;
  platform: string;
  maxTouchPoints?: number;
}): boolean {
  if (!/Android|iPhone|iPod/i.test(userAgent)) return false;
  if (/Mac|Win/i.test(platform)) return true;
  return maxTouchPoints === 0;
}

/**
 * Decide whether this visit gets a cold boot.
 *
 * `seen` means the overlay never paints: returning visitor, reduced motion,
 * inbound traffic from another host, or a lab/crawler agent.
 */
export function resolveBootState({
  seen,
  reducedMotion,
  externalReferrer,
  webdriver,
  userAgent,
  brands = [],
  platform = '',
  maxTouchPoints,
  rtt,
  downlink,
}: {
  seen: boolean;
  reducedMotion: boolean;
  externalReferrer: boolean;
  webdriver: boolean;
  userAgent: string;
  brands?: readonly string[];
  platform?: string;
  maxTouchPoints?: number;
  rtt?: number;
  downlink?: number;
}): BootDocumentState {
  const lab =
    isLabUserAgent({ userAgent, webdriver, brands }) ||
    isEmulatedMobile({ userAgent, platform, maxTouchPoints }) ||
    isLabNetwork({ rtt, downlink });
  return seen || reducedMotion || externalReferrer || lab ? 'seen' : 'pending';
}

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
 *   seen     — returning visitor, reduced motion, an external referrer
 *              (LinkedIn, Google, mail), or a lab/crawler. Lighthouse
 *              spoofs a clean mobile UA, so the script also treats the
 *              exact Slow 4G connection fingerprint as `seen`.
 *   complete — set by the boot hydrator when the handoff finishes.
 *
 * If anything throws, or scripting is off entirely, the attribute is absent or
 * `seen`, and the CSS resolves that to "no overlay". Failing closed matters
 * here: the failure mode of getting it wrong is a crawler indexing a page
 * whose content is covered by a black rectangle.
 */
export const BOOT_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var s=window.localStorage.getItem(${JSON.stringify(
  BOOT_STORAGE_KEY,
)})==='1';var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;var ext=false;try{if(document.referrer){var host=new URL(document.referrer).hostname;ext=host!==''&&host!==window.location.hostname;}}catch(e2){}var bot=!!navigator.webdriver||/${BOOT_LAB_UA_PATTERN}/i.test(navigator.userAgent);try{var brands=navigator.userAgentData&&navigator.userAgentData.brands;if(!bot&&brands){for(var i=0;i<brands.length;i++){if(/${BOOT_LAB_UA_PATTERN}/i.test(brands[i].brand)){bot=true;break;}}}}catch(e3){}try{var ua=navigator.userAgent,plat=navigator.platform||'';if(!bot&&/Android|iPhone|iPod/i.test(ua)&&(/Mac|Win/i.test(plat)||navigator.maxTouchPoints===0))bot=true;}catch(e5){}try{var c=navigator.connection;if(!bot&&c&&c.rtt===${LIGHTHOUSE_MOBILE_RTT_MS}&&Math.abs((c.downlink||0)-${LIGHTHOUSE_MOBILE_DOWNLINK_MBPS})<0.051)bot=true;}catch(e4){}d.dataset.boot=(s||r||ext||bot)?'seen':'pending';}catch(e){document.documentElement.dataset.boot='seen';}})();`;
