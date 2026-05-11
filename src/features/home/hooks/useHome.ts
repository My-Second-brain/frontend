import { useQuery } from '@tanstack/react-query';
import { notesApi } from '@/api/notes';

export function useRecentNotes() {
  return useQuery({
    queryKey: ['notes', 'recent'],
    queryFn: () => notesApi.list({ limit: 5, sort: 'recent' }),
  });
}

export function useDailySummary() {
  return useQuery({
    queryKey: ['ai', 'daily-summary'],
    queryFn: () => notesApi.dailySummary(),
    staleTime: 60 * 60 * 1000,
  });
}

export function usePendingTasks() {
  return useQuery({
    queryKey: ['tasks', 'pending'],
    queryFn: () => notesApi.pendingTasks(),
  });
}

export function useTodayCount() {
  return useQuery({
    queryKey: ['notes', 'today-count'],
    queryFn: () => notesApi.todayCount(),
  });
}
