import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Trash2, Sparkles, Tag, CheckSquare, Link2, AlertTriangle } from 'lucide-react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { NoteCard } from '@/components/shared/NoteCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { useNote, useDeleteNote } from '../hooks/useNote';
import { formatDate } from '@/lib/formatDate';

const stagger = { animate: { transition: { staggerChildren: 0.05 } } };
const fadeUp = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 } };

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: note, isLoading } = useNote(id!);
  const { mutate: deleteNote, isPending: deleting } = useDeleteNote(id!);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (isLoading) {
    return (
      <PageWrapper title="Note" className="h-full">
        <div className="px-4 pb-8 pt-6 max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-7 w-3/4" />
          <SkeletonText lines={6} />
          <Skeleton className="h-24 rounded-lg" />
        </div>
      </PageWrapper>
    );
  }

  if (!note) {
    return (
      <PageWrapper title="Note not found" className="h-full">
        <EmptyState title="Note not found" description="This note may have been deleted." />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title={note.title} className="h-full">
      <div className="px-4 pb-8 pt-6 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            to="/home"
            className="flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-text-secondary">{formatDate(note.createdAt)}</p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            aria-label="Delete note"
          >
            <Trash2 size={14} />
          </Button>
        </div>

        <motion.div
          variants={stagger}
          initial="initial"
          animate="animate"
          className="space-y-6"
        >
          {/* Title */}
          <motion.h1 variants={fadeUp} className="font-display text-2xl font-bold text-text-primary">
            {note.title}
          </motion.h1>

          {/* Content */}
          <motion.div
            variants={fadeUp}
            className="rounded-lg border border-border bg-bg-surface px-5 py-4 text-sm text-text-primary leading-relaxed whitespace-pre-wrap font-mono"
          >
            {note.content}
          </motion.div>

          {/* AI Summary */}
          {note.summary && (
            <motion.section variants={fadeUp}>
              <div className="flex items-center gap-2 mb-2 text-sm font-medium text-text-primary">
                <Sparkles size={15} className="text-accent" />
                AI Summary
              </div>
              <div className="rounded-lg border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-text-secondary">
                {note.summary}
              </div>
            </motion.section>
          )}

          {/* Tags */}
          {note.tags.length > 0 && (
            <motion.section variants={fadeUp}>
              <div className="flex items-center gap-2 mb-2 text-sm font-medium text-text-primary">
                <Tag size={15} className="text-accent" />
                Tags
              </div>
              <div className="flex flex-wrap gap-2">
                {note.tags.map((tag) => (
                  <Badge key={tag.id} variant="accent">{tag.label}</Badge>
                ))}
                {note.topics?.map((topic) => (
                  <Badge key={topic}>{topic}</Badge>
                ))}
              </div>
            </motion.section>
          )}

          {/* Extracted Tasks */}
          {note.tasks.length > 0 && (
            <motion.section variants={fadeUp}>
              <div className="flex items-center gap-2 mb-2 text-sm font-medium text-text-primary">
                <CheckSquare size={15} className="text-accent" />
                Extracted Tasks
              </div>
              <ul className="space-y-2" aria-label="Extracted tasks">
                {note.tasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-start gap-3 rounded-lg border border-border bg-bg-surface px-4 py-3"
                  >
                    <div
                      className={`mt-0.5 h-4 w-4 shrink-0 rounded border-2 ${
                        task.status === 'done'
                          ? 'border-success bg-success/20'
                          : 'border-border'
                      }`}
                      aria-hidden
                    />
                    <p className={`text-sm ${task.status === 'done' ? 'line-through text-text-disabled' : 'text-text-primary'}`}>
                      {task.text}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          {/* Source link */}
          {note.linkUrl && (
            <motion.section variants={fadeUp}>
              <div className="flex items-center gap-2 mb-2 text-sm font-medium text-text-primary">
                <Link2 size={15} className="text-accent" />
                Source
              </div>
              <a
                href={note.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-accent hover:text-accent-hover transition-colors break-all"
              >
                {note.linkUrl}
              </a>
            </motion.section>
          )}

          {/* Related Notes */}
          {note.relatedNotes && note.relatedNotes.length > 0 && (
            <motion.section variants={fadeUp}>
              <div className="flex items-center gap-2 mb-3 text-sm font-medium text-text-primary">
                <Sparkles size={15} className="text-accent" />
                Related Notes
              </div>
              <div className="space-y-2">
                {note.relatedNotes.map((related) => (
                  <Link
                    key={related.id}
                    to={`/notes/${related.id}`}
                    className="block rounded-lg border border-border bg-bg-surface px-4 py-3 text-sm text-text-primary hover:border-accent/40 transition-colors"
                  >
                    {related.title}
                  </Link>
                ))}
              </div>
            </motion.section>
          )}
        </motion.div>
      </div>

      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete note"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-error mt-0.5 shrink-0" />
            <p className="text-sm text-text-secondary">
              Are you sure you want to delete <strong className="text-text-primary">"{note.title}"</strong>? This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              loading={deleting}
              onClick={() => deleteNote()}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
