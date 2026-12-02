# kasper-ui-studio

> Obsidian UI/UX Motion Studio, Tactile Icon Series & Design Intelligence Kit.

Repository target: `https://github.com/kasperkuai/kasper-ui-studio`

## Overview / 项目概览

This repository packages **36 custom 24×24 UI/UX interface icons**, **interactive Motion specimens**, **optical lighting & particle primitives**, **Penpot-compatible W3C DTCG tokens**, and **`DESIGN.md` + `SKILL.md`** distilled from:
1. [guanmo-ai/ui-moments](https://github.com/guanmo-ai/ui-moments) — Physical micro-interactions & tactile controls.
2. [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — Structured design intelligence & CSV catalogs.
3. [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) & [pbakaus/impeccable](https://github.com/pbakaus/impeccable) — Art direction, anti-slop guardrails & `DESIGN.md` vocabulary.
4. [penpot/penpot](https://github.com/penpot/penpot) — CSS-native grids & W3C DTCG token interoperability.
5. [motiondivision/motion](https://github.com/motiondivision/motion) — Spring physics & shared `layoutId` transitions.


## Package Contents

```text
kasper-ui-studio/
├── README.md
├── DESIGN.md                 # Impeccable-style visual & optical contract
├── SKILL.md                  # AI Coding Agent skill specification
├── package.json              # React TSX icon package metadata
├── data/
│   ├── icons.csv             # Searchable icon catalog (36 entries)
│   ├── styles.csv            # Line / Duotone / Solid / Moment modes
│   └── motion-moments.csv    # Physics timing & easing catalog
├── tokens/
│   ├── design-tokens.css     # Light & dark CSS custom properties
│   ├── animations.css        # Keyframes & reduced-motion primitives
│   └── tokens.json           # Penpot W3C DTCG format tokens
├── src/
│   └── index.tsx             # Typed React SVG components
├── svg/                      # 36 standalone 24x24 SVG files
└── scripts/
    └── push-to-kasperkuai.sh # One-step GitHub push helper
```

## Quick Start

```tsx
import { BreathRingsIcon, ThemeSwitchIcon, ElasticSliderIcon } from '@kasperkuai/icons';

export function Toolbar() {
  return (
    <div className="flex items-center gap-3">
      <BreathRingsIcon size={24} />
      <ThemeSwitchIcon size={24} />
      <ElasticSliderIcon size={24} />
    </div>
  );
}
```

## Push to GitHub (`kasperkuai`)

```bash
unzip kasper-ui-studio.zip -d kasper-ui-studio
cd kasper-ui-studio
bash scripts/push-to-kasperkuai.sh
```

## License

MIT © kasperkuai
