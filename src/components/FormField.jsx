// FormField renders a single form field with its status treatment.
// All fields are editable regardless of their status.

export default function FormField({ fieldKey, label, field, multiline, onEdit }) {
  const { value, status, verified, flagReason } = field;

  const isEmpty = status === 'empty';
  const isNotAvailable = status === 'not-available';
  const isFlagged = status === 'flagged';
  const isFilling = status === 'filling';

  function handleChange(e) {
    onEdit(fieldKey, e.target.value);
  }

  return (
    <div
      className={[
        'form-field',
        `form-field--${status}`,
      ].join(' ')}
      id={`field-${fieldKey}`}
    >
      <label className="form-field-label" htmlFor={`input-${fieldKey}`}>
        {label}
        {verified && <span className="verified-badge" title="Mobile verified via OTP">Verified</span>}
        {isFlagged && <span className="flag-icon" aria-label="Flagged">!</span>}
      </label>

      {multiline ? (
        <textarea
          id={`input-${fieldKey}`}
          className={[
            'form-field-input',
            'form-field-input--textarea',
            isNotAvailable ? 'form-field-input--na' : '',
          ].join(' ')}
          value={isNotAvailable ? 'Not available' : value}
          onChange={handleChange}
          placeholder={isFilling ? 'Fetching…' : (isEmpty ? '—' : '')}
          rows={2}
          aria-describedby={isFlagged ? `flag-${fieldKey}` : undefined}
        />
      ) : (
        <input
          id={`input-${fieldKey}`}
          type="text"
          className={[
            'form-field-input',
            isNotAvailable ? 'form-field-input--na' : '',
          ].join(' ')}
          value={isNotAvailable ? 'Not available' : value}
          onChange={handleChange}
          placeholder={isFilling ? 'Fetching…' : (isEmpty ? '—' : '')}
          aria-describedby={isFlagged ? `flag-${fieldKey}` : undefined}
        />
      )}

      {isFlagged && flagReason && (
        <p id={`flag-${fieldKey}`} className="flag-reason">
          {flagReason}
        </p>
      )}
    </div>
  );
}
