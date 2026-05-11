import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

interface VoiceCaptureProps {
  onRecorded: (blob: Blob) => void;
  onClear: () => void;
  hasRecording: boolean;
}

export function VoiceCapture({ onRecorded, onClear, hasRecording }: VoiceCaptureProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number>();

  useEffect(() => {
    return () => { clearInterval(timerRef.current); };
  }, []);

  const start = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    mediaRef.current = recorder;
    chunksRef.current = [];

    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      onRecorded(blob);
      stream.getTracks().forEach((t) => t.stop());
    };

    recorder.start();
    setIsRecording(true);
    setSeconds(0);
    timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  };

  const stop = () => {
    mediaRef.current?.stop();
    clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <AnimatePresence>
          {isRecording && (
            <>
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full border border-accent/30"
                  initial={{ scale: 1, opacity: 0.6 }}
                  animate={{ scale: 1 + i * 0.3, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
                />
              ))}
            </>
          )}
        </AnimatePresence>
        <button
          onClick={isRecording ? stop : start}
          className={cn(
            'relative z-10 flex h-20 w-20 items-center justify-center rounded-full transition-all duration-200',
            isRecording
              ? 'bg-error shadow-[0_0_24px_rgba(255,87,87,0.4)] scale-110'
              : 'bg-accent shadow-[0_0_24px_var(--accent-glow)] hover:bg-accent-hover'
          )}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          {isRecording ? <Square size={28} className="text-white" fill="white" /> : <Mic size={28} className="text-white" />}
        </button>
      </div>

      {isRecording && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 text-sm text-text-secondary"
        >
          <span className="h-2 w-2 rounded-full bg-error animate-pulse" />
          Recording {formatTime(seconds)}
        </motion.div>
      )}

      {hasRecording && !isRecording && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-success">Recording ready ({formatTime(seconds)})</p>
          <Button variant="ghost" size="sm" onClick={onClear}>
            <Trash2 size={14} /> Discard
          </Button>
        </div>
      )}

      {!isRecording && !hasRecording && (
        <p className="text-sm text-text-secondary">Tap the mic to start recording</p>
      )}
    </div>
  );
}
