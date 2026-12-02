import type { KitExportConfig, UIIconDefinition } from '../types/icon';
import { iconToReactTsx, iconToSvgString } from './icons';

export interface DesignPriorityRule {
  priority: number;
  category: string;
  categoryZh: string;
  rule: string;
  ruleZh: string;
  origin: 'ui-ux-pro-max' | 'ui-moments' | 'kasper-synthesis';
}

export const DESIGN_PRIORITY_RULES: DesignPriorityRule[] = [
  {
    priority: 1,
    category: 'Accessibility & Contrast',
    categoryZh: '无障碍与对比度',
    rule: 'Enforce WCAG AA contrast (>= 4.5:1 text, >= 3:1 icons/large), visible focus-visible rings, and prefers-reduced-motion fallbacks.',
    ruleZh: '强制执行 WCAG AA 对比度（文本 ≥ 4.5:1，图标 ≥ 3:1）、清晰焦点环及减弱动效降级方案。',
    origin: 'ui-ux-pro-max',
  },
  {
    priority: 2,
    category: 'Touch & Hit Targets',
    categoryZh: '触控热区标准',
    rule: 'Keep 24×24 SVG viewBox centered with 2px optical padding, wrapped inside >= 40px desktop / 44px mobile interactive hit targets.',
    ruleZh: '图标保持 24×24 视口与 2px 光学安全边距，交互热区桌面端 ≥ 40px、移动端 ≥ 44px。',
    origin: 'kasper-synthesis',
  },
  {
    priority: 3,
    category: 'Micro-Interaction Tactility',
    categoryZh: '微交互物理触感',
    rule: 'Every control replies within 150–220ms using settling spring curves cubic-bezier(0.16, 1, 0.3, 1) and compositor-only transforms.',
    ruleZh: '控件交互在 150–220ms 内响应，统一采用减速回弹曲线与纯合成属性动画，拒绝卡顿。',
    origin: 'ui-moments',
  },
  {
    priority: 4,
    category: '60-30-10 Color Restraint',
    categoryZh: '60-30-10 色彩纪律',
    rule: 'Allocate 60% neutral canvas, 30% structural 1px surfaces, and 10% primary Cobalt accent reserved strictly for active intent.',
    ruleZh: '60% 中性画布、30% 发丝线结构表面、10% 高意图强调色仅用于激活状态与核心操作。',
    origin: 'ui-ux-pro-max',
  },
  {
    priority: 5,
    category: 'Typography & Tabular Data',
    categoryZh: '字体层级与等宽数字',
    rule: 'Pair Plus Jakarta Sans (display) + DM Sans (UI prose) + JetBrains Mono (tabular-nums) for metrics, grids, and code.',
    ruleZh: '使用 Plus Jakarta Sans + DM Sans + JetBrains Mono（等宽数字）构建清晰严谨的界面字阶。',
    origin: 'kasper-synthesis',
  },
  {
    priority: 6,
    category: 'Zero-Pill & Flat Depth',
    categoryZh: '去胶囊化与单层景深',
    rule: 'Render metadata as clean text with typographic separators (·); separate sections with whitespace and 1px borders instead of nested cards.',
    ruleZh: '元信息采用无边框文本与 · 分隔符，通过留白与 1px 线框分隔层级，杜绝卡片套卡片。',
    origin: 'kasper-synthesis',
  },
];

export interface GeneratedRepoFile {
  path: string;
  language: string;
  content: string;
}

