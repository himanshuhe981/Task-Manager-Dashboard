import type { Task } from './types';

type TaskCardProps = {
  task: Task;
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
};

const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

export const TaskCard = ({ task, onView, onEdit, onDelete }: TaskCardProps) => {
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('en-US', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));

  return (
    <div className="bento-card task-card">
      <div className="bento-card__header">
        <div className="bento-card__id">#{task.id}</div>
        <div className="bento-card__date">{formatDate(task.createdAt)}</div>
      </div>
      <div className="bento-card__content">
        <h3 className="bento-card__title" title={task.title}>
          {truncateText(task.title, 40)}
        </h3>
        <p className="bento-card__description" title={task.description}>
          {truncateText(task.description, 80)}
        </p>
      </div>
      <div className="bento-card__actions">
        <button type="button" className="bento-btn bento-btn--view" onClick={() => onView(task)}>
          View
        </button>
        <button type="button" className="bento-btn bento-btn--edit" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" className="bento-btn bento-btn--delete" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </div>
  );
};

