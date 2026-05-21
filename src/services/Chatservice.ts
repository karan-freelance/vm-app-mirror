const BASE_URL = 'https://vaidya-manager-ai-agent-production.up.railway.app';

export interface ChatApiMeta {
  tokens_used: number;
  model: string;
  provider: string;
  state: string;
  iterations: number;
}

export interface ChatApiResponse {
  success: boolean;
  reply: string;
  session_id: string;
  meta: ChatApiMeta;
}

export const sendChatMessage = async (
  message: string,
  sessionId: string,
): Promise<ChatApiResponse> => {
  const response = await fetch(`${BASE_URL}/api/agent/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session_id: sessionId,
      message,
    }),
  });

  console.log('response: ', response);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data: ChatApiResponse = await response.json();

  if (!data.success) {
    throw new Error('API returned success: false');
  }

  return data;
};
