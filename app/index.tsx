import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useAuth } from '../src/auth';
import { ALLOWED_DOMAIN } from '../src/domain';
import { Button, colors } from '../src/ui';

export default function Login() {
  const { signIn, busy, error, user } = useAuth();
  const wide = useWindowDimensions().width >= 820;

  if (user) return <Redirect href="/dashboard" />;

  return (
    <ScrollView contentContainerStyle={[s.page, wide && s.row]}>
      <View style={[s.brand, wide && s.half]}>
        <Text style={s.domain}>@{ALLOWED_DOMAIN}</Text>
        <Text style={s.tagline}>A private workspace for people with a company email.</Text>
      </View>
      <View style={[s.panel, wide && s.half]}>
        <View style={s.form}>
          <Text style={s.title} accessibilityRole="header">Sign in</Text>
          <Text style={s.help}>Use the Google account that ends in @{ALLOWED_DOMAIN}.</Text>
          {error ? <Text style={s.error} accessibilityRole="alert">{error}</Text> : null}
          <Button label="Login with Google" busy={busy} onPress={signIn} />
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.surface },
  row: { flexDirection: 'row' },
  half: { flex: 1 },
  brand: { backgroundColor: colors.ink, padding: 32, paddingTop: 72, justifyContent: 'flex-end', gap: 12 },
  domain: { color: colors.accent, fontSize: 40, fontWeight: '800', letterSpacing: -1 },
  tagline: { color: '#fff', fontSize: 18, lineHeight: 26, maxWidth: 360 },
  panel: { padding: 32, alignItems: 'center', justifyContent: 'center' },
  form: { width: '100%', maxWidth: 360, gap: 16 },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink },
  help: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  error: { color: colors.danger, backgroundColor: '#fdeceb', padding: 12, borderRadius: 8, lineHeight: 20 },
});