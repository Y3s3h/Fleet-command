import { create } from 'zustand';

export const useSettingsStore = create((set) => ({
  livePaused: false,
  pollIntervalMs: 8000,
  speedThreshold: 100,
  tempThreshold: 110,

  togglePause: () => set((s) => ({ livePaused: !s.livePaused })),
  setPollInterval: (ms) => set({ pollIntervalMs: ms }),
  setSpeedThreshold: (v) => set({ speedThreshold: v }),
  setTempThreshold: (v) => set({ tempThreshold: v }),
}));