export function generateDesignTokensCss(): string {
  return `/* KasperUI Moments & Pro Max Tokens
 * Synthesized from guanmo-ai/ui-moments & nextlevelbuilder/ui-ux-pro-max-skill
 */
:root {
  /* 60% Neutral Canvas */
  --kui-bg-canvas: #fafafb;
  --kui-bg-surface: #ffffff;
  --kui-bg-subtle: #f4f4f5;

  /* 30% Structural Borders & Ink */
  --kui-border-hairline: #e4e4e7;
  --kui-ink-primary: #09090b;
  --kui-ink-secondary: #52525b;
  --kui-ink-muted: #71717a;

  /* 10% High-Intent Accent */
  --kui-accent: #2563eb;
  --kui-accent-soft: rgba(37, 99, 235, 0.14);

  /* Typography */
  --kui-font-display: 'Plus Jakarta Sans', system-ui, sans-serif;
  --kui-font-sans: 'DM Sans', system-ui, sans-serif;
  --kui-font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* Radii & Spacing */
  --kui-radius-sm: 6px;
  --kui-radius-md: 10px;
  --kui-radius-lg: 14px;
  --kui-hit-target-min: 44px;

  /* UI Moments Physics & Settling Motion */
  --kui-ease-settle: cubic-bezier(0.16, 1, 0.3, 1);
  --kui-duration-micro: 180ms;
  --kui-duration-panel: 260ms;
}

.dark {
  --kui-bg-canvas: #09090b;
  --kui-bg-surface: #111114;
  --kui-bg-subtle: #18181b;
  --kui-border-hairline: #27272a;
  --kui-ink-primary: #fafafa;
  --kui-ink-secondary: #a1a1aa;
  --kui-ink-muted: #71717a;
  --kui-accent: #3b82f6;
  --kui-accent-soft: rgba(59, 130, 246, 0.18);
}
`;
}

export function generateDtcgTokensJson(): string {
  return JSON.stringify(
    {
      $schema: 'https://tr.designtokens.org/format/',
      name: 'kasper-ui-kit',
      sources: ['guanmo-ai/ui-moments', 'nextlevelbuilder/ui-ux-pro-max-skill'],
      color: {
        canvas: { $value: '#FAFAFB', $type: 'color' },
        surface: { $value: '#FFFFFF', $type: 'color' },
        border: { $value: '#E4E4E7', $type: 'color' },
        ink: { $value: '#09090B', $type: 'color' },
        accent: { $value: '#2563EB', $type: 'color' },
      },
      motion: {
        settle: { $value: [0.16, 1, 0.3, 1], $type: 'cubicBezier' },
        microDuration: { $value: '180ms', $type: 'duration' },
      },
      icon: {
        viewBox: { $value: '0 0 24 24', $type: 'string' },
        strokeWidth: { $value: '1.75px', $type: 'dimension' },
        opticalPadding: { $value: '2px', $type: 'dimension' },
        duotoneOpacity: { $value: 0.16, $type: 'number' },
      },
    },
    null,
    2
  );
}

