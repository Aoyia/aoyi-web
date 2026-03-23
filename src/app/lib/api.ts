import { auth } from './auth';
import { Task, TaskList } from '../types';

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await auth.token();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? res.statusText);
  }
  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const apiAuth = {
  register: (email: string, password: string) =>
    request<{ access_token: string; userId: string; email: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    request<{ access_token: string; userId: string; email: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

// ── Tasks ─────────────────────────────────────────────────────────────────────

// Map frontend Task shape → backend CreateTaskDto / UpdateTaskDto
function toApiTask(task: Partial<Task>) {
  const { lunarRepeat, spacedRepeat, ...rest } = task as any;
  return {
    ...rest,
    // merge lunarRepeat/spacedRepeat into repeatExtra
    repeatExtra: lunarRepeat ?? spacedRepeat ?? rest.repeatExtra ?? undefined,
    // tags: string[] → backend expects string[]
    tags: rest.tags ?? [],
    subtasks: (rest.subtasks ?? []).map((s: any) => ({ id: s.id, title: s.title, completed: s.completed })),
  };
}

// Map backend Task response → frontend Task shape
function fromApiTask(t: any): Task {
  const repeatExtra = t.repeatExtra ?? null;
  return {
    id: t.id,
    title: t.title,
    description: t.description ?? '',
    completed: t.completed,
    completedAt: t.completedAt ?? null,
    priority: t.priority as 0 | 1 | 2 | 3,
    dueDate: t.dueDate ? t.dueDate.slice(0, 10) : null,
    dueTime: t.dueTime ?? null,
    reminders: t.reminders ?? [],
    listId: t.listId,
    tags: (t.tags ?? []).map((tag: any) => (typeof tag === 'string' ? tag : tag.name)),
    subtasks: (t.subtasks ?? []).map((s: any) => ({ id: s.id, title: s.title, completed: s.completed })),
    repeat: t.repeat ?? 'none',
    lunarRepeat: repeatExtra?.lunarDay != null ? repeatExtra : undefined,
    spacedRepeat: repeatExtra?.intervalsDays != null ? repeatExtra : undefined,
    createdAt: t.createdAt,
  };
}

export const apiTasks = {
  list: (params?: { listId?: string; completed?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.listId) qs.set('listId', params.listId);
    if (params?.completed !== undefined) qs.set('completed', String(params.completed));
    return request<any[]>(`/tasks${qs.toString() ? `?${qs}` : ''}`).then(ts => ts.map(fromApiTask));
  },
  create: (data: Partial<Task> & { title: string }) =>
    request<any>('/tasks', { method: 'POST', body: JSON.stringify(toApiTask(data)) }).then(fromApiTask),
  update: (id: string, data: Partial<Task>) =>
    request<any>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(toApiTask(data)) }).then(fromApiTask),
  get: (id: string) =>
    request<any>(`/tasks/${id}`).then(fromApiTask),
  complete: (id: string) =>
    request<any>(`/tasks/${id}/complete`, { method: 'PATCH' }).then(fromApiTask),
  remove: (id: string) =>
    request<void>(`/tasks/${id}`, { method: 'DELETE' }),
};

// ── Lists ─────────────────────────────────────────────────────────────────────

export const apiLists = {
  list: () => request<TaskList[]>('/lists'),
  create: (name: string, color: string) =>
    request<TaskList>('/lists', { method: 'POST', body: JSON.stringify({ name, color }) }),
  update: (id: string, data: Partial<TaskList>) =>
    request<TaskList>(`/lists/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id: string) => request<void>(`/lists/${id}`, { method: 'DELETE' }),
};

export interface UserPreferences {
  monthShowCompleted: boolean;
}

export const apiPreferences = {
  get: () => request<UserPreferences>('/preferences'),
  update: (data: Partial<UserPreferences>) =>
    request<UserPreferences>('/preferences', { method: 'PATCH', body: JSON.stringify(data) }),
};
