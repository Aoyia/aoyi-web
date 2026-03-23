import React from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeList, makeTask } from '../../test/fixtures/app';
import { formatMonthGroupTitle } from '../lib/task-view';
import { TaskListView } from './TaskListView';

const mockUseTaskContext = vi.fn();

vi.mock('../context/TaskContext', () => ({
  useTaskContext: () => mockUseTaskContext(),
}));

describe('TaskListView', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the current month view with date groups', () => {
    const now = new Date('2026-03-20T09:00:00');
    vi.setSystemTime(now);

    mockUseTaskContext.mockReturnValue({
      tasks: [
        makeTask({ id: 'today-task', title: '今天任务', dueDate: '2026-03-20' }),
        makeTask({ id: 'month-task', title: '本月任务', dueDate: '2026-03-25' }),
        makeTask({ id: 'next-task', title: '下月任务', dueDate: '2026-04-02' }),
        makeTask({ id: 'no-date', title: '无日期任务', dueDate: null }),
      ],
      lists: [makeList()],
      addTask: vi.fn(),
      toggleTask: vi.fn(),
    });

    render(<TaskListView currentView="month" selectedTaskId={null} onTaskSelect={vi.fn()} />);

    expect(screen.getByText('本月')).toBeTruthy();
    expect(screen.getByText('2026年3月')).toBeTruthy();
    expect(screen.getByText('今天任务')).toBeTruthy();
    expect(screen.getByText('本月任务')).toBeTruthy();
    expect(screen.queryByText('下月任务')).toBeNull();
    expect(screen.queryByText('无日期任务')).toBeNull();
    expect(screen.getByTestId(`task-group-${formatMonthGroupTitle('2026-03-20', now)}`)).toBeTruthy();
    expect(screen.getByTestId(`task-group-${formatMonthGroupTitle('2026-03-25', now)}`)).toBeTruthy();
  });

  it('shows the month empty state when the current month has no task', () => {
    vi.setSystemTime(new Date('2026-03-20T09:00:00'));

    mockUseTaskContext.mockReturnValue({
      tasks: [
        makeTask({ id: 'next-task', title: '下月任务', dueDate: '2026-04-02' }),
        makeTask({ id: 'no-date', title: '无日期任务', dueDate: null }),
      ],
      lists: [makeList()],
      addTask: vi.fn(),
      toggleTask: vi.fn(),
    });

    render(<TaskListView currentView="month" selectedTaskId={null} onTaskSelect={vi.fn()} />);

    expect(screen.getByText('本月暂无任务')).toBeTruthy();
    expect(screen.getByText('为本月添加一个有截止日期的任务')).toBeTruthy();
  });
});
