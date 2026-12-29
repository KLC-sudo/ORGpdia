import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import { join } from 'path';

// Determine data directory
const isPersistentDiskAvailable = fs.existsSync('/data');
const dataDir = isPersistentDiskAvailable ? '/data' : process.cwd();

const usersFile = join(dataDir, 'users.json');
const loginAttemptsFile = join(dataDir, 'login-attempts.json');

// Environment variables
const JWT_SECRET = process.env.JWT_SECRET;
const EMERGENCY_UNLOCK_SECRET = process.env.EMERGENCY_UNLOCK_SECRET;
const INITIAL_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const INITIAL_ADMIN_HASH = process.env.ADMIN_PASSWORD_HASH || '';
const SESSION_TIMEOUT = parseInt(process.env.SESSION_TIMEOUT || '1800000'); // 30 minutes

// Fail fast in production if required env vars are missing
if (process.env.NODE_ENV === 'production') {
  const problems = [];
  if (!INITIAL_ADMIN_PASSWORD && !INITIAL_ADMIN_HASH)
    problems.push('ADMIN_PASSWORD or ADMIN_PASSWORD_HASH is required (creates initial admin user)');
  if (!JWT_SECRET || JWT_SECRET === 'pdia-secret-key-change-in-production')
    problems.push('JWT_SECRET is unset or the default');
  if (!EMERGENCY_UNLOCK_SECRET || EMERGENCY_UNLOCK_SECRET === 'pdia-emergency-2026')
    problems.push('EMERGENCY_UNLOCK_SECRET is unset or the default');
  if (problems.length)
    throw new Error('Refusing to start with insecure configuration: ' + problems.join('; '));
}

// Rate limiting
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// ─── Users File ──────────────────────────────────────────────────────────────

function initUsersFile() {
  if (!fs.existsSync(usersFile)) {
    const defaultUsers = {};
    if (INITIAL_ADMIN_PASSWORD || INITIAL_ADMIN_HASH) {
      defaultUsers['admin'] = {
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
        createdAt: new Date().toISOString(),
        passwordHash: INITIAL_ADMIN_HASH || bcrypt.hashSync(INITIAL_ADMIN_PASSWORD, 10),
        mustChangePassword: !INITIAL_ADMIN_HASH // force change if plaintext was used
      };
    }
    fs.writeFileSync(usersFile, JSON.stringify(defaultUsers, null, 2));
    console.log('Initialized users.json');
  }
}

function getUsers() {
  try {
    initUsersFile();
    return JSON.parse(fs.readFileSync(usersFile, 'utf8'));
  } catch (error) {
    console.error('Error reading users file:', error);
    return {};
  }
}

function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// ─── Login Attempts ──────────────────────────────────────────────────────────

function initLoginAttempts() {
  if (!fs.existsSync(loginAttemptsFile)) {
    fs.writeFileSync(loginAttemptsFile, JSON.stringify({ attempts: {} }, null, 2));
  }
}

function getLoginAttempts() {
  try {
    initLoginAttempts();
    return JSON.parse(fs.readFileSync(loginAttemptsFile, 'utf8'));
  } catch (error) {
    return { attempts: {} };
  }
}

