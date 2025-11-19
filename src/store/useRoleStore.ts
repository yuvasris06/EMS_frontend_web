import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { fetchRoles, Role } from "../services/employeeService";

interface RoleStore {
  roles: Role[];
  isLoading: boolean;
  error: string | null;
  fetchRoles: () => Promise<void>;
}

export const useRoleStore = create<RoleStore>()(
  persist(
    (set) => ({
      roles: [],
      isLoading: false,
      error: null,

      fetchRoles: async () => {
        set({ isLoading: true, error: null });
        try {
          const roles = await fetchRoles();
          const filtered = (roles || []).filter(
            role => role?.name?.toLowerCase?.() !== 'super admin'
          );
          set({ roles: filtered, isLoading: false });
        } catch (error: any) {
          set({
            roles: [],
            isLoading: false,
            error: error?.message || "Failed to fetch roles",
          });
        }
      },
    }),
    {
      name: "role-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
