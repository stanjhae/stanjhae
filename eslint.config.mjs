import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

/** @type {import('eslint').Linter.Config[]} */
const config = [
  {
    // `.next*` rather than `.next` so alternate dist directories passed via
    // NEXT_DIST_DIR are ignored too — linting build output is never useful, and
    // a half-written chunk in there aborts the whole run.
    ignores: ['.next*/**', 'out/**', 'build/**', '.snapshots/**', 'next-env.d.ts'],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
];

export default config;
