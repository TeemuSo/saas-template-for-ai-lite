'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';
import { User as DbUser } from '@/lib/supabase/types';
import { config } from '@/lib/config';
import { emailSchema, passwordSchema, signInSchema, signUpSchema } from '@/lib/auth/validation';

interface AuthContextType {
  user: User | null;
  dbUser: DbUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; }>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; error?: string; requiresConfirmation?: boolean; }>;
  signInWithGoogle: (redirectPath?: string) => Promise<{ success: boolean; error?: string; }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string; }>;
  updatePassword: (password: string) => Promise<{ success: boolean; error?: string; }>;
  signOut: () => Promise<{ success: boolean; error?: string; }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ 
  children, 
  initialDbUser 
}: { 
  children: React.ReactNode;
  initialDbUser?: DbUser | null;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DbUser | null>(initialDbUser || null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  
  // Fetch user data from database when needed
  const fetchDbUser = async () => {
    try {
      const response = await fetch('/api/user');
      if (response.ok) {
        const userData = await response.json();
        setDbUser(userData);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  // Initialize auth state and listen for changes
  useEffect(() => {
    // Get initial session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);

      // Only fetch dbUser if we don't have initial data and user is authenticated
      if (session?.user && !initialDbUser) {
        await fetchDbUser();
      }

      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);

      if (session?.user && event === 'SIGNED_IN') {
        // Only fetch fresh data on actual sign-in events
        await fetchDbUser();
      } else if (!session?.user) {
        setDbUser(null);
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth, initialDbUser]);

  const signIn = async (email: string, password: string) => {
    try {
      // Validate input
      const result = signInSchema.safeParse({ email, password });
      if (!result.success) {
        return { success: false, error: result.error.issues[0].message };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        
        // Check for rate limiting
        if (error.message.includes('rate limit') || error.status === 429) {
          // Extract retry time if available
          const retryAfter = error.message.match(/try again in (\d+) seconds/)?.[1];
          const retryMessage = retryAfter 
            ? `Too many login attempts. Please try again in ${retryAfter} seconds.`
            : 'Too many login attempts. Please wait a few minutes before trying again.';
          return { 
            success: false, 
            error: retryMessage
          };
        }
        
        return { 
          success: false, 
          error: 'Invalid email or password. Please check your credentials and try again.' 
        };
      }

      return { success: true };

    } catch (error) {
      console.error('[AUTH] Sign in error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      // Validate input with enhanced password requirements
      const result = signUpSchema.safeParse({ email, password });
      if (!result.success) {
        return { success: false, error: result.error.issues[0].message };
      }

      const { data: authData, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}${config.auth.paths.callback}`,
        }
      });

      if (error) {
        
        // Handle specific error cases
        if (error.message.includes('already registered') || 
            error.message.includes('already exists')) {
          return { 
            success: false, 
            error: 'An account with this email already exists. Please sign in instead.' 
          };
        }
        
        if (error.message.includes('rate limit') || error.status === 429) {
          // Extract retry time if available
          const retryAfter = error.message.match(/try again in (\d+) seconds/)?.[1];
          const retryMessage = retryAfter 
            ? `Too many sign-up attempts. Please try again in ${retryAfter} seconds.`
            : 'Too many sign-up attempts. Please wait a few minutes before trying again.';
          return { 
            success: false, 
            error: retryMessage
          };
        }
        
        return { 
          success: false, 
          error: 'Unable to create account. Please try again.' 
        };
      }

      // Check if user already exists (Supabase anti-enumeration)
      if (authData.user && authData.user.identities && authData.user.identities.length === 0) {
        return { 
          success: false, 
          error: 'An account with this email already exists. Please sign in instead.' 
        };
      }


      // User needs email confirmation
      if (authData.user && !authData.session) {
        return {
          success: true,
          requiresConfirmation: true
        };
      }

      // User is immediately signed in
      return { success: true };

    } catch (error) {
      console.error('[AUTH] Sign up error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  };

  const signInWithGoogle = async (redirectPath?: string) => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${config.auth.paths.callback}${
            redirectPath ? `?next=${encodeURIComponent(redirectPath)}` : ''
          }`,
        },
      });

      if (error) {
        console.error('[AUTH] Google sign in failed:', error);
        return { 
          success: false, 
          error: 'Unable to sign in with Google. Please try again.' 
        };
      }

      // OAuth will redirect, so this is considered success
      return { success: true };

    } catch (error) {
      console.error('[AUTH] Google sign in error:', error);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  };

  const requestPasswordReset = async (email: string) => {
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      return { success: false, error: result.error.issues[0].message };
    }

    try {
      const next = encodeURIComponent(config.auth.paths.resetPassword);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${config.auth.paths.callback}?next=${next}`,
      });

      if (error) {
        console.error('[AUTH] Password reset request failed:', error.message);
        return {
          success: false,
          error: error.status === 429
            ? 'Too many attempts. Please wait a few minutes before trying again.'
            : 'Unable to send the reset email. Please try again.',
        };
      }

      return { success: true };
    } catch (error) {
      console.error('[AUTH] Password reset request error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  };

  const updatePassword = async (password: string) => {
    const result = passwordSchema.safeParse(password);
    if (!result.success) {
      return { success: false, error: result.error.issues[0].message };
    }

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        console.error('[AUTH] Password update failed:', error.message);
        return {
          success: false,
          error: error.code === 'same_password'
            ? 'Your new password must be different from the old one.'
            : 'Unable to update your password. Please request a new reset link.',
        };
      }

      return { success: true };
    } catch (error) {
      console.error('[AUTH] Password update error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        return { success: false, error: 'Failed to sign out. Please try again.' };
      }

      setUser(null);
      setDbUser(null);
      
      // Force page refresh to trigger server-side auth check
      window.location.href = '/';
      
      return { success: true };

    } catch (error) {
      console.error('[AUTH] Sign out error:', error);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  };

  const value = {
    user,
    dbUser,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    requestPasswordReset,
    updatePassword,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
