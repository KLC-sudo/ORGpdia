import express from 'express';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { basename, dirname, extname, join } from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import { logVisitor, getAnalyticsStats } from './analytics.js';
import {
  verifyPassword,
  generateToken,
  isLockedOut,
  recordFailedAttempt,
  clearLoginAttempts,
  requireAuth,
  requireAdmin,
  createUser,
  deleteUser,
  listUsers,
  changePassword,
  adminResetPassword,
  getUserData
} from './auth.js';
import { securityMiddleware, getSuspiciousActivity, getBlacklistData, emergencyUnlock } from './security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Behind Caddy there is exactly one proxy hop. Without this, req.ip is
// 127.0.0.1 for every visitor, so the login lockout and the IP blacklist
// would key on the proxy and block everybody at once.
app.set('trust proxy', 1);

// Baseline security headers. CSP allows Google Fonts (used by index.html)
// and nothing else external; scripts are same-origin only.
app.use((req, res, next) => {
    const csp = [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "img-src 'self' data: https:",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "connect-src 'self'",
        "form-action 'self'"
    ];
    if (IS_PROD) csp.push('upgrade-insecure-requests');
    res.setHeader('Content-Security-Policy', csp.join('; '));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    if (IS_PROD) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
    next();
});

// Use persistent disk if available (production), otherwise local directory (development)
const isPersistentDiskAvailable = fs.existsSync('/data');
const dataDir = isPersistentDiskAvailable ? '/data' : __dirname;

console.log(`Using data directory: ${dataDir}`);
console.log(`Persistent disk available: ${isPersistentDiskAvailable}`);

// Ensure uploads directory exists
const uploadsDir = join(dataDir, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    console.log('Creating uploads directory:', uploadsDir);
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// --- MIDDLEWARE FIRST ---

// Security middleware (FIRST - blocks malicious requests)
app.use(securityMiddleware);

// Global request logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - Content-Type: ${req.headers['content-type']}`);
    next();
});

// Analytics tracking middleware
app.use((req, res, next) => {
    logVisitor(req);
    next();
});

// Cookie parser middleware
app.use(cookieParser());

// Uploads: never trust the client filename (the old code used it verbatim,
// which allowed path traversal and HTML/SVG stored XSS served same-origin).
// Only allow raster images and PDFs; SVG is excluded because it can carry script.
const ALLOWED_UPLOAD_TYPES = new Map([
    ['image/jpeg', '.jpg'],
    ['image/jpg', '.jpg'],
    ['image/png', '.png'],
    ['image/webp', '.webp'],
    ['image/gif', '.gif'],
    ['application/pdf', '.pdf']
]);

function safeUploadName(original) {
    const ext = extname(original).toLowerCase();
    const base = basename(original, ext)
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, '-')
        .replace(/^[-.]+|[-.]+$/g, '')
        .slice(0, 60) || 'file';
    return `${Date.now()}-${base}${ext}`;
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, safeUploadName(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        if (ALLOWED_UPLOAD_TYPES.get(file.mimetype) !== ext) {
            return cb(new Error('Unsupported file type'));
        }
        cb(null, true);
    }
});

// --- API ROUTES (Strictly before static files) ---

// (The old unauthenticated /api/debug endpoint, which exposed uploadsDir,
// nodeVersion and the environment, has been removed.)

// Upload Endpoint (protected)
app.post('/api/upload', requireAuth, (req, res, next) => {
    console.log('=== UPLOAD REQUEST START ===');
    console.log('Query params:', req.query);
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Content-Length:', req.headers['content-length']);

    const uploadSingle = upload.single('file');

    uploadSingle(req, res, (err) => {
        if (err) {
            console.error('Multer upload error:', err.message);
            return res.status(400).json({ error: err.message || 'Upload failed' });
        }

        if (!req.file) {
            console.error('No file in request. Body:', req.body);
            return res.status(400).json({ error: 'No file uploaded' });
        }

        console.log(`Upload successful: ${req.file.filename} (${req.file.size} bytes)`);
        console.log('=== UPLOAD REQUEST END ===');

        res.json({ url: `/uploads/${req.file.filename}` });
    });
});

