'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth/auth-provider';
import { config } from '@/lib/config';

const copy = {
  forgot: {
    title: 'Reset your password',
    intro: "Enter your email and we'll send you a link to choose a new password.",
    label: 'Email address',
    submit: 'Send reset link',
    success: 'If an account exists for that email, a reset link is on its way. Open it in this browser.',
  },
  reset: {
    title: 'Choose a new password',
    intro: `At least ${config.auth.passwordMinLength} characters, with uppercase, lowercase, a number, and a special character.`,
    label: 'New password',
    submit: 'Update password',
    success: 'Your password has been updated.',
  },
};

export function PasswordForm({ mode }: { mode: 'forgot' | 'reset' }) {
  const { requestPasswordReset, updatePassword } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const text = copy[mode];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;

    setPending(true);
    setError('');
    const result = mode === 'forgot' ? await requestPasswordReset(value) : await updatePassword(value);
    if (result.success) {
      setDone(true);
    } else {
      setError(result.error || 'An error occurred');
    }
    setPending(false);
  };

  return (
    <main className="min-h-screen gradient-bg-subtle flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-foreground">{text.title}</h1>

        {done ? (
          <p role="status" className="mt-4 text-muted-foreground">{text.success}</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">{text.intro}</p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <Label htmlFor="value">{text.label}</Label>
                <Input
                  id="value"
                  type={mode === 'forgot' ? 'email' : 'password'}
                  autoComplete={mode === 'forgot' ? 'email' : 'new-password'}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  required
                  className="mt-1 h-12 rounded-xl"
                />
              </div>

              {error && (
                <p role="alert" className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive rounded-xl">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={pending} className="w-full h-12 rounded-xl font-semibold">
                {pending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                {text.submit}
              </Button>
            </form>
          </>
        )}

        <p className="mt-6 text-sm">
          {mode === 'reset' && done ? (
            <Link href={config.auth.paths.afterSignIn} className="font-semibold text-primary">Continue to the app</Link>
          ) : (
            <Link href={config.auth.paths.signIn} className="font-semibold text-primary">Back to sign in</Link>
          )}
        </p>
      </div>
    </main>
  );
}
