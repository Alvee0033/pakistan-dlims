import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb, type AdminRow } from './db';

export const SESSION_COOKIE = 'pk_dlims_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

export function createSession(adminId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  getDb().prepare('INSERT INTO sessions (id, admin_id, expires_at) VALUES (?, ?, ?)').run(token, adminId, Date.now() + SESSION_TTL_MS);
  return token;
}

export function deleteSession(token: string | undefined): void {
  if (!token) return;
  getDb().prepare('DELETE FROM sessions WHERE id = ?').run(token);
}

export async function getCurrentAdmin(): Promise<AdminRow | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT admins.* FROM sessions
       JOIN admins ON admins.id = sessions.admin_id
       WHERE sessions.id = ? AND sessions.expires_at > ?`
    )
    .get(token, Date.now()) as AdminRow | undefined;
  return row ?? null;
}

export async function requireAdmin(): Promise<AdminRow> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function sessionCookie(value: string, maxAge: number) {
  return { name: SESSION_COOKIE, value, httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge };
}
