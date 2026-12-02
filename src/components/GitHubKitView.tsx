import { useCallback, useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode,
  FolderOpen,
  GitBranch,
  Loader2,
  LogOut,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { buildRepoFiles } from '../data/designSystem';
import type { IconStyleMode, KitExportConfig, LanguageMode, UIIconDefinition } from '../types/icon';

interface GitHubKitViewProps {
  icons: UIIconDefinition[];
  lang: LanguageMode;
  strokeWidth: number;
  styleMode: IconStyleMode;
}

interface GitHubAuthStatus {
  configured: boolean;
  connected: boolean;
  callbackUrl: string;
  user: {
    login: string;
    name: string | null;
    avatar_url: string;
    html_url: string;
  } | null;
}

export function GitHubKitView({
  icons,
  lang,
  strokeWidth,
  styleMode,
}: GitHubKitViewProps) {
  const [bundleMode, setBundleMode] = useState<'studio' | 'kit'>('studio');
  const [isPrivate, setIsPrivate] = useState(false);

  const [config, setConfig] = useState<KitExportConfig>({
    owner: 'kasperkuai',
    repoName: 'kasper-ui-studio',
    packageScope: '@kasperkuai/icons',
    license: 'MIT',
    stylePreset: `${styleMode} · ${strokeWidth}px`,
    focusNote:
      'Obsidian UI/UX motion studio with optical rim lighting, interactive particles, Penpot DTCG tokens & Impeccable DESIGN.md.',
  });

  const [authStatus, setAuthStatus] = useState<GitHubAuthStatus | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    repoUrl: string;
    commitSha: string;
    fileCount: number;
  } | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  const [aiSummary, setAiSummary] = useState<{
    tagline?: string;
    manifestoMarkdown?: string;
    agentInstructionsMarkdown?: string;
  }>();
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('README.md');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/github/status');
      if (res.ok) {
        const data = (await res.json()) as GitHubAuthStatus;
        setAuthStatus(data);
        if (data.user?.login) {
          setConfig((prev) => ({ ...prev, owner: data.user!.login }));
        }
      }
    } catch {
      // Ignore network status error
    }
  }, []);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setAuthError(null);
        fetchAuthStatus();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        setAuthError(event.data?.error || 'GitHub authorization failed');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [fetchAuthStatus]);

  const handleModeSwitch = (mode: 'studio' | 'kit') => {
    setBundleMode(mode);
    setConfig((prev) => ({
      ...prev,
      repoName:
        mode === 'studio'
          ? prev.repoName === 'kasper-ui-kit'
            ? 'kasper-ui-studio'
            : prev.repoName
          : prev.repoName === 'kasper-ui-studio'
            ? 'kasper-ui-kit'
            : prev.repoName,
    }));
  };

  const repoFiles = useMemo(() => {
    return buildRepoFiles(
      { ...config, stylePreset: `${styleMode} · ${strokeWidth}px` },
      icons,
      strokeWidth,
      styleMode,
      aiSummary
    );
  }, [config, icons, strokeWidth, styleMode, aiSummary]);

  const activeFile = useMemo(() => {
    return repoFiles.find((f) => f.path === selectedFilePath) || repoFiles[0];
  }, [repoFiles, selectedFilePath]);

  const handleConnectGitHub = async () => {
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/github/url');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to construct GitHub OAuth URL');
      }
      const popup = window.open(
        data.url,
        'github_oauth_popup',
        'width=620,height=720'
      );
      if (!popup) {
        setAuthError(
          lang === 'zh'
            ? '弹窗被浏览器拦截，请允许本站弹出窗口后重试。'
            : 'Popup was blocked. Please allow popups for this site.'
        );
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'GitHub connect error');
    }
  };

  const handleDisconnectGitHub = async () => {
    await fetch('/api/auth/github/logout', { method: 'POST' });
    setPublishResult(null);
    fetchAuthStatus();
  };

  const handlePublishToGitHub = async () => {
    setIsPublishing(true);
    setPublishError(null);
    setPublishResult(null);
    try {
      const res = await fetch('/api/github/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoName: config.repoName,
          description: config.focusNote,
          isPrivate,
          bundleMode,
          kitFiles: repoFiles.map((f) => ({ path: f.path, content: f.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to publish to GitHub');
      }
      setPublishResult({
        repoUrl: data.repoUrl,
        commitSha: data.commitSha,
        fileCount: data.fileCount,
      });
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Publish failed');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleGenerateAiManifesto = async () => {
    setIsSummarizing(true);
    setSummaryError(null);
    try {
      const res = await fetch('/api/kit/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner: config.owner,
          repoName: config.repoName,
          stylePreset: `${styleMode} (${strokeWidth}px)`,
          iconCount: icons.length,
          focusNote: config.focusNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate custom README & SKILL.md');
      }
      setAiSummary(data);
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const rootName = config.repoName || 'kasper-ui-studio';
      const rootFolder = zip.folder(rootName);

      if (rootFolder) {
        if (bundleMode === 'studio') {
          const srcRes = await fetch('/api/studio/source-bundle');
          if (srcRes.ok) {
            const { files: studioFiles } = (await srcRes.json()) as {
              files: Array<{ path: string; content: string }>;
            };
            for (const sf of studioFiles) {
              rootFolder.file(sf.path, sf.content);
            }
          }
          for (const kf of repoFiles) {
            if (kf.path === 'package.json') {
              rootFolder.file('kit/package.json', kf.content);
            } else if (kf.path === 'src/index.tsx') {
              rootFolder.file('kit/icons.tsx', kf.content);
            } else {
              rootFolder.file(kf.path, kf.content);
            }
          }
        } else {
          for (const file of repoFiles) {
            rootFolder.file(file.path, file.content);
          }
        }
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${rootName}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyFile = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      setTimeout(() => setCopiedPath(null), 1600);
    } catch {
      // Clipboard not available
    }
  };

  const pushCommand = `unzip ${config.repoName}.zip -d ${config.repoName} && cd ${config.repoName} && bash scripts/push-to-kasperkuai.sh`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] gap-6 items-start">
      {/* Left Configuration & Direct GitHub Push Column */}
      <aside className="bg-white dark:bg-[#0D0D11] border border-zinc-200 dark:border-white/[0.08] studio-card-surface rounded-2xl p-5 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            {lang === 'zh' ? '发布到 GitHub 项目' : 'Publish as GitHub Project'}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {lang === 'zh'
              ? '通过 GitHub OAuth 一键创建并推送仓库，或直接下载完整项目源码压缩包。'
              : 'Connect via GitHub OAuth to create & push directly, or download the complete repository archive.'}
          </p>
        </div>

        {/* Bundle Scope Selector */}
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {lang === 'zh' ? '仓库包含内容' : 'Project Bundle Scope'}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-white/[0.05]">
            <button
              type="button"
              onClick={() => handleModeSwitch('studio')}
              className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                bundleMode === 'studio'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {lang === 'zh' ? '完整 Studio + 套件' : 'Full Studio + Kit'}
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('kit')}
              className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                bundleMode === 'kit'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {lang === 'zh' ? '仅图标与 Skill 套件' : 'Icon & Skill Kit'}
            </button>
          </div>
        </div>

        {/* Repository Form */}
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {lang === 'zh' ? 'GitHub 账号' : 'GitHub Owner'}
              </label>
              <input
                type="text"
                value={config.owner}
                onChange={(e) =>
                  setConfig({ ...config, owner: e.target.value.trim() || 'kasperkuai' })
                }
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {lang === 'zh' ? '仓库名称' : 'Repository Name'}
              </label>
              <input
                type="text"
                value={config.repoName}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    repoName: e.target.value.replace(/[^a-zA-Z0-9._-]/g, '-'),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {lang === 'zh' ? 'NPM 包名' : 'Package Scope'}
              </label>
              <input
                type="text"
                value={config.packageScope}
                onChange={(e) => setConfig({ ...config, packageScope: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {lang === 'zh' ? '可见性' : 'Visibility'}
              </label>
              <select
                value={isPrivate ? 'private' : 'public'}
                onChange={(e) => setIsPrivate(e.target.value === 'private')}
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 font-mono"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              {lang === 'zh' ? '项目简介' : 'Repository Description'}
            </label>
            <textarea
              rows={2}
              value={config.focusNote}
              onChange={(e) => setConfig({ ...config, focusNote: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Direct GitHub OAuth Publish Panel */}
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 space-y-3">
          {authStatus?.connected && authStatus.user ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={authStatus.user.avatar_url}
                    alt={authStatus.user.login}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full border border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-zinc-900 dark:text-white truncate">
                      {authStatus.user.login}
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate">
                      {lang === 'zh' ? 'GitHub 已授权' : 'GitHub Connected'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDisconnectGitHub}
                  className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  title={lang === 'zh' ? '断开连接' : 'Disconnect'}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePublishToGitHub}
                disabled={isPublishing}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isPublishing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
                <span>
                  {isPublishing
                    ? lang === 'zh'
                      ? '正在推送至 GitHub...'
                      : 'Publishing to GitHub...'
                    : lang === 'zh'
                      ? `一键创建并推送 ${authStatus.user.login}/${config.repoName}`
                      : `Push to ${authStatus.user.login}/${config.repoName}`}
                </span>
              </button>
            </>
          ) : authStatus?.configured ? (
            <button
              type="button"
              onClick={handleConnectGitHub}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
            >
              <GitBranch className="w-4 h-4" />
              <span>
                {lang === 'zh' ? '连接 GitHub 账号并一键发布' : 'Connect GitHub to Publish'}
              </span>
            </button>
          ) : (
            <div className="space-y-2 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              <div className="font-medium text-zinc-800 dark:text-zinc-200">
                {lang === 'zh'
                  ? '直接推送需先配置 GitHub OAuth'
                  : 'GitHub OAuth Setup Required for Direct Push'}
              </div>
              <p>
                {lang === 'zh'
                  ? '请在 GitHub Developer Settings 创建 OAuth App，并在 AI Studio Secrets 设置 GITHUB_CLIENT_ID 与 GITHUB_CLIENT_SECRET。'
                  : 'Create a GitHub OAuth App and set GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET in AI Studio Secrets.'}
              </p>
              {authStatus?.callbackUrl && (
                <div className="flex items-center justify-between gap-2 p-2 rounded bg-zinc-200/70 dark:bg-zinc-900 font-mono text-[10px]">
                  <span className="truncate">{authStatus.callbackUrl}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(authStatus.callbackUrl);
                      setCopiedPath('__cb');
                      setTimeout(() => setCopiedPath(null), 1500);
                    }}
                    className="text-zinc-900 dark:text-white shrink-0 cursor-pointer"
                  >
                    {copiedPath === '__cb' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          )}

          {authError && (
            <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-400">
              {authError}
            </div>
          )}

          {publishError && (
            <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-400">
              {publishError}
            </div>
          )}

          {publishResult && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-1.5">
              <div className="font-medium text-emerald-400">
                {lang === 'zh'
                  ? `已成功发布 ${publishResult.fileCount} 个文件到 GitHub！`
                  : `Published ${publishResult.fileCount} files to GitHub!`}
              </div>
              <a
                href={publishResult.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-white underline"
              >
                <span>{publishResult.repoUrl}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>

        {summaryError && (
          <div className="p-2.5 rounded-lg border border-rose-500/25 bg-rose-500/10 text-xs text-rose-400">
            {summaryError}
          </div>
        )}

        {/* AI Tailor + Local ZIP Download Fallback */}
        <div className="space-y-2.5 pt-2 border-t border-zinc-200 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={handleGenerateAiManifesto}
            disabled={isSummarizing}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/[0.04] text-zinc-900 dark:text-zinc-100 hover:border-zinc-400 dark:hover:border-white/30 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isSummarizing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {isSummarizing
                ? lang === 'zh'
                  ? '正在生成...'
                  : 'Summarizing...'
                : lang === 'zh'
                  ? 'AI 定制 README 与 SKILL.md'
                  : 'AI Tailor README & SKILL.md'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/20 bg-white dark:bg-white/[0.07] text-zinc-900 dark:text-white hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {isZipping
                ? lang === 'zh'
                  ? '正在打包源码...'
                  : 'Archiving...'
                : lang === 'zh'
                  ? `下载完整项目包 ${config.repoName}.zip`
                  : `Download ${config.repoName}.zip`}
            </span>
          </button>
        </div>

        {/* CLI Push Script */}
        <div className="pt-2 border-t border-zinc-200 dark:border-white/[0.08] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>{lang === 'zh' ? '或本地命令行一键推送' : 'Or Push via Local CLI'}</span>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(pushCommand);
                setCopiedPath('__cmd');
                setTimeout(() => setCopiedPath(null), 1600);
              }}
              className="text-zinc-900 dark:text-zinc-200 hover:underline cursor-pointer"
            >
              {copiedPath === '__cmd'
                ? lang === 'zh'
                  ? '已复制'
                  : 'Copied'
                : lang === 'zh'
                  ? '复制命令'
                  : 'Copy'}
            </button>
          </div>
          <pre className="p-2.5 rounded-lg bg-zinc-950 border border-white/10 text-zinc-300 text-[10px] font-mono overflow-x-auto">
            <code>{pushCommand}</code>
          </pre>
        </div>
      </aside>

      {/* Right File Explorer + Code Preview */}
      <section className="bg-white dark:bg-[#0D0D11] border border-zinc-200 dark:border-white/[0.08] studio-card-surface rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] min-h-[600px]">
        <div className="border-b md:border-b-0 md:border-r border-zinc-200 dark:border-white/[0.08] p-3 space-y-1 max-h-[640px] overflow-y-auto">
          <div className="flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-zinc-900 dark:text-white">
            <span className="inline-flex items-center gap-1.5 truncate">
              <FolderOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {config.owner}/{config.repoName}
              </span>
            </span>
            <span className="font-mono tabular-nums text-zinc-400">{repoFiles.length}</span>
          </div>
          {repoFiles.map((file) => {
            const active = activeFile?.path === file.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFilePath(file.path)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-mono text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05]'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 shrink-0 opacity-70" />
                <span className="truncate">{file.path}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-black/40">
            <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate">
              {activeFile?.path}
            </span>
            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-zinc-200 dark:border-white/15 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
            >
              {copiedPath === activeFile?.path ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>
                {copiedPath === activeFile?.path
                  ? lang === 'zh'
                    ? '已复制'
                    : 'Copied'
                  : lang === 'zh'
                    ? '复制文件'
                    : 'Copy File'}
              </span>
            </button>
          </div>
          <pre className="flex-1 p-4 bg-zinc-950 text-zinc-200 text-xs font-mono overflow-auto max-h-[590px] leading-relaxed">
            <code>{activeFile?.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
