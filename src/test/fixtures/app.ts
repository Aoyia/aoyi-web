import type { Task, TaskList } from '../../app/types';

export function makeList(overrides: Partial<TaskList> = {}): TaskList {
  return {
    id: 'list-1',
    name: '收件箱',
    color: '#6366F1',
    ...overrides,
  };
}

export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: '默认任务',
    description: '',
    completed: false,
    priority: 0,
    dueDate: null,
    dueTime: null,
    reminders: [],
    listId: 'list-1',
    tags: [],
    subtasks: [],
    repeat: 'none',
    createdAt: '2026-03-20T00:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}
