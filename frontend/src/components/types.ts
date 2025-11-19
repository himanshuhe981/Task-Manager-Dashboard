export type Task = {
  id: number;
  title: string;
  description: string;
  notes: string | null;
  createdAt: string;
};

export type AuditLog = {
  id: number;
  timestamp: string;
  action: 'Create Task' | 'Update Task' | 'Delete Task' | string;
  taskId: number | null;
  updatedContent: Record<string, unknown> | null;
  notes: string | null;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: Pagination;
};

export type TaskPayload = {
  title: string;
  description: string;
  notes?: string | null;
};

