import { AuthAccount, AuthRole, AuthSession, Permission, UserRole } from '../types';

export const ROLE_PERMISSIONS: Record<UserRole, Set<Permission>> = {
  developer: new Set<Permission>([
    'VIEW_ADMIN_HUB',
    'EDIT_UNITS',
    'IMPORT_EXPORT_DB',
    'VIEW_LEADS',
    'VIEW_ANALYTICS',
    'VIEW_INTERNAL_FIELDS',
    'EDIT_CONFIG_THEME',
    'MANAGE_CRM',
    'MANAGE_USERS_RBAC',
    'VIEW_AUDIT_LOGS',
    'MANAGE_BACKUPS',
  ]),
  sales: new Set<Permission>([
    'VIEW_ADMIN_HUB',
    'EDIT_UNITS',
    'IMPORT_EXPORT_DB',
    'VIEW_LEADS',
    'VIEW_ANALYTICS',
    'VIEW_INTERNAL_FIELDS',
  ]),
  visitor: new Set<Permission>([]),
};

export function hasPermission(role: UserRole, perm: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(perm) ?? false;
}

export function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 14);
}

/**
 * Hashes password with per-account salt using Web Crypto SHA-256.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic FNV-1a mix if subtle is unavailable in insecure origin
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export const DEFAULT_ACCOUNTS_SEED: Array<{
  id: string;
  username: string;
  displayName: string;
  role: AuthRole;
  initialSecret: string;
}> = [
  {
    id: 'acc-dev-ahmed',
    username: 'ahmed',
    displayName: 'أحمد (Developer / Owner)',
    role: 'developer',
    initialSecret: 'ahmed@solaria2026',
  },
  {
    id: 'acc-sales-default',
    username: 'sales',
    displayName: 'فريق المبيعات (Client / Sales)',
    role: 'sales',
    initialSecret: 'sales@2026',
  },
];

export async function buildDefaultAccounts(): Promise<AuthAccount[]> {
  const out: AuthAccount[] = [];
  for (const seed of DEFAULT_ACCOUNTS_SEED) {
    const salt = generateSalt();
    const passwordHash = await hashPassword(seed.initialSecret, salt);
    out.push({
      id: seed.id,
      username: seed.username,
      displayName: seed.displayName,
      role: seed.role,
      salt,
      passwordHash,
      active: true,
      createdAt: new Date().toISOString(),
    });
  }
  return out;
}

export async function authenticateAccount(
  accounts: AuthAccount[],
  username: string,
  password: string,
  sessionTimeoutMinutes: number
): Promise<{ ok: true; session: AuthSession; account: AuthAccount } | { ok: false; error: string }> {
  const normUser = username.trim().toLowerCase();
  const account = accounts.find((a) => a.username.toLowerCase() === normUser);
  if (!account) {
    return { ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' };
  }
  if (!account.active) {
    return { ok: false, error: 'هذا الحساب موقوف حالياً. تواصل مع المطور/المالك.' };
  }
  const candidateHash = await hashPassword(password, account.salt);
  if (candidateHash !== account.passwordHash) {
    return { ok: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' };
  }

  const timeoutMs = Math.max(5, sessionTimeoutMinutes || 240) * 60 * 1000;
  const session: AuthSession = {
    accountId: account.id,
    username: account.username,
    displayName: account.displayName,
    role: account.role,
    loginAt: new Date().toISOString(),
    expiresAt: Date.now() + timeoutMs,
  };
  return { ok: true, session, account };
}

export function isSessionValid(session: AuthSession | null): session is AuthSession {
  if (!session) return false;
  return Date.now() < session.expiresAt;
}
