import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../src/auth';
import { supabase } from '../src/supabase';
import { Button, colors } from '../src/ui';

type Profile = { id: string; email: string; full_name: string | null; role: 'admin' | 'user' };

export default function Dashboard() {
  const { user, signOut, busy } = useAuth();
  const [rows, setRows] = useState<Profile[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Row level security returns only your row, or every row for admins.
  const load = useCallback(async () => {
    setFailed(false);
    const { data, error } = await supabase.from('profiles').select('id,email,full_name,role').order('email');
    if (error) setFailed(true);
    else setRows(data as Profile[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  const me = rows?.find((r) => r.id === user?.id);
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <View style={s.head}>
        <View style={s.grow}>
          <Text style={s.title} accessibilityRole="header">
            Hello, {user?.user_metadata?.full_name?.split(' ')[0] ?? 'there'}
          </Text>
          <Text style={s.muted}>{user?.email}</Text>
        </View>
        <Button label="Log out" quiet busy={busy} onPress={signOut} />
      </View>

      {failed ? (
        <View style={s.block}>
          <Text style={s.muted}>Your profile didn’t load. Check your connection and try again.</Text>
          <Button label="Try again" quiet onPress={load} />
        </View>
      ) : !rows ? (
        <Text style={s.muted}>Loading your profile…</Text>
      ) : (
        <>
          <Text style={s.muted}>
            Your role is {me?.role ?? 'not set up yet'}.
          </Text>
          {me?.role === 'admin' && (
            <View style={s.block}>
              <Text style={s.h2}>Members ({rows.length})</Text>
              {rows.map((r) => (
                <View key={r.id} style={s.member}>
                  <View style={s.grow}>
                    <Text style={s.name}>{r.full_name ?? r.email}</Text>
                    <Text style={s.muted}>{r.email}</Text>
                  </View>
                  <Text style={s.role}>{r.role}</Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.surface },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 24, paddingTop: 64, gap: 24 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, borderBottomWidth: 3, borderBottomColor: colors.ink, paddingBottom: 20 },
  grow: { flex: 1, minWidth: 180 },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink },
  muted: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  block: { gap: 12 },
  member: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  name: { color: colors.ink, fontSize: 16, fontWeight: '600' },
  role: { color: colors.ink, fontSize: 14 },
});
