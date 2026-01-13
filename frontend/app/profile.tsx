import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function ProfileScreen() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadStats();
  }, []);
  
  const loadStats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/profile/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const winRate = stats && stats.total_games > 0 
    ? ((stats.wins / stats.total_games) * 100).toFixed(1)
    : '0.0';
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <Text style={styles.avatar}>{user?.avatar || '👤'}</Text>
          <Text style={styles.username}>{user?.username}</Text>
          {user?.email && (
            <Text style={styles.email}>{user.email}</Text>
          )}
          {user?.is_guest && (
            <Text style={styles.guestBadge}>Guest Account</Text>
          )}
        </View>
        
        {loading ? (
          <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />
        ) : (
          <>
            <View style={styles.coinsCard}>
              <Text style={styles.coinsEmoji}>🪙</Text>
              <Text style={styles.coinsAmount}>{stats?.coins || 0}</Text>
              <Text style={styles.coinsLabel}>Coins</Text>
            </View>
            
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{stats?.total_games || 0}</Text>
                <Text style={styles.statLabel}>Total Games</Text>
              </View>
              
              <View style={styles.statCard}>
                <Text style={[styles.statValue, styles.winText]}>{stats?.wins || 0}</Text>
                <Text style={styles.statLabel}>Wins</Text>
              </View>
              
              <View style={styles.statCard}>
                <Text style={[styles.statValue, styles.lossText]}>{stats?.losses || 0}</Text>
                <Text style={styles.statLabel}>Losses</Text>
              </View>
              
              <View style={styles.statCard}>
                <Text style={[styles.statValue, styles.rateText]}>{winRate}%</Text>
                <Text style={styles.statLabel}>Win Rate</Text>
              </View>
            </View>
            
            <View style={styles.achievementsCard}>
              <Text style={styles.achievementsTitle}>Achievements</Text>
              <Text style={styles.comingSoon}>Coming Soon!</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    padding: 16,
    paddingTop: 48,
    backgroundColor: '#16213e',
  },
  backText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    padding: 24,
  },
  profileCard: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    fontSize: 64,
    marginBottom: 12,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#999',
  },
  guestBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  coinsCard: {
    backgroundColor: '#FFD700',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  coinsEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  coinsAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  coinsLabel: {
    fontSize: 16,
    color: '#1a1a2e',
    opacity: 0.8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#999',
  },
  winText: {
    color: '#4CAF50',
  },
  lossText: {
    color: '#f44336',
  },
  rateText: {
    color: '#FFD700',
  },
  achievementsCard: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  achievementsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  comingSoon: {
    fontSize: 14,
    color: '#999',
  },
  loader: {
    marginTop: 48,
  },
});