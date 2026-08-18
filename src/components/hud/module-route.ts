import type { Route } from 'next';

import type { ModuleHref } from '@/data/types';

/**
 * Bridge from the navigation manifest to `typedRoutes`.
 *
 * `next.config.ts` sets `typedRoutes: true`, which makes `Link` and
 * `router.push` accept only the literal route strings Next has discovered by
 * scanning `src/app`. That works when the href is written at the call site. It
 * does not work here: the rail, the digit shortcuts and the command bar all
 * read their destination out of `modules.ts` as a `ModuleHref` union, and Next
 * infers its generic from the argument, so a union never satisfies it — and
 * during a cold checkout the generated route table lags behind the route files
 * anyway, which would make the build's success depend on whether anyone had
 * run a dev server yet.
 *
 * The assertion is narrow on purpose. The parameter type is the closed
 * `ModuleHref` union from the data layer, so a typo in `modules.ts` is still a
 * type error at its source; all this does is tell Next that a value already
 * proven to be one of the five module paths is a route. Adding a module means
 * adding a route file and a manifest entry, and the two are checked against
 * each other by `ModuleHref` rather than by this function.
 */
export function moduleRoute({ href }: { href: ModuleHref }): Route {
  return href as Route;
}