export function generateIconsCsv(icons: UIIconDefinition[]): string {
  const header = 'id,name,name_zh,series,motion_type,source_inspiration,keywords';
  const rows = icons.map((ic) =>
    [
      ic.id,
      `"${ic.name.replace(/"/g, '""')}"`,
      `"${ic.nameZh.replace(/"/g, '""')}"`,
      ic.series,
      ic.motionType,
      ic.sourceInspiration,
      `"${ic.keywords.join('|')}"`,
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function generateMotionCsv(icons: UIIconDefinition[]): string {
  const header = 'id,motion_type,easing,duration_ms,spec_en,spec_zh';
  const rows = icons.map((ic) =>
    [
      ic.id,
      ic.motionType,
      '"cubic-bezier(0.16, 1, 0.3, 1)"',
      ic.motionType === 'wave' ? '600' : ic.motionType === 'draw' ? '320' : '180',
      `"${ic.motionSpec.replace(/"/g, '""')}"`,
      `"${ic.motionSpecZh.replace(/"/g, '""')}"`,
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function generateStylesCsv(): string {
  return [
    'style_id,name,stroke_px,duotone_opacity,corner_style,recommended_context',
    'precision-line,Precision Line,1.75,0,round,Swiss editorial interfaces & dense SaaS tables',
    'duotone-depth,Duotone Depth,1.75,0.16,round,Primary navigation rails & feature showcases',
    'tactile-solid,Tactile Solid,2.15,0.28,round,Active dock items & mobile bottom navigation',
    'ui-moment,Interactive Moment,1.75,0.16,round,Micro-interaction triggers & feedback controls',
  ].join('\n');
}

export function generateSkillMarkdown(
  config: KitExportConfig,
  icons: UIIconDefinition[],
  customAgentInstructions?: string
): string {
  return `---
name: "${config.repoName}"
description: >
  Personal UI/UX design system, tactile icon kit (${icons.length} 24x24 icons),
  and micro-interaction specification by @${config.owner}. Synthesizes
  guanmo-ai/ui-moments physicality with nextlevelbuilder/ui-ux-pro-max-skill
  structured design intelligence.
---

# ${config.repoName} — Personal UI/UX & Icon Intelligence Skill

Maintained by **github.com/${config.owner}/${config.repoName}**.

## 1. Reference Foundations
- **Micro-Interaction Tactility** (\`guanmo-ai/ui-moments\`): Native spring physics, Ink Switch, Detent Dial, Hold to Confirm, Odometer Stepper, Tide Progress, and \`prefers-reduced-motion\` fallbacks.
- **Design Intelligence Catalog** (\`nextlevelbuilder/ui-ux-pro-max-skill\`): Structured CSV lookup tables (\`data/icons.csv\`, \`data/styles.csv\`, \`data/motion-moments.csv\`), WCAG AA priority hierarchy, and DTCG design tokens.

## 2. Priority Rules (Evaluate 1 -> 6)
${DESIGN_PRIORITY_RULES.map(
  (r) => `${r.priority}. **${r.category} (${r.categoryZh})**: ${r.rule}`
).join('\n')}

## 3. Iconography Geometry Contract
- **Grid**: \`24x24\` viewBox with \`2px\` optical safe padding (coordinates inside \`2..22\`).
- **Stroke**: Default \`1.75px\`, \`stroke-linecap="round"\`, \`stroke-linejoin="round"\`.
- **Styles**: \`line\`, \`duotone\` (\`fill-opacity="0.16"\`), \`solid\`, and \`moment\` (interactive state).
- **Motion Budget**: \`150ms–220ms\` using \`cubic-bezier(0.16, 1, 0.3, 1)\` on compositor-only properties (\`transform\`, \`opacity\`).

${
  customAgentInstructions
    ? `## 4. Tailored Agent Guidelines\n\n${customAgentInstructions}\n`
    : ''
}## 5. Local Data Catalogs
- \`data/icons.csv\` — ${icons.length} curated UI/UX icons across \`moments\`, \`navigation\`, \`tokens\`, and \`workflow\`.
- \`data/styles.csv\` — 4 coordinated rendering modes (\`${config.stylePreset}\`).
- \`data/motion-moments.csv\` — Micro-interaction timing & physics specs.
- \`tokens/design-tokens.css\` & \`tokens/tokens.json\` — CSS custom properties + DTCG tokens.
`;
}

export function generateDesignMd(
  config: KitExportConfig,
  icons: UIIconDefinition[]
): string {
  return `# DESIGN.md — ${config.repoName} (@${config.owner})

> Design vocabulary and optical specification synthesized from
> \`guanmo-ai/ui-moments\`, \`nextlevelbuilder/ui-ux-pro-max-skill\`,
> \`Leonxlnx/taste-skill\`, \`pbakaus/impeccable\`, \`penpot/penpot\`, and \`motiondivision/motion\`.

## 1. Visual Tone & Optical Craft
- **Canvas**: Obsidian \`#070709\` (dark) / Alabaster \`#FAFAFB\` (light)
- **Surfaces**: Flat \`#0D0D11\` with \`1px solid rgba(255,255,255,0.08)\` hairline borders and \`inset 0 1px 0 rgba(255,255,255,0.06)\` top specular edge.
- **Lighting**: Pointer-tracking \`radial-gradient(220px circle at var(--mx) var(--my), rgba(255,255,255,0.11), transparent 70%)\` rim spotlight.
- **Particles**: Low-alpha monochrome dust motes + cursor filaments + damped click sparks (disabled automatically under \`prefers-reduced-motion\`).

## 2. Motion Physics (\`motion/react\`)
- **Snappy Spring**: \`{ type: "spring", stiffness: 460, damping: 32 }\`
- **Bouncy Feedback**: \`{ type: "spring", stiffness: 360, damping: 18 }\`
- **CSS Settle Curve**: \`cubic-bezier(0.16, 1, 0.3, 1)\` (150–220ms)

## 3. Anti-Slop Enforcement (\`impeccable\` + \`taste-skill\`)
- No purple/cyan neon glows, no Inter/Roboto defaults, no nested card-in-card boxes, no pill badge clutter on metadata.
- All numeric counters use \`font-variant-numeric: tabular-nums\`.
- Total specimens & icons exported: **${icons.length}**.
`;
}

export function generateReadmeMarkdown(
  config: KitExportConfig,
  icons: UIIconDefinition[],
  customSummary?: { tagline?: string; manifestoMarkdown?: string }
): string {
  const tagline =
    customSummary?.tagline ||
    'Obsidian UI/UX Motion Studio, Tactile Icon Series & Design Intelligence Kit.';

  return `# ${config.repoName}

> ${tagline}

Repository target: \`https://github.com/${config.owner}/${config.repoName}\`

## Overview / 项目概览

This repository packages **${icons.length} custom 24×24 UI/UX interface icons**, **interactive Motion specimens**, **optical lighting & particle primitives**, **Penpot-compatible W3C DTCG tokens**, and **\`DESIGN.md\` + \`SKILL.md\`** distilled from:
1. [guanmo-ai/ui-moments](https://github.com/guanmo-ai/ui-moments) — Physical micro-interactions & tactile controls.
2. [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — Structured design intelligence & CSV catalogs.
3. [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) & [pbakaus/impeccable](https://github.com/pbakaus/impeccable) — Art direction, anti-slop guardrails & \`DESIGN.md\` vocabulary.
4. [penpot/penpot](https://github.com/penpot/penpot) — CSS-native grids & W3C DTCG token interoperability.
5. [motiondivision/motion](https://github.com/motiondivision/motion) — Spring physics & shared \`layoutId\` transitions.

${customSummary?.manifestoMarkdown ? `## Design Manifesto\n\n${customSummary.manifestoMarkdown}\n` : ''}
## Package Contents

\`\`\`text
${config.repoName}/
├── README.md
├── DESIGN.md                 # Impeccable-style visual & optical contract
├── SKILL.md                  # AI Coding Agent skill specification
├── package.json              # React TSX icon package metadata
├── data/
│   ├── icons.csv             # Searchable icon catalog (${icons.length} entries)
│   ├── styles.csv            # Line / Duotone / Solid / Moment modes
│   └── motion-moments.csv    # Physics timing & easing catalog
├── tokens/
│   ├── design-tokens.css     # Light & dark CSS custom properties
│   ├── animations.css        # Keyframes & reduced-motion primitives
│   └── tokens.json           # Penpot W3C DTCG format tokens
├── src/
│   └── index.tsx             # Typed React SVG components
├── svg/                      # ${icons.length} standalone 24x24 SVG files
└── scripts/
    └── push-to-kasperkuai.sh # One-step GitHub push helper
\`\`\`

## Quick Start

\`\`\`tsx
import { BreathRingsIcon, ThemeSwitchIcon, ElasticSliderIcon } from '${config.packageScope}';

export function Toolbar() {
  return (
    <div className="flex items-center gap-3">
      <BreathRingsIcon size={24} />
      <ThemeSwitchIcon size={24} />
      <ElasticSliderIcon size={24} />
    </div>
  );
}
\`\`\`

## Push to GitHub (\`${config.owner}\`)

\`\`\`bash
unzip ${config.repoName}.zip -d ${config.repoName}
cd ${config.repoName}
bash scripts/push-to-kasperkuai.sh
\`\`\`

## License

${config.license} © ${config.owner}
`;
}

export function buildRepoFiles(
  config: KitExportConfig,
  icons: UIIconDefinition[],
  strokeWidth: number,
  styleMode: 'line' | 'duotone' | 'solid' | 'moment',
  aiSummary?: { tagline?: string; manifestoMarkdown?: string; agentInstructionsMarkdown?: string }
): GeneratedRepoFile[] {
  const files: GeneratedRepoFile[] = [];

  files.push({
    path: 'README.md',
    language: 'markdown',
    content: generateReadmeMarkdown(config, icons, aiSummary),
  });

  files.push({
    path: 'DESIGN.md',
    language: 'markdown',
    content: generateDesignMd(config, icons),
  });

  files.push({
    path: 'SKILL.md',
    language: 'markdown',
    content: generateSkillMarkdown(config, icons, aiSummary?.agentInstructionsMarkdown),
  });

  files.push({
    path: 'package.json',
    language: 'json',
    content: JSON.stringify(
      {
        name: config.packageScope,
        version: '1.0.0',
        description: `Tactile UI/UX icon series & design tokens for @${config.owner}`,
        main: './src/index.tsx',
        types: './src/index.tsx',
        license: config.license,
        repository: {
          type: 'git',
          url: `https://github.com/${config.owner}/${config.repoName}.git`,
        },
        peerDependencies: {
          react: '>=18.0.0',
        },
      },
      null,
      2
    ),
  });

  files.push({
    path: 'data/icons.csv',
    language: 'csv',
    content: generateIconsCsv(icons),
  });

  files.push({
    path: 'data/styles.csv',
    language: 'csv',
    content: generateStylesCsv(),
  });

  files.push({
    path: 'data/motion-moments.csv',
    language: 'csv',
    content: generateMotionCsv(icons),
  });

  files.push({
    path: 'tokens/design-tokens.css',
    language: 'css',
    content: generateDesignTokensCss(),
  });

  files.push({
    path: 'tokens/animations.css',
    language: 'css',
    content: `/* KasperUI Micro-Interaction Motion Primitives */
@keyframes kui-breath-scale {
  0%, 100% { transform: scale(0.84); opacity: 0.55; }
  50% { transform: scale(1.12); opacity: 1; }
}

@keyframes kui-ring-pulse {
  0% { transform: scale(0.65); opacity: 0.85; }
  100% { transform: scale(1.45); opacity: 0; }
}

@keyframes kui-shimmer-sweep {
  0% { transform: translateX(-120%); }
  100% { transform: translateX(140%); }
}

@keyframes kui-wave-bar {
  0%, 100% { transform: scaleY(0.32); }
  50% { transform: scaleY(1); }
}

@keyframes kui-blob-morph {
  0%, 100% { border-radius: 56% 44% 62% 38% / 44% 58% 42% 56%; }
  50% { border-radius: 42% 58% 45% 55% / 60% 38% 62% 40%; }
}

@keyframes kui-spring-pop {
  0% { transform: scale(1); }
  35% { transform: scale(0.84); }
  75% { transform: scale(1.12); }
  100% { transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
`,
  });

  files.push({
    path: 'tokens/tokens.json',
    language: 'json',
    content: generateDtcgTokensJson(),
  });

  const tsxExports = icons
    .map((ic) => iconToReactTsx(ic, strokeWidth, styleMode))
    .join('\n');

  files.push({
    path: 'src/index.tsx',
    language: 'tsx',
    content: `// Auto-generated by KasperUI Studio for github.com/${config.owner}/${config.repoName}\n\n${tsxExports}`,
  });

  for (const icon of icons) {
    files.push({
      path: `svg/${icon.id}.svg`,
      language: 'svg',
      content: iconToSvgString(icon, {
        size: 24,
        strokeWidth,
        styleMode,
        includeXmlComment: true,
      }),
    });
  }

  files.push({
    path: 'scripts/push-to-kasperkuai.sh',
    language: 'bash',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Initialize and push ${config.repoName} to github.com/${config.owner}
git init -b main
git add .
git commit -m "feat: initial ${config.repoName} UI/UX icon series and SKILL.md"

# Create repo via GitHub CLI if installed, or push to existing remote:
if command -v gh >/dev/null 2>&1; then
  gh repo create "${config.owner}/${config.repoName}" --public --source=. --remote=origin --push || {
    git remote add origin "https://github.com/${config.owner}/${config.repoName}.git" 2>/dev/null || true
    git push -u origin main
  }
else
  git remote add origin "https://github.com/${config.owner}/${config.repoName}.git" 2>/dev/null || true
  git push -u origin main
fi
`,
  });

  return files;
}
