import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Mic, Image, FileType, Link as LinkIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { truncate } from '@/lib/truncate';
import { formatRelative } from '@/lib/formatDate';
import type { Note } from '@/types/note';

const sourceIcons = {
  text: FileText,
  voice: Mic,
  image: Image,
  pdf: FileType,
  link: LinkIcon,
};

interface NoteCardProps {
  note: Note;
  compact?: boolean;
  className?: string;
}

export function NoteCard({ note, compact, className }: NoteCardProps) {
  const Icon = sourceIcons[note.sourceType];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      <Link
        to={`/notes/${note.id}`}
        className={cn(
          'block rounded-lg border border-border bg-bg-surface p-4 hover:border-accent/40 transition-colors',
          compact && 'p-3',
          className
        )}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-bg-elevated text-text-secondary">
            <Icon size={14} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-text-primary">{note.title}</p>
            {!compact && (
              <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">
                {truncate(note.content, 120)}
              </p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-text-disabled">{formatRelative(note.createdAt)}</span>
              {note.tags.slice(0, 2).map((tag) => (
                <Badge key={tag.id} variant="accent" className="text-[10px]">
                  {tag.label}
                </Badge>
              ))}
              {note.tags.length > 2 && (
                <span className="text-xs text-text-disabled">+{note.tags.length - 2}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
