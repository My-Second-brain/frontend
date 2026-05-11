import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { notesApi } from '@/api/notes';
import type { CreateNotePayload } from '@/types/note';

export function useCreateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateNotePayload) => notesApi.create(payload),
    onSuccess: (note) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('Note saved!');
      notesApi.process(note.id).catch(() => {});
    },
    onError: () => {
      toast.error('Failed to save note. Please try again.');
    },
  });
}
