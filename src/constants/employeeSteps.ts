export const EMPLOYEE_CREATION_STEPS = [
  'personal',
  'work',
  'salary',
  'documents',
  'password',
] as const;

export type EmployeeStep = (typeof EMPLOYEE_CREATION_STEPS)[number];
