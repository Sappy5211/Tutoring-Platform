---
name: glass-folder
description: Glass Folder Cards — a tactile, frosted-glass React folder that holds real "file" elements which lift and fan out on hover/open, with generated liquid-marble artwork on its back panel. Use when a collection (chapters → lessons, decks → cards, folders → notes) should feel like an object you open, not a list row. Self-contained React + inline CSS, zero dependencies.
---

# Glass Folder

`GlassFolder.tsx` (next to this file) is the source of truth. Copy it into the app; do not re-type it.
It is React-only (no CSS file, no images, no fonts, no animation library) — ≈4KB gzipped.

## What it is
Three layers back to front: a back panel with generated artwork, the files (real buttons/links),
and a frosted front panel hinged at its bottom edge.
- **Rest** closed, file tops just peek out. **Hover/focus** panel leans, files lift.
- **Open** (click / Enter / Space) panel falls forward, files rise and fan; each file is a button
  (`onFileSelect`) or a link (`href`).
- **`+` key** drops a new file in (`onAdd`), count rolls. **`···` key** opens a keyboard-drivable menu
  (`menu`, Open/Close is always first). Escape / click outside closes.
- Files are `inert` while closed, so they are out of the tab order.

## Props that matter
`label`, `meta` (defaults to "N items"), `files: {name, meta?, art?, image?, href?}[]` (read once —
the folder owns the list after mount; key the component to reset it), `action: "add"|"more"|"none"`,
`menu`, `onFileSelect`, `open`/`defaultOpen`/`onOpenChange`, `width` (everything scales; height ≈
0.96 × width), `tone: "light"|"dark"`, `art: preset | recipe | "none"`, `seed`, `appear`/`appearDelay`
(assemble on first scroll into view — stagger rows by ~80ms).

Art presets: `aurora` `ember` `dusk` `glacier` `verdant`, or a custom `ArtRecipe`
`{style: "marble"|"streak", colors[], scale, warp, angle, gloss, veins}` — build recipes from the
product's own palette so folders match the brand.

## Rules when using it in a product
- **Text scales with `width`.** Below ~280px wide the 18px title becomes too small to read on a phone.
  On a 360px screen use one folder per row at `min(328, containerWidth)`; never squeeze two.
- **It is the expressive moment, not the default.** Use it for the top level of a collection
  (≤ ~8 folders on screen). Keep the dense list view available for scanning; persist the choice.
- **Cost on low-end phones.** Art is painted on the main thread, spread across frames (~7ms/frame
  budget), cached per recipe+seed+size and shared. `backdrop-filter` blur on many elements can jank
  scrolling on mid-range Android. Mitigate: `art="none"` or a shared seed when
  `navigator.hardwareConcurrency <= 4` or `navigator.connection?.saveData`; keep file sheets as paper
  (no `art`) so only the back panel paints; consider a lighter blur below 640px.
- **Theme.** Map the app's dark mode to `tone="dark"`. The component ignores app CSS variables, so
  pass brand colours through custom `ArtRecipe`s.
- **Accessibility is built in** (labelled hit button with `aria-expanded`, list semantics, menu
  roles, arrow keys, Escape, focus return, reduced-motion kills transitions). Don't wrap it in
  another button. Give `label` real text — it builds every accessible name.
- **Tailwind preflight**: the CSS uses `all: unset` on its buttons and `max-width: none` on
  canvases/SVGs, so app resets don't distort it.
- The `<style>` tag is emitted per instance; that is harmless but you may hoist `GF_CSS` once if many
  folders render.

## Typical mappings
- Chapter → topics/lessons: `label` = chapter, `meta` = "4 topics · 62%", files = topics with
  `meta` = mastery, `onFileSelect` → navigate to topic. `action="more"` with "Practise chapter".
- Deck → cards: `label` = deck, `meta` = "12 due", files = first few card fronts,
  `action="more"` with "Review now", "Browse cards".
- Notes folder → notes: `action="add"` with `onAdd` creating a real note (return its `FolderFile`).
