import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  isWeekend,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { Task } from '../types';

export interface CalendarTaskDay {
  date: Date;
  key: string;
  dayNumber: string;
  inCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  tasks: Task[];
  visibleTasks: Task[];
  hiddenCount: number;
}

export interface CalendarTaskWeek {
  key: string;
  days: CalendarTaskDay[];
}

export function compareCalendarTasks(a: Task, b: Task): number {
  if (a.completed !== b.completed) {
    return a.completed ? 1 : -1;
  }

  if (a.dueTime && b.dueTime) {
    if (a.dueTime !== b.dueTime) {
      return a.dueTime.localeCompare(b.dueTime);
    }
  } else if (a.dueTime || b.dueTime) {
    return a.dueTime ? -1 : 1;
  }

  if (b.priority !== a.priority) {
    return b.priority - a.priority;
  }

  return a.createdAt.localeCompare(b.createdAt);
}

export function getMonthCalendarRange(viewDate: Date) {
  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);

  return {
    start: startOfWeek(monthStart, { weekStartsOn: 0 }),
    end: endOfWeek(monthEnd, { weekStartsOn: 0 }),
  };
}

export function getMonthTitle(viewDate: Date): string {
  return format(viewDate, 'yyyy年M月');
}

export function getWeekdayLabels(): string[] {
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
}

export function getTasksForDate(tasks: Task[], dateKey: string, showCompleted: boolean): Task[] {
  return tasks
    .filter(task => task.dueDate === dateKey)
    .filter(task => showCompleted || !task.completed)
    .sort(compareCalendarTasks);
}

export function buildMonthCalendarWeeks(
  viewDate: Date,
  tasks: Task[],
  options: { showCompleted: boolean; visibleTaskLimit?: number },
): CalendarTaskWeek[] {
  const { start, end } = getMonthCalendarRange(viewDate);
  const allDays = eachDayOfInterval({ start, end });
  const visibleTaskLimit = options.visibleTaskLimit ?? 2;

  const days = allDays.map(date => {
    const key = format(date, 'yyyy-MM-dd');
    const dayTasks = getTasksForDate(tasks, key, options.showCompleted);

    return {
      date,
      key,
      dayNumber: format(date, 'd'),
      inCurrentMonth: isSameMonth(date, viewDate),
      isToday: isToday(date),
      isWeekend: isWeekend(date),
      tasks: dayTasks,
      visibleTasks: dayTasks.slice(0, visibleTaskLimit),
      hiddenCount: Math.max(dayTasks.length - visibleTaskLimit, 0),
    };
  });

  const weeks: CalendarTaskWeek[] = [];
  for (let index = 0; index < days.length; index += 7) {
    const weekDays = days.slice(index, index + 7);
    weeks.push({
      key: `week-${weekDays[0]?.key ?? index}`,
      days: weekDays,
    });
  }

  return weeks;
}

export function moveMonth(viewDate: Date, diff: number): Date {
  return addMonths(viewDate, diff);
}

