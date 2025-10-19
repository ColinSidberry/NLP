import { create } from 'zustand';
import { MCPMessage } from '../mcp/MCPClient';

export type Mode = 'http' | 'mcp';

interface AppState {
  mode: Mode;
  mcpMessages: MCPMessage[];
  setMode: (mode: Mode) => void;
  addMCPMessage: (message: MCPMessage) => void;
  clearMCPMessages: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: 'http',
  mcpMessages: [],

  setMode: (mode) => set({ mode }),

  addMCPMessage: (message) =>
    set((state) => ({
      mcpMessages: [...state.mcpMessages, message],
    })),

  clearMCPMessages: () => set({ mcpMessages: [] }),
}));
