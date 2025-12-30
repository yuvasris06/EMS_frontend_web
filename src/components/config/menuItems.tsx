// src/config/menuItems.ts
import {
  Dashboard,
  People,
  Inventory,
  AccountTree,
  Business,
  CalendarMonth,
  Assignment,
  Payments,
  Campaign,
  BarChart,
  Settings,
  AttachMoney,
  Work,
} from '@mui/icons-material';
import React from 'react';

export interface SubMenuItem {
  text: string;
  path: string;
}

export interface MenuItem {
  text: string;
  icon: React.ReactElement;
  path: string;
  subItems?: SubMenuItem[];
}

export const menuItems: MenuItem[] = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Employees', icon: <People />, path: '/employees' },
  { text: 'Assets', icon: <Inventory />, path: '/assets' },
  { text: 'Org structure', icon: <AccountTree />, path: '/org-structure' },
  { text: 'Masters', icon: <Business />, path: '/masters' },
  { text: 'Attendance', icon: <CalendarMonth />, path: '/attendance' },
  { text: 'Request', icon: <Assignment />, path: '/requests' },
  { text: 'Deductions', icon: <AttachMoney />, path: '/deductions' },
  { text: 'Projects', icon: <Work />, path: '/projects' },
  { text: 'Payroll', icon: <Payments />, path: '/payroll' },
  { text: 'Announcements', icon: <Campaign />, path: '/announcements' },
  {
    text: 'Reports',
    icon: <BarChart />,
    path: '/reports',
    subItems: [
      { text: 'Leave Report', path: '/reports/leave-report' },
      { text: 'Performance Report', path: '/reports/performance-report' },
    ],
  },
  { text: 'Settings', icon: <Settings />, path: '/settings' },
];
