#!/bin/sh
# ═══════════════════════════════════════════════════════════════════════════════
# PDIA — One-shot deploy script for Contabo VPS
# ═══════════════════════════════════════════════════════════════════════════════
set -e

APP_DIR="/opt/pdia"
DATA_DIR="/opt/pdia-data"
COMPOSE="$APP_DIR/docker-compose.yml"
ENV_FILE="/opt/pdia/.env.production"
CADDY_FILE="/etc/caddy/Caddyfile"

echo "=============================================="
echo "  PDIA Deployment Script"
echo "=============================================="

# ── 1. Create directories ──────────────────────────────────────────────────
echo "⚙️  Creating directories..."
mkdir -p "$APP_DIR"
mkdir -p "$DATA_DIR/uploads"

# ── 2. Write .env.production ───────────────────────────────────────────────
echo "⚙️  Writing .env.production..."
cat > "$ENV_FILE" << 'ENVEOF'
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
ADMIN_PASSWORD=uKZrORSwV7NegQ1A5soc30FL
JWT_SECRET=ab9018a98b31c404cee0022bff9174f925769fcafcd93bd633f43f70720b2e2f4d42bef50d36a451ae304a1973b037bf943e54537e2db99dfd0f4b1fccb3ec46
EMERGENCY_UNLOCK_SECRET=8ebd980f8ba115173c68e169b33d086149b44f5138e22963c0ee0ad61aafef72
SESSION_TIMEOUT=1800000
ENVEOF
chmod 600 "$ENV_FILE"
echo "   ✅ Credentials written to $ENV_FILE (chmod 600)"

# ── 3. Clone or pull repo ──────────────────────────────────────────────────
if [ -d "$APP_DIR/repo" ]; then
    echo "⚙️  Pulling latest code..."
    cd "$APP_DIR/repo" && git pull
else
    echo "⚙️  Cloning repository..."
    git clone https://github.com/KGB69/PDIA.git "$APP_DIR/repo"
fi

# ── 4. Write docker-compose.yml ────────────────────────────────────────────
echo "⚙️  Ensuring docker-compose.yml..."
cat > "$COMPOSE" << 'COMPOSEEOF'
services:
  pdia:
    build: ./repo
    image: pdia-site:latest
    container_name: pdia-app
    restart: unless-stopped
    env_file: /opt/pdia/.env.production
    ports:
      - "127.0.0.1:3200:3000"
    volumes:
      - /opt/pdia-data:/data
COMPOSEEOF

# ── 5. Build & start container ─────────────────────────────────────────────
echo "⚙️  Building and starting Docker container..."
cd "$APP_DIR"
docker compose up -d --build
echo "   ✅ Container started on 127.0.0.1:3200"

# ── 6. Append Caddy config if not already present ──────────────────────────
if grep -q "pdiauganda.com" "$CADDY_FILE" 2>/dev/null; then
    echo "   ⏭️  Caddy config already present, skipping."
else
    echo "⚙️  Adding Caddy config..."
    cat >> "$CADDY_FILE" << 'CADDYEOF'

pdiauganda.com {
	encode gzip
	reverse_proxy 127.0.0.1:3200
}
CADDYEOF
    caddy validate --config "$CADDY_FILE" && systemctl reload caddy
    echo "   ✅ Caddy reloaded with PDIA config"
fi

# ── 7. Set up nightly backup cron ──────────────────────────────────────────
if crontab -l 2>/dev/null | grep -q "backup.sh"; then
    echo "   ⏭️  Backup cron already set, skipping."
else
    echo "⚙️  Adding nightly backup cron..."
    (crontab -l 2>/dev/null; echo "0 3 * * * /opt/pdia/repo/deploy/backup.sh") | crontab -
    echo "   ✅ Backup cron set (3 AM daily)"
fi

# ── 8. Show credentials ────────────────────────────────────────────────────
echo ""
echo "=============================================="
echo "  🎉 DEPLOYMENT COMPLETE"
echo "=============================================="
echo ""
echo "  Site:         https://pdiauganda.com"
echo "  Admin login:  username = admin"
echo "  Password:     uKZrORSwV7NegQ1A5soc30FL"
echo ""
echo "  IMPORTANT:"
echo "  1. Log in, go to the 'Account' tab, and change your password."
echo "  2. Then go to 'Users' tab to add additional editors."
echo "=============================================="