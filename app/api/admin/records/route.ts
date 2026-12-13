import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdmin, isSameOrigin } from '@/lib/auth';
import { createRecord, listRecords } from '@/lib/records';
import { validateRecord } from '@/lib/validation';

export async function GET(req: NextRequest) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const q = req.nextUrl.searchParams.get('q') || '';
  return NextResponse.json({ records: listRecords(q) });
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const { data, errors } = validateRecord(body);
  if (!data) return NextResponse.json({ errors }, { status: 400 });

  try {
    const record = createRecord(data);
    return NextResponse.json({ record }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) {
      return NextResponse.json({ errors: { cnic: 'A record with this CNIC or License Number already exists.' } }, { status: 409 });
    }
    throw err;
  }
}
