import { useParams, Navigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useGameSocket } from '../../hooks/useGameSocket.ts';
import { useGameStore } from '../../stores/gameStore.ts';
import { useUIStore } from '../../stores/uiStore.ts';
import { TopologyCanvas } from '../topology/TopologyCanvas.tsx';
import { HeaderBar } from './components/HeaderBar.tsx';
import { RightPanel } from './components/RightPanel.tsx';
import { ToolbarPanel } from './components/ToolbarPanel.tsx';
import { QuarterEndModal } from './components/QuarterEndModal.tsx';

export const GamePage = (): React.JSX.Element => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [svgSize, setSvgSize] = useState({ width: 900, height: 620 });
  const canvasRef = useRef<HTMLDivElement>(null);

  if (!sessionId) return <Navigate to="/" replace />;

  useGameSocket(sessionId);

  const { state, connected } = useGameStore();
  const { showQuarterReport } = useUIStore();

  // Measure available canvas space
  useEffect(() => {
    const measure = () => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      setSvgSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: 'hsl(var(--background))' }}
    >
      {/* Top header */}
      <HeaderBar sessionId={sessionId} connected={connected} state={state} />

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Topology canvas — fills available space */}
        <div ref={canvasRef} className="flex-1 relative overflow-hidden min-w-0">
          {!connected && (
            <div
              className="absolute inset-0 flex items-center justify-center font-mono text-xs animate-blink"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              CONNECTING...
            </div>
          )}
          {state && (
            <TopologyCanvas
              state={state}
              width={svgSize.width}
              height={svgSize.height}
            />
          )}
        </div>

        {/* Right panel — fixed width sidebar */}
        <div
          className="flex-shrink-0 flex flex-col border-l overflow-hidden"
          style={{
            width: 280,
            borderColor: 'hsl(var(--pk-border))',
          }}
        >
          {state && <RightPanel state={state} />}
        </div>
      </div>

      {/* Bottom toolbar */}
      <div
        className="flex-shrink-0 border-t"
        style={{ borderColor: 'hsl(var(--pk-border))', background: 'hsl(var(--pk-surface))' }}
      >
        {state && <ToolbarPanel state={state} sessionId={sessionId} />}
      </div>

      {/* Quarter-end modal overlay */}
      {showQuarterReport && state && <QuarterEndModal state={state} />}
    </div>
  );
};
