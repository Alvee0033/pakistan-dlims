import QRCode from 'qrcode';
import { getDb, type LicenseRecordRow } from './db';
import type { RecordInput } from './validation';

export type PublicRecord = {
  id: number;
  cnicClean: string;
  cnicFormatted: string;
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
  createdAt: string;
  updatedAt: string;
};

export function toPublicRecord(row: LicenseRecordRow): PublicRecord {
  return {
    id: row.id,
    cnicClean: row.cnic_clean,
    cnicFormatted: row.cnic_formatted,
    licenseNumber: row.license_number,
    name: row.name,
    fatherName: row.father_name,
    address: row.address,
    district: row.district,
    height: row.height,
    dob: row.dob,
    bloodGroup: row.blood_group,
    issueDate: row.issue_date,
    expiryDate: row.expiry_date,
    authority: row.authority,
    allowedVehicles: row.allowed_vehicles,
    emergencyContact: row.emergency_contact,
    status: row.status,
    photoData: row.photo_data || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listRecords(query = ''): PublicRecord[] {
  const db = getDb();
  const q = query.trim();
  if (!q) {
    return (db.prepare('SELECT * FROM records ORDER BY id DESC').all() as LicenseRecordRow[]).map(toPublicRecord);
  }
  const clean = q.replace(/\D/g, '');
  const like = `%${q}%`;
  const likeClean = clean ? `%${clean}%` : like;
  return (
    db
      .prepare(
        `SELECT * FROM records
         WHERE cnic_clean LIKE ? OR cnic_formatted LIKE ? OR license_number LIKE ? OR name LIKE ? OR district LIKE ?
         ORDER BY id DESC`
      )
      .all(likeClean, like, like, like, like) as LicenseRecordRow[]
  ).map(toPublicRecord);
}

export function findByCnic(raw: string): PublicRecord | null {
  const clean = raw.replace(/\D/g, '');
  if (!clean) return null;
  const row = getDb().prepare('SELECT * FROM records WHERE cnic_clean = ?').get(clean) as LicenseRecordRow | undefined;
  return row ? toPublicRecord(row) : null;
}

export function findById(id: number): PublicRecord | null {
  const row = getDb().prepare('SELECT * FROM records WHERE id = ?').get(id) as LicenseRecordRow | undefined;
  return row ? toPublicRecord(row) : null;
}

export function createRecord(input: RecordInput & { cnicClean: string; cnicFormatted: string }): PublicRecord {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO records (
        cnic_clean, cnic_formatted, license_number, name, father_name,
        address, district, height, dob, blood_group,
        issue_date, expiry_date, authority, allowed_vehicles, emergency_contact, status, photo_data
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.cnicClean,
      input.cnicFormatted,
      input.licenseNumber,
      input.name,
      input.fatherName,
      input.address,
      input.district,
      input.height,
      input.dob,
      input.bloodGroup,
      input.issueDate,
      input.expiryDate,
      input.authority,
      input.allowedVehicles,
      input.emergencyContact,
      input.status,
      input.photoData || null
    );
  return findById(Number(res.lastInsertRowid))!;
}

export function updateRecord(id: number, input: RecordInput & { cnicClean: string; cnicFormatted: string }): PublicRecord | null {
  const existing = findById(id);
  if (!existing) return null;
  getDb()
    .prepare(
      `UPDATE records SET
        cnic_clean = ?, cnic_formatted = ?, license_number = ?, name = ?, father_name = ?,
        address = ?, district = ?, height = ?, dob = ?, blood_group = ?,
        issue_date = ?, expiry_date = ?, authority = ?, allowed_vehicles = ?, emergency_contact = ?, status = ?,
        photo_data = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(
      input.cnicClean,
      input.cnicFormatted,
      input.licenseNumber,
      input.name,
      input.fatherName,
      input.address,
      input.district,
      input.height,
      input.dob,
      input.bloodGroup,
      input.issueDate,
      input.expiryDate,
      input.authority,
      input.allowedVehicles,
      input.emergencyContact,
      input.status,
      input.photoData || existing.photoData || null,
      id
    );
  return findById(id);
}

export function deleteRecord(id: number): boolean {
  return getDb().prepare('DELETE FROM records WHERE id = ?').run(id).changes > 0;
}

export async function generateQrDataUrl(_origin: string, cnicClean: string): Promise<string> {
  const base = process.env.QR_REDIRECT_BASE || 'https://www.dlimss.com/punjab';
  const target = `${base.replace(/\/$/, '')}/${encodeURIComponent(cnicClean)}`;
  return QRCode.toDataURL(target, { width: 280, margin: 1, errorCorrectionLevel: 'M' });
}
