import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Trash2, User, FileText, CheckSquare, Search, AlertTriangle } from 'lucide-react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/authStore';
import { useUserStats, useDeleteAccount } from '../hooks/useProfile';

const stagger = { animate: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { data: stats, isLoading: statsLoading } = useUserStats();
  const { mutate: deleteAccount, isPending: deleting } = useDeleteAccount();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  return (
    <PageWrapper title="Profile" className="h-full">
      <div className="px-4 pb-8 pt-6 max-w-lg mx-auto space-y-8">
        <h1 className="font-display text-xl font-bold text-text-primary">Profile</h1>

        {/* Avatar + name */}
        <motion.div
          variants={stagger}
          initial="initial"
          animate="animate"
          className="flex flex-col items-center gap-3 py-4"
        >
          <motion.div
            variants={fadeUp}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-white font-display text-2xl font-bold shadow-[0_0_32px_var(--accent-glow)]"
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="h-full w-full rounded-full object-cover" />
            ) : (
              initials
            )}
          </motion.div>
          <motion.div variants={fadeUp} className="text-center">
            <p className="font-display text-lg font-bold text-text-primary">{user?.name}</p>
            <p className="text-sm text-text-secondary">{user?.email}</p>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <section>
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-text-secondary">Stats</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: FileText, label: 'Notes', value: stats?.totalNotes },
              { icon: CheckSquare, label: 'Tasks', value: stats?.totalTasks },
              { icon: Search, label: 'Searches', value: stats?.searchesRun },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex flex-col items-center gap-1 rounded-lg border border-border bg-bg-surface py-4">
                <Icon size={18} className="text-accent" />
                {statsLoading ? (
                  <Skeleton className="h-6 w-10" />
                ) : (
                  <p className="font-display text-xl font-bold text-text-primary">{value ?? 0}</p>
                )}
                <p className="text-xs text-text-secondary">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <section className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">Account</p>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => { logout(); }}
            className="justify-start gap-3"
          >
            <LogOut size={16} />
            Sign out
          </Button>
        </section>

        {/* Danger zone */}
        <section className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-error/70">Danger zone</p>
          <div className="rounded-lg border border-error/20 bg-error/5 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle size={16} className="text-error mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-text-primary">Delete account</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Permanently deletes all your notes, tasks, and data. This cannot be undone.
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteModal(true)}
            >
              <Trash2 size={14} /> Delete my account
            </Button>
          </div>
        </section>
      </div>

      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete account"
      >
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            Are you absolutely sure? This will permanently delete your account and all associated data. There is no way to recover this.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              loading={deleting}
              onClick={() => deleteAccount()}
            >
              Yes, delete
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
