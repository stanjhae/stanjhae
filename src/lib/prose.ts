/**
 * Split authored copy into paragraphs.
 *
 * The data layer stores a single string so one-line descriptions stay simple.
 * A blank line (`\n\n`) is the only break — never inferred from sentence
 * punctuation, which would rewrite the CV.
 */
export function splitProse({ text }: { text: string }): string[] {
  return text
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}
