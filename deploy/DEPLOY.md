# Hetzner Rocky Linux (`/fsm/`) + MariaDB + Nginx + GitHub 自動部署指南

本專案已設定掛載於子路徑 **`http://95.217.152.250/fsm/`**（不會覆蓋您主機根目錄既有網站），並配置完整的 GitHub Actions 自動同步部署流程。只要完成以下一次性設定，之後每次 `git push origin main`，GitHub 就會自動測試、建置並同步部署至 `http://95.217.152.250/fsm/`。

---

## 一、Hetzner 主機首次初始化（一次性）

1. SSH 登入您的 Hetzner Rocky Linux 主機：
   ```bash
   ssh root@95.217.152.250
   ```

2. Clone 專案並執行初始化腳本：
   ```bash
   git clone https://github.com/gavintux/fengShuiMaster.git /opt/fengShuiMaster
   cd /opt/fengShuiMaster
   sudo bash deploy/setup-hetzner.sh
   ```
   > 腳本會自動將子路徑規則寫入 `/etc/nginx/default.d/fsm.conf`（Rocky Linux 預設 `nginx.conf` 會自動 `include /etc/nginx/default.d/*.conf`）。
   > 若您已自行改寫 `/etc/nginx/nginx.conf` 或使用自訂 virtual host，請在對應的 `server { ... }` 區塊內加上一行：`include /etc/nginx/default.d/fsm.conf;` 並執行 `sudo nginx -t && sudo systemctl reload nginx`。

3. 建立 MariaDB 專用資料庫與帳號：
   ```bash
   mysql -u root -p < /opt/fengShuiMaster/server/sql/schema.sql
   mysql -u root -p -e "
     CREATE USER IF NOT EXISTS 'fengshui'@'localhost' IDENTIFIED BY '請改為您的高強度密碼';
     GRANT ALL PRIVILEGES ON fengshuimaster.* TO 'fengshui'@'localhost';
     FLUSH PRIVILEGES;
   "
   ```

4. 編輯 `/opt/fengShuiMaster/server/.env` 填入 MariaDB 密碼後重啟服務：
   ```bash
   nano /opt/fengShuiMaster/server/.env
   sudo systemctl restart fengshuimaster
   curl http://127.0.0.1/fsm/api/health
   ```
   若回傳 `"dbMode":"mariadb"` 即代表已成功連線 MariaDB！此時瀏覽 **`http://95.217.152.250/fsm/`** 即可使用完整系統。

---

## 二、設定 GitHub Actions 自動同步部署至 Hetzner

在 GitHub 儲存庫 `https://github.com/gavintux/fengShuiMaster` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**，新增以下 Secrets：

| Secret 名稱 | 說明 | 範例值 |
| --- | --- | --- |
| `HETZNER_HOST` | Hetzner 主機 IP 或網域 | `95.217.152.250` |
| `HETZNER_USER` | SSH 登入使用者（需可執行 `sudo systemctl`） | `root` 或您的 deploy user |
| `HETZNER_SSH_KEY` | SSH 私鑰全文（公鑰加入主機 `~/.ssh/authorized_keys`） | `-----BEGIN OPENSSH PRIVATE KEY-----...` |
| `HETZNER_PORT` | （選填）SSH 埠號，預設 22 | `22` |

設定完成後，在 GitHub 網頁版開啟專案，點選 **Add file → Create new file**：
- 檔名輸入：`.github/workflows/deploy.yml`
- 內容直接複製本專案的 `deploy/github-actions-deploy.yml` 並點選 **Commit changes**。
*(若您日後為本機 GitHub Token 補上 `workflow` 權限，也可直接由本機推上 `.github/workflows/deploy.yml`。)*

啟用後，每當您推送程式碼至 `main` 分支，GitHub Actions 便會自動：
1. 執行單元測試（`npm test`）與建置（`VITE_BASE_PATH=/fsm/ npm run build`）
2. SSH 進入 Hetzner `/opt/fengShuiMaster` 拉取最新 `main`
3. 重建前後端、同步 `/etc/nginx/default.d/fsm.conf`、更新 SELinux 權限、重啟 `fengshuimaster` 與重載 `nginx`
4. 驗證 `http://127.0.0.1/fsm/api/health` 正常回應！

---

## 三、搭配 Cloudflare（免費 HTTPS 與加速）

1. 登入您的 Cloudflare 控制台，選擇您要使用的網域 → **DNS** → 新增 `A` Record：
   - **Name**: `fengshui`（或 `@`）
   - **IPv4 address**: `95.217.152.250`
   - **Proxy status**: 開啟 Proxied（橘色雲朵）
2. 前往 **SSL/TLS** → 選擇 **Flexible**（或搭配 Let's Encrypt / Cloudflare Origin Certificate 設為 **Full (strict)** 更安全）。
3. 更新 `/etc/nginx/conf.d/fengshuimaster.conf` 中的 `server_name` 為您的網域並 `sudo systemctl reload nginx` 即可！
