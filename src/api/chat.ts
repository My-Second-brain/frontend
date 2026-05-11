import client from './client';
import type { ChatMessage, Conversation, SendMessagePayload } from '@/types/chat';

export const chatApi = {
  conversations: () =>
    client.get<Conversation[]>('/chat/conversations').then((r) => r.data),

  messages: (conversationId: string) =>
    client
      .get<ChatMessage[]>(`/chat/conversations/${conversationId}/messages`)
      .then((r) => r.data),

  send: (payload: SendMessagePayload) =>
    client.post<ChatMessage>('/chat/messages', payload).then((r) => r.data),
};
