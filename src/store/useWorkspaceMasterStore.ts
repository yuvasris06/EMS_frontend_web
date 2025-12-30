import { toast } from 'react-toastify';
import { create } from 'zustand';

import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { apiService } from '../services/api';
import { Department } from './useDepartmentStore';
import { Designation } from './useDesignationStore';

type FetchOptions = {
  force?: boolean;
};

interface WorkspaceMasterState {
  departments: Department[];
  designations: Designation[];
  masterDepartments: Department[]; // Store master data separately
  masterDesignations: Designation[]; // Store master data separately
  currentWorkspaceId?: string;
  isLoadingDepartments: boolean;
  isLoadingDesignations: boolean;
  fetchWorkspaceDepartments: (options?: FetchOptions) => Promise<Department[]>;
  fetchWorkspaceDesignations: (options?: FetchOptions) => Promise<Designation[]>;
  fetchMasterDepartments: () => Promise<Department[]>;
  fetchMasterDesignations: () => Promise<Designation[]>;
  getAllDepartments: () => Department[]; // Returns merged workspace + master
  getAllDesignations: () => Designation[]; // Returns merged workspace + master
  reset: () => void;
}

const normalizeDepartments = (items: Department[] = []): Department[] =>
  items
    .filter(Boolean)
    .map(item => ({
      ...item,
      id: item.id.toString(),
    }));

const normalizeDesignations = (items: Designation[] = []): Designation[] =>
  items
    .filter(Boolean)
    .map(item => ({
      ...item,
      id: item.id.toString(),
    }));

export const useWorkspaceMasterStore = create<WorkspaceMasterState>(
  (set, get) => ({
    departments: [],
    designations: [],
    masterDepartments: [],
    masterDesignations: [],
    currentWorkspaceId: undefined,
    isLoadingDepartments: false,
    isLoadingDesignations: false,

    reset: () => {
      set({
        departments: [],
        designations: [],
        masterDepartments: [],
        masterDesignations: [],
        currentWorkspaceId: undefined,
      });
    },

    fetchMasterDepartments: async () => {
      const { masterDepartments } = get();
      if (masterDepartments.length > 0) {
        return masterDepartments; // Return cached if available
      }
      const fetched = await fetchPublicDepartments();
      set({ masterDepartments: fetched });
      return fetched;
    },

    fetchMasterDesignations: async () => {
      const { masterDesignations } = get();
      if (masterDesignations.length > 0) {
        return masterDesignations; // Return cached if available
      }
      const fetched = await fetchPublicDesignations();
      set({ masterDesignations: fetched });
      return fetched;
    },

    getAllDepartments: () => {
      const { departments, masterDepartments } = get();
      // Merge workspace and master, removing duplicates by ID
      const merged = [...departments];
      masterDepartments.forEach(master => {
        if (!merged.some(d => String(d.id) === String(master.id))) {
          merged.push(master);
        }
      });
      return merged;
    },

    getAllDesignations: () => {
      const { designations, masterDesignations } = get();
      // Merge workspace and master, removing duplicates by ID
      const merged = [...designations];
      masterDesignations.forEach(master => {
        if (!merged.some(d => String(d.id) === String(master.id))) {
          merged.push(master);
        }
      });
      return merged;
    },

    fetchWorkspaceDepartments: async options => {
      set({ isLoadingDepartments: true });
      const ctx = ensureWorkspaceContext();

      // Fallback path when workspace context is missing (e.g., during initial bootstrap)
      if (!ctx) {
        const fallback = await fetchPublicDepartments();
        set({
          departments: fallback,
          currentWorkspaceId: undefined,
          isLoadingDepartments: false,
        });
        return fallback;
      }

      const { token, workspaceId } = ctx;
      const { currentWorkspaceId, departments } = get();

      if (currentWorkspaceId !== workspaceId) {
        set({
          currentWorkspaceId: workspaceId,
          departments: [],
          designations: [],
        });
      }

      // Only use cache if force is not true
      // This ensures we make network calls when explicitly requested (e.g., in view mode)
      if (!options?.force && currentWorkspaceId === workspaceId && departments.length > 0) {
        set({ isLoadingDepartments: false });
        return departments;
      }

      try {
        const normalized = await fetchPrivateDepartments(token, workspaceId);
        set({
          departments: normalized,
          currentWorkspaceId: workspaceId,
        });

        return normalized;
      } catch (error: any) {
        console.error('Fetch workspace departments error →', error);
        const fallback = await fetchPublicDepartments();
        set({
          departments: fallback,
          currentWorkspaceId: workspaceId,
        });
        return fallback;
      } finally {
        set({ isLoadingDepartments: false });
      }
    },

    fetchWorkspaceDesignations: async options => {
      set({ isLoadingDesignations: true });
      const ctx = ensureWorkspaceContext();

      if (!ctx) {
        const fallback = await fetchPublicDesignations();
        set({
          designations: fallback,
          currentWorkspaceId: undefined,
          isLoadingDesignations: false,
        });
        return fallback;
      }

      const { token, workspaceId } = ctx;
      const { currentWorkspaceId, designations } = get();

      if (currentWorkspaceId !== workspaceId) {
        set({
          currentWorkspaceId: workspaceId,
          departments: [],
          designations: [],
        });
      }

      // Only use cache if force is not true
      // This ensures we make network calls when explicitly requested (e.g., in view mode)
      if (!options?.force && currentWorkspaceId === workspaceId && designations.length > 0) {
        set({ isLoadingDesignations: false });
        return designations;
      }

      try {
        const normalized = await fetchPrivateDesignations(token, workspaceId);
        set({
          designations: normalized,
          currentWorkspaceId: workspaceId,
        });

        return normalized;
      } catch (error: any) {
        console.error('Fetch workspace designations error →', error);
        const fallback = await fetchPublicDesignations();
        set({
          designations: fallback,
          currentWorkspaceId: workspaceId,
        });
        return fallback;
      } finally {
        set({ isLoadingDesignations: false });
      }
    },
  })
);

