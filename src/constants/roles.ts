export const ROLE_MAP = {
  Admin: 2,
  HR: 3,
  Employee: 4,
} as const;

export type RoleKey = keyof typeof ROLE_MAP; // "Admin" | "HR" | "Employee"
export type RoleValue = (typeof ROLE_MAP)[RoleKey]; // 2 | 3 | 4

export const ROLE_OPTIONS: RoleKey[] = ['Admin', 'HR', 'Employee'];
