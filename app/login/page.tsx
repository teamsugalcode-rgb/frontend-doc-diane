'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { apiError, authApi } from '@/lib/resources';
import { useAuthStore } from '@/store/auth-store';
import { BrandLogo } from '@/components/ui/brand-mark';
import { homeFor } from '@/lib/nav';

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hasHydrated && accessToken) router.replace(homeFor(user?.permissions ?? []));
  }, [hasHydrated, accessToken, router, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authApi.login(emailOrUsername, password);
      const permissions = data.user.permissions ?? [];
      setSession(data.accessToken, data.refreshToken, { ...data.user, roles: data.user.roles ?? [], permissions });
      router.push(homeFor(permissions));
    } catch (err) {
      toast.error(apiError(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:flex flex-col items-center justify-center border-r border-line bg-[#FFFAF4] p-12">
        <BrandLogo className="w-full max-w-md" />
      </div>

      <div className="flex items-center justify-center bg-[#FFFAF4] px-4 lg:bg-cream py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden flex flex-col items-center gap-3 text-center">
            <BrandLogo className="w-56" />
          </div>
          <h1 className="font-display text-2xl font-bold">Sign in</h1>
          <p className="mt-1 text-sm text-muted">Use your username or email.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="login-user">Username or email</label>
              <input
                id="login-user"
                className="input"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                autoComplete="username"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="label" htmlFor="login-pass">Password</label>
              <input
                id="login-pass"
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-accent w-full">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