// Save Content Endpoint (protected)
app.post('/api/save-content', requireAuth, express.json({ limit: '50mb' }), (req, res) => {
    console.log('Save content request received');
    // Save to persistent disk location. Write to a temp file and rename so a
    // failed/partial write can never truncate the live content, and keep the
    // previous version as content.json.bak.
    const contentPath = join(dataDir, 'content.json');
    const tmpPath = `${contentPath}.tmp`;
    try {
        if (fs.existsSync(contentPath)) fs.copyFileSync(contentPath, `${contentPath}.bak`);
        fs.writeFileSync(tmpPath, JSON.stringify(req.body, null, 2));
        fs.renameSync(tmpPath, contentPath);
        console.log('Content saved successfully to:', contentPath);
        res.json({ success: true });
    } catch (error) {
        console.error('Error saving content:', error);
        try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (_) {}
        res.status(500).json({ error: 'Failed to save content' });
    }
});

// Get Content Endpoint (serves the persistent content.json)
app.get('/api/content', (req, res) => {
    const contentPath = join(dataDir, 'content.json');
    const bundledContentPath = join(__dirname, 'dist', 'content.json');
    const rootContentPath = join(__dirname, 'content.json');

    // Load defaults: prefer bundled dist copy, fall back to repo-root content.json
    const defaultsPath = fs.existsSync(bundledContentPath) ? bundledContentPath : rootContentPath;
    let defaults = {};
    if (fs.existsSync(defaultsPath)) {
        try { defaults = JSON.parse(fs.readFileSync(defaultsPath, 'utf8')); } catch (_) {}
    }

    // If no persistent content yet, initialise from defaults
    if (!fs.existsSync(contentPath)) {
        try {
            fs.writeFileSync(contentPath, JSON.stringify(defaults, null, 2));
            console.log('Initialized content.json from dist to:', contentPath);
        } catch (_) {}
    }

    try {
        const saved = JSON.parse(fs.readFileSync(contentPath, 'utf8'));

        // Merge: defaults supply any keys missing from the saved version
        // Top-level scalar/boolean/array keys only (arrays like blog are seeded if absent)
        const merged = { ...defaults, ...saved };

        // Ensure blog array exists (seed from defaults if the saved file pre-dates the feature)
        if (!merged.blog) merged.blog = defaults.blog || [];
        if (merged.blogVisible === undefined) merged.blogVisible = defaults.blogVisible ?? true;
        if (!merged.blogTitle) merged.blogTitle = defaults.blogTitle || 'Insights & Updates';
        if (!merged.blogSubtitle) merged.blogSubtitle = defaults.blogSubtitle || '';

        // Ensure navLinks has Blog (seed if saved version pre-dates the feature)
        if (Array.isArray(merged.navLinks) && !merged.navLinks.find(l => l.href === '#blog')) {
            const contactIdx = merged.navLinks.findIndex(l => l.href === '#contact');
            const blogLink = { name: 'Blog', href: '#blog' };
            if (contactIdx >= 0) {
                merged.navLinks.splice(contactIdx, 0, blogLink);
            } else {
                merged.navLinks.push(blogLink);
            }
        }

        res.setHeader('Content-Type', 'application/json');
        res.send(JSON.stringify(merged));
    } catch (error) {
        console.error('Error reading content:', error);
        res.status(500).json({ error: 'Failed to load content' });
    }
});


// Authentication Endpoints

// Login
app.post('/api/auth/login', express.json(), async (req, res) => {
    const ip = req.ip || req.connection.remoteAddress;

    // Check if locked out
    if (isLockedOut(ip)) {
        return res.status(429).json({ error: 'Too many failed attempts. Please try again in 15 minutes.' });
    }

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await verifyPassword(username.toLowerCase().trim(), password);

    if (!user) {
        recordFailedAttempt(ip);
        return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Clear failed attempts on success
    clearLoginAttempts(ip);

    // Generate JWT token
    const token = generateToken(user);

    // Set secure cookie
    res.cookie('adminToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 60 * 1000 // 30 minutes
    });

    res.json({
        success: true,
        user: {
            username: user.username,
            displayName: user.displayName,
            role: user.role,
            mustChangePassword: user.mustChangePassword
        }
    });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('adminToken');
    res.json({ success: true });
});

