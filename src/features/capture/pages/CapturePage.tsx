import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Mic, Image, FileType, Link as LinkIcon, Upload, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { VoiceCapture } from '../components/VoiceCapture';
import { useCreateNote } from '../hooks/useCapture';
import { cn } from '@/lib/cn';
import type { NoteSourceType } from '@/types/note';

type CaptureMode = NoteSourceType;

const MODES: { id: CaptureMode; icon: React.ElementType; label: string }[] = [
  { id: 'text', icon: FileText, label: 'Text' },
  { id: 'voice', icon: Mic, label: 'Voice' },
  { id: 'image', icon: Image, label: 'Image' },
  { id: 'pdf', icon: FileType, label: 'PDF' },
  { id: 'link', icon: LinkIcon, label: 'Link' },
];

const textSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  tags: z.string().optional(),
});

const linkSchema = z.object({
  title: z.string().optional(),
  linkUrl: z.string().url('Enter a valid URL'),
  tags: z.string().optional(),
});

type TextForm = z.infer<typeof textSchema>;
type LinkForm = z.infer<typeof linkSchema>;

export default function CapturePage() {
  const [mode, setMode] = useState<CaptureMode>('text');
  const [file, setFile] = useState<File | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: createNote, isPending } = useCreateNote();

  const textForm = useForm<TextForm>({ resolver: zodResolver(textSchema) });
  const linkForm = useForm<LinkForm>({ resolver: zodResolver(linkSchema) });

  const parseTags = (raw?: string) =>
    raw ? raw.split(',').map((t) => t.trim()).filter(Boolean) : [];

  const handleTextSubmit = (data: TextForm) => {
    createNote(
      { content: data.content, title: data.title, sourceType: 'text', tags: parseTags(data.tags) },
      { onSuccess: () => textForm.reset() }
    );
  };

  const handleLinkSubmit = (data: LinkForm) => {
    createNote(
      { content: data.linkUrl, title: data.title, sourceType: 'link', linkUrl: data.linkUrl, tags: parseTags(data.tags) },
      { onSuccess: () => linkForm.reset() }
    );
  };

  const handleFileSubmit = () => {
    if (!file) return;
    createNote(
      { content: file.name, sourceType: mode, file },
      { onSuccess: () => setFile(null) }
    );
  };

  const handleVoiceSubmit = () => {
    if (!voiceBlob) return;
    const f = new File([voiceBlob], 'recording.webm', { type: 'audio/webm' });
    createNote(
      { content: 'Voice recording', sourceType: 'voice', file: f },
      { onSuccess: () => setVoiceBlob(null) }
    );
  };

  return (
    <PageWrapper title="Capture" className="h-full">
      <div className="px-4 pb-8 pt-6 max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="font-display text-xl font-bold text-text-primary">Capture</h1>
          <p className="mt-1 text-sm text-text-secondary">Save anything to your second brain</p>
        </div>

        {/* Mode tabs */}
        <div className="flex gap-1 rounded-lg bg-bg-elevated p-1 mb-6" role="tablist" aria-label="Capture mode">
          {MODES.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1 rounded-md py-2 text-[10px] font-medium transition-colors',
                mode === id ? 'text-text-primary' : 'text-text-disabled hover:text-text-secondary'
              )}
            >
              {mode === id && (
                <motion.div
                  layoutId="capture-tab"
                  className="absolute inset-0 rounded-md bg-bg-primary"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={18} className="relative z-10" />
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {mode === 'text' && (
              <form onSubmit={textForm.handleSubmit(handleTextSubmit)} className="space-y-4">
                <Input
                  label="Title (optional)"
                  placeholder="AI will generate if left blank"
                  {...textForm.register('title')}
                />
                <Textarea
                  label="Content"
                  placeholder="What's on your mind?"
                  rows={6}
                  autoExpand
                  error={textForm.formState.errors.content?.message}
                  {...textForm.register('content')}
                />
                <Input
                  label="Tags (optional)"
                  placeholder="work, idea, reading — comma separated"
                  {...textForm.register('tags')}
                />
                <Button type="submit" fullWidth loading={isPending}>
                  Save note
                </Button>
              </form>
            )}

            {mode === 'voice' && (
              <div className="space-y-4">
                <VoiceCapture
                  onRecorded={setVoiceBlob}
                  onClear={() => setVoiceBlob(null)}
                  hasRecording={!!voiceBlob}
                />
                {voiceBlob && (
                  <Button fullWidth loading={isPending} onClick={handleVoiceSubmit}>
                    Save recording
                  </Button>
                )}
              </div>
            )}

            {(mode === 'image' || mode === 'pdf') && (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={mode === 'image' ? 'image/*' : '.pdf'}
                  className="sr-only"
                  aria-label={`Upload ${mode}`}
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 flex items-center gap-3">
                    <Upload size={16} className="text-success shrink-0" />
                    <p className="flex-1 truncate text-sm text-success">{file.name}</p>
                    <button onClick={() => setFile(null)} aria-label="Remove file" className="text-text-secondary hover:text-text-primary">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border py-12 text-center hover:border-accent/50 transition-colors"
                  >
                    <Upload size={28} className="text-text-disabled" />
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        Upload {mode === 'image' ? 'an image' : 'a PDF'}
                      </p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {mode === 'image' ? 'PNG, JPG, WEBP' : 'PDF only'} — tap to browse
                      </p>
                    </div>
                  </button>
                )}
                {file && (
                  <Button fullWidth loading={isPending} onClick={handleFileSubmit}>
                    Save {mode}
                  </Button>
                )}
              </div>
            )}

            {mode === 'link' && (
              <form onSubmit={linkForm.handleSubmit(handleLinkSubmit)} className="space-y-4">
                <Input
                  label="Title (optional)"
                  placeholder="AI will generate if left blank"
                  {...linkForm.register('title')}
                />
                <Input
                  label="URL"
                  type="url"
                  placeholder="https://example.com"
                  leftIcon={<LinkIcon size={16} />}
                  error={linkForm.formState.errors.linkUrl?.message}
                  {...linkForm.register('linkUrl')}
                />
                <Input
                  label="Tags (optional)"
                  placeholder="article, research — comma separated"
                  {...linkForm.register('tags')}
                />
                <Button type="submit" fullWidth loading={isPending}>
                  Save link
                </Button>
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
