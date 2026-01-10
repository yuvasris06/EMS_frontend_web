import { create } from 'zustand';

import {
  fetchGenders as fetchGendersFromService,
  Gender,
} from '../services/employeeService';

interface GenderState {
  genders: Gender[];
  isLoading: boolean;
  error: string | null;
  fetchGenders: () => Promise<void>;
  hasFetched: boolean;
}

export const useGenderStore = create<GenderState>((set, get) => ({
  genders: [],
  isLoading: false,
  error: null,
  hasFetched: false,
  fetchGenders: async () => {
    if (get().hasFetched) return; // Do not fetch again

    set({ isLoading: true, error: null });
    try {
      const genders = await fetchGendersFromService();
      set({ genders, isLoading: false, error: null, hasFetched: true });
    } catch (err: any) {
      set({
        genders: [],
        isLoading: false,
        error: err?.message || 'Failed to fetch genders',
      });
    }
  },
}));
