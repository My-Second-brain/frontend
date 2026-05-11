import client from './client';
import type { Note, CreateNotePayload, DailySummary, ExtractedTask } from '@/types/note';

export const notesApi = {
  list: (params?: { limit?: number; sort?: string }) =>
    client.get<Note[]>('/notes', { params }).then((r) => r.data),

  get: (id: string) => client.get<Note>(`/notes/${id}`).then((r) => r.data),

  create: (payload: CreateNotePayload) => {
    if (payload.file) {
      const form = new FormData();
      if (payload.title) form.append('title', payload.title);
      form.append('content', payload.content);
      form.append('sourceType', payload.sourceType);
      if (payload.tags) payload.tags.forEach((t) => form.append('tags', t));
      if (payload.linkUrl) form.append('linkUrl', payload.linkUrl);
      form.append('file', payload.file);
      return client.post<Note>('/notes', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((r) => r.data);
    }
    return client.post<Note>('/notes', payload).then((r) => r.data);
  },

  update: (id: string, payload: Partial<CreateNotePayload>) =>
    client.patch<Note>(`/notes/${id}`, payload).then((r) => r.data),

  delete: (id: string) => client.delete(`/notes/${id}`),

  process: (id: string) =>
    client.post<Note>(`/notes/${id}/process`).then((r) => r.data),

  dailySummary: () =>
    client.get<DailySummary>('/ai/daily-summary').then((r) => r.data),

  pendingTasks: () =>
    client.get<ExtractedTask[]>('/tasks', { params: { status: 'pending' } }).then((r) => r.data),

  todayCount: () =>
    client.get<{ count: number }>('/notes/today-count').then((r) => r.data),
};
