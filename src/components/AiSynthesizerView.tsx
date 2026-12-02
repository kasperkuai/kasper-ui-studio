import { useState } from 'react';
import { Loader2, Play, Plus, Sparkles } from 'lucide-react';
import { ICON_SERIES_META } from '../data/icons';
import type { IconSeriesId, IconStyleMode, LanguageMode, UIIconDefinition } from '../types/icon';
import { IconRenderer } from './IconRenderer';

interface AiSynthesizerViewProps {
  lang: LanguageMode;
  styleMode: IconStyleMode;
  strokeWidth: number;
  onAddIcon: (icon: UIIconDefinition) => void;
}

const PRESET_PROMPTS = [
  {
    zh: '磁吸对齐栅格吸附开关',
    en: 'Magnetic snap-to-grid toggle control',
    series: 'moments' as IconSeriesId,
  },
  {
    zh: '语音波形胶囊录制按钮',
    en: 'Voice waveform capsule recorder button',
    series: 'moments' as IconSeriesId,
  },
  {
    zh: '空间视口锚点图钉',
    en: '3D spatial viewport anchor pin',
    series: 'navigation' as IconSeriesId,
  },
  {
    zh: '设计令牌差异对比面板',
    en: 'Design token diff inspection panel',
    series: 'tokens' as IconSeriesId,
  },
];

export function AiSynthesizerView({
  lang,
  styleMode,
  strokeWidth,
  onAddIcon,
}: AiSynthesizerViewProps) {
  const [prompt, setPrompt] = useState('');
  const [series, setSeries] = useState<IconSeriesId>('moments');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedIcon, setGeneratedIcon] = useState<UIIconDefinition | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [playTick, setPlayTick] = useState(0);

  const handleSynthesize = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/icons/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), series }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to synthesize icon');
      }

      const newIcon: UIIconDefinition = {
        ...data.icon,
        sourceInspiration: 'hybrid',
      };
      setGeneratedIcon(newIcon);
      setPlayTick((t) => t + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToSeries = () => {
    if (!generatedIcon) return;
    onAddIcon(generatedIcon);
    setSavedNotice(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {lang === 'zh'
              ? 'AI 界面图标与微交互合成器'
              : 'AI UI/UX Icon & Moment Synthesizer'}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {lang === 'zh'
              ? '输入交互控件或界面语义描述，实时生成符合 24×24 光学网格、含双色垫层与阻尼动效规范的专属矢量图标。'
              : 'Describe any interface control or micro-interaction concept to generate a 24×24 grid-aligned SVG icon with duotone backing and motion specs.'}
          </p>
        </div>

        <form onSubmit={handleSynthesize} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              {lang === 'zh' ? '目标归属系列' : 'Target Series'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ICON_SERIES_META.filter((s) => s.id !== 'all').map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeries(s.id as IconSeriesId)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    series === s.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {lang === 'zh' ? s.labelZh : s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="icon-prompt"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2"
            >
              {lang === 'zh' ? '图标语义与交互动作描述' : 'Icon Concept & Interaction Description'}
            </label>
            <textarea
              id="icon-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                lang === 'zh'
                  ? '例如：一个带有触觉刻度指示器的悬浮旋钮，或者流式 AI 令牌对比卡片图标...'
                  : 'e.g., A tactile rotary dial with step detents, or a live streaming token diff indicator...'
              }
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'zh' ? '快速灵感预设' : 'Quick Concept Presets'}
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_PROMPTS.map((item) => (
                <button
                  key={item.en}
                  type="button"
                  onClick={() => {
                    setPrompt(lang === 'zh' ? item.zh : item.en);
                    setSeries(item.series);
                  }}
                  className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-blue-500 transition-colors cursor-pointer"
                >
                  {lang === 'zh' ? item.zh : item.en}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || prompt.trim().length < 2}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isLoading
                  ? lang === 'zh'
                    ? '正在合成矢量路径...'
                    : 'Synthesizing Vector Paths...'
                  : lang === 'zh'
                    ? '生成 24×24 图标'
                    : 'Generate 24×24 Icon'}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Output Stage */}
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {lang === 'zh' ? '实时网格检视台' : 'Live Vector Stage'}
          </h3>
          {generatedIcon && (
            <span className="text-xs font-mono text-zinc-500">
              {generatedIcon.paths.length} paths · 24×24
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="h-64 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span className="text-xs text-zinc-500">
              {lang === 'zh' ? '正在计算 SVG 几何坐标与微交互参数...' : 'Computing SVG paths & motion specs...'}
            </span>
          </div>
        ) : generatedIcon ? (
          <div className="space-y-5">
            <div className="py-8 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center">
              <div className="text-zinc-900 dark:text-zinc-100">
                <IconRenderer
                  icon={generatedIcon}
                  size={104}
                  strokeWidth={strokeWidth}
                  styleMode={styleMode}
                  showGrid
                  triggerKey={playTick}
                />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlayTick((t) => t + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 cursor-pointer"
                >
                  <Play className="w-3 h-3 text-blue-600" />
                  <span>{lang === 'zh' ? '播放动效' : 'Play Moment'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveToSeries}
                  disabled={savedNotice}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {savedNotice
                      ? lang === 'zh'
                        ? '已加入图标库与 GitHub 包'
                        : 'Added to Library & GitHub Kit'
                      : lang === 'zh'
                        ? '存入我的图标系列'
                        : 'Save to Icon Series'}
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {lang === 'zh' ? generatedIcon.nameZh : generatedIcon.name}
                </span>
                <span className="font-mono text-zinc-500">{generatedIcon.id}</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400">
                {lang === 'zh' ? generatedIcon.descriptionZh : generatedIcon.description}
              </p>
              <p className="text-zinc-500 dark:text-zinc-400 pt-1">
                {lang === 'zh' ? generatedIcon.motionSpecZh : generatedIcon.motionSpec}
              </p>
            </div>
          </div>
        ) : (
          <div className="h-64 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center text-center px-6 space-y-2">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {lang === 'zh' ? '等待生成新图标' : 'Ready to synthesize'}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
              {lang === 'zh'
                ? '生成的图标可直接存入个人图标库，并自动打包进 kasperkuai GitHub 仓库。'
                : 'Generated icons can be saved to your personal series and bundled automatically into your kasperkuai GitHub kit.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
