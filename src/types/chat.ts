export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  createdAt: string;
}

export interface ChatSource {
  noteId: string;
  noteTitle: string;
  snippet: string;
}

export interface Conversation {
  id: string;
  title: string;
  lastMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessagePayload {
  conversationId?: string;
  content: string;
}
