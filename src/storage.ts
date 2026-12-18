import * as SecureStore from 'expo-secure-store';

// SecureStore limits value size and sessions are larger, so store them in chunks.
const SIZE = 1800;

async function removeItem(key: string) {
  const count = Number(await SecureStore.getItemAsync(key)) || 0;
  for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(`${key}.${i}`);
  await SecureStore.deleteItemAsync(key);
}

export const secureStorage = {
  async getItem(key: string) {
    const count = Number(await SecureStore.getItemAsync(key)) || 0;
    if (!count) return null;
    const parts = await Promise.all(
      Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(`${key}.${i}`)),
    );
    return parts.includes(null) ? null : parts.join('');
  },
  async setItem(key: string, value: string) {
    await removeItem(key);
    const count = Math.ceil(value.length / SIZE);
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(`${key}.${i}`, value.slice(i * SIZE, (i + 1) * SIZE));
    }
    await SecureStore.setItemAsync(key, String(count));
  },
  removeItem,
};
