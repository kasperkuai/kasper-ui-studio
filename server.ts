import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SESSION_COOKIE_NAME = 'kui_gh_session';

interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
}

interface GitHubSession {
  accessToken: string;
  user: GitHubUser;
  createdAt: number;
}

// In-memory session and CSRF state stores
const githubSessions = new Map<string, GitHubSession>();
const pendingOAuthStates = new Map<string, number>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeSvgPathData(raw: string): string {
  const cleaned = raw.trim().replace(/[^MLHVCSQTAZmlhvcsqtaz0-9.,+\-\s]/g, '');
  return cleaned.slice(0, 1200);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) out[key] = val;
  }
  return out;
}

function getAppBaseUrl(): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  return `http://localhost:${PORT}`;
}

function getRedirectUri(): string {
  return `${getAppBaseUrl()}/auth/callback`;
}

function getSessionFromReq(req: Request): GitHubSession | null {
  const cookies = parseCookies(req.headers.cookie);
  const sid = cookies[SESSION_COOKIE_NAME];
  if (!sid) return null;
  return githubSessions.get(sid) || null;
}

async function githubFetch<T>(
  endpoint: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<{ status: number; data: T }> {
  const url = endpoint.startsWith('https://')
    ? endpoint
    : `https://api.github.com${endpoint}`;

  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${accessToken}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'kasper-ui-studio',
      ...(init.headers || {}),
    },
  });

  const text = await res.text();
  const data = (text ? JSON.parse(text) : {}) as T;
  return { status: res.status, data };
}

