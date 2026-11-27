import api from '@/lib/axios';

export type PrescriptionFields = {
  medication: string;
  dosage: string;
  document_date: string | null;
};

type PrescriptionOcrResponse = {
  result: {
    id: string;
    status: 'PENDENTE_REVISAO_HUMANA' | 'APROVADO' | 'REJEITADO';
    raw_text: string | null;
    fields: Partial<PrescriptionFields> | null;
  } | null;
};

function ocrPath(documentId: string) {
  return `/v1/ai/documents/${encodeURIComponent(documentId)}/ocr/`;
}

export async function getPrescriptionOcr(documentId: string, signal: AbortSignal) {
  const { data } = await api.get<PrescriptionOcrResponse>(ocrPath(documentId), { signal });
  return data.result;
}

export async function extractPrescription(documentId: string) {
  const { data } = await api.post<PrescriptionOcrResponse>(ocrPath(documentId), undefined, { timeout: 20_000 });
  return data.result;
}

export async function reviewPrescription(
  documentId: string,
  review: Partial<PrescriptionFields> & { result_id: string; action: 'approve' | 'reject' },
) {
  const { data } = await api.patch<PrescriptionOcrResponse>(ocrPath(documentId), review);
  return data.result;
}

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
