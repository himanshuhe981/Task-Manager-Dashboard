import { useState,  type FormEvent,  useEffect } from 'react';
import type { TaskPayload } from './types';
import { sanitizeInput } from '../utils/sanitize';


type TaskModalProps = {
  isOpen: boolean;
  title: string;
  initialValues?: TaskPayload;
  maxLengths: { title: number; description: number };
  onCancel: () => void;
  onSubmit: (payload: TaskPayload) => Promise<void>;
};

const defaultValues: TaskPayload = {
  title: '',
  description: '',
};

export const TaskModal = ({
  isOpen,
  title,
  initialValues,
  maxLengths,
  onCancel,
  onSubmit,
}: TaskModalProps) => {
  const [values, setValues] = useState<TaskPayload>(defaultValues);
  const [errors, setErrors] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValues(initialValues || defaultValues);
      setErrors(null);
    }
  }, [isOpen, initialValues]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanedTitle = sanitizeInput(values.title, maxLengths.title);
    const cleanedDescription = sanitizeInput(values.description, maxLengths.description);

    if (!cleanedTitle || !cleanedDescription) {
      setErrors('Title and description are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: cleanedTitle,
        description: cleanedDescription,
      });
    } catch (error) {
      setErrors(error instanceof Error ? error.message : 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="modal" onSubmit={handleSubmit}>
        <header className="modal__header">
          <h2>{title}</h2>
          <button type="button" className="icon-button" onClick={onCancel} aria-label="Close modal">
            ×
          </button>
        </header>
        <div className="modal__body">
          <label className="form-field">
            <span>Title</span>
            <input
              type="text"
              value={values.title}
              maxLength={maxLengths.title}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  title: event.target.value,
                }))
              }
              required
            />
            <small>{values.title.length}/{maxLengths.title}</small>
          </label>

          <label className="form-field">
            <span>Description</span>
            <textarea
              value={values.description}
              maxLength={maxLengths.description}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              rows={4}
              required
            />
            <small>{values.description.length}/{maxLengths.description}</small>
          </label>

          {errors ? <p className="form-error">{errors}</p> : null}
        </div>
        <footer className="modal__footer">
          <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Task'}
          </button>
        </footer>
      </form>
    </div>
  );
};

