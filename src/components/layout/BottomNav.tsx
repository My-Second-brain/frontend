import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, PlusCircle, Search, MessageSquare, User } from 'lucide-react';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/capture', icon: PlusCircle, label: 'Capture' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/profile', icon: User, label: 'Profile' },
] as const;

export function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center border-t border-border bg-bg-primary/90 backdrop-blur-md px-2 md:hidden"
      aria-label="Main navigation"
    >
      {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              'relative flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors',
              isActive ? 'text-accent' : 'text-text-disabled hover:text-text-secondary'
            )
          }
          aria-label={label}
        >
          {({ isActive }) => (
            <>
              <motion.div
                whileTap={{ scale: 0.85 }}
                transition={{ duration: 0.12 }}
                className="flex flex-col items-center gap-0.5"
              >
                <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{label}</span>
              </motion.div>
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-indicator"
                  className="absolute -top-px left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
