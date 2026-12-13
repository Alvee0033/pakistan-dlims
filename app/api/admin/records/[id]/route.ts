import { NextResponse } from 'next/server';
import { getCurrentAdmin, isSameOrigin } from '@/lib/auth';
import { deleteRecord, findById, updateRecord } from '@/lib/records';
import { validateRecord } from '@/lib/validation';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const record = findById(Number(id));
  return record ? NextResponse.json({ record }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
}

export async function PUT(req: Request, { params }: Ctx) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const body = await req.json().catch(() => null);
  const { data, errors } = validateRecord(body);
  if (!data) return NextResponse.json({ errors }, { status: 400 });

  try {
    const record = updateRecord(Number(id), data);
    return record ? NextResponse.json({ record }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) {
      return NextResponse.json({ errors: { cnic: 'Another record already uses this CNIC or License Number.' } }, { status: 409 });
    }
    throw err;
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  return deleteRecord(Number(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
}
