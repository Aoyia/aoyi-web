import { auth } from '../auth';

const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api') as string;

async function authHeaders(): Promise<HeadersInit> {
  const token = await auth.token();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(res: Response): Promise<Response> {
  if (res.status === 401) {
    // Token expired or invalid — clear local auth and reload to login screen
    await auth.clear();
    window.location.reload();
    throw new Error('AUTH_EXPIRED');
  }
  return res;
}

export interface SessionResponse {
  sessionId: string;
  conversationDate: string;
  status: string;
  hasHistory: boolean;
  latestMessageId: string | null;
}

export interface StreamTokenResponse {
  sessionId: string;
  streamToken: string;
  expiresAt: string;
  singleUse: boolean;
  streamUrl: string;
}

export interface SendMessageResponse {
  accepted: boolean;
  sessionId: string;
  messageId: string;
  status: string;
}

export interface ConversationSnapshot {
  sessionId: string;
  status: string;
  messages: Array<{
    messageId: string;
    role: string;
    messageType: string;
    contentText: string;
    contentJson: Record<string, unknown>;
    streamStatus: string;
    createdAt: string;
    workflowEvents: Array<{
      eventId: string;
      messageId: string | null;
      sequence: number;
      eventType: string;
      stepKey: string | null;
      payload: Record<string, unknown>;
      createdAt: string;
    }>;
    actionAttempt: null | {
      attemptId: string;
      toolName: string;
      previewText: string;
      status: string;
      executionResult: Record<string, unknown> | null;
      verificationResult: Record<string, unknown> | null;
      failureReason: string | null;
      createdAt: string;
      finishedAt: string | null;
    };
  }>;
  lastEventId: string | null;
  lastSequence: number;
}

export interface RecentAction {
  actionId: string;
  taskId: string | null;
  previewText: string;
  status: string;
  createdAt: string;
}

export const agentApi = {
  async createSession(options: { timezone?: string; locale?: string; forceNew?: boolean } = {}): Promise<SessionResponse> {
    const { timezone = 'Asia/Shanghai', locale = 'zh-CN', forceNew = false } = options;
    const res = await handleResponse(await fetch(`${BASE}/agent/sessions`, {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify({ timezone, locale, entry: 'ai-home', forceNew }),
    }));
    if (!res.ok) throw new Error(`Session creation failed: ${res.status}`);
    return res.json();
  },

  async getStreamToken(sessionId: string): Promise<StreamTokenResponse> {
    const res = await handleResponse(await fetch(`${BASE}/agent/stream-token`, {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify({ sessionId }),
    }));
    if (!res.ok) throw new Error(`Stream token failed: ${res.status}`);
    return res.json();
  },

  async sendMessage(params: {
    sessionId: string;
    text: string;
    currentView?: string;
    selectedTaskId?: string | null;
    visibleTaskIds?: string[];
    clientTimestamp?: string;
  }): Promise<SendMessageResponse> {
    const res = await handleResponse(await fetch(`${BASE}/agent/messages`, {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify({
        ...params,
        clientTimestamp: params.clientTimestamp ?? new Date().toISOString(),
      }),
    }));
    if (!res.ok) throw new Error(`Send message failed: ${res.status}`);
    return res.json();
  },

  async getConversation(sessionId: string): Promise<ConversationSnapshot> {
    const res = await handleResponse(await fetch(`${BASE}/agent/conversations/${sessionId}`, {
      headers: await authHeaders(),
    }));
    if (!res.ok) throw new Error(`Get conversation failed: ${res.status}`);
    return res.json();
  },

  async getRecentActions(limit = 10): Promise<{ items: RecentAction[] }> {
    const res = await handleResponse(await fetch(`${BASE}/agent/recent-actions?limit=${limit}`, {
      headers: await authHeaders(),
    }));
    if (!res.ok) throw new Error(`Get recent actions failed: ${res.status}`);
    return res.json();
  },
};
