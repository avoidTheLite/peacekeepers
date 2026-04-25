import type { GameState } from '@peacekeepers/types';
import { useUIStore } from '../../../stores/uiStore.ts';
import { useGameStore } from '../../../stores/gameStore.ts';
import { cn } from '../../../lib/utils.ts';

type ToolbarPanelProps = { state: GameState; sessionId: string };

type ToolDef = {
  action: string;
  label: string;
  cost: string;
  needsNode: boolean;
  needsEdge: boolean;
  category: 'coverage' | 'ops' | 'governance';
};

const TOOLS: ToolDef[] = [
  // Coverage
  { action: 'COVER_NODE', label: 'Cover Node', cost: '1 CVG', needsNode: true, needsEdge: false, category: 'coverage' },
  { action: 'CHAOS_TEST', label: 'Chaos Test', cost: '2 CVG', needsNode: true, needsEdge: false, category: 'coverage' },
  // OPS
  { action: 'FILE_RUNBOOK', label: 'Runbook', cost: '15 OP', needsNode: true, needsEdge: false, category: 'ops' },
  { action: 'INSPECT', label: 'Inspect', cost: '5 OP', needsNode: true, needsEdge: false, category: 'ops' },
  { action: 'SCALE', label: 'Scale', cost: '25 OP', needsNode: true, needsEdge: false, category: 'ops' },
  { action: 'ROLLBACK', label: 'Rollback', cost: '20 OP', needsNode: true, needsEdge: false, category: 'ops' },
  { action: 'HOTFIX', label: 'Hotfix', cost: '35 OP', needsNode: true, needsEdge: false, category: 'ops' },
  { action: 'FORMALIZE_CONTRACT', label: 'Contract', cost: '20 OP', needsNode: false, needsEdge: true, category: 'governance' },
  { action: 'BIND_SLA', label: 'Bind SLA', cost: '40 OP', needsNode: false, needsEdge: true, category: 'governance' },
  { action: 'ADD_FALLBACK', label: 'Fallback', cost: '30 OP', needsNode: false, needsEdge: true, category: 'governance' },
  { action: 'CIRCUIT_BREAKER', label: 'Circuit Breaker', cost: '30 OP', needsNode: false, needsEdge: true, category: 'governance' },
  { action: 'DOCUMENT_EXTERNAL', label: 'Doc External', cost: '10 OP', needsNode: false, needsEdge: true, category: 'governance' },
];

const CATEGORY_LABEL: Record<ToolDef['category'], string> = {
  coverage: 'COVERAGE',
  ops: 'SRE TOOLS',
  governance: 'GOVERNANCE',
};

const CATEGORY_COLOR: Record<ToolDef['category'], string> = {
  coverage: 'hsl(var(--primary))',
  ops: 'hsl(var(--pk-status-nominal))',
  governance: 'hsl(var(--pk-col-queue))',
};

export const ToolbarPanel = ({ state, sessionId }: ToolbarPanelProps): React.JSX.Element => {
  const { selectedNodeId, selectedEdgeId } = useUIStore();
  const { ws } = useGameStore();

  const applyTool = (tool: ToolDef) => {
    if (tool.needsNode && !selectedNodeId) return;
    if (tool.needsEdge && !selectedEdgeId) return;
    if (!ws) return;

    ws.send(
      JSON.stringify({
        type: 'action',
        sessionId,
        action: tool.action,
        nodeId: tool.needsNode ? selectedNodeId : undefined,
        edgeId: tool.needsEdge ? selectedEdgeId : undefined,
      }),
    );
  };

  const groups = (['coverage', 'ops', 'governance'] as const).map((cat) => ({
    cat,
    tools: TOOLS.filter((t) => t.category === cat),
  }));

  return (
    <div className="flex items-center gap-4 px-4 py-2 overflow-x-auto">
      {/* Context indicator */}
      <div className="flex-shrink-0 font-mono text-[10px] flex flex-col gap-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
        <span>NODE: <span style={{ color: selectedNodeId ? 'hsl(var(--pk-text-hi))' : 'inherit' }}>{selectedNodeId ?? '—'}</span></span>
        <span>EDGE: <span style={{ color: selectedEdgeId ? 'hsl(var(--pk-text-hi))' : 'inherit' }}>{selectedEdgeId ?? '—'}</span></span>
      </div>

      <div
        className="w-px h-8 flex-shrink-0"
        style={{ background: 'hsl(var(--pk-border))' }}
      />

      {/* Tool groups */}
      {groups.map(({ cat, tools }) => (
        <div key={cat} className="flex items-center gap-2 flex-shrink-0">
          <span
            className="font-mono text-[9px] uppercase tracking-widest writing-mode-vertical hidden"
            style={{ color: CATEGORY_COLOR[cat] }}
          >
            {CATEGORY_LABEL[cat]}
          </span>
          {tools.map((tool) => {
            const disabled = tool.needsNode
              ? !selectedNodeId
              : tool.needsEdge
                ? !selectedEdgeId
                : false;

            return (
              <button
                key={tool.action}
                onClick={() => applyTool(tool)}
                disabled={disabled}
                title={`${tool.label} (${tool.cost})`}
                className={cn(
                  'px-2 py-1 font-mono text-[10px] border rounded-sm transition-all whitespace-nowrap',
                  disabled ? 'opacity-30 cursor-not-allowed' : 'hover:opacity-90 cursor-pointer',
                )}
                style={{
                  borderColor: disabled ? 'hsl(var(--pk-border))' : CATEGORY_COLOR[cat],
                  color: disabled ? 'hsl(var(--muted-foreground))' : CATEGORY_COLOR[cat],
                  background: disabled ? 'transparent' : `${CATEGORY_COLOR[cat]}0d`,
                }}
              >
                {tool.label}
                <span
                  className="ml-1 text-[9px]"
                  style={{ color: 'hsl(var(--muted-foreground))', opacity: disabled ? 0.5 : 1 }}
                >
                  {tool.cost}
                </span>
              </button>
            );
          })}

          <div
            className="w-px h-6 flex-shrink-0"
            style={{ background: 'hsl(var(--pk-border))' }}
          />
        </div>
      ))}
    </div>
  );
};
