import api from '@/lib/axios';

export type AiChatResponse = {
  chat_id: string;
  request_id: string;
  answer: string;
  provider: string;
  model: string;
  simulated: boolean;
  cached: boolean;
};

export async function sendAiMessage(
  profileId: string,
  message: string,
  chatId?: string,
): Promise<AiChatResponse> {
  const { data } = await api.post<AiChatResponse>(
    `/v1/ai/profiles/${profileId}/chat/`,
    { message, ...(chatId ? { chat_id: chatId } : {}) },
    { timeout: 50_000 },
  );
  return data;
}

export async function grantAiConsent(profileId: string): Promise<void> {
  await api.post(`/v1/ai/profiles/${profileId}/consent/`, {
    granted: true,
    terms_version: 'ai-dev-v1',
  });
}
