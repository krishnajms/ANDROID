import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore, Player } from '../../store/gameStore';
import { useAuthStore } from '../../store/authStore';
import LudoBoard from '../../components/LudoBoard';
import Dice from '../../components/Dice';

export default function OfflineGameScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [playerCount, setPlayerCount] = useState<number | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  
  const { 
    players, 
    currentPlayerIndex, 
    diceValue, 
    isRolling, 
    winner,
    validMoves,
    selectedTokenId,
    initGame, 
    rollDice, 
    selectToken,
    moveToken,
    resetGame 
  } = useGameStore();
  
  const startGame = (count: number) => {
    const colors: any[] = ['red', 'blue', 'green', 'yellow'];
    const playerNames = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];
    
    const gamePlayers: Player[] = Array.from({ length: count }, (_, i) => ({
      id: `player-${i}`,
      username: i === 0 && user ? user.username : playerNames[i],
      color: colors[i],
      tokens: [],
    }));
    
    initGame(gamePlayers);
    setGameStarted(true);
  };
  
  const handleDiceRoll = () => {
    if (!diceValue && !isRolling) {
      rollDice();
    }
  };
  
  const handleTokenPress = (tokenId: string) => {
    if (validMoves.includes(tokenId)) {
      selectToken(tokenId);
      moveToken(tokenId);
    }
  };
  
  const handleRestart = () => {
    Alert.alert(
      'Restart Game',
      'Are you sure you want to restart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Restart', 
          onPress: () => {
            resetGame();
            setGameStarted(false);
            setPlayerCount(null);
          }
        },
      ]
    );
  };
  
  if (winner) {
    return (
      <View style={styles.container}>
        <View style={styles.winnerContainer}>
          <Text style={styles.winnerEmoji}>🏆</Text>
          <Text style={styles.winnerText}>{winner} Wins!</Text>
          <TouchableOpacity style={styles.button} onPress={() => {
            resetGame();
            setGameStarted(false);
            setPlayerCount(null);
          }}>
            <Text style={styles.buttonText}>Play Again</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.button, styles.secondaryButton]} 
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  if (!gameStarted) {
    return (
      <View style={styles.container}>
        <View style={styles.setupContainer}>
          <Text style={styles.setupTitle}>Select Number of Players</Text>
          
          {[2, 3, 4].map((count) => (
            <TouchableOpacity
              key={count}
              style={styles.playerButton}
              onPress={() => startGame(count)}
            >
              <Text style={styles.playerButtonText}>{count} Players</Text>
            </TouchableOpacity>
          ))}
          
          <TouchableOpacity 
            style={[styles.button, styles.backButton]} 
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
  
  const currentPlayer = players[currentPlayerIndex];
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleRestart}>
          <Text style={styles.restartText}>Restart</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView contentContainerStyle={styles.gameContainer}>
        <View style={styles.turnIndicator}>
          <View style={[styles.colorDot, { backgroundColor: currentPlayer.color }]} />
          <Text style={styles.turnText}>
            {currentPlayer.username}'s Turn
          </Text>
        </View>
        
        <LudoBoard 
          players={players}
          onTokenPress={handleTokenPress}
          validMoves={validMoves}
          selectedTokenId={selectedTokenId}
        />
        
        <Dice 
          value={diceValue}
          isRolling={isRolling}
          onRoll={handleDiceRoll}
          disabled={!!diceValue || isRolling}
        />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 48,
    backgroundColor: '#16213e',
  },
  backText: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  restartText: {
    color: '#f44336',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameContainer: {
    alignItems: 'center',
    padding: 16,
  },
  turnIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#16213e',
    borderRadius: 12,
    marginBottom: 16,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  turnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  setupTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 32,
  },
  playerButton: {
    width: 200,
    padding: 16,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  playerButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  button: {
    width: 200,
    padding: 16,
    backgroundColor: '#FFD700',
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  secondaryButton: {
    backgroundColor: '#2196F3',
  },
  backButton: {
    backgroundColor: '#f44336',
    marginTop: 32,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  winnerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  winnerEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  winnerText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 32,
  },
});