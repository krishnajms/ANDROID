import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';

export default function SplashScreen() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  
  useEffect(() => {
    if (!isLoading) {
      setTimeout(() => {
        if (user) {
          router.replace('/home');
        } else {
          router.replace('/auth/login');
        }
      }, 2000);
    }
  }, [user, isLoading]);
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎲</Text>
      <Text style={styles.subtitle}>LUDO KING</Text>
      <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 80,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
    letterSpacing: 4,
  },
  loader: {
    marginTop: 32,
  },
});