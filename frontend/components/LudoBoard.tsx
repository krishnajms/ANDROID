import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Player, Token } from '../store/gameStore';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BOARD_SIZE = Math.min(SCREEN_WIDTH - 32, 400);
const CELL_SIZE = BOARD_SIZE / 15;

interface LudoBoardProps {
  players: Player[];
  onTokenPress: (tokenId: string) => void;
  validMoves: string[];
  selectedTokenId: string | null;
}

export default function LudoBoard({ players, onTokenPress, validMoves, selectedTokenId }: LudoBoardProps) {
  
  const renderToken = (token: Token) => {
    const isValid = validMoves.includes(token.id);
    const isSelected = selectedTokenId === token.id;
    
    return (
      <TouchableOpacity
        key={token.id}
        style={[
          styles.token,
          { backgroundColor: token.color },
          isValid && styles.validToken,
          isSelected && styles.selectedToken,
        ]}
        onPress={() => onTokenPress(token.id)}
        disabled={!isValid}
      />
    );
  };
  
  const getTokenPosition = (token: Token) => {
    const { position, color } = token;
    
    // Home position
    if (position === -1) {
      const homePositions = {
        red: { x: CELL_SIZE * 1.5, y: CELL_SIZE * 1.5 },
        blue: { x: CELL_SIZE * 10, y: CELL_SIZE * 1.5 },
        green: { x: CELL_SIZE * 10, y: CELL_SIZE * 10 },
        yellow: { x: CELL_SIZE * 1.5, y: CELL_SIZE * 10 },
      };
      return homePositions[color];
    }
    
    // Finished position
    if (position === 57) {
      return { x: CELL_SIZE * 7, y: CELL_SIZE * 7 };
    }
    
    // On board - simplified path positions
    const boardPath = [
      // Starting from bottom of Red home, going clockwise
      { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 5, y: 6 },
      { x: 6, y: 5 }, { x: 6, y: 4 }, { x: 6, y: 3 }, { x: 6, y: 2 }, { x: 6, y: 1 },
      { x: 6, y: 0 }, { x: 7, y: 0 }, { x: 8, y: 0 }, { x: 8, y: 1 }, { x: 8, y: 2 },
      { x: 8, y: 3 }, { x: 8, y: 4 }, { x: 8, y: 5 }, { x: 9, y: 6 }, { x: 10, y: 6 },
      { x: 11, y: 6 }, { x: 12, y: 6 }, { x: 13, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 7 },
      { x: 14, y: 8 }, { x: 13, y: 8 }, { x: 12, y: 8 }, { x: 11, y: 8 }, { x: 10, y: 8 },
      { x: 9, y: 8 }, { x: 8, y: 9 }, { x: 8, y: 10 }, { x: 8, y: 11 }, { x: 8, y: 12 },
      { x: 8, y: 13 }, { x: 8, y: 14 }, { x: 7, y: 14 }, { x: 6, y: 14 }, { x: 6, y: 13 },
      { x: 6, y: 12 }, { x: 6, y: 11 }, { x: 6, y: 10 }, { x: 6, y: 9 }, { x: 5, y: 8 },
      { x: 4, y: 8 }, { x: 3, y: 8 }, { x: 2, y: 8 }, { x: 1, y: 8 }, { x: 0, y: 8 },
      { x: 0, y: 7 }, { x: 0, y: 6 },
    ];
    
    if (position < boardPath.length) {
      const pos = boardPath[position];
      return { x: pos.x * CELL_SIZE, y: pos.y * CELL_SIZE };
    }
    
    return { x: CELL_SIZE * 7, y: CELL_SIZE * 7 };
  };
  
  return (
    <View style={[styles.container, { width: BOARD_SIZE, height: BOARD_SIZE }]}>
      {/* Board background */}
      <View style={styles.board}>
        {/* Red Zone */}
        <View style={[styles.zone, styles.redZone, { width: CELL_SIZE * 6, height: CELL_SIZE * 6 }]} />
        
        {/* Blue Zone */}
        <View style={[styles.zone, styles.blueZone, { 
          width: CELL_SIZE * 6, 
          height: CELL_SIZE * 6,
          position: 'absolute',
          right: 0,
          top: 0,
        }]} />
        
        {/* Green Zone */}
        <View style={[styles.zone, styles.greenZone, { 
          width: CELL_SIZE * 6, 
          height: CELL_SIZE * 6,
          position: 'absolute',
          right: 0,
          bottom: 0,
        }]} />
        
        {/* Yellow Zone */}
        <View style={[styles.zone, styles.yellowZone, { 
          width: CELL_SIZE * 6, 
          height: CELL_SIZE * 6,
          position: 'absolute',
          left: 0,
          bottom: 0,
        }]} />
        
        {/* Center star */}
        <View style={[styles.center, { 
          width: CELL_SIZE * 3, 
          height: CELL_SIZE * 3,
          left: CELL_SIZE * 6,
          top: CELL_SIZE * 6,
        }]} />
      </View>
      
      {/* Render all tokens */}
      {players.flatMap(player => 
        player.tokens.map(token => {
          const pos = getTokenPosition(token);
          return (
            <View
              key={token.id}
              style={[styles.tokenContainer, { left: pos.x, top: pos.y }]}
            >
              {renderToken(token)}
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  board: {
    flex: 1,
    position: 'relative',
  },
  zone: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#fff',
  },
  redZone: {
    backgroundColor: '#ffcdd2',
  },
  blueZone: {
    backgroundColor: '#bbdefb',
  },
  greenZone: {
    backgroundColor: '#c8e6c9',
  },
  yellowZone: {
    backgroundColor: '#fff9c4',
  },
  center: {
    position: 'absolute',
    backgroundColor: '#ffd700',
    borderRadius: 999,
  },
  tokenContainer: {
    position: 'absolute',
    padding: 4,
  },
  token: {
    width: CELL_SIZE - 8,
    height: CELL_SIZE - 8,
    borderRadius: (CELL_SIZE - 8) / 2,
    borderWidth: 2,
    borderColor: '#fff',
  },
  validToken: {
    borderColor: '#FFD700',
    borderWidth: 3,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 8,
  },
  selectedToken: {
    borderColor: '#00ff00',
    borderWidth: 4,
  },
});