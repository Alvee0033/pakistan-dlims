import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb, verifyPassword, type AdminRow } from '@/lib/db';
import { createSession, deleteSession, isSameOrigin, sessionCookie, SESSION_COOKIE } from '@/lib/auth';

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json().catch(() => null);
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!username || !password) return NextResponse.json({ error: 'Username and password are required.' }, { status: 400 });

  const admin = getDb().prepare('SELECT * FROM admins WHERE username = ?').get(username) as AdminRow | undefined;
  if (!admin || !verifyPassword(password, admin.password_hash, admin.password_salt)) {
    return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
  }

  const token = createSession(admin.id);
  const res = NextResponse.json({ ok: true, username: admin.username });
  res.cookies.set(sessionCookie(token, 60 * 60 * 12));
  return res;
}

export async function DELETE(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const jar = await cookies();
  deleteSession(jar.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie('', 0));
  return res;
}
