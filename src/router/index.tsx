import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { Shell } from '@/components/layout/Shell';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/authStore';

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const SignupPage = lazy(() => import('@/features/auth/pages/SignupPage'));
const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
const CapturePage = lazy(() => import('@/features/capture/pages/CapturePage'));
const SearchPage = lazy(() => import('@/features/search/pages/SearchPage'));
const ChatPage = lazy(() => import('@/features/chat/pages/ChatPage'));
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));
const NoteDetailPage = lazy(() => import('@/features/notes/pages/NoteDetailPage'));

function PageLoader() {
  return (
    <PageWrapper>
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </PageWrapper>
  );
}

function AuthGuard() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Shell>
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </Shell>
  );
}

function PublicGuard() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/home" replace />;
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}

export const router = createBrowserRouter(
  [
    { path: '/', element: <Navigate to="/home" replace /> },
    {
      element: <PublicGuard />,
      children: [
        { path: '/login', element: <LoginPage /> },
        { path: '/signup', element: <SignupPage /> },
      ],
    },
    {
      element: <AuthGuard />,
      children: [
        { path: '/home', element: <HomePage /> },
        { path: '/capture', element: <CapturePage /> },
        { path: '/search', element: <SearchPage /> },
        { path: '/chat', element: <ChatPage /> },
        { path: '/profile', element: <ProfilePage /> },
        { path: '/notes/:id', element: <NoteDetailPage /> },
      ],
    },
    { path: '*', element: <Navigate to="/home" replace /> },
  ],
);
