'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { formatCnic, normalizeCnic, normalizeDateDisplay, type RecordInput } from '@/lib/validation';
import { PakistanCard } from '@/components/PakistanCard';
import { AdminShell } from '@/components/AdminShell';
import '@/components/pakistan-card.css';

const EMPTY_RECORD: RecordInput = {
  cnic: '',
  licenseNumber: '',
  name: '',
  fatherName: '',
  address: '',
  district: '',
  height: '',
  dob: '',
  bloodGroup: '',
  issueDate: '',
  expiryDate: '',
  authority: '',
  allowedVehicles: '',
  emergencyContact: '',
  status: '',
  photoData: '',
};

const DEMO_DEFAULTS: RecordInput = {
  cnic: '31304-8547177-1',
  licenseNumber: 'DN-21-5992',
  name: 'MUMTAZ AHMAD',
  fatherName: 'MEHAR DIN',
  address: 'DAK KHANA KOT SABZAL, CHAK NO 173 N P, TEHSIL SADIQ ABAD, DISTRICT RAHIM YAR KHAN',
  district: 'RAHIM YAR KHAN',
  height: '5.8',
  dob: '1988-07-18',
  bloodGroup: 'B+',
  issueDate: '2018-05-23',
  expiryDate: '2028-05-22',
  authority: 'PUNJAB',
  allowedVehicles: 'M.CYCLE, M.CAR/JEEP',
  emergencyContact: '',
  status: 'Valid',
  photoData: '',
};

const licenseFields: [keyof RecordInput, string, string?][] = [
  ['licenseNumber', 'License Number', 'text'],
  ['cnic', 'CNIC Number', 'text'],
  ['district', 'District', 'text'],
  ['allowedVehicles', 'Allowed Vehicles', 'text'],
  ['issueDate', 'Issue Date', 'date'],
  ['expiryDate', 'Expiry Date', 'date'],
];

const holderFields: [keyof RecordInput, string, string?][] = [
  ['name', 'Full Name', 'text'],
  ['fatherName', 'S/o W/o D/o (Father / Husband)', 'text'],
  ['dob', 'Date of Birth', 'date'],
  ['height', 'Height', 'text'],
  ['bloodGroup', 'Blood Group', 'text'],
  ['emergencyContact', 'Emergency Call No', 'text'],
  ['address', 'Address', 'text'],
  ['status', 'Verification Status', 'text'],
];

function mergeWithDefaults(form: RecordInput): RecordInput {
  return {
    cnic: form.cnic.trim() || DEMO_DEFAULTS.cnic,
    licenseNumber: form.licenseNumber.trim() || DEMO_DEFAULTS.licenseNumber,
    name: form.name.trim() || DEMO_DEFAULTS.name,
    fatherName: form.fatherName.trim() || DEMO_DEFAULTS.fatherName,
    address: form.address.trim() || DEMO_DEFAULTS.address,
    district: form.district.trim() || DEMO_DEFAULTS.district,
    height: form.height.trim() || DEMO_DEFAULTS.height,
    dob: form.dob.trim() || DEMO_DEFAULTS.dob,
    bloodGroup: form.bloodGroup.trim() || DEMO_DEFAULTS.bloodGroup,
    issueDate: form.issueDate.trim() || DEMO_DEFAULTS.issueDate,
    expiryDate: form.expiryDate.trim() || DEMO_DEFAULTS.expiryDate,
    authority: form.authority.trim() || DEMO_DEFAULTS.authority,
    allowedVehicles: form.allowedVehicles.trim() || DEMO_DEFAULTS.allowedVehicles,
    emergencyContact: form.emergencyContact.trim() || DEMO_DEFAULTS.emergencyContact,
    status: form.status.trim() || DEMO_DEFAULTS.status,
    photoData: form.photoData,
  };
}

function readUpload(file: File, onDone: (data: string) => void, onError: (msg: string) => void) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return onError('Use PNG, JPG, or WebP.');
  if (file.size > 1_200_000) return onError('Image must be under 1.2 MB.');
  const reader = new FileReader();
  reader.onload = () => typeof reader.result === 'string' && onDone(reader.result);
  reader.readAsDataURL(file);
}

