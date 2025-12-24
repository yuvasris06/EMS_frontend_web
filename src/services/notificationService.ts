import { Notification } from '../types/notification';

// Mock notification data - replace with real API calls later
const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    type: 'user_added',
    title: 'User Added',
    description: 'Gopika added to the Design department',
    timestamp: new Date().toISOString(),
    isRead: false,
    metadata: { userId: 'user-1', departmentId: 'dept-1' },
  },
  {
    id: 'notif-2',
    type: 'leave_request',
    title: 'Leave Request',
    description: 'New leave request received from Yuvasri (Developer)',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    isRead: false,
    metadata: { userId: 'user-2' },
  },
  {
    id: 'notif-3',
    type: 'attendance',
    title: 'Attendance Alert',
    description: '5 late attendance entries recorded this week',
    timestamp: new Date().toISOString(),
    isRead: false,
  },
  {
    id: 'notif-4',
    type: 'project_update',
    title: 'Project Update',
    description: 'Figma Project deadline has been updated',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    isRead: true,
    metadata: { projectId: 'proj-1' },
  },
  {
    id: 'notif-5',
    type: 'report',
    title: 'Report Submitted',
    description: 'Monthly report has been submitted',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    isRead: true,
  },
  {
    id: 'notif-6',
    type: 'payslip',
    title: 'Payslip Distributed',
    description: 'Payslips for June have been distributed to all employees',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week ago
    isRead: true,
  },
  {
    id: 'notif-7',
    type: 'asset_request',
    title: 'Asset Request Approved',
    description: 'Asset request approved: Laptop for Aravindh (Design)',
    timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks ago
    isRead: true,
    metadata: { userId: 'user-3', assetId: 'asset-1' },
  },
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const notificationService = {
  /**
   * Fetch all notifications (excluding announcements)
   */
  async getNotifications(): Promise<Notification[]> {
    await delay(300); // Simulate API call
    // Return only notifications, sorted by timestamp (most recent first)
    return [...mockNotifications].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  },

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<boolean> {
    await delay(200);
    const notification = mockNotifications.find(n => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      return true;
    }
    return false;
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<boolean> {
    await delay(200);
    mockNotifications.forEach(n => {
      n.isRead = true;
    });
    return true;
  },

  /**
   * Add a new notification (for real-time updates)
   */
  async addNotification(
    notification: Omit<Notification, 'id' | 'isRead'>
  ): Promise<Notification> {
    await delay(200);
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      isRead: false,
    };
    mockNotifications.unshift(newNotification); // Add to beginning
    return newNotification;
  },
};
