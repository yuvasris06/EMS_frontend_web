import { SxProps, Theme } from '@mui/material';

/**
 * ID Card Template Design Types
 */
export type IdCardDesignType = 'classic' | 'modern' | 'dark' | 'geometric';

/**
 * ID Card Template Configuration
 */
export interface IdCardTemplate {
  id: string;
  name: string;
  description: string;
  design: IdCardDesignType;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  isActive?: boolean;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Template Field Configuration
 */
export interface IdCardFieldConfig {
  key: string;
  label: string;
  visible: boolean;
  order: number;
  required?: boolean;
  dataPath?: string;
}

/**
 * Template Style Configuration
 */
export interface IdCardTemplateStyles {
  card?: SxProps<Theme>;
  logo?: SxProps<Theme>;
  name?: SxProps<Theme>;
  position?: SxProps<Theme>;
  employeeId?: SxProps<Theme>;
  signature?: SxProps<Theme>;
}

/**
 * Default ID Card Templates
 */
export const DEFAULT_ID_CARD_TEMPLATES: IdCardTemplate[] = [
  {
    id: 'template-1',
    name: 'Template 1',
    description: 'Classic vertical layout with signature band',
    design: 'classic',
    primaryColor: '#1A165B',
    secondaryColor: '#E6E3F5',
    isDefault: true,
  },
  {
    id: 'template-2',
    name: 'Template 2',
    description: 'Modern design with corner accents',
    design: 'modern',
    primaryColor: '#1A165B',
    secondaryColor: '#E6E3F5',
    accentColor: '#9CA3AF',
  },
  {
    id: 'template-3',
    name: 'Template 3',
    description: 'Dark mode with teal accent',
    design: 'dark',
    primaryColor: '#000000',
    secondaryColor: '#14B8A6',
  },
  {
    id: 'template-4',
    name: 'Template 4',
    description: 'Geometric design with blue accents',
    design: 'geometric',
    primaryColor: '#1A165B',
    secondaryColor: '#E6E3F5',
    accentColor: '#9CA3AF',
  },
];

