import { SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';

/**
 * Field Type Definitions
 */
export type FieldType =
  | 'text'
  | 'avatar'
  | 'status'
  | 'badge'
  | 'icon'
  | 'custom';

/**
 * Field Configuration
 */
export interface FieldConfig {
  key: string; // Plugin-like key (e.g., 'name', 'designation', 'status')
  type: FieldType;
  label?: string;
  visible: boolean;
  order: number; // Display order
  icon?: ReactNode;
  sx?: SxProps<Theme>;
  render?: (value: any, employee: EmployeeData) => ReactNode;
  dataPath?: string; // Path to data (e.g., 'personalInfo.name')
}

/**
 * Template Schema
 */
export interface EmployeeCardTemplate {
  id: string;
  name: string;
  description?: string;
  fields: FieldConfig[];
  styles: {
    card?: SxProps<Theme>;
    avatar?: SxProps<Theme>;
    statusIcon?: SxProps<Theme>;
    text?: SxProps<Theme>;
    nameText?: SxProps<Theme>;
    designationText?: SxProps<Theme>;
  };
  layout: {
    avatarPosition: 'left' | 'right' | 'top' | 'center';
    statusPosition:
      | 'top-right'
      | 'bottom-right'
      | 'top-left'
      | 'bottom-left'
      | 'overlay';
  };
}

/**
 * Employee Data Structure
 */
export interface EmployeeData {
  id: string;
  recordId?: string;
  displayId?: string;
  name: string;
  designation?: string;
  department?: string;
  email?: string;
  phone?: string;
  joiningDate?: string;
  status: 'Active' | 'Inactive';
  isSuspended?: boolean;
  avatar?: string;
  [key: string]: any; // Allow dynamic fields
}

/**
 * Default Template
 */
export const DEFAULT_EMPLOYEE_CARD_TEMPLATE: EmployeeCardTemplate = {
  id: 'default',
  name: 'Default Template',
  description: 'Standard employee card with avatar, name, and designation',
  fields: [
    {
      key: 'avatar',
      type: 'avatar',
      visible: true,
      order: 1,
    },
    {
      key: 'status',
      type: 'status',
      visible: true,
      order: 2,
    },
    {
      key: 'name',
      type: 'text',
      visible: true,
      order: 3,
      label: 'Name',
    },
    {
      key: 'designation',
      type: 'text',
      visible: true,
      order: 4,
      label: 'Designation',
    },
  ],
  styles: {
    card: {
      borderRadius: 2,
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      transition: 'all 0.3s ease',
      '&:hover': {
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        transform: 'translateY(-2px)',
      },
    },
    avatar: {
      width: 48,
      height: 48,
    },
    text: {
      fontSize: '0.875rem',
      fontWeight: 500,
    },
    nameText: {
      fontSize: '0.875rem',
      fontWeight: 600,
      color: '#1F2937',
    },
    designationText: {
      fontSize: '0.8125rem',
      fontWeight: 400,
      color: '#6B7280',
    },
  },
  layout: {
    avatarPosition: 'left',
    statusPosition: 'top-right',
  },
};
