import { Announcement } from '../types/announcement';

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    announcementName: 'Holiday Notice - Diwali',
    description:
      'Office will remain closed from Nov 10-12 for Diwali celebrations.',
    createdAt: '2024-06-01T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-2',
    announcementName: 'Promotion Announcement',
    description: 'Congratulations! You have been promoted to Senior Developer.',
    createdAt: '2024-03-31T00:00:00Z',
    assigned: {
      type: 'user',
      value: 'Ajith Kumar',
    },
  },
  {
    id: 'ann-3',
    announcementName: 'Work from Home Alert',
    description: 'WFH allowed for July 16-17 due to heavy rains.',
    createdAt: '2023-06-09T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-4',
    announcementName: 'Appraisal Meeting',
    description: 'Your annual appraisal is scheduled on July 18 at 3:00 PM.',
    createdAt: '2023-06-09T00:00:00Z',
    assigned: {
      type: 'user',
      value: 'Angelin',
    },
  },
  {
    id: 'ann-5',
    announcementName: 'Team Building Event',
    description: 'Join us for a team building event on December 15 at 2:00 PM.',
    createdAt: '2024-11-20T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-6',
    announcementName: 'Salary Credit Notice',
    description: 'Salaries for November have been credited to your accounts.',
    createdAt: '2024-11-01T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-7',
    announcementName: 'Training Session',
    description:
      'Mandatory training session on React best practices scheduled for next week.',
    createdAt: '2024-10-15T00:00:00Z',
    assigned: {
      type: 'department',
      value: 'Development',
    },
  },
  {
    id: 'ann-8',
    announcementName: 'Health Insurance Renewal',
    description: 'Health insurance renewal forms are due by end of this month.',
    createdAt: '2024-09-10T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-9',
    announcementName: 'Performance Review',
    description: 'Q4 performance reviews will begin next Monday.',
    createdAt: '2024-08-25T00:00:00Z',
    assigned: {
      type: 'user',
      value: 'Santhosh',
    },
  },
  {
    id: 'ann-10',
    announcementName: 'New Policy Update',
    description:
      'Updated leave policy effective from next month. Please review the changes.',
    createdAt: '2024-07-15T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-11',
    announcementName: 'Office Renovation Notice',
    description:
      'The office will undergo renovation from Dec 1-5. Work from home is mandatory.',
    createdAt: '2024-11-25T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-12',
    announcementName: 'Bonus Declaration',
    description: 'Year-end bonus will be credited along with December salary.',
    createdAt: '2024-11-28T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-13',
    announcementName: 'New Employee Onboarding',
    description:
      'Welcome our new team members! Orientation session scheduled for Monday.',
    createdAt: '2024-11-29T00:00:00Z',
    assigned: {
      type: 'department',
      value: 'HR',
    },
  },
  {
    id: 'ann-14',
    announcementName: 'Client Meeting Reminder',
    description:
      'Important client presentation scheduled for tomorrow at 10:00 AM.',
    createdAt: '2024-11-30T00:00:00Z',
    assigned: {
      type: 'user',
      value: 'Rohit Varma',
    },
  },
  {
    id: 'ann-15',
    announcementName: 'System Maintenance',
    description:
      'System maintenance scheduled for this weekend. Services will be unavailable.',
    createdAt: '2024-12-01T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
  {
    id: 'ann-16',
    announcementName: 'Annual Party Invitation',
    description:
      'Join us for the annual company party on December 20 at 6:00 PM.',
    createdAt: '2024-12-02T00:00:00Z',
    assigned: {
      type: 'all',
      value: 'All Departments',
    },
  },
];
