import { NextRequest, NextResponse } from 'next/server';
import { findByCnic } from '@/lib/records';

export async function GET(req: NextRequest) {
  const s = req.nextUrl.searchParams.get('s') || '';
  const clean = s.replace(/\D/g, '');
  if (!clean || clean.length !== 13) {
    return NextResponse.json({ error: 'Please enter a valid 13-digit CNIC without dashes.' }, { status: 400 });
  }
  const record = findByCnic(clean);
  if (!record) {
    return NextResponse.json({ error: 'No driving license record found for this CNIC.' }, { status: 404 });
  }
  return NextResponse.json({ record });
}
