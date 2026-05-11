import { useQuery } from '@tanstack/react-query';
import { searchApi, type SearchMode } from '@/api/search';

export function useSearch(query: string, mode: SearchMode) {
  return useQuery({
    queryKey: ['search', query, mode],
    queryFn: () => searchApi.query(query, mode),
    enabled: query.trim().length > 0,
    staleTime: 30_000,
  });
}
