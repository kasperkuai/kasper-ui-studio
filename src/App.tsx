/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import { MotionConfig } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { AiSynthesizerView } from './components/AiSynthesizerView';
import { DesignSystemView } from './components/DesignSystemView';
import { GitHubKitView } from './components/GitHubKitView';
import { IconStudioView, type LightingMode } from './components/IconStudioView';
import { ParticleField, type ParticleMode } from './components/ParticleField';
import { buildRepoFiles } from './data/designSystem';
import { BUILTIN_ICONS } from './data/icons';
import type { IconStyleMode, LanguageMode, UIIconDefinition } from './types/icon';

type WorkspaceTab = 'studio' | 'ai' | 'system' | 'github';

const CUSTOM_ICONS_STORAGE_KEY = 'kasper_ui_custom_icons_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [lang, setLang] = useState<LanguageMode>('zh');
  const [darkMode, setDarkMode] = useState(true);

  const [styleMode, setStyleMode] = useState<IconStyleMode>('duotone');
  const [strokeWidth, setStrokeWidth] = useState<number>(1.75);
  const [lightingMode, setLightingMode] = useState<LightingMode>('studio');
  const [particleMode, setParticleMode] = useState<ParticleMode>('interactive');
  const [exportingTopZip, setExportingTopZip] = useState(false);

  const [customIcons, setCustomIcons] = useState<UIIconDefinition[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_ICONS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UIIconDefinition[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_ICONS_STORAGE_KEY, JSON.stringify(customIcons));
    } catch {
      // Ignore storage quota errors
    }
  }, [customIcons]);

  const allIcons = useMemo(() => {
    return [...customIcons, ...BUILTIN_ICONS];
  }, [customIcons]);

  const handleAddCustomIcon = (icon: UIIconDefinition) => {
    setCustomIcons((prev) => [icon, ...prev]);
  };

  const handleDeleteCustomIcon = (id: string) => {
    setCustomIcons((prev) => prev.filter((ic) => ic.id !== id));
  };

  const handleQuickExportZip = async () => {
    setExportingTopZip(true);
    try {
      const files = buildRepoFiles(
        {
          owner: 'kasperkuai',
          repoName: 'kasper-ui-studio',
          packageScope: '@kasperkuai/icons',
          license: 'MIT',
          stylePreset: `${styleMode} · ${strokeWidth}px`,
          focusNote:
            'Obsidian motion studio, optical rim lighting, interactive particles, Penpot DTCG tokens & Impeccable DESIGN.md.',
        },
        allIcons,
        strokeWidth,
        styleMode
      );
      const zip = new JSZip();
      const folder = zip.folder('kasper-ui-studio');
      if (folder) {
        try {
          const srcRes = await fetch('/api/studio/source-bundle');
          if (srcRes.ok) {
            const { files: studioFiles } = (await srcRes.json()) as {
              files: Array<{ path: string; content: string }>;
            };
            for (const sf of studioFiles) {
              folder.file(sf.path, sf.content);
            }
          }
        } catch {
          // Fallback to kit-only if source-bundle unavailable
        }
        for (const f of files) {
          if (f.path === 'package.json') {
            folder.file('kit/package.json', f.content);
          } else if (f.path === 'src/index.tsx') {
            folder.file('kit/icons.tsx', f.content);
          } else {
            folder.file(f.path, f.content);
          }
        }
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kasper-ui-studio.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExportingTopZip(false);
    }
  };

  const navItems: { id: WorkspaceTab; en: string; zh: string }[] = [
    { id: 'studio', en: '6×6 Studio', zh: '动效图鉴' },
    { id: 'ai', en: 'AI Studio', zh: 'AI 合成' },
    { id: 'system', en: 'Design System', zh: '设计规范' },
    { id: 'github', en: 'GitHub Kit', zh: 'GitHub 打包' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col bg-[#FAFAFB] dark:bg-[#070709] text-zinc-900 dark:text-zinc-100 transition-colors overflow-x-hidden">
        {/* Subtle Interactive Particle Field */}
        <ParticleField mode={particleMode} darkMode={darkMode} />

        {/* Top Bar Contract: Exactly 3 zones separated by gap-8 */}
        <header className="relative z-20 bg-white/90 dark:bg-[#09090C]/90 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-element brand wordmark */}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('studio');
              }}
              className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0"
            >
              KasperUI
            </a>

            {/* Zone 2: 4 concise single-line text nav links */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white'
                        : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {lang === 'zh' ? item.zh : item.en}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 primary action */}
            <button
              type="button"
              onClick={handleQuickExportZip}
              disabled={exportingTopZip}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {exportingTopZip
                ? lang === 'zh'
                  ? '打包中...'
                  : 'Exporting...'
                : lang === 'zh'
                  ? '导出 GitHub ZIP'
                  : 'Export ZIP'}
            </button>
          </div>
        </header>

        {/* Mobile Nav Strip */}
        <div className="relative z-20 md:hidden border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090C] px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {lang === 'zh' ? item.zh : item.en}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <main className="relative z-20 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Editorial Studio Header */}
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white text-balance">
                  UI/UX Studio
                </h1>
                <span className="text-sm text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {allIcons.length}{' '}
                  {lang === 'zh'
                    ? '个可交互微动效 · 光效与粒子画布'
                    : 'interactions · lighting & particles'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-500">
                <span>ui-moments</span>
                <span aria-hidden="true">·</span>
                <span>taste-skill</span>
                <span aria-hidden="true">·</span>
                <span>impeccable</span>
                <span aria-hidden="true">·</span>
                <span>penpot</span>
                <span aria-hidden="true">·</span>
                <span>motion</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-zinc-700 dark:text-zinc-300">
                  github.com/kasperkuai
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center p-1 bg-zinc-100 dark:bg-white/[0.06] rounded-lg">
                <button
                  type="button"
                  onClick={() => setLang('zh')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === 'zh'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === 'en'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-white dark:bg-[#0D0D11] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/[0.05] cursor-pointer"
                aria-label="Toggle color theme"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>
                  {darkMode
                    ? lang === 'zh'
                      ? '浅色'
                      : 'Light'
                    : lang === 'zh'
                      ? '深色'
                      : 'Dark'}
                </span>
              </button>
            </div>
          </section>

          {activeTab === 'studio' && (
            <IconStudioView
              icons={allIcons}
              lang={lang}
              styleMode={styleMode}
              setStyleMode={setStyleMode}
              strokeWidth={strokeWidth}
              setStrokeWidth={setStrokeWidth}
              lightingMode={lightingMode}
              setLightingMode={setLightingMode}
              particleMode={particleMode}
              setParticleMode={setParticleMode}
              onDeleteCustomIcon={handleDeleteCustomIcon}
              onGoToAiStudio={() => setActiveTab('ai')}
            />
          )}

          {activeTab === 'ai' && (
            <AiSynthesizerView
              lang={lang}
              styleMode={styleMode}
              strokeWidth={strokeWidth}
              onAddIcon={handleAddCustomIcon}
            />
          )}

          {activeTab === 'system' && (
            <DesignSystemView
              lang={lang}
              onGoToGitHubKit={() => setActiveTab('github')}
            />
          )}

          {activeTab === 'github' && (
            <GitHubKitView
              icons={allIcons}
              lang={lang}
              strokeWidth={strokeWidth}
              styleMode={styleMode}
            />
          )}
        </main>

        <footer className="relative z-20 border-t border-zinc-200 dark:border-white/[0.08] py-5 px-4 sm:px-6 text-xs text-zinc-500 dark:text-zinc-500">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <span>KasperUI Studio · MIT License</span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://github.com/Leonxlnx/taste-skill"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-200 underline-offset-4 hover:underline"
              >
                taste-skill
              </a>
              <a
                href="https://github.com/pbakaus/impeccable"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-200 underline-offset-4 hover:underline"
              >
                impeccable
              </a>
              <a
                href="https://github.com/penpot/penpot"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-200 underline-offset-4 hover:underline"
              >
                penpot
              </a>
              <a
                href="https://github.com/motiondivision/motion"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-200 underline-offset-4 hover:underline"
              >
                motion
              </a>
              <a
                href="https://github.com/kasperkuai"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-200 underline-offset-4 hover:underline"
              >
                github.com/kasperkuai
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
