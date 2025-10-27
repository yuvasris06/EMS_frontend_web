import { toast } from 'react-toastify';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { API_ENDPOINTS } from '../constants/api';
import { apiService } from '../services/api';

export interface Department {
  id: string;
  name: string;
  description?: string;
}

interface DepartmentState {
  departments: Department[];
  isLoading: boolean;
  fetchDepartments: (params?: {
    offset?: number;
    limit?: number;
  }) => Promise<Department[]>;
  createDepartment: (name: string, description?: string) => Promise<boolean>;
  updateDepartment: (
    id: string,
    data: { name?: string; description?: string }
  ) => Promise<boolean>;
}

export const useDepartmentStore = create<DepartmentState>()(
  persist(
    (set, get) => ({
      departments: [],
      isLoading: false,

      fetchDepartments: async params => {
        set({ isLoading: true });

        // ✅ Clear existing departments if it's the first page
        if ((params?.offset ?? 0) === 0) {
          set({ departments: [] });
        }

        try {
          const paramsString = new URLSearchParams({
            offset: String(params?.offset ?? 0),
            limit: String(params?.limit ?? 10),
          }).toString();

          const response = await apiService.get<{ page: Department[] }>(
            `${API_ENDPOINTS.MASTER_DATA.DEPARTMENTS}?${paramsString}`
          );

          if (response.success && response.data?.page) {
            const cleanData = response.data.page.map(d => ({
              ...d,
              id: d.id.toString(),
            }));

            // ✅ Optional: Deduplicate by ID
            const uniqueData = cleanData.filter(
              (item, index, self) =>
                index === self.findIndex(d => d.id === item.id)
            );

            // ✅ Replace or append based on offset
            set(state => ({
              departments:
                (params?.offset ?? 0) === 0
                  ? uniqueData
                  : [...state.departments, ...uniqueData],
            }));

            return uniqueData;
          }

          toast.error(response.message ?? 'Failed to fetch departments');
          return [];
        } catch (err: any) {
          console.error('Fetch departments error →', err);
          return [];
        } finally {
          set({ isLoading: false });
        }
      },

      createDepartment: async (name, description) => {
        set({ isLoading: true });
        try {
          const response = await apiService.post<Department>(
            API_ENDPOINTS.MASTER_DATA.DEPARTMENTS,
            { name, description }
          );

          if (response.success && response.data) {
            set(state => ({
              departments: [
                ...state.departments,
                { ...response.data, id: response.data.id.toString() },
              ],
            }));
            return true;
          }
          return false;
        } catch (err: any) {
          console.error('Create department error →', err);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      updateDepartment: async (id, data) => {
        set({ isLoading: true });
        try {
          const response = await apiService.put<Department>(
            API_ENDPOINTS.MASTER_DATA.DEPARTMENTS,
            { id, ...data }
          );

          if (response.success && response.data) {
            set(state => ({
              departments: state.departments.map(dep =>
                dep.id === id
                  ? {
                      ...dep,
                      ...response.data,
                      id: response.data.id.toString(),
                    }
                  : dep
              ),
            }));
            return true;
          }

          toast.error(response.message ?? 'Failed to update department');
          return false;
        } catch (err: any) {
          console.error('Update department error →', err);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'department-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
