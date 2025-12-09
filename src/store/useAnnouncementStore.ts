import { create } from 'zustand';
import { Announcement } from '../types/announcement';
import { MOCK_ANNOUNCEMENTS } from '../constants/mockAnnouncements';

interface AnnouncementState {
  announcements: Announcement[];
  
  // Actions
  fetchAnnouncements: () => Promise<void>;
  addAnnouncement: (announcement: Omit<Announcement, 'id'>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
}

export const useAnnouncementStore = create<AnnouncementState>((set, get) => ({
  announcements: [],

  fetchAnnouncements: async () => {
    // Initialize with mock data if empty
    const current = get().announcements;
    if (current.length === 0) {
      set({ announcements: [...MOCK_ANNOUNCEMENTS] });
    }
  },

  addAnnouncement: async (announcement) => {
    const newAnnouncement: Announcement = {
      ...announcement,
      id: `ann-${Date.now()}`,
    };
    // Add to the beginning (most recent first)
    set(state => ({
      announcements: [newAnnouncement, ...state.announcements],
    }));
  },

  deleteAnnouncement: async (id: string) => {
    set(state => ({
      announcements: state.announcements.filter(ann => ann.id !== id),
    }));
  },
}));

