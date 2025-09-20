import { toast } from 'react-toastify';
import { create } from 'zustand';

import { API_ENDPOINTS } from '../constants/api';
import { apiService } from '../services/api';

import { useAuthStore } from './authStore';

interface FileUploadState {
  isUploading: boolean;
  uploadWorkspaceLogo: (file: File) => Promise<string | null>;
}

export const useFileUploadStore = create<FileUploadState>()(set => ({
  isUploading: false,

  uploadWorkspaceLogo: async file => {
    set({ isUploading: true });
    try {
      // Upload the file to backend
      const response = await apiService.upload<{ fileURL: string }>(
        API_ENDPOINTS.UPLOADS.WORKSPACE_LOGO,
        file
      );

      if (response.success && response.data?.fileURL) {
        const fileURL = response.data.fileURL;

        // Update authStore signupData with new workspaceLogo URL
        useAuthStore.getState().setData({ workspaceLogo: fileURL });
        return fileURL;
      }
      return null;
    } catch (err: any) {
      console.error('File upload error →', err);
      return null;
    } finally {
      set({ isUploading: false });
    }
  },
}));
