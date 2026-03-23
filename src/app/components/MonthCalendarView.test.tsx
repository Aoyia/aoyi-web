import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeList, makeTask } from '../../test/fixtures/app';
import { MonthCalendarView } from './MonthCalendarView';

const mockUseTaskContext = vi.fn();
const { preferencesGet, preferencesUpdate } = vi.hoisted(() => ({
  preferencesGet: vi.fn(),
  preferencesUpdate: vi.fn(),
}));

vi.mock('../context/TaskContext', () => ({
  useTaskContext: () => mockUseTaskContext(),
}));

vi.mock('../lib/api', () => ({
  apiPreferences: {
    get: preferencesGet,
    update: preferencesUpdate,
  },
}));

describe('MonthCalendarView', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-20T09:00:00'));
    mockUseTaskContext.mockReset();
    preferencesGet.mockReset();
    preferencesUpdate.mockReset();
    preferencesGet.mockResolvedValue({ monthShowCompleted: true });
    preferencesUpdate.mockImplementation(async payload => ({
      monthShowCompleted: payload.monthShowCompleted ?? true,
    }));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders month header and visible tasks in the calendar grid', async () => {
    mockUseTaskContext.mockReturnValue({
      tasks: [
        makeTask({ id: 'task-1', title: '今天任务', dueDate: '2026-03-20', dueTime: '09:00', priority: 2 }),
        makeTask({ id: 'task-2', title: '第二条任务', dueDate: '2026-03-20', dueTime: '10:00', priority: 1 }),
        makeTask({ id: 'task-3', title: '第三条任务', dueDate: '2026-03-20', dueTime: '11:00', priority: 1 }),
      ],
      lists: [makeList()],
      addTask: vi.fn(),
      updateTask: vi.fn(),
    });

    render(<MonthCalendarView selectedTaskId={null} onTaskSelect={vi.fn()} onModeChange={vi.fn()} />);

    expect(screen.getByText('2026年3月')).toBeTruthy();
    expect(screen.getByText('今天任务')).toBeTruthy();
    expect(screen.getByText('第二条任务')).toBeTruthy();
    expect(screen.queryByText('第三条任务')).toBeNull();
    expect(screen.getByTestId('month-more-2026-03-20')).toBeTruthy();
  });

  it('switches to the day view when clicking +X more', async () => {
    mockUseTaskContext.mockReturnValue({
      tasks: [
        makeTask({ id: 'task-1', title: '今天任务', dueDate: '2026-03-20', dueTime: '09:00' }),
        makeTask({ id: 'task-2', title: '第二条任务', dueDate: '2026-03-20', dueTime: '10:00' }),
        makeTask({ id: 'task-3', title: '第三条任务', dueDate: '2026-03-20', dueTime: '11:00' }),
      ],
      lists: [makeList()],
      addTask: vi.fn(),
      updateTask: vi.fn(),
    });

    render(<MonthCalendarView selectedTaskId={null} onTaskSelect={vi.fn()} onModeChange={vi.fn()} />);

    expect(screen.getByText('2026年3月')).toBeTruthy();
    fireEvent.click(screen.getByTestId('month-more-2026-03-20'));

    expect(screen.getByTestId('month-day-view')).toBeTruthy();
    expect(screen.getByText('第三条任务')).toBeTruthy();
    fireEvent.click(screen.getByTestId('month-day-back'));
    await vi.runAllTimersAsync();
    expect(screen.getByTestId('month-calendar-view')).toBeTruthy();
  });

  it('opens the create dialog on day double click and creates a highlighted task', async () => {
    const addTask = vi.fn().mockResolvedValue('task-new');

    mockUseTaskContext.mockReturnValue({
      tasks: [],
      lists: [makeList()],
      addTask,
      updateTask: vi.fn(),
    });

    render(<MonthCalendarView selectedTaskId={null} onTaskSelect={vi.fn()} onModeChange={vi.fn()} />);

    expect(screen.getByText('2026年3月')).toBeTruthy();
    fireEvent.doubleClick(screen.getByTestId('month-cell-2026-03-20'));

    expect(screen.getByTestId('month-create-dialog')).toBeTruthy();
    fireEvent.change(screen.getByTestId('month-create-title'), { target: { value: '新建月历任务' } });
    fireEvent.click(screen.getByTestId('month-create-submit'));
    await Promise.resolve();
    await Promise.resolve();

    expect(addTask).toHaveBeenCalledWith(
      expect.objectContaining({
        title: '新建月历任务',
        dueDate: '2026-03-20',
      }),
    );
  });

  it('updates the completed filter through the preferences api', async () => {
    mockUseTaskContext.mockReturnValue({
      tasks: [
        makeTask({ id: 'done-task', title: '已完成任务', dueDate: '2026-03-20', completed: true }),
      ],
      lists: [makeList()],
      addTask: vi.fn(),
      updateTask: vi.fn(),
    });

    render(<MonthCalendarView selectedTaskId={null} onTaskSelect={vi.fn()} onModeChange={vi.fn()} />);

    expect(screen.getByText('2026年3月')).toBeTruthy();
    fireEvent.click(screen.getByTestId('month-filter-button'));
    fireEvent.click(screen.getByTestId('month-filter-show-completed'));
    await Promise.resolve();

    expect(preferencesUpdate).toHaveBeenCalledWith({ monthShowCompleted: false });
  });
});
