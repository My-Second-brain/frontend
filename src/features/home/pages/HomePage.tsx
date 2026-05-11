import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, CheckSquare, BookOpen, ChevronRight, Brain } from 'lucide-react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { NoteCard } from '@/components/shared/NoteCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/authStore';
import { getGreeting } from '@/lib/formatDate';
import { useRecentNotes, useDailySummary, usePendingTasks, useTodayCount } from '../hooks/useHome';

const stagger = {
  animate: { transition: { staggerChildren: 0.05 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const user = useAuthStore((s) => s.user);
  const { data: notes, isLoading: notesLoading } = useRecentNotes();
  const { data: summary, isLoading: summaryLoading } = useDailySummary();
  const { data: tasks, isLoading: tasksLoading } = usePendingTasks();
  const { data: todayData } = useTodayCount();

  return (
    <PageWrapper title="Home" className="h-full">
      <div className="px-4 pb-8 pt-6 max-w-2xl mx-auto space-y-8">
        {/* Greeting */}
        <motion.div variants={fadeUp} initial="initial" animate="animate">
          <p className="text-sm text-text-secondary">{getGreeting()},</p>
          <h1 className="font-display text-2xl font-bold text-text-primary mt-0.5">
            {user?.name?.split(' ')[0] ?? 'there'} 👋
          </h1>
          {todayData !== undefined && (
            <Badge variant="accent" className="mt-2">
              {todayData.count} captured today
            </Badge>
          )}
        </motion.div>

        {/* Recent Notes */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
              <BookOpen size={16} className="text-accent" />
              Recent Notes
            </div>
            <Link
              to="/search"
              className="flex items-center gap-0.5 text-xs text-text-secondary hover:text-accent transition-colors"
            >
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {notesLoading ? (
            <div className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="min-w-[260px] snap-start">
                  <SkeletonCard />
                </div>
              ))}
            </div>
          ) : notes?.length ? (
            <motion.div
              variants={stagger}
              initial="initial"
              animate="animate"
              className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory"
            >
              {notes.map((note) => (
                <motion.div key={note.id} variants={fadeUp} className="min-w-[260px] snap-start">
                  <NoteCard note={note} compact />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <EmptyState
              icon={<BookOpen size={20} />}
              title="No notes yet"
              description="Start capturing your thoughts."
              action={
                <Link
                  to="/capture"
                  className="text-xs font-medium text-accent hover:text-accent-hover transition-colors"
                >
                  Capture your first note →
                </Link>
              }
            />
          )}
        </section>

        {/* AI Daily Summary */}
        <section>
          <div className="flex items-center gap-2 mb-3 text-sm font-medium text-text-primary">
            <Sparkles size={16} className="text-accent" />
            AI Insights
          </div>
          <div className="rounded-lg border border-border bg-bg-surface p-4">
            {summaryLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-4/6" />
              </div>
            ) : summary ? (
              <div className="flex gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent/20">
                  <Brain size={14} className="text-accent" />
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{summary.text}</p>
              </div>
            ) : (
              <p className="text-sm text-text-disabled">No insights available yet — keep capturing!</p>
            )}
          </div>
        </section>

        {/* Pending Tasks */}
        <section>
          <div className="flex items-center gap-2 mb-3 text-sm font-medium text-text-primary">
            <CheckSquare size={16} className="text-accent" />
            Pending Tasks
          </div>
          {tasksLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-10 rounded-lg" />)}
            </div>
          ) : tasks?.length ? (
            <motion.ul
              variants={stagger}
              initial="initial"
              animate="animate"
              className="space-y-2"
              aria-label="Pending tasks"
            >
              {tasks.map((task) => (
                <motion.li
                  key={task.id}
                  variants={fadeUp}
                  className="flex items-start gap-3 rounded-lg border border-border bg-bg-surface px-4 py-3"
                >
                  <div className="mt-0.5 h-4 w-4 shrink-0 rounded border-2 border-border" aria-hidden />
                  <p className="text-sm text-text-primary">{task.text}</p>
                </motion.li>
              ))}
            </motion.ul>
          ) : (
            <EmptyState
              icon={<CheckSquare size={20} />}
              title="No pending tasks"
              description="AI will extract tasks from your notes automatically."
            />
          )}
        </section>
      </div>
    </PageWrapper>
  );
}
