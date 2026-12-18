import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../src/auth';
import { Loading } from '../src/ui';

// Landing spot after Google login: wait for the session, then go to the right screen.
export default function AuthCallback() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) router.replace(user ? '/dashboard' : '/');
  }, [loading, user, router]);

  return <Loading label="Signing you in" />;
}