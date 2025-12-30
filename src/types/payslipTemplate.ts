/**
 * Payslip Template Design Types
 */
export type PayslipDesignType = 'classic' | 'modern' | 'dark' | 'geometric';

/**
 * Payslip Template Configuration
 */
export interface PayslipTemplate {
  id: string;
  name: string;
  description: string;
  design: PayslipDesignType;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  isActive?: boolean;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Default Payslip Templates
 */
export const DEFAULT_PAYSLIP_TEMPLATES: PayslipTemplate[] = [
  {
    id: 'payslip-1',
    name: 'Template 1',
    description: 'Classic payslip format with detailed breakdown',
    design: 'classic',
    primaryColor: '#1A165B',
    secondaryColor: '#E6E3F5',
    isDefault: true,
  },
  {
    id: 'payslip-2',
    name: 'Template 2',
    description: 'Modern design with visual charts and summaries',
    design: 'modern',
    primaryColor: '#1A165B',
    secondaryColor: '#E6E3F5',
    accentColor: '#9CA3AF',
  },
  {
    id: 'payslip-3',
    name: 'Template 3',
    description: 'Dark mode with teal accent',
    design: 'dark',
    primaryColor: '#000000',
    secondaryColor: '#14B8A6',
  },
  {
    id: 'payslip-4',
    name: 'Template 4',
    description: 'Geometric design with blue accents',
    design: 'geometric',
    primaryColor: '#1A165B',
    secondaryColor: '#E6E3F5',
    accentColor: '#9CA3AF',
  },
];

