import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ADMIN_CRED_FILE = path.join(DATA_DIR, 'admin.json');

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function readStoredCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_CRED_FILE)) {
      return null;
    }
    const raw = fs.readFileSync(ADMIN_CRED_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getAdminAuthStatus(): { configured: boolean; viaEnv: boolean } {
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return { configured: true, viaEnv: true };
  }
  const stored = readStoredCredential();
  return { configured: stored !== null, viaEnv: false };
}

export function claimInitialAdminPassword(password: string): { ok: boolean; error?: string } {
  const status = getAdminAuthStatus();
  if (status.configured) {
    return { ok: false, error: 'Admin password is already configured.' };
  }
  const trimmed = password.trim();
  if (trimmed.length < 8 || trimmed.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }
  ensureDataDir();
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(trimmed, salt, 64).toString('hex');
  const record: StoredAdminCredential = {
    salt,
    hash: derived,
    claimedAt: new Date().toISOString(),
  };
  fs.writeFileSync(ADMIN_CRED_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
  return { ok: true };
}

export function verifyAdminPassword(password: string): boolean {
  const candidate = password.trim();
  if (!candidate) {
    return false;
  }
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readStoredCredential();
  if (!stored) {
    return false;
  }
  const derived = crypto.scryptSync(candidate, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

export function createAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [encoded, sig] = parts;
  if (!encoded || !sig) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}
