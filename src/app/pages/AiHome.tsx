import { useEffect, useRef, useCallback, useState } from 'react';
import { useAgentStore } from '../stores/agentStore';
import { useTaskContext } from '../context/TaskContext';
import { AvatarHeader } from '../components/agent/AvatarHeader';
import { WelcomeCard } from '../components/agent/WelcomeCard';
import { BriefingCard } from '../components/agent/BriefingCard';
import { AssistantMessageCard } from '../components/agent/AssistantMessageCard';
import { QuestionCard } from '../components/agent/QuestionCard';
import { RecentActionCard } from '../components/agent/RecentActionCard';
import { ErrorCard } from '../components/agent/ErrorCard';
import { Composer } from '../components/agent/Composer';

interface AiHomeProps {
  currentView?: string;
  selectedTaskId?: string | null;
  visibleTaskIds?: string[];
}

export default function AiHome({ currentView, selectedTaskId, visibleTaskIds }: AiHomeProps) {
  const { state, initialize, newSession, sendMessage } = useAgentStore(currentView, selectedTaskId, visibleTaskIds);
  const { refreshTasks } = useTaskContext();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [retrying, setRetrying] = useState(false);
  const prevActionResultCountRef = useRef(0);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      initialize();
    }
  }, [initialize]);

  const handleRetry = useCallback(async () => {
    setRetrying(true);
    initializedRef.current = false;
    try {
      await initialize();
    } finally {
      setRetrying(false);
      initializedRef.current = true;
    }
  }, [initialize]);

  const handleNewSession = useCallback(() => {
    newSession();
  }, [newSession]);

  // Refresh task list when agent completes a write operation
  useEffect(() => {
    const count = state.messages.filter((m) => m.actionResult).length;
    if (count > prevActionResultCountRef.current) {
      prevActionResultCountRef.current = count;
      refreshTasks();
    }
  }, [state.messages, refreshTasks]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages.length, state.isProcessing]);

  const handleSend = useCallback((text: string) => {
    sendMessage(text);
  }, [sendMessage]);

  const hasMessages = state.messages.length > 0;
  const showWelcome = !hasMessages && state.connectionStatus === 'connected';

  return (
    <div className="flex flex-col h-full bg-[#F5F6FA]">
      {/* Top: Avatar */}
      <div className="flex-shrink-0 border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-[880px]">
          <AvatarHeader
            onNewSession={handleNewSession}
            isProcessing={state.isProcessing}
          />
        </div>
      </div>

      {/* Middle: Message stream */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
      >
        <div className="mx-auto max-w-[880px] px-4 py-4 space-y-4 pb-6">
          {/* Connection status */}
          {state.connectionStatus === 'connecting' && (
            <div className="flex justify-center py-4">
              <span className="text-xs text-slate-400">正在连接艾米…</span>
            </div>
          )}
          {state.connectionStatus === 'disconnected' && (
            <ErrorCard
              message="连接已中断，正在尝试恢复…"
              code="DISCONNECT"
            />
          )}
          {state.connectionStatus === 'error' && (
            <div className="flex flex-col items-center gap-3 py-8">
              <ErrorCard message="无法连接到艾米，请重试。" />
              <button
                onClick={handleRetry}
                disabled={retrying}
                className="px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-xl disabled:opacity-50 transition-colors"
              >
                {retrying ? '重试中…' : '重新连接'}
              </button>
            </div>
          )}

          {/* Welcome screen */}
          {showWelcome && (
            <WelcomeCard onSuggestionClick={handleSend} />
          )}

          {/* Recent actions (shown at top when there are no messages but actions exist) */}
          {!hasMessages && state.recentActions.length > 0 && (
            <RecentActionCard actions={state.recentActions} />
          )}

          {/* Message list */}
          {state.messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="bg-violet-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[75%] shadow-sm">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.contentText}</p>
                  </div>
                </div>
              );
            }

            if (msg.role === 'system') {
              return (
                <ErrorCard
                  key={msg.id}
                  message={msg.contentText}
                  code={(msg.contentJson as any)?.code}
                />
              );
            }

            // Assistant messages
            if (msg.messageType === 'briefing') {
              return (
                <BriefingCard
                  key={msg.id}
                  contentText={msg.contentText}
                  contentJson={msg.contentJson}
                  onSuggestionClick={handleSend}
                />
              );
            }

            if (msg.messageType === 'question') {
              return <QuestionCard key={msg.id} message={msg} />;
            }

            return <AssistantMessageCard key={msg.id} message={msg} />;
          })}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom: Composer */}
      <Composer
        onSend={handleSend}
        isProcessing={state.isProcessing}
        disabled={state.connectionStatus === 'error'}
      />
    </div>
  );
}
