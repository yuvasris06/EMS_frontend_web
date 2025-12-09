export interface Announcement {
  id: string;
  announcementName: string;
  description: string;
  createdAt: string; // ISO date string
  assigned: {
    type: 'all' | 'user' | 'department';
    value: string; // "All Departments" or user name or department name
  };
}

