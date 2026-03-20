import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Task } from '../types';
import { makeList, makeTask } from '../../test/fixtures/app';

const { apiTasksMock, apiListsMock } = vi.hoisted(() => ({
  apiTasksMock: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    complete: vi.fn(),
    get: vi.fn(),
  },
  apiListsMock: {
    list: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock('../lib/api', () => ({
  apiTasks: apiTasksMock,
  apiLists: apiListsMock,
}));

import { TaskProvider, useTaskContext } from './TaskContext';

function Harness() {
  const { tasks, lists, loading, addTask, updateTask } = useTaskContext();
  const firstTask = tasks[0];

  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'ready'}</div>
      <div data-testid="lists">{lists.map((list) => list.name).join(',')}</div>
      <div data-testid="tasks">{tasks.map((task) => task.title).join(',')}</div>
      <button onClick={() => addTask({ title: '新增任务', listId: lists[0]?.id ?? 'list-1' })}>
        add task
      </button>
      <button
        onClick={() => {
          if (!firstTask) return;
          void updateTask({ ...firstTask, title: '乐观更新标题' }).catch(() => undefined);
        }}
      >
        update task
      </button>
    </div>
  );
}

describe('TaskProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiListsMock.list.mockResolvedValue([makeList()]);
  });

  it('loads initial tasks and lists, then adds a task', async () => {
    apiTasksMock.list.mockResolvedValue([makeTask({ title: '初始任务' })]);
    apiTasksMock.create.mockResolvedValue(makeTask({ id: 'task-2', title: '新增任务' }));

    render(
      <TaskProvider>
        <Harness />
      </TaskProvider>,
    );

    expect(await screen.findByText('ready')).toBeTruthy();
    expect(screen.getByTestId('lists').textContent).toContain('收件箱');
    expect(screen.getByTestId('tasks').textContent).toContain('初始任务');

    fireEvent.click(screen.getByText('add task'));

    await waitFor(() => {
      expect(screen.getByTestId('tasks').textContent).toContain('新增任务');
    });
    expect(apiTasksMock.create).toHaveBeenCalledWith({
      title: '新增任务',
      listId: 'list-1',
    });
  });

  it('rolls back optimistic updates by refetching task data when update fails', async () => {
    const initialTask = makeTask({ title: '旧标题' });
    const freshTask: Task = makeTask({ title: '服务端标题' });

    apiTasksMock.list.mockResolvedValue([initialTask]);
    apiTasksMock.update.mockRejectedValue(new Error('更新失败'));
    apiTasksMock.get.mockResolvedValue(freshTask);

    render(
      <TaskProvider>
        <Harness />
      </TaskProvider>,
    );

    expect(await screen.findByText('ready')).toBeTruthy();
    expect(screen.getByTestId('tasks').textContent).toContain('旧标题');

    fireEvent.click(screen.getByText('update task'));

    await waitFor(() => {
      expect(screen.getByTestId('tasks').textContent).toContain('服务端标题');
    });
    expect(apiTasksMock.get).toHaveBeenCalledWith('task-1');
  });
});
