import axios from 'axios';

// const BASE_URL = 'https://vaidya-manager-ai-agent-production.up.railway.app';
// const BASE_URL = 'https://expect-ratio-integer-campus.trycloudflare.com';
const BASE_URL = 'https://api-dev.ayushmanager.com';

export interface AvailableSlotsParams {
  date: string;
  doctor_id: number[];
  consultation_department_id: number[];
}

export interface ChatApiMeta {
  tokens_used: number;
  model: string;
  provider: string;
  state: string;
  iterations: number;
  slot_unavailable?: boolean;
  escalation_requested?: boolean;
  available_slots_params?: AvailableSlotsParams;
}

export interface ChatApiResponse {
  success: boolean;
  agent_type?: string;
  reply: string;
  session_id: string;
  meta: ChatApiMeta;
}

export interface ResetApiResponse {
  success: boolean;
  message: string;
}

export const sendChatMessage = async (
  message: string,
  sessionId: string,
  ayushToken: string,
): Promise<ChatApiResponse> => {
  console.log('aaaaaaaa ===========');

  const {data} = await axios.post<ChatApiResponse>(
    `${BASE_URL}/api/agent/chat`,
    {
      session_id: sessionId,
      message,
      // agent_type: 'appointment'
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Ayush-Token': ayushToken,
      },
    },
  );
  console.log('data: ', data);

  if (!data.success) {
    throw new Error('API returned success: false');
  }

  return data;
};

export const resetChatSession = async (
  sessionId: string,
): Promise<ResetApiResponse> => {
  const {data} = await axios.post<ResetApiResponse>(
    `${BASE_URL}/api/agent/reset`,
    {
      session_id: sessionId,
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );

  if (!data.success) {
    throw new Error('API returned success: false');
  }

  return data;
};
