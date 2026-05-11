import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Zap, Hash, Clock, X } from 'lucide-react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { useSearch } from '../hooks/useSearch';
import { useDebounce } from '@/hooks/useDebounce';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { formatRelative } from '@/lib/formatDate';
import { cn } from '@/lib/cn';
import type { SearchMode } from '@/api/search';

const SUGGESTED = [
  'What did I note last week?',
  "Summarize today's learning",
  'List all tasks from notes',
  'Find notes about reading',
];

const stagger = { animate: { transition: { staggerChildren: 0.04 } } };
const fadeUp = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 } };

export default function SearchPage() {
  const [rawQuery, setRawQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('semantic');
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>('sm-recent-searches', []);
  const query = useDebounce(rawQuery, 300);
  const { data: results, isLoading, isFetching } = useSearch(query, mode);

  const handleSearch = (q: string) => {
    setRawQuery(q);
    if (q.trim()) {
      setRecentSearches((prev) => [q, ...prev.filter((s) => s !== q)].slice(0, 5));
    }
  };

  const clearRecent = (s: string) =>
    setRecentSearches((prev) => prev.filter((r) => r !== s));

  const showResults = query.trim().length > 0;
  const loading = isLoading || isFetching;

  return (
    <PageWrapper title="Search" className="h-full">
      <div className="px-4 pb-8 pt-6 max-w-lg mx-auto space-y-6">
        <div>
          <h1 className="font-display text-xl font-bold text-text-primary">Search</h1>
          <p className="mt-1 text-sm text-text-secondary">Find anything in your second brain</p>
        </div>

        {/* Search input + mode toggle */}
        <div className="space-y-3">
          <Input
            placeholder="Search your notes…"
            leftIcon={<Search size={16} />}
            value={rawQuery}
            onChange={(e) => handleSearch(e.target.value)}
            autoFocus
            aria-label="Search notes"
          />
          <div className="flex items-center gap-2" role="group" aria-label="Search mode">
            {(['semantic', 'keyword'] as SearchMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                  mode === m
                    ? 'bg-accent/20 text-accent'
                    : 'bg-bg-elevated text-text-secondary hover:text-text-primary'
                )}
                aria-pressed={mode === m}
              >
                {m === 'semantic' ? <Zap size={12} /> : <Hash size={12} />}
                {m === 'semantic' ? 'Semantic' : 'Keyword'}
              </button>
            ))}
          </div>
        </div>

        {/* Results / empty / suggestions */}
        {showResults ? (
          loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : results?.length ? (
            <motion.ul variants={stagger} initial="initial" animate="animate" className="space-y-3" aria-label="Search results">
              {results.map((r) => (
                <motion.li key={r.id} variants={fadeUp}>
                  <Link
                    to={`/notes/${r.id}`}
                    className="block rounded-lg border border-border bg-bg-surface p-4 hover:border-accent/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-text-primary">{r.title}</p>
                      {r.similarityScore !== undefined && (
                        <Badge variant="accent" className="shrink-0 text-[10px]">
                          {Math.round(r.similarityScore * 100)}%
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary line-clamp-2">{r.snippet}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-text-disabled">{formatRelative(r.createdAt)}</span>
                      {r.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag.id} className="text-[10px]">{tag.label}</Badge>
                      ))}
                    </div>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          ) : (
            <EmptyState
              icon={<Search size={20} />}
              title="No results found"
              description={`No notes match "${query}"`}
            />
          )
        ) : (
          <div className="space-y-6">
            {recentSearches.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                  <Clock size={12} /> Recent
                </p>
                <ul className="space-y-1.5">
                  {recentSearches.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <button
                        onClick={() => handleSearch(s)}
                        className="flex-1 rounded-md px-3 py-2 text-left text-sm text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
                      >
                        {s}
                      </button>
                      <button
                        onClick={() => clearRecent(s)}
                        className="p-1 text-text-disabled hover:text-text-secondary"
                        aria-label={`Remove ${s}`}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <p className="mb-2 text-xs font-medium text-text-secondary">Try asking</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSearch(s)}
                    className="rounded-full border border-border bg-bg-elevated px-3 py-1.5 text-xs text-text-secondary hover:border-accent/40 hover:text-text-primary transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
