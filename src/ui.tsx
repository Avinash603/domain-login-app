import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export const colors = {
  ink: '#10302b', accent: '#c8f169', surface: '#ffffff',
  muted: '#55655f', line: '#dfe5e2', danger: '#a4231b',
};

export function Button({ label, onPress, busy, quiet }: {
  label: string; onPress: () => void; busy?: boolean; quiet?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [s.button, quiet && s.quiet, (pressed || busy) && { opacity: 0.7 }]}
    >
      {busy
        ? <ActivityIndicator color={quiet ? colors.ink : '#fff'} />
        : <Text style={[s.label, quiet && { color: colors.ink }]}>{label}</Text>}
    </Pressable>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <View style={s.loading}>
      <ActivityIndicator size="large" color={colors.ink} />
      <Text style={{ color: colors.muted }}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  button: { minHeight: 48, paddingHorizontal: 20, borderRadius: 8, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  quiet: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.ink },
  label: { color: '#fff', fontSize: 16, fontWeight: '600' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
});
