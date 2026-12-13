import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type AdminRow = {
  id: number;
  username: string;
  password_hash: string;
  password_salt: string;
};

export type LicenseRecordRow = {
  id: number;
  cnic_clean: string;
  cnic_formatted: string;
  license_number: string;
  name: string;
  father_name: string;
  address: string;
  district: string;
  height: string;
  dob: string;
  blood_group: string;
  issue_date: string;
  expiry_date: string;
  authority: string;
  allowed_vehicles: string;
  emergency_contact: string;
  status: string;
  photo_data: string | null;
  created_at: string;
  updated_at: string;
};

let db: Database.Database | null = null;

function hashWithSalt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  return { hash: hashWithSalt(password, salt), salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const candidate = hashWithSalt(password, salt);
  return crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), Buffer.from(hash, 'hex'));
}

export function getDb(): Database.Database {
  if (db) return db;
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'pakistan_dlims.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cnic_clean TEXT NOT NULL UNIQUE,
      cnic_formatted TEXT NOT NULL,
      license_number TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      father_name TEXT NOT NULL,
      address TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      height TEXT NOT NULL DEFAULT '5.8',
      dob TEXT NOT NULL,
      blood_group TEXT NOT NULL DEFAULT 'B+',
      issue_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      authority TEXT NOT NULL DEFAULT 'PUNJAB',
      allowed_vehicles TEXT NOT NULL DEFAULT 'M.CYCLE, M.CAR/JEEP',
      emergency_contact TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Valid',
      photo_data TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const adminCount = (db.prepare('SELECT COUNT(*) as cnt FROM admins').get() as { cnt: number }).cnt;
  if (adminCount === 0) {
    const initialUser = process.env.ADMIN_USERNAME || 'admin';
    const initialPass = process.env.ADMIN_PASSWORD || 'admin123';
    const { hash, salt } = hashPassword(initialPass);
    db.prepare('INSERT INTO admins (username, password_hash, password_salt) VALUES (?, ?, ?)').run(initialUser, hash, salt);
  }

  const recordCount = (db.prepare('SELECT COUNT(*) as cnt FROM records').get() as { cnt: number }).cnt;
  if (recordCount === 0) {
    db.prepare(`
      INSERT INTO records (
        cnic_clean, cnic_formatted, license_number, name, father_name,
        address, district, height, dob, blood_group,
        issue_date, expiry_date, authority, allowed_vehicles, emergency_contact, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      '3130485471771',
      '31304-8547177-1',
      'DN-21-5992',
      'MUMTAZ AHMAD',
      'MEHAR DIN',
      'DAK KHANA KOT SABZAL, CHAK NO 173 N P, TEHSIL SADIQ ABAD, DISTRICT RAHIM YAR KHAN',
      'RAHIM YAR KHAN',
      '5.8',
      '18-07-1988',
      'B+',
      '23-05-2018',
      '22-05-2028',
      'PUNJAB',
      'M.CYCLE, M.CAR/JEEP',
      '',
      'Valid'
    );
  }

  return db;
}
