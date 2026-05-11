import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, PlusCircle, Search, MessageSquare, User, Brain, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUIStore } from '@/stores/uiStore';

const NAV_ITEMS = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/capture', icon: PlusCircle, label: 'Capture' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/profile', icon: User, label: 'Profile' },
] as const;

export function Sidebar() {
  const { isSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <>
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-border bg-bg-surface',
          'max-md:translate-x-[-100%]',
          isSidebarOpen && 'max-md:translate-x-0'
        )}
        style={{ transition: 'transform 0.2s ease' }}
        aria-label="Sidebar navigation"
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <Brain size={18} className="text-white" />
            </div>
            <span className="font-display text-base font-bold text-text-primary">SecondMind</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="md:hidden rounded-md p-1 text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => toggleSidebar()}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent/15 text-accent'
                    : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </motion.aside>

      {/* Desktop always-visible sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-bg-surface h-full fixed left-0 top-0">
        <div className="flex h-16 items-center px-5 border-b border-border gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
            <Brain size={18} className="text-white" />
          </div>
          <span className="font-display text-base font-bold text-text-primary">SecondMind</span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent/15 text-accent'
                    : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
