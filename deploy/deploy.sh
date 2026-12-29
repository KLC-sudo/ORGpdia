#!/bin/sh
# ═══════════════════════════════════════════════════════════════════════════════
# PDIA — One-shot deploy script for Contabo VPS
# Run from the repo root:  ssh root@pdiauganda.com "bash -s" < deploy/deploy.sh
#
# Prerequisites: git, docker, docker compose, caddy (optional), cron (optional)
# ═══════════════════════════════════════════════════════════════════════════════
set -e

APP_DIR="/opt/pdia"
DATA_DIR="/opt/pdia-data"
ENV_FILE="$APP_DIR/.env.production"

echo "=============================================="
echo "  PDIA Deployment Script"
echo "=============================================="

# ── 1. Create directories ──────────────────────────────────────────────────
echo "⚙️  Creating directories..."
mkdir -p "$APP_DIR" "$DATA_DIR/uploads"

# ── 2. Write .env.production if missing ────────────────────────────────────
if [ ! -f "$ENV_FILE" ]; then
    echo "⚙️  Writing .env.production (change secrets after deploy)..."
    cat > "$ENV_FILE" << 'ENVEOF'
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
ADMIN_PASSWORD=CHANGE_ME_BEFORE_DEPLOY
JWT_SECRET=CHANGE_ME_BEFORE_DEPLOY
EMERGENCY_UNLOCK_SECRET=CHANGE_ME_BEFORE_DEPLOY
SESSION_TIMEOUT=1800000
ENVEOF
    chmod 600 "$ENV_FILE"
    echo "   ⚠️  CHANGE THE SECRETS IN $ENV_FILE BEFORE PRODUCTION USE"
else
    echo "   ✅ .env.production already exists"
fi

# ── 3. Save live data before updating ──────────────────────────────────────
if [ -d "$APP_DIR/repo" ]; then
    echo "⚙️  Saving live data from running container..."
    cp "$DATA_DIR/content.json" "$APP_DIR/repo/content.json" 2>/dev/null || true
    rm -rf "$APP_DIR/repo/uploads"
    cp -r "$DATA_DIR/uploads" "$APP_DIR/repo/uploads" 2>/dev/null || true
    cd "$APP_DIR/repo" && git add -A && git commit -m "chore: auto-sync live content and uploads before deploy" 2>/dev/null || true
fi

# ── 4. Clone or pull repo ──────────────────────────────────────────────────
if [ -d "$APP_DIR/repo" ]; then
    echo "⚙️  Pulling latest code..."
    cd "$APP_DIR/repo" && git pull
else
    echo "⚙️  Cloning repository..."
    git clone https://github.com/KLC-sudo/ORGpdia.git "$APP_DIR/repo"
    cd "$APP_DIR/repo" && git checkout restore/vps-deploy
fi

# ── 5. Write docker-compose.yml ────────────────────────────────────────────
echo "⚙️  Writing docker-compose.yml..."
cat > "$APP_DIR/docker-compose.yml" << 'COMPOSEEOF'
services:
  pdia:
    build:
      context: ./repo
      dockerfile: Dockerfile
    image: pdia-site:latest
    container_name: pdia-app
    restart: unless-stopped
    env_file: /opt/pdia/.env.production
    ports:
      - "127.0.0.1:3200:3000"
    volumes:
      - /opt/pdia-data:/data
COMPOSEEOF

# ── 6. Build & start container ─────────────────────────────────────────────
echo "⚙️  Building and starting Docker container..."
cd "$APP_DIR"
docker compose up -d --build
echo "   ✅ Container started on 127.0.0.1:3200"

# ── 6. Append Caddy config if not already present ──────────────────────────
if grep -q "pdiauganda.com" /etc/caddy/Caddyfile 2>/dev/null; then
    echo "   ⏭️  Caddy config already present, skipping."
else
    echo "⚙️  Adding Caddy config..."
    cat >> /etc/caddy/Caddyfile << 'CADDYEOF'

pdiauganda.com {
	encode gzip
	reverse_proxy 127.0.0.1:3200
}
CADDYEOF
    caddy validate --config /etc/caddy/Caddyfile && systemctl reload caddy
    echo "   ✅ Caddy reloaded with PDIA config"
fi

# ── 7. Set up nightly backup cron ──────────────────────────────────────────
if crontab -l 2>/dev/null | grep -q "backup.sh"; then
    echo "   ⏭️  Backup cron already set, skipping."
else
    echo "⚙️  Adding nightly backup cron..."
    cp "$APP_DIR/repo/deploy/backup.sh" "$APP_DIR/backup.sh" 2>/dev/null || true
    chmod +x "$APP_DIR/backup.sh" 2>/dev/null || true
    (crontab -l 2>/dev/null; echo "0 3 * * * $APP_DIR/backup.sh") | crontab -
    echo "   ✅ Backup cron set (3 AM daily)"
fi

# ── 8. Done ────────────────────────────────────────────────────────────────
echo ""
echo "=============================================="
echo "  🎉 DEPLOYMENT COMPLETE"
echo "=============================================="
echo ""
echo "  Site:  https://pdiauganda.com"
echo ""
echo "  To check status:  docker logs pdia-app --tail 20"
echo "  To restart:       docker compose -f $APP_DIR/docker-compose.yml restart"
echo "=============================================="