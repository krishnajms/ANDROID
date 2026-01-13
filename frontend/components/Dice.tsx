import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useEffect, useRef } from 'react';

interface DiceProps {
  value: number | null;
  isRolling: boolean;
  onRoll: () => void;
  disabled: boolean;
}

export default function Dice({ value, isRolling, onRoll, disabled }: DiceProps) {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    if (isRolling) {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        })
      ).start();
    } else {
      rotateAnim.setValue(0);
    }
  }, [isRolling]);
  
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  const getDiceDots = () => {
    if (!value) return null;
    
    const dots = [];
    const dotPositions: { [key: number]: number[][] } = {
      1: [[1, 1]],
      2: [[0, 0], [2, 2]],
      3: [[0, 0], [1, 1], [2, 2]],
      4: [[0, 0], [0, 2], [2, 0], [2, 2]],
      5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
      6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
    };
    
    const positions = dotPositions[value] || [];
    
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const hasDot = positions.some(([x, y]) => x === i && y === j);
        dots.push(
          <View
            key={`${i}-${j}`}
            style={[
              styles.dotPosition,
              hasDot && styles.dot,
            ]}
          />
        );
      }
    }
    
    return dots;
  };
  
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.diceButton, disabled && styles.disabledButton]}
        onPress={onRoll}
        disabled={disabled}
      >
        <Animated.View
          style={[
            styles.dice,
            { transform: [{ rotate: spin }] },
          ]}
        >
          {value ? (
            <View style={styles.diceGrid}>
              {getDiceDots()}
            </View>
          ) : (
            <Text style={styles.rollText}>ROLL</Text>
          )}
        </Animated.View>
      </TouchableOpacity>
      
      {isRolling && (
        <Text style={styles.rollingText}>Rolling...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 24,
  },
  diceButton: {
    padding: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  dice: {
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  diceGrid: {
    width: 60,
    height: 60,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dotPosition: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1a1a2e',
  },
  rollText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  rollingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#FFD700',
    fontWeight: 'bold',
  },
});