// Verify session
app.get('/api/auth/verify', requireAuth, (req, res) => {
    res.json({
        authenticated: true,
        user: {
            username: req.admin.username,
            displayName: req.admin.displayName,
            role: req.admin.role
        }
    });
});

// ─── User Management Routes (admin only) ──────────────────────────────────────

// List users
app.get('/api/users', requireAdmin, (req, res) => {
    try {
        const users = listUsers();
        res.json({ users });
    } catch (error) {
        console.error('Error listing users:', error);
        res.status(500).json({ error: 'Failed to list users' });
    }
});

// Create user
app.post('/api/users', requireAdmin, express.json(), (req, res) => {
    try {
        const { username, password, displayName, role } = req.body;
        const error = createUser(username?.toLowerCase().trim(), password, displayName, role || 'editor');
        if (error) return res.status(400).json({ error });
        res.json({ success: true, message: `User "${username}" created` });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

// Delete user
app.delete('/api/users/:username', requireAdmin, (req, res) => {
    try {
        const error = deleteUser(req.params.username.toLowerCase(), req.admin.role);
        if (error) return res.status(400).json({ error });
        res.json({ success: true, message: `User deleted` });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Admin reset another user's password
app.post('/api/users/:username/reset-password', requireAdmin, express.json(), (req, res) => {
    try {
        const { newPassword } = req.body;
        const error = adminResetPassword(req.admin.username, req.params.username.toLowerCase(), newPassword, req.admin.role);
        if (error) return res.status(400).json({ error });
        res.json({ success: true, message: 'Password reset. User must change on next login.' });
    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ error: 'Failed to reset password' });
    }
});

// Change own password
app.post('/api/auth/change-password', requireAuth, express.json(), (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const error = changePassword(req.admin.username, currentPassword, newPassword);
        if (error) return res.status(400).json({ error });
        res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        console.error('Error changing password:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

// Analytics Stats Endpoint (protected)
app.get('/api/analytics/stats', requireAuth, (req, res) => {
    try {
        const stats = getAnalyticsStats();
        res.json(stats);
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// Emergency Unlock Endpoint (for when you're locked out)
app.post('/api/emergency-unlock', express.json(), (req, res) => {
    const { secret } = req.body;

    // Use a secret key from environment variable
    const EMERGENCY_SECRET = process.env.EMERGENCY_UNLOCK_SECRET || 'pdia-emergency-2026';

    if (secret === EMERGENCY_SECRET) {
        emergencyUnlock();
        res.json({ success: true, message: 'Login attempts cleared. You can now login.' });
    } else {
        res.status(401).json({ error: 'Invalid emergency secret' });
    }
});

// Security Dashboard Endpoint (protected)
app.get('/api/security/dashboard', requireAuth, (req, res) => {
    try {
        const suspicious = getSuspiciousActivity();
        const blacklist = getBlacklistData();
        res.json({
            suspiciousRequests: suspicious.requests.slice(-100), // Last 100
            blacklistedIPs: blacklist.ips,
            autoBlocked: blacklist.autoBlocked
        });
    } catch (error) {
        console.error('Error fetching security data:', error);
        res.status(500).json({ error: 'Failed to fetch security data' });
    }
});

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', environment: process.env.NODE_ENV, uploadsDir });
});

// Explicit 404 for API
app.all('/api/*', (req, res) => {
    console.warn(`404 API Request: ${req.url}`);
    res.status(404).json({ error: 'API route not found' });
});

// --- STATIC FILES AFTER API ---
// Serve uploads directory (persistent across builds)
app.use('/uploads', express.static(uploadsDir, {
    setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'");
    }
}));

// Serve built app
app.use(express.static(join(__dirname, 'dist')));

// SPA Fallback
app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'));
});

const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
    console.log(`Server listening on ${HOST}:${PORT}`);
    console.log(`Uploads directory: ${uploadsDir}`);
    console.log(`Node version: ${process.version}`);
});
