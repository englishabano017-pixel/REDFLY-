import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { AdminAuthStatus } from '../../../shared/types';
import { BrandMark } from '../BrandMark';

interface AdminLoginModalProps {
  isOpen: boolean;
  brandName: string;
  logoUrl?: string;
  onClose: () => void;
  onAuthenticated: (token: string) => void;
}

export function AdminLoginModal({
  isOpen,
  brandName,
  logoUrl,
  onClose,
  onAuthenticated,
}: AdminLoginModalProps) {
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPassword('');
    setConfirmPassword('');
    setLoadingStatus(true);
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((data: AdminAuthStatus) => setStatus(data))
      .catch(() => setError('Unable to reach server authentication endpoint.'))
      .finally(() => setLoadingStatus(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const isSetupMode = Boolean(status?.needsSetup);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSetupMode) {
      if (password.length < 8) {
        setError('Please choose a password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Please enter your admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isSetupMode ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Authentication failed.');
        setSubmitting(false);
        return;
      }
      if (data?.token) {
        onAuthenticated(data.token);
      } else {
        setError('No session token returned.');
      }
    } catch {
      setError('Network error while authenticating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#140B0D]/80 backdrop-blur-sm p-4 animate-rf-fade"
      role="dialog"
      aria-modal="true"
      aria-label="Admin authentication"
    >
      <div
        className="relative w-full max-w-md border luxury-shadow overflow-hidden"
        style={{
          backgroundColor: 'var(--rf-surface)',
          borderColor: 'var(--rf-border)',
          borderRadius: '4px',
        }}
      >
        <div className="px-7 pt-7 pb-6">
          <div className="flex items-start justify-between gap-4 mb-6">
            <BrandMark brandName={brandName} logoUrl={logoUrl} size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin login"
              className="h-9 w-9 inline-flex items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
              style={{ color: 'var(--rf-text)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {loadingStatus ? (
            <div className="py-10 text-center text-sm" style={{ color: 'var(--rf-muted)' }}>
              Checking admin access status...
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-2">
                {isSetupMode ? (
                  <ShieldCheck className="w-4 h-4" style={{ color: 'var(--rf-emerald)' }} />
                ) : (
                  <Lock className="w-4 h-4" style={{ color: 'var(--rf-accent)' }} />
                )}
                <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--rf-primary)' }}>
                  {isSetupMode ? 'Set Up Admin Access' : 'Admin Panel Sign In'}
                </h2>
              </div>

              <p className="text-xs leading-relaxed mb-6" style={{ color: 'var(--rf-muted)' }}>
                {isSetupMode
                  ? 'No admin password is configured yet. Create your private administrator password below to claim access. This setup locks permanently once saved.'
                  : status?.envConfigured
                  ? 'Enter the protected admin password configured in your server environment secrets.'
                  : 'Enter your administrator password to manage wedding designs, services, orders, and brand settings.'}
              </p>

              {error && (
                <div
                  role="alert"
                  className="mb-4 p-3 border text-xs"
                  style={{
                    backgroundColor: '#FDF2F2',
                    borderColor: '#C97B7B',
                    color: '#7A1C1C',
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="admin-pass" className="block text-xs font-medium mb-1.5">
                    {isSetupMode ? 'Create Admin Password (min 8 chars)' : 'Admin Password'}
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                    style={{
                      borderColor: 'var(--rf-border)',
                      backgroundColor: 'var(--rf-bg)',
                      color: 'var(--rf-text)',
                    }}
                  />
                </div>

                {isSetupMode && (
                  <div>
                    <label htmlFor="admin-pass-confirm" className="block text-xs font-medium mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="admin-pass-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus-visible:ring-2 rf-btn-radius"
                      style={{
                        borderColor: 'var(--rf-border)',
                        backgroundColor: 'var(--rf-bg)',
                        color: 'var(--rf-text)',
                      }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer rf-btn-radius"
                  style={{
                    backgroundColor: 'var(--rf-primary)',
                    color: '#FAF6EE',
                  }}
                >
                  {submitting
                    ? 'Verifying...'
                    : isSetupMode
                    ? 'Claim & Open Admin Dashboard'
                    : 'Sign In Securely'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
