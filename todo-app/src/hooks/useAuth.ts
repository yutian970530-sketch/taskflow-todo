import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

/**
 * 认证 Hook
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    // 获取初始 session（加 catch 防止崩溃）
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (mounted) {
          setState((s) => ({ ...s, session, user: session?.user ?? null, loading: false }));
        }
      })
      .catch((err) => {
        console.error('getSession failed:', err);
        if (mounted) {
          setState((s) => ({ ...s, loading: false, error: 'Session check failed' }));
        }
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setState((s) => ({ ...s, session, user: session?.user ?? null, error: null }));
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) { setState((s) => ({ ...s, loading: false, error: error.message })); return false; }
      setState((s) => ({ ...s, loading: false }));
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '注册失败';
      setState((s) => ({ ...s, loading: false, error: msg }));
      return false;
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { setState((s) => ({ ...s, loading: false, error: error.message })); return false; }
      setState((s) => ({ ...s, loading: false }));
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '登录失败';
      setState((s) => ({ ...s, loading: false, error: msg }));
      return false;
    }
  }, []);

  const signOut = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    await supabase.auth.signOut();
    setState({ user: null, session: null, loading: false, error: null });
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) { setState((s) => ({ ...s, loading: false, error: error.message })); return false; }
      setState((s) => ({ ...s, loading: false }));
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '发送失败';
      setState((s) => ({ ...s, loading: false, error: msg }));
      return false;
    }
  }, []);

  const clearError = useCallback(() => setState((s) => ({ ...s, error: null })), []);

  return { ...state, signUp, signIn, signOut, resetPassword, clearError };
}
