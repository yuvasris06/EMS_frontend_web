import { create } from 'zustand';
import { uploadFile } from '../services/employeeService';

interface UploadedFile {
  fileName: string;
  filePath: string;
  fileURL: string;
  isPublic: boolean;
  uploadType: string;
}

interface FileStore {
  uploadedFiles: Record<string, UploadedFile>;
  isLoading: boolean;
  error: string | null;
  uploadFileAction: (file: File, key: string) => Promise<UploadedFile | null>;
  removeFile: (key: string) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  uploadedFiles: {},
  isLoading: false,
  error: null,

  uploadFileAction: async (file: File, key: string) => {
    set({ isLoading: true, error: null });
    try {
      const uploaded = await uploadFile(file); // API returns object
      if (!uploaded?.fileURL) throw new Error('Upload failed');
      set((state) => ({
        uploadedFiles: { ...state.uploadedFiles, [key]: uploaded }
      }));
      return uploaded;
    } catch (err: any) {
      set({ error: err?.message || 'Upload failed' });
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  removeFile: (key: string) => {
    set((state) => {
      const newFiles = { ...state.uploadedFiles };
      delete newFiles[key];
      return { uploadedFiles: newFiles };
    });
  }
}));
