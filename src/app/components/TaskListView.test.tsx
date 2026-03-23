import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeList, makeTask } from '../../test/fixtures/app';
import { TaskListView } from './TaskListView';

const mockUseTaskContext = vi.fn();

vi.mock('../context/TaskContext', () => ({
  useTaskContext: () => mockUseTaskContext(),
}));

vi.mock('./MonthCalendarView', () => ({
  MonthCalendarView: () => <div data-testid="month-calendar-mock">Month Calendar Mock</div>,
}));

describe('TaskListView', () => {
  it('delegates month view rendering to MonthCalendarView', () => {
    mockUseTaskContext.mockReturnValue({
      tasks: [makeTask({ dueDate: '2026-03-20' })],
      lists: [makeList()],
      addTask: vi.fn(),
      toggleTask: vi.fn(),
    });

    render(<TaskListView currentView="month" selectedTaskId={null} onTaskSelect={vi.fn()} />);

    expect(screen.getByTestId('month-calendar-mock')).toBeTruthy();
  });

  it('renders regular list content for non-month views', () => {
    mockUseTaskContext.mockReturnValue({
      tasks: [makeTask({ id: 'task-1', title: '普通任务', dueDate: '2026-03-20' })],
      lists: [makeList()],
      addTask: vi.fn(),
      toggleTask: vi.fn(),
    });

    render(<TaskListView currentView="all" selectedTaskId={null} onTaskSelect={vi.fn()} />);

    expect(screen.getByText('所有任务')).toBeTruthy();
    expect(screen.getByText('普通任务')).toBeTruthy();
  });
});
