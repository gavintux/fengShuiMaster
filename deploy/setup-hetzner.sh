#!/usr/bin/env bash
# Hetzner Rocky Linux 首次初始化腳本（掛載於 http://95.217.152.250/fsm/）
# 執行方式：sudo bash deploy/setup-hetzner.sh

set -euo pipefail

APP_DIR="/var/www/fsm"
REPO_URL="https://github.com/gavintux/fengShuiMaster.git"

echo "==> 1. 檢查並安裝 Node.js 22 與 Git"
if ! command -v node >/dev/null 2>&1; then
  dnf module reset nodejs -y || true
  dnf module enable nodejs:22 -y || curl -fsSL https://rpm.nodesource.com/setup_22.x | bash -
  dnf install -y nodejs git
fi
node -v
npm -v

echo "==> 2. 取得程式碼至 ${APP_DIR}"
mkdir -p "$(dirname "${APP_DIR}")"
if [ ! -d "${APP_DIR}/.git" ]; then
  git clone "${REPO_URL}" "${APP_DIR}"
else
  cd "${APP_DIR}"
  git pull origin main
fi

cd "${APP_DIR}"
echo "==> 3. 安裝依賴並建置前後端（子路徑 /fsm/）"
npm ci
VITE_BASE_PATH=/fsm/ npm run build

echo "==> 4. 初始化環境設定檔"
if [ ! -f "${APP_DIR}/server/.env" ]; then
  cp "${APP_DIR}/server/.env.example" "${APP_DIR}/server/.env"
  echo "⚠️  已建立 ${APP_DIR}/server/.env，請務必填寫正確的 MariaDB DB_USER 與 DB_PASSWORD！"
fi
echo "提示：請執行 mysql -u root -p < ${APP_DIR}/server/sql/schema.sql 建立資料庫與資料表。"

echo "==> 5. 安裝 systemd 服務與 Rocky Linux Nginx (/fsm/) 設定"
cp "${APP_DIR}/deploy/systemd/fengshuimaster.service" /etc/systemd/system/fengshuimaster.service
systemctl daemon-reload
systemctl enable --now fengshuimaster

# 掛載至 Rocky Linux 預設 /etc/nginx/default.d/fsm.conf（不覆蓋根路徑既有網站）
mkdir -p /etc/nginx/default.d
cp "${APP_DIR}/deploy/nginx/fsm-default.d.conf" /etc/nginx/default.d/fsm.conf

# Rocky Linux SELinux 允許 Nginx 反向代理本機 Node API 與讀取 /opt 靜態檔
if command -v setsebool >/dev/null 2>&1; then
  setsebool -P httpd_can_network_connect 1 || true
fi
if command -v chcon >/dev/null 2>&1; then
  chcon -Rt httpd_sys_content_t "${APP_DIR}/client/dist" || true
fi

nginx -t
systemctl enable --now nginx
systemctl reload nginx

echo "==> 6. 確認防火牆放行 HTTP/HTTPS"
if command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld; then
  firewall-cmd --permanent --add-service=http || true
  firewall-cmd --permanent --add-service=https || true
  firewall-cmd --reload || true
fi

echo "✅ 初始化完成！"
echo "API 健康檢查：curl http://127.0.0.1/fsm/api/health"
echo "網站網址：http://95.217.152.250/fsm/"
