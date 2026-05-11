import client from './client';
import type { Note } from '@/types/note';

export type SearchMode = 'semantic' | 'keyword';

export interface SearchResult extends Pick<Note, 'id' | 'title' | 'tags' | 'createdAt' | 'sourceType'> {
  snippet: string;
  similarityScore?: number;
}

export const searchApi = {
  query: (q: string, mode: SearchMode = 'semantic') =>
    client
      .get<SearchResult[]>('/search', { params: { q, mode } })
      .then((r) => r.data),
};