async function collectStudioSourceFiles(): Promise<Array<{ path: string; content: string }>> {
  const rootFiles = [
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    'index.html',
    'server.ts',
    'metadata.json',
    '.env.example',
    '.gitignore',
  ];

  const collected: Array<{ path: string; content: string }> = [];

  for (const rel of rootFiles) {
    const abs = path.resolve(__dirname, rel);
    try {
      const content = await fs.readFile(abs, 'utf8');
      collected.push({ path: rel, content });
    } catch {
      // Skip optional files that don't exist
    }
  }

  async function walkSrc(dirAbs: string, prefixRel: string) {
    const entries = await fs.readdir(dirAbs, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') {
        continue;
      }
      const nextAbs = path.join(dirAbs, entry.name);
      const nextRel = `${prefixRel}/${entry.name}`;
      if (entry.isDirectory()) {
        await walkSrc(nextAbs, nextRel);
      } else if (/\.(ts|tsx|css|json|md|svg)$/i.test(entry.name)) {
        const content = await fs.readFile(nextAbs, 'utf8');
        collected.push({ path: nextRel, content });
      }
    }
  }

  const srcDir = path.resolve(__dirname, 'src');
  try {
    await walkSrc(srcDir, 'src');
  } catch {
    // src directory missing
  }

  return collected;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // =========================================================================
  // GitHub OAuth Routes
  // =========================================================================
  app.get('/api/auth/github/status', (req: Request, res: Response) => {
    const configured = Boolean(
      process.env.GITHUB_CLIENT_ID?.trim() && process.env.GITHUB_CLIENT_SECRET?.trim()
    );
    const session = getSessionFromReq(req);
    res.json({
      configured,
      connected: Boolean(session),
      callbackUrl: getRedirectUri(),
      user: session
        ? {
            login: session.user.login,
            name: session.user.name,
            avatar_url: session.user.avatar_url,
            html_url: session.user.html_url,
          }
        : null,
    });
  });

  app.get('/api/auth/github/url', (_req: Request, res: Response) => {
    const clientId = process.env.GITHUB_CLIENT_ID?.trim();
    if (!clientId) {
      res.status(400).json({
        error: 'GITHUB_CLIENT_ID is not configured in AI Studio Secrets.',
        callbackUrl: getRedirectUri(),
      });
      return;
    }

    const state = crypto.randomBytes(16).toString('hex');
    pendingOAuthStates.set(state, Date.now());
    // Prune states older than 15 minutes
    const cutoff = Date.now() - 15 * 60 * 1000;
    for (const [k, ts] of pendingOAuthStates.entries()) {
      if (ts < cutoff) pendingOAuthStates.delete(k);
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: getRedirectUri(),
      scope: 'repo read:user',
      state,
    });

    res.json({
      url: `https://github.com/login/oauth/authorize?${params.toString()}`,
    });
  });

  const handleGitHubCallback = async (req: Request, res: Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const oauthError = typeof req.query.error === 'string' ? req.query.error : '';

    if (oauthError) {
      res.status(400).send(`
        <html><body style="font-family:sans-serif;background:#09090b;color:#fafafa;padding:24px;">
          <p>GitHub authorization cancelled or failed: ${oauthError.replace(/[<>&]/g, '')}</p>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', error: 'Authorization denied' }, '*');
              window.close();
            }
          </script>
        </body></html>
      `);
      return;
    }

    if (!code || !state || !pendingOAuthStates.has(state)) {
      res.status(400).send(`
        <html><body style="font-family:sans-serif;background:#09090b;color:#fafafa;padding:24px;">
          <p>Invalid or expired OAuth state. Please close this window and retry.</p>
        </body></html>
      `);
      return;
    }

    pendingOAuthStates.delete(state);

    const clientId = process.env.GITHUB_CLIENT_ID?.trim();
    const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
    if (!clientId || !clientSecret) {
      res.status(500).send('GitHub OAuth credentials are missing on the server.');
      return;
    }

    try {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: getRedirectUri(),
        }),
      });

      const tokenJson = (await tokenRes.json()) as {
        access_token?: string;
        error?: string;
        error_description?: string;
      };

      if (!tokenJson.access_token) {
        res.status(400).send(
          `GitHub token exchange failed: ${tokenJson.error_description || tokenJson.error || 'Unknown error'}`
        );
        return;
      }

      const { status, data: ghUser } = await githubFetch<GitHubUser>(
        '/user',
        tokenJson.access_token
      );

      if (status >= 400 || !ghUser.login) {
        res.status(400).send('Failed to verify authenticated GitHub user.');
        return;
      }

      const sessionId = crypto.randomUUID();
      githubSessions.set(sessionId, {
        accessToken: tokenJson.access_token,
        user: ghUser,
        createdAt: Date.now(),
      });

      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 24 * 60 * 60 * 1000,
      });

      res.send(`
        <html>
          <body style="font-family:system-ui,sans-serif;background:#09090b;color:#fafafa;padding:32px;text-align:center;">
            <p>Connected to GitHub as <strong>${ghUser.login.replace(/[<>&]/g, '')}</strong>.</p>
            <p style="color:#a1a1aa;font-size:13px;">This window will close automatically.</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', login: ${JSON.stringify(ghUser.login)} }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
          </body>
        </html>
      `);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'OAuth callback error';
      res.status(500).send(`GitHub OAuth error: ${msg.replace(/[<>&]/g, '')}`);
    }
  };

  app.get(['/auth/callback', '/auth/callback/'], handleGitHubCallback);

  app.post('/api/auth/github/logout', (req: Request, res: Response) => {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    if (sid) githubSessions.delete(sid);
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
    });
    res.json({ ok: true });
  });

  // =========================================================================
  // Studio Source Bundle Endpoint (for full project ZIP & GitHub publish)
  // =========================================================================
  app.get('/api/studio/source-bundle', async (_req: Request, res: Response) => {
    try {
      const files = await collectStudioSourceFiles();
      res.json({ files });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to read studio files';
      res.status(500).json({ error: msg });
    }
  });

  // =========================================================================
  // Direct GitHub Repository Publish Endpoint
  // =========================================================================
  app.post('/api/github/publish', async (req: Request, res: Response) => {
    const session = getSessionFromReq(req);
    if (!session) {
      res.status(401).json({ error: 'Not authenticated with GitHub. Please connect first.' });
      return;
    }

    const { repoName, description, isPrivate, bundleMode, kitFiles } = req.body as {
      repoName?: string;
      description?: string;
      isPrivate?: boolean;
      bundleMode?: 'kit' | 'studio';
      kitFiles?: Array<{ path: string; content: string }>;
    };

    const safeRepo = (repoName || 'kasper-ui-studio')
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!safeRepo || safeRepo.length > 100) {
      res.status(400).json({ error: 'Invalid repository name.' });
      return;
    }

    if (!Array.isArray(kitFiles) || kitFiles.length === 0) {
      res.status(400).json({ error: 'No files provided to publish.' });
      return;
    }

    const token = session.accessToken;
    const owner = session.user.login;

    try {
      // 1. Merge kit files (+ full studio app source if bundleMode === 'studio')
      const fileMap = new Map<string, string>();
      if (bundleMode === 'studio') {
        const sourceFiles = await collectStudioSourceFiles();
        for (const f of sourceFiles) {
          fileMap.set(f.path, f.content);
        }
        // Put kit assets cleanly under kit/ or root docs while keeping studio README/package.json intact
        for (const kf of kitFiles) {
          const cleanPath = kf.path.replace(/^\/+/, '');
          if (cleanPath.includes('..')) continue;
          if (cleanPath === 'package.json') {
            fileMap.set('kit/package.json', kf.content);
          } else if (cleanPath === 'src/index.tsx') {
            fileMap.set('kit/icons.tsx', kf.content);
          } else {
            fileMap.set(cleanPath, kf.content);
          }
        }
      } else {
        for (const kf of kitFiles) {
          const cleanPath = kf.path.replace(/^\/+/, '');
          if (!cleanPath || cleanPath.includes('..')) continue;
          fileMap.set(cleanPath, kf.content);
        }
      }

      // 2. Ensure repository exists under authenticated GitHub user
      const checkRepo = await githubFetch<{ default_branch?: string; html_url?: string }>(
        `/repos/${owner}/${safeRepo}`,
        token
      );

      let defaultBranch = checkRepo.data.default_branch || 'main';
      let repoHtmlUrl = checkRepo.data.html_url || `https://github.com/${owner}/${safeRepo}`;

      if (checkRepo.status === 404) {
        const created = await githubFetch<{
          default_branch?: string;
          html_url?: string;
          message?: string;
        }>('/user/repos', token, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: safeRepo,
            description:
              description ||
              'KasperUI Studio — Interactive UI/UX Motion Specimens, Icons, Optical Tokens & AI Skill',
            private: Boolean(isPrivate),
            auto_init: true,
          }),
        });

        if (created.status >= 400) {
          res.status(created.status).json({
            error: created.data.message || 'Failed to create repository on GitHub.',
          });
          return;
        }

        defaultBranch = created.data.default_branch || 'main';
        repoHtmlUrl = created.data.html_url || repoHtmlUrl;
        // Brief pause for GitHub initial commit propagation
        await new Promise((r) => setTimeout(r, 1200));
      } else if (checkRepo.status >= 400) {
        res.status(checkRepo.status).json({
          error: 'Failed to inspect target GitHub repository.',
        });
        return;
      }

      // 3. Get current branch HEAD commit & tree
      const refRes = await githubFetch<{ object?: { sha: string }; message?: string }>(
        `/repos/${owner}/${safeRepo}/git/ref/heads/${defaultBranch}`,
        token
      );

      if (refRes.status >= 400 || !refRes.data.object?.sha) {
        res.status(502).json({
          error:
            refRes.data.message ||
            'Could not read repository branch HEAD. Ensure repository is initialized.',
        });
        return;
      }

      const parentCommitSha = refRes.data.object.sha;
      const commitRes = await githubFetch<{ tree?: { sha: string } }>(
        `/repos/${owner}/${safeRepo}/git/commits/${parentCommitSha}`,
        token
      );
      const baseTreeSha = commitRes.data.tree?.sha;

      // 4. Create Git blobs in parallel batches of 8
      const entries = Array.from(fileMap.entries());
      const treeItems: Array<{ path: string; mode: string; type: string; sha: string }> = [];

      for (let i = 0; i < entries.length; i += 8) {
        const batch = entries.slice(i, i + 8);
        const results = await Promise.all(
          batch.map(async ([filePath, content]) => {
            const blobRes = await githubFetch<{ sha?: string; message?: string }>(
              `/repos/${owner}/${safeRepo}/git/blobs`,
              token,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  content,
                  encoding: 'utf-8',
                }),
              }
            );
            if (blobRes.status >= 400 || !blobRes.data.sha) {
              throw new Error(blobRes.data.message || `Failed to create blob for ${filePath}`);
            }
            return {
              path: filePath,
              mode: filePath.endsWith('.sh') ? '100755' : '100644',
              type: 'blob',
              sha: blobRes.data.sha,
            };
          })
        );
        treeItems.push(...results);
      }

      // 5. Create new tree & commit & fast-forward branch ref
      const newTree = await githubFetch<{ sha?: string; message?: string }>(
        `/repos/${owner}/${safeRepo}/git/trees`,
        token,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base_tree: baseTreeSha,
            tree: treeItems,
          }),
        }
      );

      if (newTree.status >= 400 || !newTree.data.sha) {
        res.status(502).json({ error: newTree.data.message || 'Failed to create Git tree.' });
        return;
      }

      const newCommit = await githubFetch<{ sha?: string; message?: string }>(
        `/repos/${owner}/${safeRepo}/git/commits`,
        token,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `feat: publish ${safeRepo} (${bundleMode === 'studio' ? 'Full UI/UX Studio + Kit' : 'Icon Kit'})`,
            tree: newTree.data.sha,
            parents: [parentCommitSha],
          }),
        }
      );

      if (newCommit.status >= 400 || !newCommit.data.sha) {
        res.status(502).json({ error: newCommit.data.message || 'Failed to create Git commit.' });
        return;
      }

      const updateRef = await githubFetch<{ message?: string }>(
        `/repos/${owner}/${safeRepo}/git/refs/heads/${defaultBranch}`,
        token,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sha: newCommit.data.sha }),
        }
      );

      if (updateRef.status >= 400) {
        res.status(502).json({ error: updateRef.data.message || 'Failed to update branch ref.' });
        return;
      }

      res.json({
        ok: true,
        repoUrl: repoHtmlUrl,
        commitSha: newCommit.data.sha,
        fileCount: treeItems.length,
        branch: defaultBranch,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub publish failed';
      console.error('GitHub publish error:', err);
      res.status(500).json({ error: msg });
    }
  });

  // =========================================================================
  // Gemini AI Icon & Kit Synthesis Routes
  // =========================================================================
  app.post('/api/icons/synthesize', async (req: Request, res: Response) => {
    try {
      const { prompt, series } = req.body as { prompt?: string; series?: string };
      if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 2) {
        res.status(400).json({ error: 'Please provide an icon description.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Design a crisp, minimal 24x24 UI/UX interface vector icon for: "${prompt.trim()}". Target series: "${series || 'moments'}".
Rules for SVG path geometry:
- Strictly design within a 24x24 viewBox (2px optical safe padding: coordinates mostly between 3 and 21).
- Use 2 to 5 clean geometric SVG path "d" strings for stroke outlines (no fill-only blobs in paths; paths are rendered with fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round").
- Optionally include 1 to 2 closed SVG path "d" strings in duotoneFills for subtle 18% opacity duotone backing shapes.
- Avoid overly complex curves; prefer Swiss geometric clarity inspired by UI Moments micro-interactions and UI/UX Pro Max precision.
- Provide concise English and Chinese labels, short UI/UX interaction descriptions, and select the best micro-interaction animation type from: pop, tick, bow, slide, roll, wave, draw.`,
        config: {
          systemInstruction:
            'You are a senior iconographer and interaction designer synthesizing crisp 24x24 UI/UX SVG icons with tactile micro-interaction specifications.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: 'kebab-case identifier like detent-dial' },
              name: { type: Type.STRING, description: 'Short 2-3 word English icon title' },
              nameZh: { type: Type.STRING, description: 'Short Chinese icon title (2-6 chars)' },
              description: { type: Type.STRING, description: 'Concise English UI/UX usage note' },
              descriptionZh: { type: Type.STRING, description: 'Concise Chinese UI/UX usage note' },
              paths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 5 clean SVG path d strings on 24x24 viewBox',
              },
              duotoneFills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1 to 2 closed SVG path d strings for duotone accent layer',
              },
              motionType: {
                type: Type.STRING,
                description: 'One of: pop, tick, bow, slide, roll, wave, draw',
              },
              motionSpec: {
                type: Type.STRING,
                description: 'English micro-interaction timing & tactile rationale',
              },
              motionSpecZh: {
                type: Type.STRING,
                description: 'Chinese micro-interaction timing & tactile rationale',
              },
              keywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'id',
              'name',
              'nameZh',
              'description',
              'descriptionZh',
              'paths',
              'duotoneFills',
              'motionType',
              'motionSpec',
              'motionSpecZh',
              'keywords',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from Gemini model.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        id: string;
        name: string;
        nameZh: string;
        description: string;
        descriptionZh: string;
        paths: string[];
        duotoneFills: string[];
        motionType: string;
        motionSpec: string;
        motionSpecZh: string;
        keywords: string[];
      };

      const validMotions = new Set(['pop', 'tick', 'bow', 'slide', 'roll', 'wave', 'draw']);
      const safePaths = (parsed.paths || []).map(sanitizeSvgPathData).filter((p) => p.length > 4);
      const safeFills = (parsed.duotoneFills || [])
        .map(sanitizeSvgPathData)
        .filter((p) => p.length > 4);

      if (safePaths.length === 0) {
        res.status(502).json({ error: 'Synthesized icon contained no valid SVG paths. Try a clearer prompt.' });
        return;
      }

      const safeId = (parsed.id || 'custom-icon')
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || `custom-${Date.now()}`;

      res.json({
        icon: {
          id: `${safeId}-${Date.now().toString().slice(-4)}`,
          name: parsed.name || 'Custom Control',
          nameZh: parsed.nameZh || '自定义图标',
          series: series || 'moments',
          description: parsed.description || prompt.trim(),
          descriptionZh: parsed.descriptionZh || prompt.trim(),
          paths: safePaths,
          duotoneFills: safeFills,
          motionType: validMotions.has(parsed.motionType) ? parsed.motionType : 'pop',
          motionSpec: parsed.motionSpec || '180ms cubic-bezier(0.16, 1, 0.3, 1) tactile spring',
          motionSpecZh: parsed.motionSpecZh || '180ms 阻尼回弹微交互，兼顾快速响应与减弱动效降级',
          keywords: Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 6) : ['custom', 'ui'],
          isCustom: true,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to synthesize icon';
      console.error('Icon synthesis error:', error);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/kit/summarize', async (req: Request, res: Response) => {
    try {
      const { owner, repoName, stylePreset, iconCount, focusNote } = req.body as {
        owner?: string;
        repoName?: string;
        stylePreset?: string;
        iconCount?: number;
        focusNote?: string;
      };

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a personalized bilingual (Chinese + English) GitHub README introduction and AI Agent SKILL.md manifesto for GitHub user "${owner || 'kasperkuai'}" and repository "${repoName || 'kasper-ui-studio'}".
Context:
- It synthesizes six open-source projects:
  1) guanmo-ai/ui-moments (physical micro-interactions)
  2) nextlevelbuilder/ui-ux-pro-max-skill (structured CSV design catalogs)
  3) Leonxlnx/taste-skill (art direction & optical polish)
  4) pbakaus/impeccable (DESIGN.md & anti-slop discipline)
  5) penpot/penpot (W3C DTCG design tokens & CSS-native layouts)
  6) motiondivision/motion (spring physics & layoutId transitions)
- Current icon count: ${iconCount || 36} custom 24x24 vector UI/UX icons & interactive specimens.
- Preferred visual preset: ${stylePreset || 'Duotone + Optical Spotlight + Motion Springs'}.
- User focus note: ${focusNote || 'Obsidian studio craft with lighting, spring motion, and interactive particle fields.'}

Return concise, practical, high-signal markdown sections ready for GitHub.`,
        config: {
          systemInstruction:
            'You are a principal design systems architect writing crisp, developer-ready documentation for a personal GitHub design system repository.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tagline: { type: Type.STRING, description: 'One-line bilingual tagline' },
              manifestoMarkdown: {
                type: Type.STRING,
                description: 'Short bilingual design manifesto section (150-250 words)',
              },
              agentInstructionsMarkdown: {
                type: Type.STRING,
                description: 'Concise AI agent rule block for SKILL.md (150-250 words)',
              },
            },
            required: ['tagline', 'manifestoMarkdown', 'agentInstructionsMarkdown'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        tagline: string;
        manifestoMarkdown: string;
        agentInstructionsMarkdown: string;
      };
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to summarize kit';
      console.error('Kit summary error:', error);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KasperUI Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
