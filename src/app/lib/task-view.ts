import { format, isPast, isSameDay, isSameMonth, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { Task, ViewType } from '../types';

export interface MonthTaskGroup {
  key: string;
  title: string;
  isToday: boolean;
  tasks: Task[];
}

function isDueDateOverdue(dueDate: string, now: Date): boolean {
  return isPast(parseISO(`${dueDate}T23:59:59`)) && dueDate !== format(now, 'yyyy-MM-dd');
}

export function isTaskInTodayView(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate) return false;
  const todayStr = format(now, 'yyyy-MM-dd');
  if (task.dueDate === todayStr) return true;
  return !task.completed && isDueDateOverdue(task.dueDate, now);
}

export function isTaskInUpcomingView(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate) return false;
  const todayStr = format(now, 'yyyy-MM-dd');
  const in7Days = format(new Date(now.getTime() + 7 * 86400000), 'yyyy-MM-dd');
  return task.dueDate > todayStr && task.dueDate <= in7Days;
}

export function isTaskInMonthView(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate) return false;
  return isSameMonth(parseISO(task.dueDate), now);
}

export function filterTasksByView(tasks: Task[], currentView: ViewType, now: Date = new Date()): Task[] {
  if (currentView === 'today') {
    return tasks.filter(task => isTaskInTodayView(task, now));
  }
  if (currentView === 'upcoming') {
    return tasks.filter(task => isTaskInUpcomingView(task, now));
  }
  if (currentView === 'month') {
    return tasks.filter(task => isTaskInMonthView(task, now));
  }
  if (currentView === 'all') {
    return tasks;
  }
  return tasks.filter(task => task.listId === currentView);
}

export function compareMonthTasks(a: Task, b: Task): number {
  if (a.completed !== b.completed) {
    return a.completed ? 1 : -1;
  }

  if (b.priority !== a.priority) {
    return b.priority - a.priority;
  }

  if (a.dueTime && b.dueTime) {
    if (a.dueTime !== b.dueTime) {
      return a.dueTime.localeCompare(b.dueTime);
    }
  } else if (a.dueTime || b.dueTime) {
    return a.dueTime ? -1 : 1;
  }

  return a.createdAt.localeCompare(b.createdAt);
}

export function formatMonthGroupTitle(dateKey: string, now: Date = new Date()): string {
  const date = parseISO(dateKey);
  const baseLabel = format(date, 'M月d日 EEE', { locale: zhCN });
  return isSameDay(date, now) && isSameMonth(date, now) ? `${baseLabel} · 今天` : baseLabel;
}

export function buildMonthTaskGroups(tasks: Task[], now: Date = new Date()): MonthTaskGroup[] {
  const taskMap = new Map<string, Task[]>();

  tasks
    .filter(task => isTaskInMonthView(task, now) && task.dueDate)
    .forEach(task => {
      const dateKey = task.dueDate as string;
      const groupTasks = taskMap.get(dateKey) ?? [];
      groupTasks.push(task);
      taskMap.set(dateKey, groupTasks);
    });

  return [...taskMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, groupTasks]) => ({
      key,
      title: formatMonthGroupTitle(key, now),
      isToday: key === format(now, 'yyyy-MM-dd'),
      tasks: [...groupTasks].sort(compareMonthTasks),
    }));
}
