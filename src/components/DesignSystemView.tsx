import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { DESIGN_PRIORITY_RULES } from '../data/designSystem';
import type { LanguageMode } from '../types/icon';

interface DesignSystemViewProps {
  lang: LanguageMode;
  onGoToGitHubKit: () => void;
}

export function DesignSystemView({ lang, onGoToGitHubKit }: DesignSystemViewProps) {
  // Interactive Moment 1: Ink Switch
  const [inkOn, setInkOn] = useState(true);

  // Interactive Moment 2: Detent Dial (0..7 steps -> 45deg increments)
  const [dialStep, setDialStep] = useState(2);

  // Interactive Moment 3: Hold to Confirm
  const [holdProgress, setHoldProgress] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  // Interactive Moment 4: Odometer Stepper
  const [counter, setCounter] = useState(24);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    };
  }, []);

  const startHold = () => {
    if (confirmed) return;
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    const start = performance.now();
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / 700) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
        setConfirmed(true);
      }
    }, 16);
  };

  const cancelHold = () => {
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    if (!confirmed) setHoldProgress(0);
  };

  return (
    <div className="space-y-8">
      {/* Synthesis Overview */}
      <section className="bg-white dark:bg-[#0D0D11] border border-zinc-200 dark:border-white/[0.08] studio-card-surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
            ui-moments · ui-ux-pro-max · taste-skill · impeccable · penpot · motion
          </p>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white text-balance">
            {lang === 'zh'
              ? 'KasperUI 个人设计系统、光效与动效架构'
              : 'KasperUI Design System, Optical Lighting & Motion Architecture'}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {lang === 'zh'
              ? '综合六大开源项目的核心精华：ui-moments 的物理微交互、ui-ux-pro-max 的结构化设计智能、taste-skill 的艺术指导与光学打磨、impeccable 的 DESIGN.md 与反平庸规范、penpot 的 W3C DTCG 令牌与原生网格，以及 motion 的弹簧物理与共享 layoutId 过渡。'
              : 'Synthesizing six open-source pillars: ui-moments tactile controls, ui-ux-pro-max structured CSV catalogs, taste-skill optical art direction, impeccable DESIGN.md anti-slop discipline, penpot W3C DTCG tokens, and motion spring/layoutId physics.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToGitHubKit}
          className="px-5 py-2.5 text-sm font-medium rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'zh' ? '生成 GitHub 仓库包' : 'Build GitHub Kit'}
        </button>
      </section>

      {/* Live UI Moments Interactive Lab */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {lang === 'zh'
              ? '01. 微交互物理实验室（Live Moments）'
              : '01. Live Micro-Interaction Physics Lab'}
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            150–220ms · cubic-bezier(0.16, 1, 0.3, 1)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Ink Switch */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'zh' ? 'Ink Switch · 墨滴开关' : 'Ink Switch'}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {lang === 'zh' ? '点击感受墨滴扩散与阻尼位移' : 'Click to test spring displacement'}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                role="switch"
                aria-checked={inkOn}
                onClick={() => setInkOn((v) => !v)}
                className={`relative w-14 h-8 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  inkOn ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    inkOn ? 'translate-x-6 scale-100' : 'translate-x-0 scale-95'
                  }`}
                />
              </button>
              <span className="text-xs font-mono tabular-nums text-zinc-500">
                {inkOn ? 'ACTIVE' : 'IDLE'}
              </span>
            </div>
          </div>

          {/* 2. Detent Dial */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'zh' ? 'Detent Dial · 棘轮旋钮' : 'Detent Dial'}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {lang === 'zh' ? '每次点击步进 45° 机械卡点' : '45deg stepped mechanical detent'}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDialStep((s) => (s + 1) % 8)}
                className="relative w-12 h-12 rounded-full border-2 border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center hover:border-blue-600 transition-colors cursor-pointer"
                aria-label="Rotate Detent Dial"
              >
                <span
                  className="w-full h-full flex items-start justify-center pt-1.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transform: `rotate(${dialStep * 45}deg)` }}
                >
                  <span className="w-1.5 h-3 rounded-full bg-blue-600" />
                </span>
              </button>
              <span className="text-xs font-mono tabular-nums text-zinc-500">
                {dialStep * 45}° · #{dialStep + 1}/8
              </span>
            </div>
          </div>

          {/* 3. Hold to Confirm */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'zh' ? 'Hold to Confirm · 长按确认' : 'Hold to Confirm'}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {lang === 'zh' ? '按住 0.7 秒防误触安全蓄力' : 'Press and hold 700ms to trigger'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onMouseDown={startHold}
                onMouseUp={cancelHold}
                onMouseLeave={cancelHold}
                onTouchStart={startHold}
                onTouchEnd={cancelHold}
                className="relative flex-1 overflow-hidden px-3 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-zinc-100 cursor-pointer select-none"
              >
                <span
                  className="absolute inset-y-0 left-0 bg-blue-600/15 dark:bg-blue-500/25 transition-[width] duration-75"
                  style={{ width: `${confirmed ? 100 : holdProgress}%` }}
                />
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {confirmed ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{lang === 'zh' ? '已安全确认' : 'Confirmed'}</span>
                    </>
                  ) : (
                    <span>{lang === 'zh' ? '按住确认' : 'Hold Action'}</span>
                  )}
                </span>
              </button>
              {confirmed && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(false);
                    setHoldProgress(0);
                  }}
                  className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                  aria-label="Reset hold button"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 4. Odometer Stepper */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-5">
            <div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'zh' ? 'Odometer Stepper · 步进器' : 'Odometer Stepper'}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {lang === 'zh' ? '等宽数字防抖动步进控制' : 'Tabular-nums stepped counter'}
              </p>
            </div>
            <div className="flex items-center justify-between border border-zinc-200 dark:border-zinc-800 rounded-lg p-1 bg-zinc-50 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setCounter((c) => Math.max(12, c - 4))}
                className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                aria-label="Decrement"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span
                key={counter}
                className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 moment-active-roll"
              >
                {counter}px
              </span>
              <button
                type="button"
                onClick={() => setCounter((c) => Math.min(64, c + 4))}
                className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                aria-label="Increment"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Priority Rules Matrix (from ui-ux-pro-max-skill) */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {lang === 'zh'
            ? '02. 六维设计智能优先级规则（写入 SKILL.md）'
            : '02. Six-Tier Design Intelligence Rules (Included in SKILL.md)'}
        </h3>
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-4 font-medium w-16">#</th>
                  <th className="py-3 px-4 font-medium w-56">
                    {lang === 'zh' ? '规则维度' : 'Dimension'}
                  </th>
                  <th className="py-3 px-4 font-medium">
                    {lang === 'zh' ? '执行标准与约束' : 'Specification'}
                  </th>
                  <th className="py-3 px-4 font-medium w-40">
                    {lang === 'zh' ? '灵感来源' : 'Origin'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                {DESIGN_PRIORITY_RULES.map((rule) => (
                  <tr
                    key={rule.priority}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono tabular-nums text-zinc-400">
                      0{rule.priority}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-zinc-900 dark:text-zinc-100">
                      {lang === 'zh' ? rule.categoryZh : rule.category}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed">
                      {lang === 'zh' ? rule.ruleZh : rule.rule}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {rule.origin}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Color & Typography System */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {lang === 'zh' ? '03. 60-30-10 色彩令牌分配' : '03. 60-30-10 Color Token Allocation'}
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded border border-zinc-200 bg-[#FAFAFB]" />
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {lang === 'zh' ? '60% 主画布背景' : '60% Neutral Canvas'}
                </span>
              </div>
              <span className="font-mono text-zinc-500">#FAFAFB / #09090B</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded border border-zinc-300 bg-white" />
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {lang === 'zh' ? '30% 结构表面与发丝线框' : '30% Structural Surfaces'}
                </span>
              </div>
              <span className="font-mono text-zinc-500">#FFFFFF · #E4E4E7</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded bg-[#2563EB]" />
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {lang === 'zh' ? '10% 高意图主强调色' : '10% High-Intent Cobalt Accent'}
                </span>
              </div>
              <span className="font-mono text-zinc-500">#2563EB / #3B82F6</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {lang === 'zh' ? '04. 2+1 字体搭配与数字规范' : '04. 2+1 Font Pairing & Tabular Scale'}
          </h3>
          <div className="space-y-3">
            <div className="flex items-baseline justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <span className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                Plus Jakarta Sans
              </span>
              <span className="text-xs text-zinc-500">
                {lang === 'zh' ? '展示标题 / 导航' : 'Display / Headings'}
              </span>
            </div>
            <div className="flex items-baseline justify-between py-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                DM Sans — 15px · 1.6 line-height
              </span>
              <span className="text-xs text-zinc-500">
                {lang === 'zh' ? '正文阅读' : 'Body Prose'}
              </span>
            </div>
            <div className="flex items-baseline justify-between py-1.5">
              <span className="font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
                JetBrains Mono · 0123456789
              </span>
              <span className="text-xs text-zinc-500">
                {lang === 'zh' ? '代码与等宽指标' : 'Code & Tabular Metrics'}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
