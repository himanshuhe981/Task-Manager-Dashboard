import type { Task } from './types';

type ViewTaskModalProps = {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
};

export const ViewTaskModal = ({ isOpen, task, onClose }: ViewTaskModalProps) => {
  if (!isOpen || !task) return null;

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('en-US', {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(new Date(value));

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal modal--view" onClick={(e) => e.stopPropagation()}>
        <header className="modal__header">
          <h2>Task Details</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </header>
        <div className="modal__body modal__body--view">
          <div className="view-field">
            <label>Task ID</label>
            <div className="view-value">#{task.id}</div>
          </div>

          <div className="view-field">
            <label>Title</label>
            <div className="view-value">{task.title}</div>
          </div>

          <div className="view-field">
            <label>Description</label>
            <div className="view-value view-value--multiline">{task.description}</div>
          </div>

          <div className="view-field">
            <label>Created At</label>
            <div className="view-value">{formatDate(task.createdAt)}</div>
          </div>
        </div>
        <footer className="modal__footer">
          <button type="button" onClick={onClose}>
            Close
          </button>
        </footer>
      </div>
    </div>
  );
};

