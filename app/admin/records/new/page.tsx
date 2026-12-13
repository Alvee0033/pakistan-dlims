import { requireAdmin } from '@/lib/auth';
import { findById } from '@/lib/records';
import { toIsoInputDate, type RecordInput } from '@/lib/validation';
import { RecordForm } from './record-form';

export const dynamic = 'force-dynamic';

export default async function NewRecordPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const editId = sp?.edit ? Number(sp.edit) : null;
  const existing = editId ? findById(editId) : null;

  const initialRecord: RecordInput | undefined = existing
    ? {
        cnic: existing.cnicFormatted,
        licenseNumber: existing.licenseNumber,
        name: existing.name,
        fatherName: existing.fatherName,
        address: existing.address,
        district: existing.district,
        height: existing.height,
        dob: toIsoInputDate(existing.dob),
        bloodGroup: existing.bloodGroup,
        issueDate: toIsoInputDate(existing.issueDate),
        expiryDate: toIsoInputDate(existing.expiryDate),
        authority: existing.authority,
        allowedVehicles: existing.allowedVehicles,
        emergencyContact: existing.emergencyContact,
        status: existing.status,
        photoData: existing.photoData,
      }
    : undefined;

  return <RecordForm username={admin.username} initialRecord={initialRecord} editId={existing?.id ?? null} />;
}
