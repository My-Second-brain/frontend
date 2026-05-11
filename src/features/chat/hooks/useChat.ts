import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { chatApi } from '@/api/chat';
import type { ChatMessage } from '@/types/chat';

export function useConversations() {
  return useQuery({
    queryKey: ['chat', 'conversations'],
    queryFn: () => chatApi.conversations(),
  });
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ['chat', 'messages', conversationId],
    queryFn: () => chatApi.messages(conversationId!),
    enabled: !!conversationId,
  });
}

export function useSendMessage(conversationId: string | null) {
  const queryClient = useQueryClient();
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>([]);

  const mutation = useMutation({
    mutationFn: (content: string) =>
      chatApi.send({ conversationId: conversationId ?? undefined, content }),
    onMutate: (content) => {
      const optimistic: ChatMessage = {
        id: `optimistic-${Date.now()}`,
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      };
      setOptimisticMessages((prev) => [...prev, optimistic]);
    },
    onSuccess: (response) => {
      setOptimisticMessages([]);
      queryClient.invalidateQueries({ queryKey: ['chat', 'messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
      return response;
    },
    onError: () => {
      setOptimisticMessages([]);
      toast.error('Failed to send message.');
    },
  });

  return { mutation, optimisticMessages };
}
