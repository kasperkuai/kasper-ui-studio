import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Grid,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  SunMedium,
  Trash2,
  X,
} from 'lucide-react';
import { ICON_SERIES_META, iconToReactTsx, iconToSvgString } from '../data/icons';
import type { IconSeriesId, IconStyleMode, LanguageMode, UIIconDefinition } from '../types/icon';
import { IconRenderer } from './IconRenderer';
import { LiveSpecimen } from './LiveSpecimen';
import type { ParticleMode } from './ParticleField';

export type LightingMode = 'off' | 'rim' | 'studio';

interface IconStudioViewProps {
  icons: UIIconDefinition[];
  lang: LanguageMode;
  styleMode: IconStyleMode;
  setStyleMode: (mode: IconStyleMode) => void;
  strokeWidth: number;
  setStrokeWidth: (w: number) => void;
  lightingMode: LightingMode;
  setLightingMode: (mode: LightingMode) => void;
  particleMode: ParticleMode;
  setParticleMode: (mode: ParticleMode) => void;
  onDeleteCustomIcon: (id: string) => void;
  onGoToAiStudio: () => void;
}

export function IconStudioView({
  icons,
  lang,
  styleMode,
  setStyleMode,
  strokeWidth,
  setStrokeWidth,
  lightingMode,
  setLightingMode,
  particleMode,
  setParticleMode,
  onDeleteCustomIcon,
  onGoToAiStudio,
}: IconStudioViewProps) {
  const [selectedSeries, setSelectedSeries] = useState<IconSeriesId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [ambientMotion, setAmbientMotion] = useState(true);
  const [displayMode, setDisplayMode] = useState<'specimen' | 'vector'>('specimen');
  const [showGrid, setShowGrid] = useState(false);

  const [inspectedIconId, setInspectedIconId] = useState<string | null>(null);
  const [inspectorPlayTick, setInspectorPlayTick] = useState(0);
  const [codeTab, setCodeTab] = useState<'svg' | 'tsx' | 'tokens'>('svg');
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const filteredIcons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return icons.filter((icon) => {
      const matchesSeries = selectedSeries === 'all' || icon.series === selectedSeries;
      if (!matchesSeries) return false;
      if (!q) return true;
      return (
        icon.name.toLowerCase().includes(q) ||
        icon.nameZh.toLowerCase().includes(q) ||
        icon.id.toLowerCase().includes(q) ||
        icon.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [icons, selectedSeries, searchQuery]);

  const inspectedIcon = useMemo(() => {
    if (!inspectedIconId) return null;
    return icons.find((i) => i.id === inspectedIconId) || null;
  }, [icons, inspectedIconId]);

  const svgCode = useMemo(() => {
    if (!inspectedIcon) return '';
    return iconToSvgString(inspectedIcon, {
      size: 24,
      strokeWidth,
      styleMode,
      color: 'currentColor',
    });
  }, [inspectedIcon, strokeWidth, styleMode]);

  const tsxCode = useMemo(() => {
    if (!inspectedIcon) return '';
    return iconToReactTsx(inspectedIcon, strokeWidth, styleMode);
  }, [inspectedIcon, strokeWidth, styleMode]);

  const penpotTokenCode = useMemo(() => {
    if (!inspectedIcon) return '';
    return JSON.stringify(
      {
        $schema: 'https://tr.designtokens.org/format/',
        specimen: inspectedIcon.id,
        geometry: {
          viewBox: { $value: '0 0 24 24', $type: 'string' },
          strokeWidth: { $value: `${strokeWidth}px`, $type: 'dimension' },
          styleMode: { $value: styleMode, $type: 'string' },
        },
        motion: {
          type: { $value: inspectedIcon.motionType, $type: 'string' },
          spring: { $value: { stiffness: 460, damping: 32 }, $type: 'object' },
          easing: { $value: [0.16, 1, 0.3, 1], $type: 'cubicBezier' },
        },
      },
      null,
      2
    );
  }, [inspectedIcon, strokeWidth, styleMode]);

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownloadSvg = () => {
    if (!inspectedIcon) return;
    const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inspectedIcon.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cycleLighting = () => {
    setLightingMode(
      lightingMode === 'studio' ? 'rim' : lightingMode === 'rim' ? 'off' : 'studio'
    );
  };

  const cycleParticles = () => {
    setParticleMode(
      particleMode === 'interactive'
        ? 'ambient'
        : particleMode === 'ambient'
          ? 'off'
          : 'interactive'
    );
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lightingMode === 'off') return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="space-y-5">
      {/* Studio Control Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#0D0D11] border border-zinc-200 dark:border-white/[0.08] studio-card-surface">
        {/* Series Filter Tabs with Motion layoutId */}
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-white/[0.04] rounded-lg overflow-x-auto">
          {ICON_SERIES_META.map((series) => {
            const active = selectedSeries === series.id;
            return (
              <button
                key={series.id}
                type="button"
                onClick={() => setSelectedSeries(series.id)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="studio-series-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {lang === 'zh' ? series.labelZh : series.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + View Mode + Lighting/Particle/Motion Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'zh' ? '搜索动效或图标...' : 'Search interactions...'}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-400 dark:focus:border-white/30"
            />
          </div>

          {/* Live Widget vs 24x24 Vector Mode */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-white/[0.04] rounded-lg">
            <button
              type="button"
              onClick={() => setDisplayMode('specimen')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                displayMode === 'specimen'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {lang === 'zh' ? '交互标本' : 'Live Widgets'}
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('vector')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                displayMode === 'vector'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {lang === 'zh' ? '24×24 矢量' : '24×24 SVG'}
            </button>
          </div>

          {/* Optical Lighting Mode */}
          <button
            type="button"
            onClick={cycleLighting}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              lightingMode !== 'off'
                ? 'border-zinc-300 dark:border-white/20 bg-zinc-100 dark:bg-white/[0.08] text-zinc-900 dark:text-white'
                : 'border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400'
            }`}
            title={lang === 'zh' ? '切换光学高光模式' : 'Cycle optical lighting'}
          >
            <SunMedium className="w-3.5 h-3.5" />
            <span>
              {lang === 'zh'
                ? `光效:${lightingMode === 'studio' ? '工作室' : lightingMode === 'rim' ? '边缘' : '关'}`
                : `Light:${lightingMode}`}
            </span>
          </button>

          {/* Particle Field Mode */}
          <button
            type="button"
            onClick={cycleParticles}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              particleMode !== 'off'
                ? 'border-zinc-300 dark:border-white/20 bg-zinc-100 dark:bg-white/[0.08] text-zinc-900 dark:text-white'
                : 'border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400'
            }`}
            title={lang === 'zh' ? '切换粒子场模式' : 'Cycle particle field'}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lang === 'zh'
                ? `粒子:${particleMode === 'interactive' ? '交互' : particleMode === 'ambient' ? '微尘' : '关'}`
                : `Particles:${particleMode}`}
            </span>
          </button>

          {/* Ambient Motion Toggle */}
          <button
            type="button"
            onClick={() => setAmbientMotion((m) => !m)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              ambientMotion
                ? 'border-zinc-300 dark:border-white/20 bg-zinc-100 dark:bg-white/[0.08] text-zinc-900 dark:text-white'
                : 'border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {ambientMotion ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{ambientMotion ? (lang === 'zh' ? '动效开' : 'Motion') : lang === 'zh' ? '已暂停' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={onGoToAiStudio}
            className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            {lang === 'zh' ? '+ AI 新建' : '+ AI New'}
          </button>
        </div>
      </div>

      {/* 6x6 Obsidian Gallery Grid */}
      {filteredIcons.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D0D11] border border-zinc-200 dark:border-white/[0.08] p-14 text-center space-y-3">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {lang === 'zh' ? '未找到匹配的动效或图标' : 'No matching interactions found'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedSeries('all');
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
          >
            {lang === 'zh' ? '显示全部 36 项' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3.5 p-1 rounded-2xl ${
            lightingMode === 'studio' ? 'optical-bloom-backdrop' : ''
          }`}
        >
          {filteredIcons.map((icon, idx) => {
            const displayIndex = icon.indexNum || String(idx + 1).padStart(2, '0');
            const isInspected = inspectedIconId === icon.id;
            return (
              <motion.div
                key={icon.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.24,
                  delay: Math.min(idx * 0.012, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onPointerMove={handleCardPointerMove}
                data-lighting={lightingMode}
                onClick={() => {
                  setInspectedIconId(icon.id);
                  setInspectorPlayTick((t) => t + 1);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setInspectedIconId(icon.id);
                  }
                }}
                className={`group optical-spotlight-card rounded-2xl border p-4 h-[196px] flex flex-col justify-between transition-colors duration-200 studio-card-surface cursor-pointer select-none ${
                  isInspected
                    ? 'bg-zinc-50 dark:bg-[#141419] border-zinc-900 dark:border-white/45'
                    : 'bg-white dark:bg-[#0D0D11] border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/25'
                }`}
              >
                {/* Top Header Row: Quiet Numeric Index + Inspect Trigger */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[11px] font-mono tabular-nums text-zinc-400 dark:text-zinc-600">
                    {displayIndex}
                  </span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
                    <Code2 className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Center Stage: Live Widget OR 24x24 Vector Icon */}
                <div className="relative z-10 flex-1 flex items-center justify-center my-1">
                  {displayMode === 'specimen' ? (
                    <LiveSpecimen
                      icon={icon}
                      ambientMotion={ambientMotion}
                      styleMode={styleMode}
                      strokeWidth={strokeWidth}
                    />
                  ) : (
                    <div className="text-zinc-900 dark:text-zinc-100">
                      <IconRenderer
                        icon={icon}
                        size={36}
                        strokeWidth={strokeWidth}
                        styleMode={styleMode}
                        showGrid={showGrid}
                        animateOnHover
                      />
                    </div>
                  )}
                </div>

                {/* Bottom Centered Label */}
                <div className="relative z-10 text-center">
                  <div className="text-xs font-medium tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                    {lang === 'zh' ? icon.nameZh : icon.name}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Motion Slide-Over Specimen & Penpot/SVG/TSX Inspector Drawer */}
      <AnimatePresence>
        {inspectedIcon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
            onClick={() => setInspectedIconId(null)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="w-full max-w-md h-full bg-white dark:bg-[#0B0B0E] border-l border-zinc-200 dark:border-white/10 p-6 overflow-y-auto space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                    {inspectedIcon.indexNum || 'AI'} · {inspectedIcon.id}
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mt-0.5">
                    {lang === 'zh' ? inspectedIcon.nameZh : inspectedIcon.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                    {lang === 'zh' ? inspectedIcon.descriptionZh : inspectedIcon.description}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {inspectedIcon.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCustomIcon(inspectedIcon.id);
                        setInspectedIconId(null);
                      }}
                      className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 cursor-pointer"
                      title={lang === 'zh' ? '删除自定义图标' : 'Delete icon'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectedIconId(null)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    aria-label="Close inspector"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Dual Stage: Live Widget + 24x24 Vector Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-zinc-50 dark:bg-[#121217] border border-zinc-200 dark:border-white/10 p-4 h-36 flex flex-col items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400">
                    {lang === 'zh' ? '交互控件态' : 'Live Specimen'}
                  </span>
                  <div className="flex-1 flex items-center justify-center">
                    <LiveSpecimen
                      icon={inspectedIcon}
                      ambientMotion
                      styleMode={styleMode}
                      strokeWidth={strokeWidth}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-50 dark:bg-[#121217] border border-zinc-200 dark:border-white/10 p-4 h-36 flex flex-col items-center justify-between">
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[10px] font-mono text-zinc-400">24×24 SVG</span>
                    <button
                      type="button"
                      onClick={() => setShowGrid((g) => !g)}
                      className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                      title="Toggle 24x24 grid"
                    >
                      <Grid className="w-3 h-3" />
                    </button>
                  </div>
                  <div
                    className="flex-1 flex items-center justify-center text-zinc-900 dark:text-white cursor-pointer"
                    onClick={() => setInspectorPlayTick((t) => t + 1)}
                  >
                    <IconRenderer
                      icon={inspectedIcon}
                      size={56}
                      strokeWidth={strokeWidth}
                      styleMode={styleMode}
                      showGrid={showGrid}
                      triggerKey={inspectorPlayTick}
                    />
                  </div>
                </div>
              </div>

              {/* Vector Parameters */}
              <div className="rounded-xl bg-zinc-50 dark:bg-[#121217] border border-zinc-200 dark:border-white/10 p-4 space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? 'SVG 导出样式' : 'SVG Style Preset'}</span>
                  </span>
                  <span className="font-mono tabular-nums text-zinc-500">
                    {strokeWidth.toFixed(2)}px
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-zinc-200/70 dark:bg-black/40">
                  {(['line', 'duotone', 'solid', 'moment'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setStyleMode(m)}
                      className={`py-1.5 text-[11px] font-medium rounded-md capitalize cursor-pointer ${
                        styleMode === m
                          ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                          : 'text-zinc-500'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <input
                  type="range"
                  min={1.25}
                  max={2.25}
                  step={0.25}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                  className="w-full accent-zinc-900 dark:accent-white cursor-pointer"
                />
              </div>

              {/* Motion Timing Rationale */}
              <div className="space-y-1.5 text-xs">
                <div className="font-medium text-zinc-900 dark:text-zinc-100">
                  {lang === 'zh' ? '动效曲线与触感规范' : 'Motion Curve & Physics Spec'}
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {lang === 'zh' ? inspectedIcon.motionSpecZh : inspectedIcon.motionSpec}
                </p>
              </div>

              {/* Code Preview & Copy (SVG / React TSX / Penpot DTCG) */}
              <div className="space-y-2.5 pt-2 border-t border-zinc-200 dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-white/[0.05] rounded-lg">
                    {(
                      [
                        { id: 'svg', label: 'SVG' },
                        { id: 'tsx', label: 'TSX' },
                        { id: 'tokens', label: 'DTCG' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCodeTab(t.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                          codeTab === t.id
                            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white'
                            : 'text-zinc-500'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          codeTab === 'svg'
                            ? svgCode
                            : codeTab === 'tsx'
                              ? tsxCode
                              : penpotTokenCode,
                          codeTab
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-white/15 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/5 cursor-pointer"
                    >
                      {copiedType === codeTab ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedType === codeTab ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSvg}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SVG</span>
                    </button>
                  </div>
                </div>

                <pre className="p-3.5 rounded-xl bg-zinc-950 border border-white/10 text-zinc-200 text-[11px] font-mono overflow-x-auto max-h-60 leading-relaxed">
                  <code>
                    {codeTab === 'svg'
                      ? svgCode
                      : codeTab === 'tsx'
                        ? tsxCode
                        : penpotTokenCode}
                  </code>
                </pre>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
