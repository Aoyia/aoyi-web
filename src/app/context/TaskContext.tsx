import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Task, TaskList } from '../types';
import { apiTasks, apiLists } from '../lib/api';

interface TaskContextType {
  tasks: Task[];
  lists: TaskList[];
  loading: boolean;
  addTask: (data: Partial<Task> & { title: string }) => Promise<string>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  addList: (name: string, color: string) => Promise<string>;
  deleteList: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | null>(null);


export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial load
  useEffect(() => {
    Promise.all([apiTasks.list(), apiLists.list()])
      .then(([fetchedTasks, fetchedLists]) => {
        setTasks(fetchedTasks);
        setLists(fetchedLists);
      })
      .catch(() => {
        // API unavailable — fall back to empty state, no crash
      })
      .finally(() => setLoading(false));
  }, []);

  const addTask = useCallback(async (data: Partial<Task> & { title: string }): Promise<string> => {
    const created = await apiTasks.create(data);
    setTasks(prev => [created, ...prev]);
    return created.id;
  }, []);

  const updateTask = useCallback(async (task: Task): Promise<void> => {
    // Snapshot before optimistic update for rollback
    setTasks(prev => {
      return prev.map(t => (t.id === task.id ? task : t));
    });
    try {
      const updated = await apiTasks.update(task.id, task);
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    } catch (err) {
      // Rollback: re-fetch this single task from server
      try {
        const fresh = await apiTasks.get(task.id);
        setTasks(prev => prev.map(t => (t.id === fresh.id ? fresh : t)));
      } catch {
        // If re-fetch also fails, leave optimistic state as-is
      }
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    setTasks(prev => prev.filter(t => t.id !== id));
    await apiTasks.remove(id);
  }, []);

  const toggleTask = useCallback(async (id: string): Promise<void> => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (!task.completed) {
      // Delegate to server — it handles repeat logic
      const updated = await apiTasks.complete(id);
      // Server may return the completed task; for repeat tasks it stays "not completed"
      // with a new dueDate. Either way, replace in state.
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    } else {
      // Un-complete: just patch completed=false
      const updated = await apiTasks.update(id, { completed: false, completedAt: null } as any);
      setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    }
  }, [tasks]);

  const addList = useCallback(async (name: string, color: string): Promise<string> => {
    const created = await apiLists.create(name, color);
    setLists(prev => [...prev, created]);
    return created.id;
  }, []);

  const deleteList = useCallback(async (id: string): Promise<void> => {
    setLists(prev => prev.filter(l => l.id !== id));
    setTasks(prev => prev.filter(t => t.listId !== id));
    await apiLists.remove(id);
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, lists, loading, addTask, updateTask, deleteTask, toggleTask, addList, deleteList }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be inside TaskProvider');
  return ctx;
}
