/**
 * Sequential-reveal visibility, extracted so the first-paint contract can be
 * unit-tested without mounting the hook.
 *
 * Unarmed means every line is visible — that is the server HTML and the
 * reduced-motion path. Arming happens only when motion is allowed.
 */

export function shouldArmSequentialReveal({
  reducedMotion,
}: {
  reducedMotion: boolean;
}): boolean {
  return !reducedMotion;
}

export function isSequentialItemVisible({
  armed,
  index,
  revealed,
}: {
  armed: boolean;
  index: number;
  revealed: number;
}): boolean {
  return !armed || index < revealed;
}
