// src/store/designationStore.ts
import { toast } from 'react-toastify';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { API_ENDPOINTS } from '../constants/api';
import { apiService } from '../services/api';

export interface Designation {
  id: string;
  name: string;
  description?: string;
}

interface DesignationState {
  designations: Designation[];
  isLoading: boolean;
  fetchDesignations: (params?: {
    offset?: number;
    limit?: number;
  }) => Promise<Designation[]>;
  createDesignation: (name: string, description?: string) => Promise<boolean>;
  updateDesignation: (
    id: string,
    data: { name?: string; description?: string }
  ) => Promise<boolean>;
}

export const useDesignationStore = create<DesignationState>()(
  persist(
    set => ({
      designations: [],
      isLoading: false,

      fetchDesignations: async params => {
        set({ isLoading: true });

        // Optional: Clear existing designations if offset is 0
        if ((params?.offset ?? 0) === 0) {
          set({ designations: [] });
        }

        try {
          const paramsString = new URLSearchParams({
            offset: String(params?.offset ?? 0),
            limit: String(params?.limit ?? 10),
          }).toString();

          const response = await apiService.get<{ page: Designation[] }>(
            `${API_ENDPOINTS.MASTER_DATA.DESIGNATIONS}?${paramsString}`
          );

          if (response.success && response.data?.page) {
            const cleanData = response.data.page.map(d => ({
              ...d,
              id: d.id.toString(),
            }));

            // Optional: Deduplicate by ID
            const uniqueData = cleanData.filter(
              (item, index, self) =>
                index === self.findIndex(d => d.id === item.id)
            );

            // ✅ Replace instead of append
            set(state => ({
              designations:
                (params?.offset ?? 0) === 0
                  ? uniqueData
                  : [...state.designations, ...uniqueData],
            }));

            return uniqueData;
          }

          toast.error(response.message ?? 'Failed to fetch designations');
          return [];
        } catch (err: any) {
          console.error('Fetch designations error →', err);
          return [];
        } finally {
          set({ isLoading: false });
        }
      },

      createDesignation: async (name, description) => {
        set({ isLoading: true });
        try {
          const response = await apiService.post<Designation>(
            API_ENDPOINTS.MASTER_DATA.DESIGNATIONS,
            { name, description }
          );

          if (response.success && response.data) {
            set(state => ({
              designations: [
                ...state.designations,
                { ...response.data, id: response.data.id.toString() },
              ],
            }));
            return true;
          }
          return false;
        } catch (err: any) {
          console.error('Create designation error →', err);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      updateDesignation: async (id, data) => {
        set({ isLoading: true });
        try {
          const response = await apiService.put<Designation>(
            API_ENDPOINTS.MASTER_DATA.DESIGNATIONS,
            { id, ...data }
          );
          if (response.success && response.data) {
            set(state => ({
              designations: state.designations.map(dep =>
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
          toast.error(response.message ?? 'Failed to update designation');
          return false;
        } catch (err: any) {
          console.error('Update designation error →', err);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'designation-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
