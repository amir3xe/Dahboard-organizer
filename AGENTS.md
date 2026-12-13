# Repository guide

## Map

- `apps/organizer/` - the runnable organizer front-end (Next.js). This is the
  work surface for the dashboard UX. See its own `AGENTS.md`.
- `UX/` - design sources: `fondations/` (tokens + specimen), `Workflow-Stitch/`
  (static prototypes), `Sources/` (archives), `docs/` (product docs).
- `references/studio-admin/` - vendored MIT admin template, ~963 MB with
  `node_modules` and its own `.git`. Read-only reference: never edit it, never
  import from it, never commit inside it.
- `specs.md`, `detailed_specs.md` - product specs. `UX/docs/product/` holds the
  same content; treat the `UX/docs/product/` copies as canonical.

## Reuse before rebuild

1. Search `apps/organizer/src/**` first.
2. If missing, adapt a component from
   `references/studio-admin/src/components/ui/` (MIT, attribution kept in
   `LICENSE`). Copy it, then re-style with our tokens.
3. Otherwise write it. A third duplication is the signal to extract it to
   `apps/organizer/src/components/ui/`.

This is a default, not a veto. If an existing component fights the design
direction or accessibility, write the right one and explain why.

## Design direction

Monochrome: black, white, greys. Character comes from layout, depth, typography
and motion, not hue. Tokens live in `apps/organizer/src/app/tokens.css`. Layout
and illustration are free; keep 44 px targets, visible focus and contrast.

## Copy

UI strings are French. Code identifiers and comments are English.

## Verify

```
cd apps/organizer
npm run typecheck
npm run check:tokens
npm run build
```
