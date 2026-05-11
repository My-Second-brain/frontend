import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 10 },
};

export function PageWrapper({ children, className, title }: PageWrapperProps) {
  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.2 }}
      className={cn('flex-1 overflow-y-auto', className)}
      aria-label={title}
    >
      {children}
    </motion.main>
  );
}
