import { create } from 'zustand';

type EmployeeFilters = {
  departments: number[];
  designations: number[];
  roles: number[];
  search: string;
  sort: string; // 'asc' | 'desc' or backend-accepted value
};

interface EmployeeFilterState extends EmployeeFilters {
  refreshKey: number;
  setFilters: (f: Partial<EmployeeFilters>) => void;
  triggerFetch: () => void;
  reset: () => void;
}

export const useEmployeeFilterStore = create<EmployeeFilterState>(set => ({
  departments: [],
  designations: [],
  roles: [],
  search: '',
  sort: '',
  refreshKey: 0,
  setFilters: f =>
    set(prev => ({
      departments: f.departments ?? prev.departments,
      designations: f.designations ?? prev.designations,
      roles: f.roles ?? prev.roles,
      search: f.search ?? prev.search,
      sort: f.sort ?? prev.sort,
    })),
  triggerFetch: () => set(prev => ({ refreshKey: prev.refreshKey + 1 })),
  reset: () =>
    set({
      departments: [],
      designations: [],
      roles: [],
      search: '',
      sort: '',
      refreshKey: 0,
    }),
}));
