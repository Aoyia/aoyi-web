import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { addTaskMock } = vi.hoisted(() => ({
  addTaskMock: vi.fn(),
}));

vi.mock('../context/TaskContext', () => ({
  useTaskContext: () => ({
    lists: [
      { id: 'list-1', name: '收件箱', color: '#6366F1' },
      { id: 'list-2', name: '工作', color: '#10B981' },
    ],
    addTask: addTaskMock,
  }),
}));

import { QuickAdd } from './QuickAdd';

describe('QuickAdd', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (window as any).electronAPI = undefined;
  });

  it('submits trimmed title with default list and closes quick add when available', async () => {
    const hideQuickAdd = vi.fn();
    addTaskMock.mockResolvedValue('task-1');
    (window as any).electronAPI = { system: { hideQuickAdd } };

    render(<QuickAdd />);

    const input = screen.getByPlaceholderText('添加任务…');
    fireEvent.change(input, { target: { value: '  新任务  ' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(addTaskMock).toHaveBeenCalledWith({
      title: '新任务',
      listId: 'list-1',
    });
    await waitFor(() => {
      expect(hideQuickAdd).toHaveBeenCalled();
    });
  });

  it('closes quick add on Escape', () => {
    const hideQuickAdd = vi.fn();
    (window as any).electronAPI = { system: { hideQuickAdd } };

    render(<QuickAdd />);

    fireEvent.keyDown(screen.getByPlaceholderText('添加任务…'), { key: 'Escape' });

    expect(hideQuickAdd).toHaveBeenCalled();
  });
});
