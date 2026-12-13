import type { RecordInput } from '@/lib/validation';

export type CardData = Partial<RecordInput> & {
  cnicFormatted?: string;
  cnicClean?: string;
};

export function PakistanCard({
  record,
  qr,
  useDefaultMedia = false,
}: {
  record: CardData;
  qr?: string;
  useDefaultMedia?: boolean;
}) {
  const photoSrc = record.photoData || (useDefaultMedia ? '/sample-photo.png' : '');
  const cnicDisplay = record.cnicFormatted || record.cnic || '';

  return (
    <div className="pk-card-pair">
      <div className="pk-card-sheet">
        <div className="pk-card-canvas pk-front" id="pk-card-front">
          <img
            src="/card-front.png"
            alt="Punjab Driving License Front"
            className="pk-card-bg"
            loading="eager"
            decoding="sync"
          />

          <div className="pk-f pk-license-no">{record.licenseNumber || ''}</div>

          {photoSrc && (
            <>
              <div className="pk-photo-box">
                <img src={photoSrc} alt="Holder Portrait" />
              </div>
              <div className="pk-mini-photo-box">
                <img src={photoSrc} alt="Holder Mini Portrait" />
              </div>
            </>
          )}

          <img
            src="/card-hologram.png"
            alt=""
            aria-hidden="true"
            className="pk-hologram-overlay"
            loading="eager"
            decoding="sync"
          />

          <div className="pk-f pk-val pk-name">{record.name || ''}</div>
          <div className="pk-f pk-val pk-father">{record.fatherName || ''}</div>
          <div className="pk-f pk-val pk-address">{record.address || ''}</div>
          <div className="pk-f pk-val pk-height">{record.height || ''}</div>
          <div className="pk-f pk-val pk-cnic">{cnicDisplay}</div>
          <div className="pk-f pk-val pk-dob">{record.dob || ''}</div>
          <div className="pk-f pk-val pk-blood">{record.bloodGroup || ''}</div>
          <div className="pk-f pk-val pk-issue">{record.issueDate || ''}</div>
          <div className="pk-f pk-val pk-expiry">{record.expiryDate || ''}</div>
        </div>
      </div>

      <div className="pk-card-sheet">
        <div className="pk-card-canvas pk-back" id="pk-card-back">
          <img
            src="/card-back.png"
            alt="Punjab Driving License Back"
            className="pk-card-bg"
            loading="eager"
            decoding="sync"
          />
          {qr && (
            <div className="pk-qr-box">
              <img src={qr} alt="Verification QR Code" />
            </div>
          )}
          {record.emergencyContact && (
            <div className="pk-f pk-emergency">{record.emergencyContact}</div>
          )}
        </div>
      </div>
    </div>
  );
}
