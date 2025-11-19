import type { AuditLog, PaginatedResponse, Task, TaskPayload } from './components/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

type FetchOptions = RequestInit & { skipJson?: boolean; authHeader?: string | null };

const request = async <T>(path: string, options: FetchOptions = {}): Promise<T> => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (options.authHeader) {
    headers.Authorization = options.authHeader;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options,
  });

  const handleError = async () => {
    let details = 'Unable to process request.';
    try {
      const data = await response.json();
      details = data.error || JSON.stringify(data);
    } catch {
      // ignore parse errors
    }
    throw new Error(details);
  };

  if (!response.ok) {
    await handleError();
  }

  if (options.skipJson) {
    return {} as T;
  }

  return response.json();
};

const mapTask = (row: any): Task => ({
  id: row.id,
  title: row.title,
  description: row.description,
  notes: row.notes || null,
  createdAt: row.created_at,
});

const mapLog = (row: any): AuditLog => ({
  id: row.id,
  timestamp: row.timestamp,
  action: row.action,
  taskId: row.task_id,
  updatedContent: row.updated_content,
  notes: row.notes || null,
});

export const fetchTasks = async (
  params: Partial<{ page: number; limit: number; search: string }>,
  authHeader: string | null,
): Promise<PaginatedResponse<Task>> => {
  const searchParams = new URLSearchParams();
  searchParams.set('page', String(params.page || 1));
  searchParams.set('limit', String(params.limit || 5));
  if (params.search) {
    searchParams.set('search', params.search);
  }

  const result = await request<PaginatedResponse<any>>(`/tasks?${searchParams.toString()}`, {
    authHeader,
  });
  return {
    data: result.data.map(mapTask),
    pagination: result.pagination,
  };
};

export const createTask = async (payload: TaskPayload, authHeader: string | null): Promise<Task> => {
  const result = await request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
    authHeader,
  });
  return mapTask(result);
};

export const updateTask = async (
  id: number,
  payload: TaskPayload,
  authHeader: string | null,
): Promise<Task> => {
  const result = await request<Task>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
    authHeader,
  });
  return mapTask(result);
};

export const deleteTask = async (id: number, authHeader: string | null): Promise<void> => {
  await request(`/tasks/${id}`, {
    method: 'DELETE',
    skipJson: true,
    authHeader,
  });
};

export const fetchLogs = async (
  params: Partial<{ page: number; limit: number }>,
  authHeader: string | null,
): Promise<PaginatedResponse<AuditLog>> => {
  const searchParams = new URLSearchParams();
  searchParams.set('page', String(params.page || 1));
  searchParams.set('limit', String(params.limit || 10));

  const result = await request<PaginatedResponse<any>>(`/logs?${searchParams.toString()}`, {
    authHeader,
  });
  return {
    data: result.data.map(mapLog),
    pagination: result.pagination,
  };
};

export const updateLogNotes = async (
  logId: number,
  notes: string | null,
  authHeader: string | null,
): Promise<AuditLog> => {
  const result = await request<AuditLog>(`/logs/${logId}/notes`, {
    method: 'PUT',
    body: JSON.stringify({ notes }),
    authHeader,
  });
  return mapLog(result);
};

