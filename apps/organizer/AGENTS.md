<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Reuse before rebuild

Before writing a component, look for one, in this order:

1. Search `src/**` for an existing primitive and use it. `Panel` and
   `EditorForm` (`src/workspace/dialog.tsx`) already cover dialogs and forms.
2. If it does not exist, read
   `references/studio-admin/src/components/ui/` (MIT licensed) and adapt a
   proven pattern. Copy the component and re-style it with our tokens. Do not
   import across the two trees and do not add its dependencies casually.
3. Only then write a new one. If the same component appears a third time,
   extract it to `src/components/ui/` instead of copying it again.

Reuse is about not re-solving solved problems, not about forcing a bad fit. If
an existing component fights the monochrome direction, the 44 px targets or
accessibility, write the right one and say why in the commit message.

## Organizer dashboard: design direction

Default look: monochrome (black, white, greys), in the spirit of
`references/studio-admin`. This is a starting point, not a cage: layout,
composition, illustration, motion and depth are yours to invent.

- Character comes from shadows, borders, press/lift states and typography,
  not from hue. Reuse `src/app/tokens.css` first; add a token when a new value
  is genuinely needed.
- `npm run check:tokens` reports raw colours in screen stylesheets; it is
  advisory. `npm run check:tokens:strict` is the CI gate. A deliberate
  exception is fine if it lands in `tokens.css` with a one-line reason.
- Do not trade away: 44 px targets, visible `:focus-visible`, text contrast
  (4.5:1) and UI contrast (3:1), and `prefers-reduced-motion`.
- Run: `npm run dev` (port 3003), `npm run typecheck`, `npm run build`.

