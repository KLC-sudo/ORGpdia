# Personal Development Initiative Africa Ltd (PDIA)

Official website for Personal Development Initiative Africa Ltd — redefining education through locally relevant, globally informed, and technology-enhanced solutions.

## Features

- Responsive design for all device sizes
- Fully customizable content via dashboard
- Multi-user admin system with role-based access
- Team member showcase
- Blog / news section with rich editor
- Core services and approach sections
- Image gallery
- Visitor analytics
- IP blacklisting & security monitoring

## Tech Stack

- **Frontend:** React 19.1, TypeScript, Vite, Tailwind CSS 4
- **Backend:** Express.js with JWT auth, bcrypt passwords, multer file uploads
- **Deployment:** Docker + docker-compose + Caddy reverse proxy (VPS)
- **Database:** Filesystem JSON (no external DB required)

## Local Development

**Prerequisites:** Node.js 24, npm

```bash
# 1. Clone
git clone https://github.com/KGB69/PDIA.git
cd PDIA

# 2. Install dependencies
npm install

# 3. Set admin password
#    The multi-user system needs an initial password to create the "admin" account.
$env:ADMIN_PASSWORD="your-strong-password"   # PowerShell
# or create .env.local with:
# ADMIN_PASSWORD=your-strong-password

# 4. Start the dev server
npm run dev
```

The frontend runs on port 5173 by default. In dev mode the backend server is embedded via Vite proxy.

**For full backend (login, uploads, CMS):**
```bash
npm start
```
Server runs on port 3000. The frontend dev server proxies API calls there.

## Production Deployment (Contabo VPS with Docker)

### 1. Configure secrets

On the VPS, create `/opt/pdia/.env.production` (copy from `deploy/env.production.example`):

```bash
# Generate strong secrets:
openssl rand -hex 64     # for JWT_SECRET
openssl rand -hex 32     # for EMERGENCY_UNLOCK_SECRET

# Generate a bcrypt password hash:
node -e "import('bcryptjs').then(b=>console.log(b.hashSync(process.argv[1],10)))" "your-admin-password"
```

### 2. Build & run

```bash
docker compose up -d --build
```

The app container listens on `127.0.0.1:3200` (loopback only).

### 3. Configure Caddy

Append `deploy/Caddyfile.pdia` to `/etc/caddy/Caddyfile`:

```bash
# Validate and reload
caddy validate --config /etc/caddy/Caddyfile && systemctl reload caddy
```

### 4. Set up nightly backups

Add a cron job to run `deploy/backup.sh` nightly:

```bash
0 3 * * * /opt/pdia/deploy/backup.sh
```

### 5. First login

1. Open `https://pdiauganda.com`
2. Triple-click the bottom-right corner (or press `Ctrl+Shift+A`)
3. Log in with username **admin** and the password you set
4. Go to the **Users** tab to create additional accounts

## User Accounts

The system supports multiple admin and editor accounts:

- **Admin** — full access to all dashboard features and user management
- **Editor** — can manage content but not users
- Users can change their own password under the **Account** tab
- Admins can reset any user's password (user must change on next login)
- Emergency unlock endpoint available if locked out (`POST /api/emergency-unlock`)

## Admin Access

- **Triple-click** the invisible button in the bottom-right corner
- **Keyboard shortcut:** `Ctrl+Shift+A` (or `Cmd+Shift+A` on Mac)
- A username/password login form appears

## Project Structure

```
├── components/         # React components
│   ├── admin/          # Admin dashboard
│   └── ...             # Site sections
├── deploy/             # Deployment configs
│   ├── backup.sh
│   ├── Caddyfile.pdia
│   └── env.production.example
├── App.tsx             # Main app layout
├── auth.js             # Authentication & user management
├── server.js           # Express server
├── security.js         # IP blacklisting & security
├── analytics.js        # Visitor tracking
├── content.json        # Default site content
├── docker-compose.yml
├── Dockerfile
└── render.yaml         # Render config (legacy)