function ensureWorkspaceContext(): { token: string; workspaceId: string } | null {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  const workspaceId = localStorage.getItem('workspaceId') ?? '';

  if (!token || !workspaceId) {
    return null;
  }

  return { token, workspaceId };
}

async function fetchPrivateDepartments(token: string, workspaceId: string): Promise<Department[]> {
  const response = await apiService.get<{ departments?: Department[] }>(
    API_ENDPOINTS.WORKSPACE.DEPARTMENTS,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    }
  );

  if (!response.success) {
    throw new Error(response.message ?? 'Failed to fetch workspace departments');
  }

  const payload =
    response.data?.departments ??
    (response.data as any)?.data?.departments ??
    [];
  return normalizeDepartments(payload as Department[]);
}

async function fetchPrivateDesignations(token: string, workspaceId: string): Promise<Designation[]> {
  const response = await apiService.get<{ designations?: Designation[] }>(
    API_ENDPOINTS.WORKSPACE.DESIGNATIONS,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-workspace-id': workspaceId,
      },
    }
  );

  if (!response.success) {
    throw new Error(response.message ?? 'Failed to fetch workspace designations');
  }

  const payload =
    response.data?.designations ??
    (response.data as any)?.data?.designations ??
    [];
  return normalizeDesignations(payload as Designation[]);
}

async function fetchPublicDepartments(): Promise<Department[]> {
  try {
    const response = await apiService.get<{ page?: Department[]; departments?: Department[] }>(
      `${API_ENDPOINTS.MASTER_DATA.DEPARTMENTS}?offset=0&limit=200`
    );
    if (response.success) {
      const payload = response.data?.page ?? response.data?.departments ?? [];
      return normalizeDepartments(payload as Department[]);
    }
    toast.error(response.message ?? 'Failed to fetch departments');
    return [];
  } catch (error: any) {
    console.error('Fallback departments error →', error);
    toast.error('Failed to load departments');
    return [];
  }
}

async function fetchPublicDesignations(): Promise<Designation[]> {
  try {
    const response = await apiService.get<{ page?: Designation[]; designations?: Designation[] }>(
      `${API_ENDPOINTS.MASTER_DATA.DESIGNATIONS}?offset=0&limit=200`
    );
    if (response.success) {
      const payload = response.data?.page ?? (response.data as any)?.designations ?? [];
      return normalizeDesignations(payload as Designation[]);
    }
    toast.error(response.message ?? 'Failed to fetch designations');
    return [];
  } catch (error: any) {
    console.error('Fallback designations error →', error);
    toast.error('Failed to load designations');
    return [];
  }
}

