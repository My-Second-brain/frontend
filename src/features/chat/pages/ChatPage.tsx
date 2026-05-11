import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Plus, Brain, User, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { useConversations, useMessages, useSendMessage } from '../hooks/useChat';
import { cn } from '@/lib/cn';
import type { ChatMessage } from '@/types/chat';

const SUGGESTED = [
  "What did I note about this week?",
  "Summarize today's learning",
  "List all tasks from my notes",
  "What are my most recent ideas?",
];

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      <div
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-accent' : 'bg-bg-elevated border border-border'
        )}
      >
        {isUser ? <User size={14} className="text-white" /> : <Brain size={14} className="text-accent" />}
      </div>
      <div className={cn('max-w-[80%] space-y-2', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
            isUser
              ? 'rounded-tr-sm bg-accent text-white'
              : 'rounded-tl-sm bg-bg-surface border border-border text-text-primary'
          )}
        >
          {message.content}
        </div>
        {message.sources?.length && (
          <div className="flex flex-wrap gap-1.5">
            {message.sources.map((src) => (
              <Link
                key={src.noteId}
                to={`/notes/${src.noteId}`}
                className="flex items-center gap-1 rounded-full border border-border bg-bg-elevated px-2 py-0.5 text-[10px] text-text-secondary hover:text-text-primary hover:border-accent/40 transition-colors"
              >
                <FileText size={10} />
                {src.noteTitle}
              </Link>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations } = useConversations();
  const { data: messages, isLoading: messagesLoading } = useMessages(activeConvId);
  const { mutation: sendMutation, optimisticMessages } = useSendMessage(activeConvId);

  const allMessages = [...(messages ?? []), ...optimisticMessages];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages.length]);

  const send = () => {
    const content = input.trim();
    if (!content || sendMutation.isPending) return;
    setInput('');
    sendMutation.mutate(content);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <PageWrapper title="Chat" className="h-full flex flex-col">
      <div className="flex h-full overflow-hidden">
        {/* Conversation list — only visible on wider screens */}
        <div className="hidden md:flex w-56 shrink-0 flex-col border-r border-border bg-bg-surface">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-xs font-medium text-text-secondary">Conversations</span>
            <button
              onClick={() => setActiveConvId(null)}
              className="rounded-md p-1 text-text-disabled hover:text-text-primary hover:bg-bg-elevated transition-colors"
              aria-label="New conversation"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            {conversations?.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveConvId(c.id)}
                className={cn(
                  'w-full px-4 py-2.5 text-left text-xs transition-colors',
                  activeConvId === c.id
                    ? 'bg-accent/15 text-accent'
                    : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                )}
              >
                <p className="truncate font-medium">{c.title}</p>
                {c.lastMessage && <p className="truncate text-text-disabled">{c.lastMessage}</p>}
              </button>
            ))}
          </div>
        </div>

        {/* Main chat area */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20">
              <Brain size={16} className="text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">SecondMind AI</p>
              <p className="text-xs text-text-secondary">Knows everything you've captured</p>
            </div>
            <button
              onClick={() => setActiveConvId(null)}
              className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors md:hidden"
            >
              <Plus size={14} /> New
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messagesLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className={cn('flex gap-3', i % 2 ? 'flex-row-reverse' : '')}>
                    <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                    <Skeleton className="h-12 w-48 rounded-2xl" />
                  </div>
                ))}
              </div>
            ) : allMessages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-6 py-12">
                <EmptyState
                  icon={<Brain size={24} />}
                  title="Ask anything about your notes"
                  description="I have access to everything you've captured."
                />
                <div className="flex flex-wrap justify-center gap-2 max-w-sm">
                  {SUGGESTED.map((s) => (
                    <button
                      key={s}
                      onClick={() => { setInput(s); }}
                      className="rounded-full border border-border bg-bg-elevated px-3 py-1.5 text-xs text-text-secondary hover:border-accent/40 hover:text-text-primary transition-colors text-center"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {allMessages.map((m) => (
                  <MessageBubble key={m.id} message={m} />
                ))}
              </AnimatePresence>
            )}
            {sendMutation.isPending && (
              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bg-elevated border border-border">
                  <Brain size={14} className="text-accent" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-border bg-bg-surface px-4 py-3">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-text-secondary"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border px-4 py-3">
            <div className="flex items-end gap-2 rounded-xl border border-border bg-bg-elevated px-3 py-2 focus-within:border-accent transition-colors">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask anything about your notes…"
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-text-primary placeholder:text-text-disabled focus:outline-none max-h-32"
                aria-label="Chat input"
                style={{ minHeight: '24px' }}
              />
              <Button
                size="sm"
                onClick={send}
                disabled={!input.trim() || sendMutation.isPending}
                className="mb-0.5 h-8 w-8 shrink-0 rounded-lg p-0"
                aria-label="Send message"
              >
                <Send size={15} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
