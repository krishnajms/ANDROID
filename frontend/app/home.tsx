import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  
  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.emoji}>🎲</Text>
        <Text style={styles.title}>LUDO KING</Text>
        <Text style={styles.welcome}>Welcome, {user?.username}!</Text>
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity 
          style={[styles.modeCard, styles.offlineCard]}
          onPress={() => router.push('/game/offline')}
        >
          <Text style={styles.modeEmoji}>🎮</Text>
          <Text style={styles.modeTitle}>Play Offline</Text>
          <Text style={styles.modeDescription}>2-4 Players on one device</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.modeCard, styles.onlineCard]}
          onPress={() => router.push('/game/online')}
        >
          <Text style={styles.modeEmoji}>🌍</Text>
          <Text style={styles.modeTitle}>Play Online</Text>
          <Text style={styles.modeDescription}>Match with players worldwide</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.modeCard, styles.profileCard]}
          onPress={() => router.push('/profile')}
        >
          <Text style={styles.modeEmoji}>👤</Text>
          <Text style={styles.modeTitle}>Profile</Text>
          <Text style={styles.modeDescription}>View stats and achievements</Text>
        </TouchableOpacity>
      </ScrollView>
      
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    padding: 32,
    paddingTop: 64,
    alignItems: 'center',
    backgroundColor: '#16213e',
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    letterSpacing: 2,
    marginTop: 8,
  },
  welcome: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 8,
  },
  content: {
    padding: 24,
    gap: 16,
  },
  modeCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  offlineCard: {
    backgroundColor: '#4CAF50',
  },
  onlineCard: {
    backgroundColor: '#2196F3',
  },
  profileCard: {
    backgroundColor: '#9C27B0',
  },
  modeEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  modeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  modeDescription: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  logoutButton: {
    margin: 24,
    padding: 16,
    backgroundColor: '#f44336',
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});