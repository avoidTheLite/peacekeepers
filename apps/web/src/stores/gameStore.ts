import { create } from 'zustand';
import type { GameState } from '@peacekeepers/types';

type GameStore = {
  state: GameState | null;
  connected: boolean;
  sessionId: string | null;
  ws: WebSocket | null;
  setConnected: (v: boolean) => void;
  setState: (s: GameState) => void;
  setSession: (id: string, ws: WebSocket) => void;
  disconnect: () => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  connected: false,
  sessionId: null,
  ws: null,

  setConnected: (connected) => set({ connected }),
  setState: (state) => set({ state }),
  setSession: (sessionId, ws) => set({ sessionId, ws }),

  disconnect: () => {
    get().ws?.close();
    set({ state: null, connected: false, sessionId: null, ws: null });
  },
}));
