import { create } from 'zustand';

interface JobState {
  currentJobId: string;
  setCurrentJobId: (id: string) => void;
  clearCurrentJobId: () => void;
}

export const useJobStore = create<JobState>((set) => ({
  currentJobId: '',
  setCurrentJobId: (currentJobId: string) => set({ currentJobId }),
  clearCurrentJobId: () => set({ currentJobId: '' }),
}));