function saveLoginAttempts(data) {
  try {
    fs.writeFileSync(loginAttemptsFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving login attempts:', error);
  }
}

export function isLockedOut(ip) {
  const data = getLoginAttempts();
  const ipAttempts = data.attempts[ip];
  if (!ipAttempts) return false;
  const now = Date.now();
  if (ipAttempts.lockoutUntil && now < ipAttempts.lockoutUntil) return true;
  if (ipAttempts.lockoutUntil && now >= ipAttempts.lockoutUntil) {
    delete data.attempts[ip];
    saveLoginAttempts(data);
  }
  return false;
}

export function recordFailedAttempt(ip) {
  const data = getLoginAttempts();
  const now = Date.now();
  if (!data.attempts[ip]) {
    data.attempts[ip] = { count: 0, firstAttempt: now, lastAttempt: now };
  }
  const ipAttempts = data.attempts[ip];
  if (now - ipAttempts.firstAttempt > LOCKOUT_DURATION) {
    ipAttempts.count = 1;
    ipAttempts.firstAttempt = now;
  } else {
    ipAttempts.count++;
  }
  ipAttempts.lastAttempt = now;
  if (ipAttempts.count >= MAX_ATTEMPTS) {
    ipAttempts.lockoutUntil = now + LOCKOUT_DURATION;
  }
  saveLoginAttempts(data);
}

export function clearLoginAttempts(ip) {
  const data = getLoginAttempts();
  delete data.attempts[ip];
  saveLoginAttempts(data);
}

// ─── User Operations ─────────────────────────────────────────────────────────

/** Create a new user account. Returns null on success or an error string. */
export function createUser(username, password, displayName = '', role = 'editor') {
  if (!username || username.length < 2) return 'Username must be at least 2 characters';
  if (!password || password.length < 8) return 'Password must be at least 8 characters';
  const users = getUsers();
  if (users[username]) return 'Username already exists';
  users[username] = {
    username,
    displayName: displayName || username,
    role,
    createdAt: new Date().toISOString(),
    passwordHash: bcrypt.hashSync(password, 10),
    mustChangePassword: false
  };
  saveUsers(users);
  return null;
}

/** Delete a user account. Returns null on success or an error string. */
export function deleteUser(username, requesterRole) {
  if (requesterRole !== 'admin') return 'Only admins can delete users';
  if (['admin', 'root'].includes(username)) return 'Cannot delete the system admin account';
  const users = getUsers();
  if (!users[username]) return 'User not found';
  delete users[username];
  saveUsers(users);
  return null;
}

/** List all users (without passwords). */
export function listUsers() {
  const users = getUsers();
  return Object.values(users).map(u => ({
    username: u.username,
    displayName: u.displayName,
    role: u.role,
    createdAt: u.createdAt,
    mustChangePassword: u.mustChangePassword
  }));
}

/** Change password for a user. Returns null on success or error string. */
export function changePassword(username, currentPassword, newPassword) {
  const users = getUsers();
  const user = users[username];
  if (!user) return 'User not found';
  if (!bcrypt.compareSync(currentPassword, user.passwordHash)) return 'Current password is incorrect';
  if (!newPassword || newPassword.length < 8) return 'New password must be at least 8 characters';
  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  user.mustChangePassword = false;
  saveUsers(users);
  return null;
}

/** Admin-reset a user's password. Returns null on success or error string. */
export function adminResetPassword(adminUsername, targetUsername, newPassword, requesterRole) {
  if (requesterRole !== 'admin') return 'Only admins can reset passwords';
  if (!newPassword || newPassword.length < 8) return 'Password must be at least 8 characters';
  const users = getUsers();
  const user = users[targetUsername];
  if (!user) return 'User not found';
  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  user.mustChangePassword = true;
  saveUsers(users);
  return null;
}

/** Return the hashed password for a user (or undefined). */
export function getUserHash(username) {
  const users = getUsers();
  return users[username]?.passwordHash;
}

export function getUserData(username) {
  const users = getUsers();
  return users[username] || null;
}

// ─── Authentication ──────────────────────────────────────────────────────────

export async function verifyPassword(username, password) {
  const users = getUsers();
  const user = users[username];
  if (!user) return null;
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return null;
  return {
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    mustChangePassword: user.mustChangePassword
  };
}

export function generateToken(userData) {
  return jwt.sign(
    { username: userData.username, displayName: userData.displayName, role: userData.role },
    JWT_SECRET,
    { expiresIn: SESSION_TIMEOUT / 1000 }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.adminToken;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid or expired token' });
  req.admin = decoded;
  next();
}

export function requireAdmin(req, res, next) {
  const token = req.cookies?.adminToken;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid or expired token' });
  if (decoded.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  req.admin = decoded;
  next();
}

// Initialize on module load
initUsersFile();