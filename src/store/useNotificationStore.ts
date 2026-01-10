import { create } from 'zustand';

import { notificationService } from '../services/notificationService';
import { Notification } from '../types/notification';

interface NotificationState {
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;
  unreadCount: number;

  // Actions
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (
    notification: Omit<Notification, 'id' | 'isRead'>
  ) => Promise<void>;
  refreshUnreadCount: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  isLoading: false,
  error: null,
  unreadCount: 0,

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const notifications = await notificationService.getNotifications();
      const unreadCount = notifications.filter(n => !n.isRead).length;
      set({
        notifications,
        unreadCount,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error?.message || 'Failed to fetch notifications',
        isLoading: false,
      });
    }
  },

  markAsRead: async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      set(state => {
        const updated = state.notifications.map(n =>
          n.id === id ? { ...n, isRead: true } : n
        );
        const unreadCount = updated.filter(n => !n.isRead).length;
        return { notifications: updated, unreadCount };
      });
    } catch (error: any) {
      console.error('Failed to mark notification as read:', error);
    }
  },

  markAllAsRead: async () => {
    try {
      await notificationService.markAllAsRead();
      set(state => {
        const updated = state.notifications.map(n => ({ ...n, isRead: true }));
        return { notifications: updated, unreadCount: 0 };
      });
    } catch (error: any) {
      console.error('Failed to mark all as read:', error);
    }
  },

  addNotification: async notification => {
    try {
      const newNotification =
        await notificationService.addNotification(notification);
      set(state => {
        const updated = [newNotification, ...state.notifications];
        const unreadCount = updated.filter(n => !n.isRead).length;
        return { notifications: updated, unreadCount };
      });
    } catch (error: any) {
      console.error('Failed to add notification:', error);
    }
  },

  refreshUnreadCount: () => {
    const { notifications } = get();
    const unreadCount = notifications.filter(n => !n.isRead).length;
    set({ unreadCount });
  },
}));
