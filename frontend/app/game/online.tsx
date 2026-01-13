import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function OnlineGameScreen() {
  const router = useRouter();
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Online Multiplayer</Text>
        <Text style={styles.subtitle}>Coming Soon!</Text>
        
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🌍 Real-time Multiplayer</Text>
          <Text style={styles.featureText}>Play with friends worldwide</Text>
        </View>
        
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🔑 Room Codes</Text>
          <Text style={styles.featureText}>Create or join private rooms</Text>
        </View>
        
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>⚡ Live Sync</Text>
          <Text style={styles.featureText}>Real-time game synchronization</Text>
        </View>
        
        <Text style={styles.note}>
          Online multiplayer with Socket.io will be available in the next update.
          For now, enjoy offline mode with friends!
        </Text>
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
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    color: '#ccc',
    marginBottom: 32,
  },
  featureBox: {
    width: '100%',
    backgroundColor: '#16213e',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#ccc',
  },
  note: {
    marginTop: 24,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});