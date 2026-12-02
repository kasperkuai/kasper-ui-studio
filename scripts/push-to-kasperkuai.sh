#!/usr/bin/env bash
set -euo pipefail

# Initialize and push kasper-ui-studio to github.com/kasperkuai
git init -b main
git add .
git commit -m "feat: initial kasper-ui-studio UI/UX icon series and SKILL.md"

# Create repo via GitHub CLI if installed, or push to existing remote:
if command -v gh >/dev/null 2>&1; then
  gh repo create "kasperkuai/kasper-ui-studio" --public --source=. --remote=origin --push || {
    git remote add origin "https://github.com/kasperkuai/kasper-ui-studio.git" 2>/dev/null || true
    git push -u origin main
  }
else
  git remote add origin "https://github.com/kasperkuai/kasper-ui-studio.git" 2>/dev/null || true
  git push -u origin main
fi
