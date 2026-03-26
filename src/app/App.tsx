import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Toaster } from 'sonner';
import { TaskProvider } from './context/TaskContext';
import { Sidebar } from './components/Sidebar';
import { TaskListView } from './components/TaskListView';
import { TaskDetailPanel } from './components/TaskDetailPanel';
import { AuthGate } from './components/AuthGate';
import { QuickAdd } from './components/QuickAdd';
import AiHome from './pages/AiHome';
import { auth } from './lib/auth';
import { ViewType } from './types';

const isQuickAdd = new URLSearchParams(window.location.search).has('quickAdd');
const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;

const LAYOUT_STORAGE_KEY = 'layout:threePane:v1';
const DEFAULT_LEFT_WIDTH = 240;
const DEFAULT_RIGHT_WIDTH = 380;
const MIN_LEFT_WIDTH = 220;
const MIN_MIDDLE_WIDTH = 420;
const MIN_RIGHT_WIDTH = 320;
const RESIZER_WIDTH = 6;

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(null); // null = checking
  const [currentView, setCurrentView] = useState<ViewType>('today');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [monthMode, setMonthMode] = useState<'grid' | 'day'>('grid');
  const containerRef = useRef<HTMLDivElement>(null);

  const [leftWidth, setLeftWidth] = useState(DEFAULT_LEFT_WIDTH);
  const [rightWidth, setRightWidth] = useState(DEFAULT_RIGHT_WIDTH);
  const leftWidthRef = useRef(leftWidth);
  const rightWidthRef = useRef(rightWidth);

  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ left: number; right: number } | null>(null);

  const dragStateRef = useRef<
    | null
    | {
        type: 'left' | 'right';
        startX: number;
        startLeft: number;
        startRight: number;
        containerWidth: number;
      }
  >(null);

  // Async auth check on mount — Electron desktop mode skips auth (offline-first, no backend)
  useEffect(() => {
    if (isElectron) {
      setAuthed(true);
    } else {
      auth.isLoggedIn().then(setAuthed);
    }
  }, []);

  useEffect(() => {
    if (!isElectron) return;
    const handler = (event: Event) => {
      setSelectedTaskId((event as CustomEvent<string | null>).detail ?? null);
    };
    window.addEventListener('focusTask', handler);
    return () => window.removeEventListener('focusTask', handler);
  }, []);

  const handleViewChange = (view: ViewType) => {
    setCurrentView(view);
    setSelectedTaskId(null);
    if (view !== 'month') setMonthMode('grid');
  };

  const handleTaskSelect = (id: string | null) => {
    setSelectedTaskId(id);
  };

  useEffect(() => {
    leftWidthRef.current = leftWidth;
  }, [leftWidth]);

  useEffect(() => {
    rightWidthRef.current = rightWidth;
  }, [rightWidth]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<{ leftWidth: number; rightWidth: number }>;
      if (typeof parsed.leftWidth === 'number') setLeftWidth(parsed.leftWidth);
      if (typeof parsed.rightWidth === 'number') setRightWidth(parsed.rightWidth);
    } catch {
      // ignore
    }
  }, []);

  const persistLayout = (nextLeft: number, nextRight: number) => {
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ leftWidth: nextLeft, rightWidth: nextRight }));
    } catch {
      // ignore
    }
  };

  const clampWidths = (nextLeft: number, nextRight: number, containerWidth: number) => {
    const maxLeftBySpace = containerWidth - MIN_MIDDLE_WIDTH - MIN_RIGHT_WIDTH - RESIZER_WIDTH * 2;
    const clampedLeft = Math.max(MIN_LEFT_WIDTH, Math.min(nextLeft, Math.max(MIN_LEFT_WIDTH, maxLeftBySpace)));

    const maxRightBySpace = containerWidth - clampedLeft - MIN_MIDDLE_WIDTH - RESIZER_WIDTH * 2;
    const clampedRight = Math.max(MIN_RIGHT_WIDTH, Math.min(nextRight, Math.max(MIN_RIGHT_WIDTH, maxRightBySpace)));

    // After clamping right, re-check left so middle doesn't go below min.
    const maxLeftBySpace2 = containerWidth - MIN_MIDDLE_WIDTH - clampedRight - RESIZER_WIDTH * 2;
    const clampedLeft2 = Math.max(MIN_LEFT_WIDTH, Math.min(clampedLeft, Math.max(MIN_LEFT_WIDTH, maxLeftBySpace2)));

    return { left: clampedLeft2, right: clampedRight };
  };

  const scheduleApplyWidths = (next: { left: number; right: number }) => {
    pendingRef.current = next;
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const p = pendingRef.current;
      if (!p) return;
      pendingRef.current = null;
      setLeftWidth(p.left);
      setRightWidth(p.right);
    });
  };

  const onMouseMove = (e: MouseEvent) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const containerWidth = drag.containerWidth;

    if (drag.type === 'left') {
      const nextLeft = drag.startLeft + dx;
      const { left, right } = clampWidths(nextLeft, drag.startRight, containerWidth);
      scheduleApplyWidths({ left, right });
    } else {
      const nextRight = drag.startRight - dx;
      const { left, right } = clampWidths(drag.startLeft, nextRight, containerWidth);
      scheduleApplyWidths({ left, right });
    }
  };

  const onMouseUp = () => {
    const drag = dragStateRef.current;
    if (!drag) return;
    dragStateRef.current = null;
    document.body.classList.remove('select-none');
    // Ensure the latest scheduled widths are applied before persisting.
    if (rafRef.current != null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const pending = pendingRef.current;
    if (pending) {
      pendingRef.current = null;
      setLeftWidth(pending.left);
      setRightWidth(pending.right);
      persistLayout(pending.left, pending.right);
    } else {
      persistLayout(leftWidthRef.current, rightWidthRef.current);
    }
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };

  const startDrag = (type: 'left' | 'right') => (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Cancel any pending visual updates from previous drags.
    if (rafRef.current != null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    dragStateRef.current = {
      type,
      startX: e.clientX,
      startLeft: leftWidth,
      startRight: rightWidth,
      containerWidth: rect.width,
    };
    document.body.classList.add('select-none');
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const leftStyle = useMemo<React.CSSProperties>(() => ({ width: leftWidth }), [leftWidth]);
  const rightStyle = useMemo<React.CSSProperties>(() => ({ width: rightWidth }), [rightWidth]);
  const showRightPanel = currentView !== 'month' || monthMode === 'day';

  if (isQuickAdd) {
    return (
      <TaskProvider>
        <QuickAdd />
      </TaskProvider>
    );
  }

  if (authed === null) {
    return null; // still checking auth
  }

  if (!authed) {
    return (
      <>
        <AuthGate onSuccess={() => setAuthed(true)} />
        <Toaster position="bottom-right" richColors />
      </>
    );
  }

  const isAiView = currentView === 'ai';

  return (
    <TaskProvider>
      <div ref={containerRef} className="flex h-screen overflow-hidden bg-[#F0F2F8]">
        {/* 左：侧边栏（常驻，可拖拽调整宽度） */}
        <div style={leftStyle} className="flex-shrink-0 min-w-[220px]">
          <Sidebar currentView={currentView} onViewChange={handleViewChange} />
        </div>

        {/* AI 首页：始终挂载，切换视图时 CSS 隐藏以保留会话状态 */}
        <div className={`flex-1 overflow-hidden${isAiView ? '' : ' hidden'}`}>
          <AiHome
            currentView="today"
            selectedTaskId={selectedTaskId}
            visibleTaskIds={[]}
          />
        </div>

        {/* 普通视图：任务列表 + 详情区 */}
        {!isAiView && (
          <>
            {/* 分隔线 A：左 ↔ 中 */}
            <div
              className="flex-shrink-0 w-[6px] cursor-col-resize hover:bg-slate-200/70 active:bg-slate-300/70"
              onMouseDown={startDrag('left')}
              role="separator"
              aria-orientation="vertical"
              aria-label="调整侧边栏宽度"
            />

            {/* 中：任务列表（可拖拽调整宽度，带最小宽度） */}
            <div className="flex-1 min-w-[420px] overflow-hidden">
              <TaskListView
                currentView={currentView}
                selectedTaskId={selectedTaskId}
                onTaskSelect={handleTaskSelect}
                onMonthModeChange={mode => {
                  setMonthMode(mode);
                  if (mode === 'grid') {
                    setSelectedTaskId(null);
                  }
                }}
              />
            </div>

            {showRightPanel && (
              <>
                {/* 分隔线 B：中 ↔ 右 */}
                <div
                  className="flex-shrink-0 w-[6px] cursor-col-resize hover:bg-slate-200/70 active:bg-slate-300/70"
                  onMouseDown={startDrag('right')}
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="调整详情区宽度"
                />

                {/* 右：详情区（常驻，可拖拽调整宽度；未选中时空白） */}
                <aside
                  style={rightStyle}
                  className="flex-shrink-0 min-w-[320px] flex flex-col bg-white border-l border-slate-200 overflow-hidden"
                >
                  {selectedTaskId ? (
                    <TaskDetailPanel taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
                  ) : null}
                </aside>
              </>
            )}
          </>
        )}
      </div>

      <Toaster position="bottom-right" richColors />
    </TaskProvider>
  );
}
