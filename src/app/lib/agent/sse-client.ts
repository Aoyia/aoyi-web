import { agentApi } from './agent-api';

const API_BASE_ORIGIN = (() => {
  const base = (import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api') as string;
  try {
    const url = new URL(base);
    return url.origin;
  } catch {
    return '';
  }
})();

export interface SseEventEnvelope {
  eventId: string;
  sessionId: string;
  messageId: string | null;
  sequence: number;
  ts: string;
  payload: Record<string, unknown>;
}

export type SseEventType =
  | 'session.ready'
  | 'session.keepalive'
  | 'conversation.started'
  | 'workflow.step'
  | 'assistant.thinking.delta'
  | 'assistant.thinking.completed'
  | 'assistant.delta'
  | 'assistant.message'
  | 'action.preview'
  | 'action.result'
  | 'evidence.ready'
  | 'error'
  | 'conversation.completed';

export type SseEventHandler = (event: SseEventEnvelope) => void;

export class SseClient {
  private eventSource: EventSource | null = null;
  private sessionId: string;
  private lastEventId: string | null = null;
  private handlers: Map<string, SseEventHandler[]> = new Map();
  private reconnecting = false;
  private destroyed = false;
  private keepaliveTimer: ReturnType<typeof setTimeout> | null = null;
  private onDisconnect?: () => void;
  private onReconnect?: () => void;

  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }

  on(eventType: SseEventType | '*', handler: SseEventHandler): this {
    const list = this.handlers.get(eventType) ?? [];
    list.push(handler);
    this.handlers.set(eventType, list);
    return this;
  }

  off(eventType: SseEventType | '*', handler: SseEventHandler): this {
    const list = this.handlers.get(eventType) ?? [];
    this.handlers.set(eventType, list.filter((h) => h !== handler));
    return this;
  }

  setOnDisconnect(fn: () => void) { this.onDisconnect = fn; }
  setOnReconnect(fn: () => void) { this.onReconnect = fn; }

  async connect(lastEventId?: string): Promise<void> {
    if (this.destroyed) return;
    this.lastEventId = lastEventId ?? this.lastEventId;

    const { streamUrl } = await agentApi.getStreamToken(this.sessionId);
    // streamUrl from server is a relative path like /api/agent/stream?...
    // Prefix with API origin so it works in both browser (via Vite proxy) and Electron
    const absoluteStreamUrl = streamUrl.startsWith('http') ? streamUrl : `${API_BASE_ORIGIN}${streamUrl}`;
    const url = `${absoluteStreamUrl}${this.lastEventId ? `&lastEventId=${this.lastEventId}` : ''}`;

    this.eventSource = new EventSource(url);
    this.resetKeepaliveTimer();

    const allEventTypes: SseEventType[] = [
      'session.ready', 'session.keepalive', 'conversation.started',
      'workflow.step',
      'assistant.thinking.delta', 'assistant.thinking.completed',
      'assistant.delta', 'assistant.message',
      'action.preview', 'action.result', 'evidence.ready',
      'error', 'conversation.completed',
    ];

    for (const evtType of allEventTypes) {
      this.eventSource.addEventListener(evtType, (e: MessageEvent) => {
        try {
          const envelope: SseEventEnvelope = JSON.parse(e.data);
          this.lastEventId = envelope.eventId;
          this.resetKeepaliveTimer();
          this.emit(evtType, envelope);
          this.emit('*', envelope);
        } catch { /* malformed event */ }
      });
    }

    this.eventSource.onerror = () => {
      if (this.destroyed) return;
      this.eventSource?.close();
      this.eventSource = null;
      this.onDisconnect?.();
      if (!this.reconnecting) this.scheduleReconnect();
    };
  }

  private scheduleReconnect(delayMs = 2000) {
    if (this.destroyed || this.reconnecting) return;
    this.reconnecting = true;
    setTimeout(async () => {
      if (this.destroyed) return;
      try {
        await this.connect(this.lastEventId ?? undefined);
        this.reconnecting = false;
        this.onReconnect?.();
      } catch {
        this.reconnecting = false;
        this.scheduleReconnect(Math.min(delayMs * 2, 30000));
      }
    }, delayMs);
  }

  private resetKeepaliveTimer() {
    if (this.keepaliveTimer) clearTimeout(this.keepaliveTimer);
    this.keepaliveTimer = setTimeout(() => {
      if (this.destroyed) return;
      this.eventSource?.close();
      this.eventSource = null;
      this.onDisconnect?.();
      this.scheduleReconnect();
    }, 45000); // 45s timeout (3x keepalive interval)
  }

  private emit(eventType: string, envelope: SseEventEnvelope) {
    const handlers = this.handlers.get(eventType) ?? [];
    for (const handler of handlers) {
      try { handler(envelope); } catch (e) { console.error('SSE handler error', e); }
    }
  }

  disconnect() {
    this.destroyed = true;
    if (this.keepaliveTimer) clearTimeout(this.keepaliveTimer);
    this.eventSource?.close();
    this.eventSource = null;
  }
}
