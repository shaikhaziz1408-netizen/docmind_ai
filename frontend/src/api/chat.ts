import api from "./axios";

export interface ChatMessageDTO {
  _id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface SendMessageResponse {
  answer: string;
  message: ChatMessageDTO;
  sources: { text: string; score: number }[];
}

export const getHistoryRequest = async (documentId: string) => {
  const res = await api.get<{ messages: ChatMessageDTO[] }>(`/chat/${documentId}`);
  return res.data.messages;
};

export const sendMessageRequest = async (documentId: string, message: string) => {
  const res = await api.post<SendMessageResponse>(`/chat/${documentId}`, { message });
  return res.data;
};
