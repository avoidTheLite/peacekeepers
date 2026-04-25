import { useEffect, useRef } from 'react';
import type { GameState } from '@peacekeepers/types';
import { useGameStore } from '../stores/gameStore.ts';

export const useGameSocket = (sessionId: string): void => {
  const { setState, setConnected, setSession } = useGameStore();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const wsUrl = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws?session=${sessionId}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    setSession(sessionId, ws);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (evt) => {
      const msg = JSON.parse(evt.data as string) as { type: string; state?: GameState; statePatch?: GameState; reason?: string };
      if (msg.type === 'state_snapshot' && msg.state) {
        setState(msg.state);
      } else if (msg.type === 'tick' && msg.statePatch) {
        setState(msg.statePatch);
      }
    };

    return () => {
      ws.close();
    };
  }, [sessionId, setState, setConnected, setSession]);
};
