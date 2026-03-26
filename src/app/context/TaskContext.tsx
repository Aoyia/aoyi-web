import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Task, TaskList } from '../types';
import { apiTasks, apiLists } from '../lib/api';

interface TaskContextType {
  tasks: Task[];
  lists: TaskList[];
  loading: boolean;
  refreshTasks: () => Promise<void>;
  addTask: (data: Partial<Task> & { title: string }) => Promise<string>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  addList: (name: string, color: string) => Promise<string>;
  deleteList: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | null>(null);

// Detect Electron environment
const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;
const electron = isElectron ? (window as any).electronAPI : null;

// Unified data layer — Electron IPC or REST API
const data = {
  tasks: {
    list:     ()              => isElectron ? electron.tasks.list()       : apiTasks.list(),
    create:   (d: any)        => isElectron ? electron.tasks.create(d)    : apiTasks.create(d),
    update:   (id: string, d: any) => isElectron ? electron.tasks.update(id, d) : apiTasks.update(id, d),
    remove:   (id: string)    => isElectron ? electron.tasks.remove(id)   : apiTasks.remove(id),
    complete: (id: string)    => isElectron ? electron.tasks.complete(id) : apiTasks.complete(id),
    get:      (id: string)    => isElectron ? electron.tasks.get(id)      : apiTasks.get(id),
  },
  lists: {
    list:   ()                          => isElectron ? electron.lists.list()          : apiLists.list(),
    create: (name: string, color: string) => isElectron ? electron.lists.create(name, color) : apiLists.create(name, color),
    remove: (id: string)                => isElectron ? electron.lists.remove(id)     : apiLists.remove(id),
  },
};

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshTasks = useCallback(async () => {
    try {
      const fetchedTasks = await data.tasks.list();
      setTasks(fetchedTasks);
    } catch {
      // ignore refresh errors
    }
  }, []);

  // Initial load
  useEffect(() => {
    Promise.all([data.tasks.list(), data.lists.list()])
      .then(([fetchedTasks, fetchedLists]) => {
        setTasks(fetchedTasks);
        setLists(fetchedLists);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Dock badge — only in Electron
  useEffect(() => {
    if (!isElectron) return;
    const todayStr = new Date().toISOString().slice(0, 10);
    const count = tasks.filter(t => !t.completed && t.dueDate && t.dueDate <= todayStr).length;
    electron.system.setBadgeCount(count);
  }, [tasks]);

  // Listen for focus-task events from notifications
  useEffect(() => {
    if (!isElectron) return;
    const handler = (taskId: string) => {
      // Bubble up via custom event so App.tsx can select the task
      window.dispatchEvent(new CustomEvent('focusTask', { detail: taskId }));
    };
    electron.on('window:focusTask', handler);
    return () => electron.off('window:focusTask', handler);
  }, []);

  useEffect(() => {
    if (!isElectron) return;
    const handler = () => {
      void refreshTasks();
    };
    electron.on('task:updated', handler);
    return () => electron.off('task:updated', handler);
  }, [refreshTasks]);

  const addTask = useCallback(async (d: Partial<Task> & { title: string }): Promise<string> => {
    const created = await data.tasks.create(d);
    setTasks(prev => [created, ...prev]);
    return created.id;
  }, []);

  const updateTask = useCallback(async (task: Task): Promise<void> => {
    setTasks(prev => prev.map(t => (t.id === task.id ? task : t)));
    try {
      const updated = await data.tasks.update(task.id, task);
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    } catch (err) {
      try {
        const fresh = await data.tasks.get(task.id);
        setTasks(prev => prev.map(t => (t.id === fresh.id ? fresh : t)));
      } catch {
        // leave optimistic state
      }
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    setTasks(prev => prev.filter(t => t.id !== id));
    await data.tasks.remove(id);
  }, []);

  const toggleTask = useCallback(async (id: string): Promise<void> => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    if (!task.completed) {
      const updated = await data.tasks.complete(id);
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    } else {
      const updated = await data.tasks.update(id, { completed: false, completedAt: null });
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    }
  }, [tasks]);

  const addList = useCallback(async (name: string, color: string): Promise<string> => {
    const created = await data.lists.create(name, color);
    setLists(prev => [...prev, created]);
    return created.id;
  }, []);

  const deleteList = useCallback(async (id: string): Promise<void> => {
    setLists(prev => prev.filter(l => l.id !== id));
    setTasks(prev => prev.filter(t => t.listId !== id));
    await data.lists.remove(id);
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, lists, loading, refreshTasks, addTask, updateTask, deleteTask, toggleTask, addList, deleteList }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be inside TaskProvider');
  return ctx;
}
