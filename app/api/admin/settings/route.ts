import { NextResponse } from 'next/server';
import { getCurrentAdmin, isSameOrigin } from '@/lib/auth';
import { getDb, hashPassword, verifyPassword } from '@/lib/db';

export async function PUT(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
  const newUsername = typeof body?.newUsername === 'string' ? body.newUsername.trim() : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

  if (!verifyPassword(currentPassword, admin.password_hash, admin.password_salt)) {
    return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
  }
  if (!newUsername || newUsername.length < 3) {
    return NextResponse.json({ error: 'Username must be at least 3 characters.' }, { status: 400 });
  }
  if (newPassword && newPassword.length < 6) {
    return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 });
  }

  const db = getDb();
  try {
    if (newPassword) {
      const { hash, salt } = hashPassword(newPassword);
      db.prepare('UPDATE admins SET username = ?, password_hash = ?, password_salt = ? WHERE id = ?').run(newUsername, hash, salt, admin.id);
    } else {
      db.prepare('UPDATE admins SET username = ? WHERE id = ?').run(newUsername, admin.id);
    }
    return NextResponse.json({ ok: true, username: newUsername });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) return NextResponse.json({ error: 'Username already taken.' }, { status: 409 });
    throw err;
  }
}
