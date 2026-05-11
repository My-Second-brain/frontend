import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usersApi } from '@/api/users';
import { useAuthStore } from '@/stores/authStore';

export function useUserStats() {
  return useQuery({
    queryKey: ['users', 'me', 'stats'],
    queryFn: () => usersApi.stats(),
  });
}

export function useDeleteAccount() {
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => usersApi.deleteAccount(),
    onSuccess: () => {
      logout();
      queryClient.clear();
      navigate('/login');
      toast.success('Account deleted.');
    },
    onError: () => {
      toast.error('Failed to delete account.');
    },
  });
}
