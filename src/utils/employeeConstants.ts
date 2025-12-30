// Employee Module Constants

export const EMPLOYEE_STORAGE_KEYS = {
  DRAFT_DATA: 'ems_employee_draft_data',
  WORK_LOCATION_CACHE: 'employeeWorkLocationCache',
} as const;

export const EMPLOYEE_PAGINATION = {
  DEFAULT_ROWS_PER_PAGE: 10,
  ROWS_PER_PAGE_OPTIONS: [10, 25, 50, 100],
} as const;

export const EMPLOYEE_DRAFT_CONFIG = {
  MAX_AGE_MS: 24 * 60 * 60 * 1000, // 24 hours
  DEBOUNCE_MS: 800,
} as const;

export const FILE_UPLOAD_CONFIG = {
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['application/pdf', 'image/jpeg', 'image/png'] as const,
} as const;

export const SALARY_CONFIG = {
  MAX_ALLOWANCES: 10,
} as const;

export const PASSWORD_CONFIG = {
  PREFIX: 'EMP@',
  SUFFIX: '#A!',
  LENGTH: 8,
} as const;

export const EMPTY_VALUE_PLACEHOLDER = '—';

