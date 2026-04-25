import { create } from 'zustand';

type UIStore = {
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  showQuarterReport: boolean;
  rightPanelTab: 'incidents' | 'log' | 'node' | 'groups';
  setSelectedNode: (id: string | null) => void;
  setSelectedEdge: (id: string | null) => void;
  setShowQuarterReport: (v: boolean) => void;
  setRightPanelTab: (tab: UIStore['rightPanelTab']) => void;
};

export const useUIStore = create<UIStore>((set) => ({
  selectedNodeId: null,
  selectedEdgeId: null,
  showQuarterReport: false,
  rightPanelTab: 'incidents',

  setSelectedNode: (selectedNodeId) => set({ selectedNodeId, rightPanelTab: selectedNodeId ? 'node' : 'incidents' }),
  setSelectedEdge: (selectedEdgeId) => set({ selectedEdgeId }),
  setShowQuarterReport: (showQuarterReport) => set({ showQuarterReport }),
  setRightPanelTab: (rightPanelTab) => set({ rightPanelTab }),
}));
