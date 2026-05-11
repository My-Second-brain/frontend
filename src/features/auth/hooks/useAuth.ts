import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi, type LoginPayload, type SignupPayload } from '@/api/auth';
import { useAuthStore } from '@/stores/authStore';

export function useLogin() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: ({ user, token }) => {
      login(user, token);
      navigate('/home');
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
    },
    onError: () => {
      toast.error('Invalid email or password.');
    },
  });
}

export function useSignup() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: SignupPayload) => authApi.signup(payload),
    onSuccess: ({ user, token }) => {
      login(user, token);
      navigate('/home');
      toast.success(`Welcome to SecondMind, ${user.name.split(' ')[0]}!`);
    },
    onError: () => {
      toast.error('Could not create account. Please try again.');
    },
  });
}
