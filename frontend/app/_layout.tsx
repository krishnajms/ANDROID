import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export default function RootLayout() {
  const loadFromStorage = useAuthStore((state) => state.loadFromStorage);
  
  useEffect(() => {
    loadFromStorage();
  }, []);
  
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="auth/login" />
      <Stack.Screen name="auth/signup" />
      <Stack.Screen name="home" />
      <Stack.Screen name="game/offline" />
      <Stack.Screen name="game/online" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}