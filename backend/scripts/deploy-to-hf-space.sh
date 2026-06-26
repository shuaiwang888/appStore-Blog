#!/usr/bin/env bash
# Deploy backend (appStore-Blog/backend/) to Hugging Face Space.
#
# 用法(在 appStore-Blog/ 仓根目录跑):
#   HF_TOKEN=hf_xxx bash backend/scripts/deploy-to-hf-space.sh
#
# 前置:
#   1. https://huggingface.co/new-space 已建 Space (Docker SDK, name=appStore-Blog-AI)
#   2. 本机已配 git@hf.co SSH key (上传至 https://huggingface.co/settings/keys)
#   3. /tmp/hf-space-deploy 可写

set -euo pipefail

# ───── 配置 ─────
HF_USER="${HF_USER:-appStoreQAQ}"
SPACE_NAME="${SPACE_NAME:-appStore-Blog-AI}"
LOCAL_REPO_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
LOCAL_BACKEND_DIR="${LOCAL_REPO_ROOT}/backend"
DEPLOY_DIR="${DEPLOY_DIR:-/tmp/hf-space-deploy}"

echo "→ Deploying ${HF_USER}/${SPACE_NAME}"
echo "  Local backend: ${LOCAL_BACKEND_DIR}"
echo "  Staging:       ${DEPLOY_DIR}"

# ───── 检查 backend 目录 ─────
if [[ ! -d "${LOCAL_BACKEND_DIR}/app" ]]; then
  echo "  ✗ ${LOCAL_BACKEND_DIR}/app 不存在,确认 monorepo 结构是否正确"
  exit 1
fi

# ───── 准备 staging 目录 ─────
rm -rf "${DEPLOY_DIR}"
mkdir -p "${DEPLOY_DIR}"

# ───── 克隆 Space repo(staging 目录必须是空) ─────
echo "→ Cloning space repo (shallow)..."
cd "${DEPLOY_DIR}"
if ! git clone --depth 1 "git@hf.co:spaces/${HF_USER}/${SPACE_NAME}" . 2>&1; then
  echo "  ✗ clone failed"
  echo "  → 请确认 https://huggingface.co/spaces/${HF_USER}/${SPACE_NAME} 存在"
  echo "  → 请确认 SSH key 已加至 https://huggingface.co/settings/keys"
  exit 1
fi

# ───── 复制后端代码(Space 期望 Dockerfile 在根,所以 backend/* → Space 根) ─────
echo "→ Copying backend files..."
rsync -av --delete \
  --exclude='.venv' --exclude='__pycache__' \
  --exclude='.env' --exclude='.env.local' \
  --exclude='*.log' --exclude='tests' \
  "${LOCAL_BACKEND_DIR}/" ./

# .gitkeep 不需要(HF Space 端会 .gitignore data/posts/*)
rm -rf ./data/posts/.gitkeep 2>/dev/null || true

# ───── Space 端的 .gitignore(防止 .venv/__pycache__/data 污染 HF repo) ─────
cat > ./.gitignore <<'EOF'
__pycache__/
*.py[cod]
.venv/
venv/
env/
.env
.env.local
.data/
data/posts/*
*.db
*.sqlite
*.log
.DS_Store
EOF

# ───── 配置 git 身份 ─────
git config user.name "deploy-bot"
git config user.email "deploy@local"

# ───── 提交 ─────
echo "→ Committing..."
git add -A
if git diff --cached --quiet; then
  echo "  no changes to commit (already up to date)"
else
  COMMIT_MSG="deploy: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  git commit -m "${COMMIT_MSG}"
  echo "  committed: ${COMMIT_MSG}"
fi

# ───── Push ─────
echo "→ Pushing to git@hf.co:spaces/${HF_USER}/${SPACE_NAME}..."
git push origin main

echo ""
echo "✓ Deploy queued. HF Space will rebuild (~2-3 min)."
echo "  Watch build: https://huggingface.co/spaces/${HF_USER}/${SPACE_NAME}/logs"
HF_USER_LOWER=$(echo "${HF_USER}" | tr '[:upper:]' '[:lower:]')
SPACE_NAME_LOWER=$(echo "${SPACE_NAME}" | tr '[:upper:]' '[:lower:]')
echo "  Test once ready: curl https://${HF_USER_LOWER}-${SPACE_NAME_LOWER}.hf.space/api/health"
