export interface AnnouncementAttachment {
  id: string;
  documentUrl: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  metaData?: object;
}

export interface Announcement {
  id: string;
  announcementName: string;
  title?: string; // Backend field name
  description: string;
  createdAt: string; // ISO date string
  scheduledDate?: string; // ISO date string for scheduled date
  targetType?: 'all' | 'department' | 'employee'; // Backend field
  targetIds?: string[]; // Backend field - UUIDs for departments or employees
  targetDepartmentNames?: string[]; // Backend resolved department names
  targetEmployeeNames?: string[]; // Backend resolved employee names
  assigned: {
    type: 'all' | 'user' | 'department';
    value: string; // "All" or department name(s) or employee name(s)
  };
  attachments?: AnnouncementAttachment[];
}
