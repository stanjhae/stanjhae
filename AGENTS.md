<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project rules

Read `README.md` before writing code — it documents the token vocabulary, the
primitives API and the data layer contract. The rules below are hard
constraints, not preferences.

1. **Named parameters.** Every function takes a single destructured object.
   `formatDuration({ start, end })`, not `formatDuration(start, end)`. `cn` is
   the only exception.
2. **No raw elements in feature code.** No `div`, no `span`. Use `Box`,
   `HStack`, `VStack` with an `as` prop for semantics. Raw elements are allowed
   only inside `src/components/primitives/*` and `src/app/layout.tsx`.
3. **No hardcoded colours.** Semantic tokens only — `bg-surface`, `text-ink`,
   `border-line`, `text-signal`. New colours mean new semantic tokens defined in
   both themes in `globals.css`. Never a hue name.
4. **Dynamic classes use `cn` object notation.**
   `cn('border-line', { 'border-signal': isActive })` — not ternaries inside
   template literals.
5. **No inline styles**, except dynamic numeric quantities with no Tailwind
   equivalent (gauge fill width, canvas sizing).
6. **Icons are MDI paths from `@mdi/js`, sized by font size.**
   `<Icon path={mdiRadar} className="text-2xl" />`. Never a pixel size prop.
7. **Theme awareness.** Everything must work in both DARK OPS and DAYLIGHT OPS.
   Because utilities resolve through CSS variables, using tokens gets this for
   free — so use tokens.
8. **Respect `prefers-reduced-motion`.** Prefer the `motion-safe:` variant;
   use `useReducedMotion()` when the decision lives in JavaScript.
9. **Server-first.** Primitives are server components. Add `'use client'` only
   to the smallest island that needs it.
10. **React Native compatibility is a design constraint** on the primitives
    layer: layout is expressed through stacks and tokens, not through
    web-specific CSS in feature code.
