import type { AuditLog } from './types';

type LogCardProps = {
  log: AuditLog;
  onAddNotes: (logId: number, notes: string | null) => void;
};

const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

export const LogCard = ({ log, onAddNotes }: LogCardProps) => {
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('en-US', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));

  const actionClasses: Record<string, string> = {
    'Create Task': 'log-badge log-badge--create',
    'Update Task': 'log-badge log-badge--update',
    'Delete Task': 'log-badge log-badge--delete',
  };

  return (
    <div className="bento-card log-card">
      <div className="bento-card__header">
        <span className={actionClasses[log.action] || 'log-badge'}>{log.action}</span>
        <div className="bento-card__date">{formatDate(log.timestamp)}</div>
      </div>
      <div className="bento-card__content">
        <div className="log-card__info">
          <div className="log-card__item">
            <span className="log-card__label">Task ID:</span>
            <span className="log-card__value">{log.taskId ? `#${log.taskId}` : '—'}</span>
          </div>
          {log.updatedContent && Object.keys(log.updatedContent).length > 0 && (
            <div className="log-card__updated">
              <span className="log-card__label">Changes:</span>
              <div className="log-card__changes">
                {Object.entries(log.updatedContent).slice(0, 2).map(([key, value]) => (
                  <div key={key} className="log-card__change-item">
                    <span className="log-card__change-key">{key}:</span>
                    <span className="log-card__change-value" title={String(value)}>
                      {truncateText(String(value), 30)}
                    </span>
                  </div>
                ))}
                {Object.keys(log.updatedContent).length > 2 && (
                  <span className="log-card__more">+{Object.keys(log.updatedContent).length - 2} more</span>
                )}
              </div>
            </div>
          )}
        </div>
        {log.notes && (
          <div className="log-card__notes">
            <span className="log-card__notes-label">Notes:</span>
            <p className="log-card__notes-text" title={log.notes}>
              {truncateText(log.notes, 60)}
            </p>
          </div>
        )}
      </div>
      <div className="bento-card__actions">
        <button
          type="button"
          className="bento-btn bento-btn--notes"
          onClick={() => onAddNotes(log.id, log.notes)}
        >
          {log.notes ? 'Edit Notes' : 'Add Notes'}
        </button>
      </div>
    </div>
  );
};

