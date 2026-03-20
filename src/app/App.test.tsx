import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadApp(options: { isLoggedIn: boolean; quickAdd?: boolean }) {
  vi.resetModules();
  window.history.pushState({}, '', options.quickAdd ? '/?quickAdd=1' : '/');

  vi.doMock('./context/TaskContext', () => ({
    TaskProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  }));
  vi.doMock('./components/Sidebar', () => ({
    Sidebar: () => <div>Sidebar Mock</div>,
  }));
  vi.doMock('./components/QuickAdd', () => ({
    QuickAdd: () => <div>QuickAdd Mock</div>,
  }));
  vi.doMock('./components/AuthGate', () => ({
    AuthGate: ({ onSuccess }: { onSuccess: () => void }) => (
      <button onClick={onSuccess}>AuthGate Mock</button>
    ),
  }));
  vi.doMock('./components/TaskListView', () => ({
    TaskListView: ({ onTaskSelect }: { onTaskSelect: (id: string | null) => void }) => (
      <button onClick={() => onTaskSelect('task-1')}>TaskListView Mock</button>
    ),
  }));
  vi.doMock('./components/TaskDetailPanel', () => ({
    TaskDetailPanel: ({ taskId }: { taskId: string }) => <div>Detail:{taskId}</div>,
  }));
  vi.doMock('./lib/auth', () => ({
    auth: {
      isLoggedIn: vi.fn().mockResolvedValue(options.isLoggedIn),
    },
  }));

  const module = await import('./App');
  return module.default;
}

describe('App', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('renders quick add mode when quickAdd query exists', async () => {
    const App = await loadApp({ isLoggedIn: false, quickAdd: true });

    render(<App />);

    expect(await screen.findByText('QuickAdd Mock')).toBeTruthy();
  });

  it('renders auth gate when user is not logged in', async () => {
    const App = await loadApp({ isLoggedIn: false });

    render(<App />);

    expect(await screen.findByText('AuthGate Mock')).toBeTruthy();
  });

  it('shows detail panel after selecting a task when user is logged in', async () => {
    const App = await loadApp({ isLoggedIn: true });

    render(<App />);

    expect(await screen.findByText('Sidebar Mock')).toBeTruthy();
    fireEvent.click(screen.getByText('TaskListView Mock'));

    await waitFor(() => {
      expect(screen.getByText('Detail:task-1')).toBeTruthy();
    });
  });
});
