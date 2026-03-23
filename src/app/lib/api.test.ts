import { beforeEach, describe, expect, it, vi } from 'vitest';

const { tokenSpy } = vi.hoisted(() => ({
  tokenSpy: vi.fn(),
}));

vi.mock('./auth', () => ({
  auth: {
    token: tokenSpy,
  },
}));

describe('api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tokenSpy.mockResolvedValue('token-abc');
  });

  it('attaches auth header and maps task list responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ([
        {
          id: 'task-1',
          title: '服务端任务',
          description: null,
          completed: false,
          completedAt: null,
          priority: 2,
          dueDate: '2026-03-21T00:00:00.000Z',
          dueTime: '09:30',
          reminders: [],
          listId: 'list-1',
          tags: [{ name: '重要' }],
          subtasks: [{ id: 'sub-1', title: '子任务', completed: false }],
          repeat: 'none',
          repeatExtra: null,
          createdAt: '2026-03-20T00:00:00.000Z',
        },
      ]),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { apiTasks } = await import('./api');
    const tasks = await apiTasks.list({ completed: false });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3001/api/tasks?completed=false',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Authorization: 'Bearer token-abc',
        }),
      }),
    );
    expect(tasks).toEqual([
      expect.objectContaining({
        id: 'task-1',
        title: '服务端任务',
        description: '',
        dueDate: '2026-03-21',
        dueTime: '09:30',
        tags: ['重要'],
      }),
    ]);
  });

  it('throws readable error messages on failed responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      json: async () => ({ message: '参数错误' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { apiTasks } = await import('./api');

    await expect(apiTasks.remove('task-1')).rejects.toThrow('参数错误');
  });

  it('loads and updates user preferences', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ monthShowCompleted: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ monthShowCompleted: false }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const { apiPreferences } = await import('./api');
    const current = await apiPreferences.get();
    const updated = await apiPreferences.update({ monthShowCompleted: false });

    expect(current).toEqual({ monthShowCompleted: true });
    expect(updated).toEqual({ monthShowCompleted: false });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'http://localhost:3001/api/preferences',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ monthShowCompleted: false }),
      }),
    );
  });
});
