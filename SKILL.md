---
name: "kasper-ui-studio"
description: >
  Personal UI/UX design system, tactile icon kit (36 24x24 icons),
  and micro-interaction specification by @kasperkuai. Synthesizes
  guanmo-ai/ui-moments physicality with nextlevelbuilder/ui-ux-pro-max-skill
  structured design intelligence.
---

# kasper-ui-studio — Personal UI/UX & Icon Intelligence Skill

Maintained by **github.com/kasperkuai/kasper-ui-studio**.

## 1. Reference Foundations
- **Micro-Interaction Tactility** (`guanmo-ai/ui-moments`): Native spring physics, Ink Switch, Detent Dial, Hold to Confirm, Odometer Stepper, Tide Progress, and `prefers-reduced-motion` fallbacks.
- **Design Intelligence Catalog** (`nextlevelbuilder/ui-ux-pro-max-skill`): Structured CSV lookup tables (`data/icons.csv`, `data/styles.csv`, `data/motion-moments.csv`), WCAG AA priority hierarchy, and DTCG design tokens.

## 2. Priority Rules (Evaluate 1 -> 6)
1. **Accessibility & Contrast (无障碍与对比度)**: Enforce WCAG AA contrast (>= 4.5:1 text, >= 3:1 icons/large), visible focus-visible rings, and prefers-reduced-motion fallbacks.
2. **Touch & Hit Targets (触控热区标准)**: Keep 24×24 SVG viewBox centered with 2px optical padding, wrapped inside >= 40px desktop / 44px mobile interactive hit targets.
3. **Micro-Interaction Tactility (微交互物理触感)**: Every control replies within 150–220ms using settling spring curves cubic-bezier(0.16, 1, 0.3, 1) and compositor-only transforms.
4. **60-30-10 Color Restraint (60-30-10 色彩纪律)**: Allocate 60% neutral canvas, 30% structural 1px surfaces, and 10% primary Cobalt accent reserved strictly for active intent.
5. **Typography & Tabular Data (字体层级与等宽数字)**: Pair Plus Jakarta Sans (display) + DM Sans (UI prose) + JetBrains Mono (tabular-nums) for metrics, grids, and code.
6. **Zero-Pill & Flat Depth (去胶囊化与单层景深)**: Render metadata as clean text with typographic separators (·); separate sections with whitespace and 1px borders instead of nested cards.

## 3. Iconography Geometry Contract
- **Grid**: `24x24` viewBox with `2px` optical safe padding (coordinates inside `2..22`).
- **Stroke**: Default `1.75px`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- **Styles**: `line`, `duotone` (`fill-opacity="0.16"`), `solid`, and `moment` (interactive state).
- **Motion Budget**: `150ms–220ms` using `cubic-bezier(0.16, 1, 0.3, 1)` on compositor-only properties (`transform`, `opacity`).

## 5. Local Data Catalogs
- `data/icons.csv` — 36 curated UI/UX icons across `moments`, `navigation`, `tokens`, and `workflow`.
- `data/styles.csv` — 4 coordinated rendering modes (`duotone · 1.75px`).
- `data/motion-moments.csv` — Micro-interaction timing & physics specs.
- `tokens/design-tokens.css` & `tokens/tokens.json` — CSS custom properties + DTCG tokens.
