export type RecordInput = {
  cnic: string;
  licenseNumber: string;
  name: string;
  fatherName: string;
  address: string;
  district: string;
  height: string;
  dob: string;
  bloodGroup: string;
  issueDate: string;
  expiryDate: string;
  authority: string;
  allowedVehicles: string;
  emergencyContact: string;
  status: string;
  photoData: string;
};

export function normalizeCnic(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function formatCnic(clean: string): string {
  if (clean.length !== 13) return clean;
  return `${clean.slice(0, 5)}-${clean.slice(5, 12)}-${clean.slice(12)}`;
}

export function normalizeDateDisplay(raw: string): string {
  const s = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) return `${iso[3]}-${iso[2]}-${iso[1]}`;
  return s;
}

export function toIsoInputDate(raw: string): string {
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const dmy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return s;
}

export function validateRecord(value: unknown): { data?: RecordInput & { cnicClean: string; cnicFormatted: string }; errors: Record<string, string> } {
  const input = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const text = (key: keyof RecordInput) => (typeof input[key] === 'string' ? (input[key] as string).trim() : '');

  const cnicRaw = text('cnic') || '31304-8547177-1';
  const cnicClean = normalizeCnic(cnicRaw) || cnicRaw;
  const cnicFormatted = cnicClean.length === 13 ? formatCnic(cnicClean) : cnicRaw;

  const data: RecordInput & { cnicClean: string; cnicFormatted: string } = {
    cnic: cnicFormatted,
    cnicClean,
    cnicFormatted,
    licenseNumber: text('licenseNumber').toUpperCase(),
    name: text('name').toUpperCase(),
    fatherName: text('fatherName').toUpperCase(),
    address: text('address').toUpperCase(),
    district: text('district').toUpperCase(),
    height: text('height'),
    dob: normalizeDateDisplay(text('dob')),
    bloodGroup: text('bloodGroup').toUpperCase(),
    issueDate: normalizeDateDisplay(text('issueDate')),
    expiryDate: normalizeDateDisplay(text('expiryDate')),
    authority: text('authority').toUpperCase() || 'PUNJAB',
    allowedVehicles: text('allowedVehicles').toUpperCase() || 'M.CYCLE, M.CAR/JEEP',
    emergencyContact: text('emergencyContact'),
    status: text('status') || 'Valid',
    photoData: text('photoData'),
  };

  const errors: Record<string, string> = {};
  if (!cnicRaw) errors.cnic = 'CNIC is required.';
  if (!data.licenseNumber || data.licenseNumber.length > 40) errors.licenseNumber = 'License Number is required (up to 40 chars).';
  if (!data.name || data.name.length > 120) errors.name = 'Name is required.';
  if (!data.fatherName || data.fatherName.length > 120) errors.fatherName = 'Father / Husband Name is required.';
  if (!data.address || data.address.length > 240) errors.address = 'Address is required.';
  if (!data.district || data.district.length > 80) errors.district = 'District is required.';
  if (!data.dob) errors.dob = 'Date of Birth is required.';
  if (!data.issueDate) errors.issueDate = 'Issue Date is required.';
  if (!data.expiryDate) errors.expiryDate = 'Expiry Date is required.';

  if (data.photoData) {
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data.photoData);
    if (!match || Buffer.byteLength(match[2], 'base64') > 1_200_000) {
      errors.photoData = 'Upload a PNG, JPG, or WebP under 1.2 MB.';
    }
  }

  return { data: Object.keys(errors).length ? undefined : data, errors };
}
