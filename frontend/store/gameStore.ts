import { create } from 'zustand';

export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';

export interface Token {
  id: string;
  position: number; // -1 = home, 0-56 = on board, 57 = finished
  color: PlayerColor;
}

export interface Player {
  id: string;
  username: string;
  color: PlayerColor;
  tokens: Token[];
  isBot?: boolean;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  diceValue: number | null;
  isRolling: boolean;
  winner: string | null;
  selectedTokenId: string | null;
  validMoves: string[];
}

interface GameStore extends GameState {
  initGame: (players: Player[]) => void;
  rollDice: () => void;
  selectToken: (tokenId: string) => void;
  moveToken: (tokenId: string) => void;
  nextTurn: () => void;
  resetGame: () => void;
  setDiceValue: (value: number | null) => void;
  setValidMoves: (moves: string[]) => void;
}

const initialState: GameState = {
  players: [],
  currentPlayerIndex: 0,
  diceValue: null,
  isRolling: false,
  winner: null,
  selectedTokenId: null,
  validMoves: [],
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,
  
  initGame: (players) => {
    const playersWithTokens = players.map((player) => ({
      ...player,
      tokens: Array.from({ length: 4 }, (_, i) => ({
        id: `${player.color}-${i}`,
        position: -1,
        color: player.color,
      })),
    }));
    set({ ...initialState, players: playersWithTokens });
  },
  
  rollDice: () => {
    set({ isRolling: true });
    setTimeout(() => {
      const value = Math.floor(Math.random() * 6) + 1;
      set({ diceValue: value, isRolling: false });
      
      // Calculate valid moves
      const { players, currentPlayerIndex } = get();
      const currentPlayer = players[currentPlayerIndex];
      const validTokens = currentPlayer.tokens.filter(token => {
        if (token.position === 57) return false; // Already finished
        if (token.position === -1) return value === 6; // Can only enter with 6
        return token.position + value <= 56; // Can move without overshooting
      }).map(t => t.id);
      
      set({ validMoves: validTokens });
      
      // Auto next turn if no valid moves
      if (validTokens.length === 0) {
        setTimeout(() => {
          if (value !== 6) {
            get().nextTurn();
          }
        }, 1000);
      }
    }, 800);
  },
  
  selectToken: (tokenId) => {
    const { validMoves } = get();
    if (validMoves.includes(tokenId)) {
      set({ selectedTokenId: tokenId });
    }
  },
  
  moveToken: (tokenId) => {
    const { players, currentPlayerIndex, diceValue, validMoves } = get();
    
    if (!validMoves.includes(tokenId) || !diceValue) return;
    
    const updatedPlayers = players.map(player => {
      if (player === players[currentPlayerIndex]) {
        return {
          ...player,
          tokens: player.tokens.map(token => {
            if (token.id === tokenId) {
              let newPos = token.position;
              if (token.position === -1) {
                newPos = 0; // Enter the board
              } else {
                newPos = Math.min(token.position + diceValue, 57);
              }
              return { ...token, position: newPos };
            }
            return token;
          }),
        };
      }
      return player;
    });
    
    set({ 
      players: updatedPlayers,
      selectedTokenId: null,
      validMoves: [],
    });
    
    // Check for win
    const currentPlayer = updatedPlayers[currentPlayerIndex];
    if (currentPlayer.tokens.every(t => t.position === 57)) {
      set({ winner: currentPlayer.username });
      return;
    }
    
    // Next turn if didn't roll 6
    setTimeout(() => {
      if (diceValue !== 6) {
        get().nextTurn();
      } else {
        set({ diceValue: null });
      }
    }, 500);
  },
  
  nextTurn: () => {
    const { players, currentPlayerIndex } = get();
    const nextIndex = (currentPlayerIndex + 1) % players.length;
    set({ 
      currentPlayerIndex: nextIndex, 
      diceValue: null,
      selectedTokenId: null,
      validMoves: [],
    });
  },
  
  resetGame: () => {
    const { players } = get();
    get().initGame(players.map(p => ({ id: p.id, username: p.username, color: p.color })));
  },
  
  setDiceValue: (value) => set({ diceValue: value }),
  setValidMoves: (moves) => set({ validMoves: moves }),
}));