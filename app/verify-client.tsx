'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { PublicRecord } from '@/lib/records';

export function VerifyClient({
  initialQuery,
  initialRecord,
  initialError,
}: {
  initialQuery: string;
  initialRecord: PublicRecord | null;
  initialError: string;
}) {
  const [cnic, setCnic] = useState(initialQuery);
  const [record, setRecord] = useState<PublicRecord | null>(initialRecord);
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = cnic.replace(/\D/g, '');
    setError('');
    if (clean.length !== 13) {
      setRecord(null);
      setError('Please enter a valid 13-digit CNIC without dashes.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/verify?s=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok || !data.record) {
        setRecord(null);
        setError(data.error || 'No driving license record found for this CNIC.');
        return;
      }
      setRecord(data.record);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `/?s=${encodeURIComponent(clean)}`);
      }
    } catch {
      setRecord(null);
      setError('Could not verify license right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header className="dlims-header">
        <div className="dlims-header-inner">
          <Link href="/" aria-label="DLIMS Home">
            <img src="/dlims-logo.png" alt="DLIMS Logo" className="dlims-logo" />
          </Link>
          <nav className="dlims-nav" aria-label="Main navigation">
            <Link href="/" className="is-active">Home</Link>
            <a href="#licensing-centers">Licensing Centers</a>
            <a href="#license-info">License Info</a>
            <a href="#downloads">Downloads</a>
            <a href="#about-pitb">About PITB</a>
          </nav>
        </div>
      </header>

      <main className="main-form-container">
        <form className="form-box" onSubmit={onSubmit}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <label className="form-label" htmlFor="cnicField">
              Enter CNIC *
            </label>
            <input
              id="cnicField"
              type="text"
              maxLength={15}
              className="form-input"
              placeholder="CNIC without dashes. e.g., (1111122222223)"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
            />
          </div>
          <div style={{ paddingTop: 30, flexShrink: 0 }}>
            <button type="submit" className="verify-btn" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify Licence'}
            </button>
          </div>
        </form>

        {loading && (
          <div className="loader-wrap">
            <span>Loading...</span>
          </div>
        )}

        {error && (
          <div style={{ maxWidth: 1100, margin: '16px auto 0' }}>
            <div className="alert alert-danger">{error}</div>
          </div>
        )}

        {record && (
          <div className="result-outer">
            <div className="result-card">
              <div className="result-avatar-wrap">
                <img src="/default-avatar.png" alt="User Photo" className="result-avatar" />
              </div>

              <div className="section-heading">User Information</div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">CNIC:</span>
                  <span className="info-value">{record.cnicClean}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Name:</span>
                  <span className="info-value">{record.name}</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">Father/Husband Name:</span>
                  <span className="info-value">{record.fatherName}</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">District:</span>
                  <span className="info-value">{record.district}</span>
                </div>
              </div>

              <div className="section-heading">License Information</div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">License Number:</span>
                  <span className="info-value">{record.licenseNumber}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Issue Date:</span>
                  <span className="info-value">{record.issueDate}</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">Valid From:</span>
                  <span className="info-value">{record.issueDate}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Valid To:</span>
                  <span className="info-value">{record.expiryDate}</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">Allowed Vehicles:</span>
                  <span className="info-value">{record.allowedVehicles}</span>
                </div>
              </div>
              <div className="info-row">
                <div className="info-item">
                  <span className="info-label">Status:</span>
                  <span className="info-value status-valid">{record.status}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
