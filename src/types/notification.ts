export type NotificationType =
  | 'user_added'
  | 'leave_request'
  | 'attendance'
  | 'project_update'
  | 'report'
  | 'payslip'
  | 'asset_request'
  | 'announcement';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string; // ISO string
  isRead: boolean;
  metadata?: {
    userId?: string;
    departmentId?: string;
    projectId?: string;
    announcementId?: string;
    [key: string]: any;
  };
}

