import { create } from 'zustand';

import {
  getAnnouncements,
  getAnnouncementById as getAnnouncementByIdAPI,
  createAnnouncement,
  updateAnnouncement as updateAnnouncementAPI,
  deleteAnnouncement as deleteAnnouncementAPI,
} from '../services/announcementService';
import { Announcement } from '../types/announcement';

interface AnnouncementState {
  announcements: Announcement[];
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  totalPages: number;

  // Actions
  fetchAnnouncements: (params?: {
    offset?: number;
    limit?: number;
    search?: string;
    sort?: string;
  }) => Promise<void>;
  fetchAnnouncementById: (id: string) => Promise<Announcement | null>;
  addAnnouncement: (data: {
    title: string;
    description?: string;
    scheduledDate?: string;
    targetType: 'all' | 'department' | 'employee';
    targetIds?: string[];
    attachments?: {
      documentUrl: string;
      fileName?: string;
      fileSize?: number;
      fileType?: string;
      metaData?: object;
    }[];
  }) => Promise<{ success: boolean; message?: string }>;
  updateAnnouncement: (
    id: string,
    data: {
      title?: string;
      description?: string;
      scheduledDate?: string;
      targetType?: 'all' | 'department' | 'employee';
      targetIds?: string[];
      attachments?: {
        documentUrl: string;
        fileName?: string;
        fileSize?: number;
        fileType?: string;
        metaData?: object;
      }[];
    }
  ) => Promise<{ success: boolean; message?: string }>;
  deleteAnnouncement: (id: string) => Promise<void>;
}

export const useAnnouncementStore = create<AnnouncementState>((set, get) => ({
  announcements: [],
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,

  fetchAnnouncements: async (params = {}) => {
    const state = get();
    // Prevent multiple simultaneous calls
    if (state.isLoading) {
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const { offset = 0, limit = 10, search, sort } = params;
      const response = await getAnnouncements({ offset, limit, search, sort });

      if (response) {
        set({
          announcements: response.page || [],
          totalCount: response.totalCount || 0,
          currentPage: response.currentPage || 1,
          totalPages: response.totalPages || 1,
          isLoading: false,
        });
      } else {
        set({ isLoading: false, error: 'Failed to fetch announcements' });
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to fetch announcements';
      set({ isLoading: false, error: errorMessage });
    }
  },

  fetchAnnouncementById: async (id: string) => {
    try {
      const announcement = await getAnnouncementByIdAPI(id);
      return announcement;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch announcement';
      set({ error: errorMessage });
      return null;
    }
  },

  addAnnouncement: async data => {
    set({ isLoading: true, error: null });
    try {
      const result = await createAnnouncement(data);
      if (result.success) {
        // Refresh the list after successful creation
        await get().fetchAnnouncements();
        set({ isLoading: false });
        return { success: true, message: result.message };
      } else {
        set({
          isLoading: false,
          error: result.message || 'Failed to create announcement',
        });
        return {
          success: false,
          message: result.message || 'Failed to create announcement',
        };
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to create announcement';
      set({ isLoading: false, error: errorMessage });
      return { success: false, message: errorMessage };
    }
  },

  updateAnnouncement: async (id: string, data) => {
    set({ isLoading: true, error: null });
    try {
      const result = await updateAnnouncementAPI(id, data as any);
      if (result.success) {
        // Refresh the list after successful update
        await get().fetchAnnouncements();
        set({ isLoading: false });
        return { success: true, message: result.message };
      } else {
        set({
          isLoading: false,
          error: result.message || 'Failed to update announcement',
        });
        return {
          success: false,
          message: result.message || 'Failed to update announcement',
        };
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to update announcement';
      set({ isLoading: false, error: errorMessage });
      return { success: false, message: errorMessage };
    }
  },

  deleteAnnouncement: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await deleteAnnouncementAPI(id);
      if (result.success) {
        // Refresh the list after successful deletion
        await get().fetchAnnouncements();
        set({ isLoading: false });
      } else {
        const errorMsg = result.message || 'Failed to delete announcement';
        set({ isLoading: false, error: errorMsg });
        throw new Error(errorMsg); // Throw error so caller can handle it
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to delete announcement';
      set({ isLoading: false, error: errorMessage });
      throw error; // Re-throw so caller can handle it
    }
  },
}));
