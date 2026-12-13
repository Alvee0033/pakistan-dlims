import { requireAdmin } from '@/lib/auth';
import { listRecords } from '@/lib/records';
import { RecordsClient } from './records-client';

export const dynamic = 'force-dynamic';

export default async function AdminRecordsPage() {
  const admin = await requireAdmin();
  const records = listRecords();
  return <RecordsClient username={admin.username} initialRecords={records} />;
}
