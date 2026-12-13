import { findByCnic } from '@/lib/records';
import { VerifyClient } from './verify-client';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ s?: string }>;
}) {
  const sp = await searchParams;
  const rawQuery = typeof sp?.s === 'string' ? sp.s.trim() : '';
  const clean = rawQuery.replace(/\D/g, '');
  const initialRecord = clean.length === 13 ? findByCnic(clean) : null;
  const initialError =
    rawQuery && !initialRecord
      ? clean.length !== 13
        ? 'Please enter a valid 13-digit CNIC without dashes.'
        : 'No driving license record found for this CNIC.'
      : '';

  return (
    <VerifyClient
      initialQuery={clean || rawQuery}
      initialRecord={initialRecord}
      initialError={initialError}
    />
  );
}
