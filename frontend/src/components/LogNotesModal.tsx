import { FormEvent, useState, useEffect } from 'react';
import { sanitizeInput } from '../utils/sanitize';

type LogNotesModalProps = {
  isOpen: boolean;
  logId: number | null;
  currentNotes: string | null;
  maxLength: number;
  onSave: (logId: number, notes: string | null) => Promise<void>;
  onCancel: () => void;
};

export const LogNotesModal = ({
  isOpen,
  logId,
  currentNotes,
  maxLength,
  onSave,
  onCancel,
}: LogNotesModalProps) => {
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNotes(currentNotes || '');
      setError(null);
    }
  }, [isOpen, currentNotes]);

  if (!isOpen || !logId) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const cleanedNotes = notes.trim() ? sanitizeInput(notes.trim(), maxLength) : null;

    setSubmitting(true);
    try {
      await onSave(logId, cleanedNotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save notes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onCancel}>
      <form className="modal modal--notes" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <header className="modal__header">
          <h2>Add Notes to Audit Log</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Close modal"
          >
            ×
          </button>
        </header>
        <div className="modal__body">
          <label className="form-field">
            <span>Notes</span>
            <textarea
              value={notes}
              maxLength={maxLength}
              onChange={(e) => setNotes(e.target.value)}
              rows={6}
              placeholder="Add notes or comments about this audit log entry..."
            />
            <small>{notes.length}/{maxLength} characters</small>
          </label>
          {error ? <p className="form-error">{error}</p> : null}
        </div>
        <footer className="modal__footer">
          <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Notes'}
          </button>
        </footer>
      </form>
    </div>
  );
};

