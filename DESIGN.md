# DESIGN.md — kasper-ui-studio (@kasperkuai)

> Design vocabulary and optical specification synthesized from
> `guanmo-ai/ui-moments`, `nextlevelbuilder/ui-ux-pro-max-skill`,
> `Leonxlnx/taste-skill`, `pbakaus/impeccable`, `penpot/penpot`, and `motiondivision/motion`.

## 1. Visual Tone & Optical Craft
- **Canvas**: Obsidian `#070709` (dark) / Alabaster `#FAFAFB` (light)
- **Surfaces**: Flat `#0D0D11` with `1px solid rgba(255,255,255,0.08)` hairline borders and `inset 0 1px 0 rgba(255,255,255,0.06)` top specular edge.
- **Lighting**: Pointer-tracking `radial-gradient(220px circle at var(--mx) var(--my), rgba(255,255,255,0.11), transparent 70%)` rim spotlight.
- **Particles**: Low-alpha monochrome dust motes + cursor filaments + damped click sparks (disabled automatically under `prefers-reduced-motion`).

## 2. Motion Physics (`motion/react`)
- **Snappy Spring**: `{ type: "spring", stiffness: 460, damping: 32 }`
- **Bouncy Feedback**: `{ type: "spring", stiffness: 360, damping: 18 }`
- **CSS Settle Curve**: `cubic-bezier(0.16, 1, 0.3, 1)` (150–220ms)

## 3. Anti-Slop Enforcement (`impeccable` + `taste-skill`)
- No purple/cyan neon glows, no Inter/Roboto defaults, no nested card-in-card boxes, no pill badge clutter on metadata.
- All numeric counters use `font-variant-numeric: tabular-nums`.
- Total specimens & icons exported: **36**.
