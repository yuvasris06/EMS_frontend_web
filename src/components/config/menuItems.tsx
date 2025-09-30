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
  Money,
  Folder,
} from '@mui/icons-material';
import React from 'react';

export interface MenuItem {
  text: string;
  icon:  React.ReactElement;
  path: string;
}

 export const menuItems: MenuItem[] = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Employees', icon: <People />, path: '/employees' },
  { text: 'Assets', icon: <Inventory />, path: '/assets' },
  { text: 'Org structure', icon: <AccountTree />, path: '/org-structure' },
  { text: 'Masters', icon: <Business />, path: '/master' },
  { text: 'Attendance', icon: <CalendarMonth />, path: '/attendance' },
  { text: 'Request', icon: <Assignment />, path: '/requests' },
  { text: 'Deductions', icon: <Money />, path: '/deductions' },
  { text: 'Projects', icon: <Folder />, path: '/projects' },
  { text: 'Payroll', icon: <Payments />, path: '/payroll' },
  { text: 'Announcements', icon: <Campaign />, path: '/announcements' },
  { text: 'Reports', icon: <BarChart />, path: '/reports' },
  { text: 'Settings', icon: <Settings />, path: '/settings' },
];

