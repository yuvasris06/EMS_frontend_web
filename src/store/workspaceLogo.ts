import { jwtDecode } from 'jwt-decode';
import { create } from 'zustand';

import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { apiService } from '../services/api';

interface WorkspaceStore {
  logoUrl: string;
  isLoading: boolean;
  fetchWorkspaceLogo: () => Promise<string | undefined>;
}

interface TokenPayload {
  workspaceId: string;
}
let hasFetchedLogo = false;

export const useWorkspaceStore = create<
  WorkspaceStore & { resetWorkspaceLogo: () => void }
>(set => ({
  logoUrl: '',
  isLoading: false,

  fetchWorkspaceLogo: async () => {
    if (hasFetchedLogo) return;
    hasFetchedLogo = true;
    set({ isLoading: true });

    try {
      const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
      let workspaceId: string | undefined;

      if (token) {
        const decoded = jwtDecode<TokenPayload>(token);
        workspaceId = decoded.workspaceId;
      }

      const response = await apiService.get<{ workspaceLogo: string }>(
        API_ENDPOINTS.WORKSPACE.GET_LOGO,
        {
          headers: {
            'x-workspace-id': workspaceId || '',
          },
        }
      );

      if (response.success && response.data?.workspaceLogo) {
        set({ logoUrl: response.data.workspaceLogo });
        return response.data.workspaceLogo;
      }

      return undefined;
    } catch (err) {
      console.error('Failed to fetch workspace logo →', err);
      return undefined;
    } finally {
      set({ isLoading: false });
    }
  },

  resetWorkspaceLogo: () => {
    set({ logoUrl: '' });
    hasFetchedLogo = false;
  },
}));
