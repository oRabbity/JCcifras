import { Stack } from 'expo-router';
import { ThemeProvider } from '../contexts/ThemeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="editor/[id]" />
        <Stack.Screen name="view/[id]" />
        <Stack.Screen name="settings" />
      </Stack>
    </ThemeProvider>
  );
}
