import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { isAllowedEmail, RESTRICTED_MESSAGE } from './domain';
import { supabase } from './supabase';

type Auth = {
  user: User | null; loading: boolean; busy: boolean; error: string | null;
  signIn: () => void; signOut: () => void;
};
const Context = createContext<Auth | null>(null);
const FAILED = 'Sign in didn’t finish. Please try again.';

// Read at startup, before the router or Supabase can rewrite the address bar.
const returnedError = Platform.OS === 'web' && typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('error_description')
  : null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(returnedError ? FAILED : null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (next && !isAllowedEmail(next.user.email)) {
        setError(RESTRICTED_MESSAGE);
        setSession(null);
        // Deferred: calling Supabase inside this callback can deadlock.
        setTimeout(() => supabase.auth.signOut({ scope: 'local' }), 0);
      } else {
        setSession(next);
      }
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn() {
    setBusy(true);
    setError(null);
    try {
      const web = Platform.OS === 'web';
      const redirectTo = web ? window.location.origin : Linking.createURL('auth');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: !web, queryParams: { prompt: 'select_account' } },
      });
      if (error) throw error;
      if (web) return; // the page is now leaving for Google
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type === 'success') {
        const code = Linking.parse(result.url).queryParams?.code;
        if (typeof code !== 'string') throw new Error('No code returned');
        const exchange = await supabase.auth.exchangeCodeForSession(code);
        if (exchange.error) throw exchange.error;
      }
      setBusy(false);
    } catch {
      setError(FAILED);
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    await supabase.auth.signOut({ scope: 'local' });
    setBusy(false);
  }

  const user = session?.user ?? null;
  return (
    <Context.Provider value={{ user, loading, busy, error, signIn, signOut }}>
      {children}
    </Context.Provider>
  );
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('useAuth needs AuthProvider');
  return value;
}
