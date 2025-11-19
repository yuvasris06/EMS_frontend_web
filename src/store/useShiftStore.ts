import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { fetchShifts } from "../services/employeeService";
import { Shift } from "../services/employeeService";

interface ShiftState {
  shifts: Shift[];
  isLoading: boolean;
  error: string | null;
  fetchShifts: () => Promise<void>;
}

export const useShiftStore = create<ShiftState>()(
  persist(
    (set) => ({
      shifts: [],
      isLoading: false,
      error: null,

      fetchShifts: async () => {
        set({ isLoading: true, error: null });
        try {
          const shifts = await fetchShifts();
          set({ shifts, isLoading: false });
        } catch (err: any) {
          set({
            shifts: [],
            isLoading: false,
            error: err?.message || "Failed to fetch shifts",
          });
        }
      },
    }),
    {
      name: "shift-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