export function RecordForm({
  username,
  initialRecord,
  editId,
}: {
  username: string;
  initialRecord?: RecordInput;
  editId?: number | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState<RecordInput>(initialRecord || EMPTY_RECORD);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [previewQr, setPreviewQr] = useState('');

  const merged = editId ? form : mergeWithDefaults(form);
  const cnicClean = normalizeCnic(merged.cnic);
  const previewRecord: RecordInput & { cnicFormatted: string } = {
    ...merged,
    cnicFormatted: formatCnic(cnicClean) || merged.cnic,
    dob: normalizeDateDisplay(merged.dob),
    issueDate: normalizeDateDisplay(merged.issueDate),
    expiryDate: normalizeDateDisplay(merged.expiryDate),
  };

  useEffect(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://dlvitp.com.pk';
    const target = `${base}/?s=${encodeURIComponent(cnicClean || '3130485471771')}`;
    QRCode.toDataURL(target, { width: 220, margin: 1, errorCorrectionLevel: 'M' }).then(setPreviewQr).catch(() => {});
  }, [cnicClean]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = editId ? form : mergeWithDefaults(form);
      const url = editId ? `/api/admin/records/${editId}` : '/api/admin/records';
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(Object.values(data.errors || {}).join(' ') || data.error || 'Could not save record.');
        return;
      }
      const savedId = data.record?.id || editId;
      router.push(savedId ? `/admin/card/${savedId}` : '/admin/records');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      username={username}
      active="new"
      title={editId ? 'Edit License Card' : 'New License Card'}
      subtitle={editId ? 'Update license details and preview live' : 'Leave any field blank to keep the default card data shown in the live preview'}
    >
      <div className="adm-split">
        <section className="adm-card">
          <div className="adm-card-head">
            <h2>{editId ? 'Update License Details' : 'Driver & License Details'}</h2>
            {!editId && <span className="adm-badge">Defaults Ready</span>}
          </div>
          <div className="adm-card-body">
            <form onSubmit={save}>
              <div className="adm-form-section">
                <h3 className="adm-form-section-title">License &amp; District</h3>
                <div className="adm-form-grid">
                  {licenseFields.map(([key, label, type]) => (
                    <div className="adm-field" key={key}>
                      <label>{label}</label>
                      <input
                        type={type || 'text'}
                        placeholder={!editId && type !== 'date' ? `Default: ${DEMO_DEFAULTS[key]}` : undefined}
                        value={form[key] || ''}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-form-section">
                <h3 className="adm-form-section-title">Holder &amp; Address</h3>
                <div className="adm-form-grid">
                  {holderFields.map(([key, label, type]) => (
                    <div className="adm-field" key={key}>
                      <label>{label}</label>
                      <input
                        type={type || 'text'}
                        placeholder={!editId && type !== 'date' && DEMO_DEFAULTS[key] ? `Default: ${DEMO_DEFAULTS[key]}` : undefined}
                        value={form[key] || ''}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-form-section">
                <h3 className="adm-form-section-title">Portrait Photo</h3>
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>Holder Photo (Optional — uses default if empty)</label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => e.target.files?.[0] && readUpload(e.target.files[0], (photoData) => setForm((f) => ({ ...f, photoData })), setError)}
                    />
                  </div>
                </div>
              </div>

              {error && <p className="admin-error">{error}</p>}

              <div style={{ marginTop: 18 }}>
                <button type="submit" className="admin-primary" disabled={saving}>
                  {saving ? 'Saving...' : editId ? 'Save Changes & View Card' : 'Create License & Generate QR'}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="adm-preview-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: 14 }}>Live Card Preview</strong>
            <span style={{ fontSize: 12, color: 'var(--adm-muted)' }}>Front &amp; Back</span>
          </div>
          <PakistanCard record={previewRecord} qr={previewQr} useDefaultMedia={!editId} />
        </section>
      </div>
    </AdminShell>
  );
}
