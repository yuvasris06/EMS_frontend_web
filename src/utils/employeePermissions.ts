import { ROLE_MAP } from '../constants/roles';
import { EmployeeStep } from '../constants/employeeSteps';

/**
 * Check if user can edit a specific employee section
 */
export const canEditEmployeeSection = (
  section: EmployeeStep,
  roleId: number | undefined
): boolean => {
  if (!roleId) return false;

  const permissions: Record<EmployeeStep, number[]> = {
    password: [ROLE_MAP.Admin],
    personal: [ROLE_MAP.Admin, ROLE_MAP.HR],
    work: [ROLE_MAP.Admin, ROLE_MAP.HR],
    salary: [ROLE_MAP.Admin, ROLE_MAP.HR],
    documents: [ROLE_MAP.Admin, ROLE_MAP.HR],
  };

  return permissions[section]?.includes(roleId) ?? false;
};

